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
  resolveBroadcastAudience,
  runBroadcastCampaign,
  runInboundAutomation,
  submitStoredTemplateToMeta,
  syncTemplatesFromMeta,
  verifyMetaWebhookSignatureIfConfigured,
} from '../services/whatsappAutomationService';
import { explainMetaApiError } from '../services/wacrmValidators';
import { dispatchBroadcastCampaign } from '../jobs/broadcastJob';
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

// Self-hosted Broadcast Campaign (Legacy sync endpoint)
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

// Upload Offer Poster Image -> stored in PostgreSQL & served publicly for Meta Cloud API
router.post('/media/upload', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const { filename = 'offer-poster.jpg', mimeType = 'image/jpeg', dataBase64 } = req.body as {
      filename?: string;
      mimeType?: string;
      dataBase64?: string;
    };
    const allowed = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
    const normalizedMime = mimeType === 'image/jpg' ? 'image/jpeg' : String(mimeType).toLowerCase();
    if (!allowed.has(normalizedMime)) {
      return res.status(400).json({ error: 'Only JPG, PNG, or WEBP poster images are supported.' });
    }
    if (!dataBase64) {
      return res.status(400).json({ error: 'Image file data is required.' });
    }
    const cleanBase64 = String(dataBase64).replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (!buffer.length || buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'Poster image must be between 1 KB and 5 MB.' });
    }

    const media = await prisma.broadcastMedia.create({
      data: {
        filename: String(filename).slice(0, 120),
        mimeType: normalizedMime,
        data: buffer,
        sizeBytes: buffer.length,
        createdBy: req.user?.id || null,
      },
    });

    const ext = normalizedMime === 'image/png' ? '.png' : normalizedMime === 'image/webp' ? '.webp' : '.jpg';
    const configuredBase = (process.env.PUBLIC_API_URL || '').trim().replace(/\/$/, '');
    const requestBase = `${req.protocol}://${req.get('host')}`;
    const baseUrl = configuredBase || requestBase;
    const publicUrl = `${baseUrl}/api/whatsapp/media/${media.id}${ext}`;

    return res.json({
      id: media.id,
      url: publicUrl,
      filename: media.filename,
      mimeType: media.mimeType,
      sizeBytes: media.sizeBytes,
    });
  } catch (e: any) {
    return res.status(400).json({ error: e.message || 'Failed to upload poster' });
  }
});

// Public image streaming endpoint so Meta WhatsApp servers and previews can fetch offer posters
router.get('/media/:id', async (req, res) => {
  try {
    const cleanId = String(req.params.id || '').replace(/\.(jpg|jpeg|png|webp)$/i, '');
    const media = await prisma.broadcastMedia.findUnique({ where: { id: cleanId } });
    if (!media) return res.status(404).send('Image not found');
    res.setHeader('Content-Type', media.mimeType);
    res.setHeader('Content-Length', String(media.sizeBytes));
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    return res.send(Buffer.from(media.data));
  } catch {
    return res.status(404).send('Image not found');
  }
});

// Live audience counts (deduplicated & opt-in filtered) for Broadcast Campaign builder
router.get('/audience-counts', auth, roleCheck('OWNER', 'MANAGER'), async (_req, res) => {
  try {
    const keys = [
      'ALL_CUSTOMERS',
      'MOBILE',
      'HOME_APPLIANCE',
      'FURNITURE',
      'EMI_ACTIVE',
      'LAST_6_MONTHS',
      'INACTIVE_90D',
      'OVERDUE_EMI',
      'DUE_TODAY',
    ] as const;

    const results = await Promise.all(keys.map((k) => resolveBroadcastAudience(k)));
    const counts: Record<string, number> = {};
    keys.forEach((k, i) => {
      counts[k] = results[i].length;
    });
    const optedOutCount = await prisma.customer.count({ where: { whatsappOptIn: false } });
    return res.json({ counts, optedOutCount, estimatedCostPerMsg: 0.88 });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

// List Broadcast Campaigns (with persisted live progress counts)
router.get('/campaigns', auth, async (_req, res) => {
  const campaigns = await prisma.broadcastCampaign.findMany({
    orderBy: { createdAt: 'desc' },
    take: 25,
  });
  return res.json(campaigns);
});

// Single Campaign detail & recipient delivery statuses
router.get('/campaigns/:id', auth, async (req, res) => {
  const campaign = await prisma.broadcastCampaign.findUnique({
    where: { id: String(req.params.id) },
    include: {
      recipients: {
        orderBy: { updatedAt: 'desc' },
        take: 200,
      },
    },
  });
  if (!campaign) return res.status(404).json({ error: 'Campaign not found' });
  return res.json(campaign);
});

// 1-Click Queued Offer Broadcast Campaign Launch
router.post('/campaigns', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    await ensureSeededTemplatesAndAutomations();
    const {
      title,
      templateName,
      language,
      imageUrl,
      audienceType = 'ALL_CUSTOMERS',
      customMobiles = [],
      scheduledAt,
      allowUnapproved = false,
    } = req.body as {
      title?: string;
      templateName?: string;
      language?: string;
      imageUrl?: string;
      audienceType?: string;
      customMobiles?: string[];
      scheduledAt?: string | null;
      allowUnapproved?: boolean;
    };

    if (!templateName) return res.status(400).json({ error: 'Please select an approved WhatsApp template.' });

    const tpl = language
      ? await prisma.whatsAppTemplate.findUnique({
          where: { name_language: { name: templateName, language } },
        })
      : await prisma.whatsAppTemplate.findFirst({ where: { name: templateName } });

    if (!tpl) {
      return res.status(404).json({ error: `Template "${templateName}" not found.` });
    }
    if (tpl.metaStatus !== 'APPROVED' && !allowUnapproved) {
      return res.status(400).json({
        error: `Template "${tpl.name}" is currently "${tpl.metaStatus}". Sync from Meta after approval before broadcasting, or test with verified numbers.`,
      });
    }

    const cleanImageUrl = (imageUrl || '').trim() || null;
    if (tpl.headerFormat === 'IMAGE' && (!cleanImageUrl || !/^https?:\/\//i.test(cleanImageUrl))) {
      return res.status(400).json({
        error: 'Upload an Offer Poster image or enter a valid public HTTPS image URL for this template.',
      });
    }

    const targets = await resolveBroadcastAudience(audienceType, customMobiles);
    if (targets.length === 0) {
      return res.status(400).json({
        error: 'No opted-in customers found in the selected audience (or customers have replied STOP).',
      });
    }

    let parsedSchedule: Date | null = null;
    if (scheduledAt) {
      const d = new Date(scheduledAt);
      if (Number.isNaN(d.getTime())) {
        return res.status(400).json({ error: 'Invalid schedule date/time.' });
      }
      if (d.getTime() > Date.now() + 15000) {
        parsedSchedule = d;
      }
    }

    const estimatedCost = Number((targets.length * 0.88).toFixed(2));
    const campaign = await prisma.broadcastCampaign.create({
      data: {
        title: title?.trim() || `${tpl.title} — ${new Date().toLocaleDateString('en-IN')}`,
        templateName: tpl.name,
        language: tpl.language,
        imageUrl: cleanImageUrl,
        audienceType: String(audienceType).toUpperCase(),
        totalCount: targets.length,
        estimatedCost,
        status: parsedSchedule ? 'SCHEDULED' : 'SENDING',
        scheduledAt: parsedSchedule,
        startedAt: parsedSchedule ? null : new Date(),
        createdBy: req.user?.id || null,
      },
    });

    await prisma.broadcastRecipient.createMany({
      data: targets.map((t) => ({
        campaignId: campaign.id,
        customerId: t.customerId || null,
        customerName: t.name,
        mobile: t.mobile,
        status: 'PENDING',
      })),
      skipDuplicates: true,
    });

    const dispatch = await dispatchBroadcastCampaign(campaign.id, parsedSchedule);
    return res.json({
      success: true,
      campaignId: campaign.id,
      total: targets.length,
      estimatedCost,
      dispatchMode: dispatch.mode,
      campaign,
    });
  } catch (e: any) {
    return res.status(400).json({ error: e.message || 'Failed to start campaign' });
  }
});

// Retry failed recipients in a campaign
router.post('/campaigns/:id/retry-failed', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const campaign = await prisma.broadcastCampaign.findUnique({ where: { id: String(req.params.id) } });
    if (!campaign) return res.status(404).json({ error: 'Campaign not found' });

    const reset = await prisma.broadcastRecipient.updateMany({
      where: { campaignId: campaign.id, status: 'FAILED' },
      data: { status: 'PENDING', error: null },
    });
    if (reset.count === 0) {
      return res.status(400).json({ error: 'No failed recipients to retry in this campaign.' });
    }

    await prisma.broadcastCampaign.update({
      where: { id: campaign.id },
      data: { status: 'SENDING', completedAt: null },
    });
    const dispatch = await dispatchBroadcastCampaign(campaign.id, null);
    return res.json({ success: true, retriedCount: reset.count, dispatchMode: dispatch.mode });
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
