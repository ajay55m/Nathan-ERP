import { Router } from 'express';
import prisma from '../config/prisma';
import { ReminderType } from '@prisma/client';
import { auth, roleCheck } from '../middleware/auth';
import {
  sendEmiReminder,
  sendErpTemplate,
  sendFreeformText,
  sendTestWhatsApp,
  submitAllErpTemplates,
  testActiveErpTemplates,
} from '../services/whatsappService';
import {
  createCustomTemplate,
  ensureSeededTemplatesAndAutomations,
  handleMetaWebhookPayload,
  runBroadcastCampaign,
  runInboundAutomation,
  submitStoredTemplateToMeta,
  syncTemplatesFromMeta,
  verifyMetaWebhookSignatureIfConfigured,
} from '../services/whatsappAutomationService';
import { explainMetaApiError } from '../services/wacrmValidators';
import { runDailyReminderCheck } from '../jobs/scheduler';

const router = Router();

router.get('/webhook', (req, res) => {
  if (req.query['hub.verify_token'] === process.env.META_VERIFY_TOKEN) {
    return res.send(req.query['hub.challenge']);
  }
  return res.sendStatus(403);
});

router.post('/webhook', async (req: any, res) => {
  const sig = req.headers['x-hub-signature-256'] as string | undefined;
  if (!verifyMetaWebhookSignatureIfConfigured(req.rawBody, sig)) {
    return res.status(401).json({ error: 'Invalid Meta webhook signature' });
  }
  try {
    await handleMetaWebhookPayload(req.body);
  } catch (e) {
    console.error('Webhook handling error:', e);
  }
  return res.sendStatus(200);
});

// Send a direct test WhatsApp template (default: Meta's built-in hello_world)
router.post('/test', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const { mobile, templateName = 'hello_world', languageCode = 'en_US' } = req.body as {
      mobile?: string;
      templateName?: string;
      languageCode?: string;
    };
    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({ error: 'Valid 10-digit mobile number is required' });
    }
    const result = await sendTestWhatsApp(mobile, templateName, languageCode);
    await prisma.whatsAppMessageLog.create({
      data: {
        direction: 'OUTBOUND',
        mobile,
        templateName,
        automationSlug: 'manual_test',
        messageBody: `Template test: ${templateName} (${languageCode})`,
        whatsappMsgId: result?.messages?.[0]?.id || null,
        status: 'SENT',
      },
    });
    return res.json({ success: true, data: result });
  } catch (e: any) {
    return res.status(400).json({
      error: explainMetaApiError(e),
      details: e.response?.data,
    });
  }
});

// Manually trigger the daily EMI reminder queue check without waiting for 9:00 AM
router.post('/run-reminders', auth, roleCheck('OWNER', 'MANAGER'), async (_req, res) => {
  try {
    const enqueued = await runDailyReminderCheck();
    return res.json({ success: true, message: 'Daily reminder check enqueued.', enqueued });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

// Send an immediate EMI reminder for one installment
router.post('/send-installment/:id', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const inst = await prisma.emiInstallment.findUnique({
      where: { id: String(req.params.id) },
      include: { emiPlan: { include: { purchase: { include: { customer: true } } } } },
    });
    if (!inst) return res.status(404).json({ error: 'Installment not found' });
    if (inst.status === 'PAID') return res.status(400).json({ error: 'Installment already paid' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(inst.dueDate);
    due.setHours(0, 0, 0, 0);

    let type: ReminderType = 'BEFORE_DUE';
    let template = 'emi_reminder_before_due';
    if (due.getTime() === today.getTime()) {
      type = 'DUE_TODAY';
      template = 'emi_reminder_due_today';
    } else if (due.getTime() < today.getTime()) {
      type = 'OVERDUE';
      template = 'emi_reminder_overdue';
    }

    const c = inst.emiPlan.purchase.customer;
    const msgId = await sendEmiReminder(c.mobile, template, [
      c.name,
      inst.emiPlan.purchase.modelName || inst.emiPlan.purchase.subCategory || 'Product',
      inst.amount.toString(),
      inst.dueDate.toDateString(),
    ]);

    const idempotencyKey = `${inst.id}-${type}`;
    await prisma.reminderLog.upsert({
      where: { idempotencyKey },
      update: { whatsappMsgId: msgId, status: 'SENT' },
      create: { installmentId: inst.id, reminderType: type, whatsappMsgId: msgId, idempotencyKey },
    });

    await prisma.whatsAppMessageLog.create({
      data: {
        direction: 'OUTBOUND',
        mobile: c.mobile,
        customerName: c.name,
        templateName: template,
        automationSlug: type.toLowerCase(),
        messageBody: `EMI #${inst.installmentNo} (${inst.amount}) reminder sent`,
        whatsappMsgId: msgId,
        status: 'SENT',
      },
    });

    return res.json({ success: true, type, whatsappMsgId: msgId, to: c.mobile });
  } catch (e: any) {
    return res.status(400).json({
      error: explainMetaApiError(e),
      details: e.response?.data,
    });
  }
});

// List WhatsApp reminder logs for EMI Reminders page
router.get('/logs', auth, async (_req, res) => {
  const logs = await prisma.reminderLog.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 100,
    include: {
      installment: {
        include: {
          emiPlan: {
            include: {
              purchase: {
                include: { customer: true },
              },
            },
          },
        },
      },
    },
  });
  return res.json(logs);
});

// Self-hosted templates list (DB-backed, optionally auto-synced with Meta)
router.get('/templates', auth, async (req, res) => {
  await ensureSeededTemplatesAndAutomations();
  let metaError: string | null = null;
  if (req.query.sync !== 'false') {
    try {
      await syncTemplatesFromMeta();
    } catch (e: any) {
      metaError = explainMetaApiError(e);
    }
  }
  const templates = await prisma.whatsAppTemplate.findMany({
    orderBy: [{ module: 'asc' }, { name: 'asc' }],
  });
  return res.json({ templates, metaError });
});

// Create & validate custom self-hosted template (wacrm rules) + optional Meta submission
router.post('/templates', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const { submitNow = false, ...input } = req.body;
    const saved = await createCustomTemplate(input, Boolean(submitNow));
    return res.json({ success: true, template: saved });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// Sync template statuses & quality scores from Meta into local PostgreSQL
router.post('/templates/sync', auth, roleCheck('OWNER', 'MANAGER'), async (_req, res) => {
  try {
    const templates = await syncTemplatesFromMeta();
    return res.json({ success: true, count: templates.length, templates });
  } catch (e: any) {
    return res.status(e.response?.status || 400).json({
      error: explainMetaApiError(e),
    });
  }
});

// Submit a single self-hosted template to Meta for review
router.post('/templates/:id/submit', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const updated = await submitStoredTemplateToMeta(String(req.params.id));
    return res.json({ success: true, template: updated });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// Submit all ERP templates to Meta and sync local DB
router.post('/templates/submit-all', auth, roleCheck('OWNER', 'MANAGER'), async (_req, res) => {
  try {
    await ensureSeededTemplatesAndAutomations();
    const result = await submitAllErpTemplates();
    await syncTemplatesFromMeta().catch(() => {});
    return res.json({ success: true, ...result });
  } catch (e: any) {
    return res.status(e.response?.status || 400).json({
      error: explainMetaApiError(e),
      details: e.response?.data,
    });
  }
});

// Send all Meta-APPROVED ERP templates to a test mobile number
router.post('/test-active', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const { mobile } = req.body as { mobile?: string };
    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({ error: 'Valid 10-digit mobile number is required' });
    }
    const result = await testActiveErpTemplates(mobile);
    return res.json({ success: true, ...result });
  } catch (e: any) {
    return res.status(e.response?.status || 400).json({
      error: explainMetaApiError(e),
      details: e.response?.data,
    });
  }
});

// Send freeform WhatsApp message inside 24-hour customer window
router.post('/send-text', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const mobile = String(req.body?.mobile || '').replace(/\D/g, '').slice(-10);
    const message = String(req.body?.message || '').trim();
    if (!/^\d{10}$/.test(mobile)) {
      return res.status(400).json({ error: 'Valid 10-digit mobile number is required' });
    }
    if (!message) {
      return res.status(400).json({ error: 'Message text is required' });
    }
    let whatsappMsgId: string | null = null;
    try {
      whatsappMsgId = await sendFreeformText(mobile, message);
    } catch (e: any) {
      return res.status(400).json({ error: explainMetaApiError(e), details: e.response?.data });
    }
    const logged = await prisma.whatsAppMessageLog.create({
      data: {
        direction: 'OUTBOUND',
        mobile,
        customerName: req.body?.customerName || null,
        automationSlug: 'manual_chat_reply',
        messageBody: message,
        whatsappMsgId,
        status: 'SENT',
      },
    });
    return res.json({ success: true, message: logged, whatsappMsgId });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// Send any ERP WhatsApp template manually or for testing
router.post('/send-template', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const { mobile, templateName, params = [], languageCode } = req.body as {
      mobile?: string;
      templateName?: string;
      params?: string[];
      languageCode?: string;
    };
    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({ error: 'Valid 10-digit mobile number is required' });
    }
    if (!templateName) {
      return res.status(400).json({ error: 'templateName is required' });
    }
    const whatsappMsgId = await sendErpTemplate(mobile, templateName, params, languageCode);
    await prisma.whatsAppMessageLog.create({
      data: {
        direction: 'OUTBOUND',
        mobile,
        templateName,
        automationSlug: 'manual_template',
        messageBody: `${templateName} (${params.join(', ')})`,
        whatsappMsgId,
        status: 'SENT',
      },
    });
    return res.json({ success: true, whatsappMsgId, templateName, to: mobile });
  } catch (e: any) {
    return res.status(400).json({
      error: explainMetaApiError(e),
      details: e.response?.data,
    });
  }
});

// Self-hosted Automation Rules CRUD + Inbound Simulation
router.get('/automations', auth, async (_req, res) => {
  await ensureSeededTemplatesAndAutomations();
  const rules = await prisma.whatsAppAutomationRule.findMany({ orderBy: { createdAt: 'asc' } });
  return res.json(rules);
});

router.patch('/automations/:id', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const b = req.body;
    const updated = await prisma.whatsAppAutomationRule.update({
      where: { id: String(req.params.id) },
      data: {
        ...(b.isActive !== undefined ? { isActive: Boolean(b.isActive) } : {}),
        ...(b.keywords !== undefined ? { keywords: b.keywords || null } : {}),
        ...(b.timeWindow !== undefined ? { timeWindow: b.timeWindow || null } : {}),
        ...(b.templateName !== undefined ? { templateName: b.templateName || null } : {}),
        ...(b.replyText !== undefined ? { replyText: b.replyText || null } : {}),
      },
    });
    return res.json(updated);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.post('/automations/simulate-inbound', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const { mobile, text, sendViaMeta = false } = req.body as {
      mobile?: string;
      text?: string;
      sendViaMeta?: boolean;
    };
    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({ error: 'Valid 10-digit mobile number is required' });
    }
    if (!text?.trim()) {
      return res.status(400).json({ error: 'Inbound message text is required' });
    }
    const result = await runInboundAutomation({
      mobile,
      text: text.trim(),
      sendViaMeta: Boolean(sendViaMeta),
    });
    return res.json(result);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// Self-hosted Broadcast Campaign
router.post('/broadcast', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const { templateName, audience, customMobiles, paramsOverride } = req.body;
    if (!templateName) return res.status(400).json({ error: 'templateName is required' });
    const result = await runBroadcastCampaign({
      templateName,
      audience,
      customMobiles,
      paramsOverride,
    });
    return res.json({ success: true, ...result });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// Unified Self-Hosted Inbound & Outbound Message Log Feed
router.get('/messages', auth, async (_req, res) => {
  const messages = await prisma.whatsAppMessageLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return res.json(messages);
});

export default router;
