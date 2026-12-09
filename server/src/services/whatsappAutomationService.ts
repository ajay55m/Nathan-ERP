import crypto from 'node:crypto';
import axios from 'axios';
import prisma from '../config/prisma';
import { ERP_WHATSAPP_TEMPLATES } from '../config/whatsappTemplates';
import {
  CustomTemplateInput,
  buildMetaCreateComponents,
  explainMetaApiError,
  extractTemplateVariables,
  normalizeMetaTemplateStatus,
  validateTemplateInput,
} from './wacrmValidators';
import {
  getGraphBase,
  getMetaCredentials,
  listMetaTemplates,
  renderTemplatePreview,
  sendErpTemplate,
  sendFreeformText,
} from './whatsappService';

export const DEFAULT_AUTOMATION_RULES = [
  {
    slug: 'emi_before_due_5d',
    name: 'Upcoming EMI Reminder (5 Days Before)',
    description: 'Daily 9:00 AM automated reminder before installment due date.',
    triggerType: 'BEFORE_DUE',
    keywords: null,
    timeWindow: '09:00',
    templateName: 'emi_reminder_before_due',
    replyText: null,
    isActive: true,
  },
  {
    slug: 'emi_due_today',
    name: 'EMI Due Today Alert',
    description: 'Automated morning alert on the exact EMI due date.',
    triggerType: 'DUE_TODAY',
    keywords: null,
    timeWindow: '09:00',
    templateName: 'emi_reminder_due_today',
    replyText: null,
    isActive: true,
  },
  {
    slug: 'emi_overdue_alert',
    name: 'Overdue EMI Follow-up',
    description: 'Automated Tamil follow-up alert when an installment passes due date.',
    triggerType: 'OVERDUE',
    keywords: null,
    timeWindow: '09:00',
    templateName: 'emi_reminder_overdue',
    replyText: null,
    isActive: true,
  },
  {
    slug: 'customer_visit_welcome',
    name: 'Showroom Visit Welcome',
    description: 'Auto-welcome when a new customer profile is registered at the showroom.',
    triggerType: 'NEW_CUSTOMER_VISIT',
    keywords: null,
    timeWindow: null,
    templateName: 'nathan_customer_visit_welcome',
    replyText: null,
    isActive: true,
  },
  {
    slug: 'pos_purchase_receipt',
    name: 'POS Purchase Confirmation',
    description: 'Auto-send GST POS purchase confirmation upon billing.',
    triggerType: 'POS_SALE_CREATED',
    keywords: null,
    timeWindow: null,
    templateName: 'nathan_pos_purchase_receipt',
    replyText: null,
    isActive: true,
  },
  {
    slug: 'inbound_emi_balance_keyword',
    name: 'Inbound Keyword: Live EMI Balance Reply',
    description:
      'Self-hosted auto-reply when a customer messages EMI, DUE, BALANCE, or STATUS on WhatsApp.',
    triggerType: 'INBOUND_KEYWORD',
    keywords: 'emi,due,balance,status,payment,installment',
    timeWindow: null,
    templateName: 'emi_reminder_before_due',
    replyText:
      'Hello {{name}}, thank you for contacting Nathan & Co. Please share your registered 10-digit mobile number or Bill No for instant EMI details.',
    isActive: true,
  },
  {
    slug: 'inbound_product_enquiry_keyword',
    name: 'Inbound Keyword: Showroom Product & EMI Enquiry',
    description: 'Replies automatically to product, price, loan, or showroom enquiry keywords.',
    triggerType: 'INBOUND_KEYWORD',
    keywords: 'price,offer,mobile,tv,fridge,ac,sofa,furniture,loan,shop,address',
    timeWindow: null,
    templateName: 'nathan_store_visit_enquiry',
    replyText:
      'Hello {{name}}, welcome to Nathan & Co (Mobiles, Home Appliances & GP Furnitures)! Easy 0% & low-interest EMI options are available. Our sales executive will assist you shortly.',
    isActive: true,
  },
  {
    slug: 'inbound_welcome_first_message',
    name: 'First Inbound Greeting (wacrm starter)',
    description: 'Sends a showroom welcome greeting the first time a customer messages on WhatsApp.',
    triggerType: 'FIRST_INBOUND_MESSAGE',
    keywords: null,
    timeWindow: null,
    templateName: 'nathan_customer_visit_welcome',
    replyText:
      'வணக்கம் {{name}}! Welcome to Nathan & Co (Mobile • Home Appliances • GP Furnitures). Reply EMI to check your installment balance or PRICE for product enquiries.',
    isActive: true,
  },
  {
    slug: 'out_of_office_after_hours',
    name: 'After-Hours Auto-Reply (wacrm starter)',
    description: 'Replies outside showroom hours (21:30–09:00 IST) that staff will respond next morning.',
    triggerType: 'OUT_OF_OFFICE',
    keywords: null,
    timeWindow: '21:30-09:00',
    templateName: null,
    replyText:
      'Hello {{name}}, thank you for messaging Nathan & Co! Our showroom hours are 9:00 AM – 9:30 PM IST. We have logged your message and will reply first thing tomorrow.',
    isActive: false,
  },
];

let seededOnce = false;

export async function ensureSeededTemplatesAndAutomations(force = false) {
  if (seededOnce && !force) return;

  for (const tpl of ERP_WHATSAPP_TEMPLATES) {
    await prisma.whatsAppTemplate.upsert({
      where: { name_language: { name: tpl.name, language: tpl.language } },
      update: {},
      create: {
        name: tpl.name,
        language: tpl.language,
        category: tpl.category,
        module: tpl.module,
        title: tpl.title,
        description: tpl.description,
        headerFormat: tpl.headerFormat || 'TEXT',
        headerText: tpl.headerText,
        bodyText: tpl.bodyText,
        footerText: tpl.footerText,
        variables: tpl.variables,
        exampleValues: tpl.exampleValues,
      },
    });
  }

  for (const rule of DEFAULT_AUTOMATION_RULES) {
    await prisma.whatsAppAutomationRule.upsert({
      where: { slug: rule.slug },
      update: {},
      create: rule,
    });
  }

  seededOnce = true;
}

export async function syncTemplatesFromMeta() {
  await ensureSeededTemplatesAndAutomations();
  const metaList = await listMetaTemplates();
  const now = new Date();

  for (const m of metaList) {
    const status = normalizeMetaTemplateStatus(m.status);
    const headerComp = (m.components || []).find((c) => String(c.type).toUpperCase() === 'HEADER');
    const bodyComp = (m.components || []).find((c) => String(c.type).toUpperCase() === 'BODY');
    const footerComp = (m.components || []).find((c) => String(c.type).toUpperCase() === 'FOOTER');
    const buttonsComp = (m.components || []).find((c) => String(c.type).toUpperCase() === 'BUTTONS');
    const detectedHeaderFormat = headerComp
      ? String(headerComp.format || 'TEXT').toUpperCase()
      : undefined;
    const detectedBody = bodyComp?.text ? String(bodyComp.text) : undefined;
    const detectedFooter = footerComp?.text ? String(footerComp.text) : undefined;
    const detectedVars = detectedBody ? extractTemplateVariables(detectedBody) : undefined;

    const existing = await prisma.whatsAppTemplate.findUnique({
      where: { name_language: { name: m.name, language: m.language } },
    });

    if (existing) {
      await prisma.whatsAppTemplate.update({
        where: { id: existing.id },
        data: {
          metaId: m.id,
          metaStatus: status,
          ...(detectedHeaderFormat ? { headerFormat: detectedHeaderFormat } : {}),
          ...(detectedBody ? { bodyText: detectedBody } : {}),
          ...(detectedFooter ? { footerText: detectedFooter } : {}),
          ...(buttonsComp?.buttons ? { buttons: buttonsComp.buttons } : {}),
          ...(detectedVars ? { variables: detectedVars } : {}),
          rejectedReason: m.rejected_reason && m.rejected_reason !== 'NONE' ? m.rejected_reason : null,
          syncedAt: now,
        },
      });
    } else {
      const bodyStr = detectedBody || '(Imported from Meta)';
      const varKeys = detectedVars || [];
      await prisma.whatsAppTemplate.create({
        data: {
          name: m.name,
          language: m.language,
          category: String(m.category || 'UTILITY').toUpperCase(),
          module: String(m.category || '').toUpperCase() === 'MARKETING' ? 'Offers & Broadcast' : 'Meta Synced',
          title: m.name.replace(/_/g, ' '),
          description: 'Imported from Meta WhatsApp Manager',
          headerFormat: detectedHeaderFormat || 'NONE',
          headerText: headerComp?.text || (detectedHeaderFormat === 'IMAGE' ? '[Offer Poster Image]' : null),
          bodyText: bodyStr,
          footerText: detectedFooter || null,
          buttons: buttonsComp?.buttons || undefined,
          variables: varKeys,
          exampleValues: varKeys.map((_, idx) => (idx === 0 ? 'Customer' : `Sample ${idx + 1}`)),
          metaId: m.id,
          metaStatus: status,
          rejectedReason: m.rejected_reason && m.rejected_reason !== 'NONE' ? m.rejected_reason : null,
          syncedAt: now,
        },
      });
    }
  }

  return prisma.whatsAppTemplate.findMany({ orderBy: [{ module: 'asc' }, { name: 'asc' }] });
}

export async function submitStoredTemplateToMeta(templateId: string) {
  const tpl = await prisma.whatsAppTemplate.findUnique({ where: { id: templateId } });
  if (!tpl) throw new Error('Template not found');

  const { token, wabaId } = getMetaCredentials();
  if (!wabaId) throw new Error('META_WABA_ID is missing in server/.env');

  const payload = {
    name: tpl.name,
    language: tpl.language,
    category: tpl.category,
    components: buildMetaCreateComponents({
      headerText: tpl.headerText,
      bodyText: tpl.bodyText,
      footerText: tpl.footerText,
      buttons: Array.isArray(tpl.buttons) ? (tpl.buttons as any) : null,
      exampleValues: Array.isArray(tpl.exampleValues) ? (tpl.exampleValues as string[]) : [],
    }),
  };

  try {
    const res = await axios.post(`${getGraphBase()}/${wabaId}/message_templates`, payload, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return prisma.whatsAppTemplate.update({
      where: { id: tpl.id },
      data: {
        metaId: res.data?.id || tpl.metaId,
        metaStatus: normalizeMetaTemplateStatus(res.data?.status || 'PENDING'),
        rejectedReason: null,
        syncedAt: new Date(),
      },
    });
  } catch (err: any) {
    throw new Error(explainMetaApiError(err));
  }
}

export async function createCustomTemplate(input: CustomTemplateInput, submitNow = false) {
  await ensureSeededTemplatesAndAutomations();
  const { variableKeys, normalizedCategory } = validateTemplateInput(input);

  const created = await prisma.whatsAppTemplate.upsert({
    where: {
      name_language: {
        name: input.name.trim(),
        language: (input.language || 'en').trim(),
      },
    },
    update: {
      category: normalizedCategory,
      module: input.module?.trim() || 'Custom Automation',
      title: input.title.trim(),
      description: input.description?.trim() || null,
      headerText: input.headerText?.trim() || null,
      bodyText: input.bodyText.trim(),
      footerText: input.footerText?.trim() || null,
      buttons: (input.buttons || []) as any,
      variables: (input.variables && input.variables.length ? input.variables : variableKeys) as any,
      exampleValues: (input.exampleValues || []) as any,
    },
    create: {
      name: input.name.trim(),
      language: (input.language || 'en').trim(),
      category: normalizedCategory,
      module: input.module?.trim() || 'Custom Automation',
      title: input.title.trim(),
      description: input.description?.trim() || null,
      headerText: input.headerText?.trim() || null,
      bodyText: input.bodyText.trim(),
      footerText: input.footerText?.trim() || null,
      buttons: (input.buttons || []) as any,
      variables: (input.variables && input.variables.length ? input.variables : variableKeys) as any,
      exampleValues: (input.exampleValues || []) as any,
      metaStatus: 'NOT_SUBMITTED',
    },
  });

  if (submitNow) {
    return submitStoredTemplateToMeta(created.id);
  }
  return created;
}

export type BroadcastAudience =
  | 'ALL_CUSTOMERS'
  | 'MOBILE'
  | 'HOME_APPLIANCE'
  | 'FURNITURE'
  | 'EMI_ACTIVE'
  | 'ACTIVE_EMI'
  | 'OVERDUE_EMI'
  | 'DUE_TODAY'
  | 'LAST_6_MONTHS'
  | 'INACTIVE_90D'
  | 'CUSTOM_MOBILES';

export interface TargetRecipient {
  customerId?: string | null;
  mobile: string;
  name: string;
  code?: string | null;
  city?: string | null;
  product?: string;
  amount?: string;
  dueDate?: string;
}

export async function resolveBroadcastAudience(
  audience: BroadcastAudience | string,
  customMobiles?: string[]
): Promise<TargetRecipient[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const sixMonthsAgo = new Date(today);
  sixMonthsAgo.setDate(sixMonthsAgo.getDate() - 180);
  const ninetyDaysAgo = new Date(today);
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  const recipientMap = new Map<string, TargetRecipient>();
  const aud = String(audience || 'ALL_CUSTOMERS').toUpperCase();

  if (aud === 'CUSTOM_MOBILES') {
    const cleanMobiles = (customMobiles || [])
      .map((raw) => String(raw).replace(/\D/g, '').slice(-10))
      .filter((m) => /^\d{10}$/.test(m));
    const matchedCustomers = cleanMobiles.length
      ? await prisma.customer.findMany({
          where: { mobile: { in: cleanMobiles } },
          select: { id: true, mobile: true, name: true, code: true, city: true },
        })
      : [];
    const byMob = new Map(matchedCustomers.map((c) => [c.mobile, c]));
    for (const m of cleanMobiles) {
      const c = byMob.get(m);
      recipientMap.set(m, {
        customerId: c?.id || null,
        mobile: m,
        name: c?.name || 'Customer',
        code: c?.code,
        city: c?.city,
      });
    }
    return [...recipientMap.values()];
  }

  if (aud === 'OVERDUE_EMI' || aud === 'DUE_TODAY' || aud === 'ACTIVE_EMI' || aud === 'EMI_ACTIVE') {
    const instWhere: any = {
      status: 'PENDING',
      emiPlan: { purchase: { customer: { whatsappOptIn: true } } },
    };
    if (aud === 'OVERDUE_EMI') instWhere.dueDate = { lt: today };
    else if (aud === 'DUE_TODAY') instWhere.dueDate = { gte: today, lt: tomorrow };

    const installments = await prisma.emiInstallment.findMany({
      where: instWhere,
      orderBy: { dueDate: 'asc' },
      include: { emiPlan: { include: { purchase: { include: { customer: true } } } } },
    });

    for (const inst of installments) {
      const c = inst.emiPlan.purchase.customer;
      if (/^\d{10}$/.test(c.mobile) && !recipientMap.has(c.mobile)) {
        recipientMap.set(c.mobile, {
          customerId: c.id,
          mobile: c.mobile,
          name: c.name,
          code: c.code,
          city: c.city,
          product: inst.emiPlan.purchase.modelName || inst.emiPlan.purchase.category || 'Product',
          amount: inst.amount.toString(),
          dueDate: inst.dueDate.toDateString(),
        });
      }
    }
    return [...recipientMap.values()];
  }

  const baseWhere: any = { whatsappOptIn: true, status: { not: 'Inactive' } };
  if (aud === 'MOBILE' || aud === 'HOME_APPLIANCE' || aud === 'FURNITURE') {
    baseWhere.purchases = { some: { category: aud } };
  } else if (aud === 'LAST_6_MONTHS') {
    baseWhere.purchases = { some: { buyingDate: { gte: sixMonthsAgo } } };
  } else if (aud === 'INACTIVE_90D') {
    baseWhere.purchases = { none: { buyingDate: { gte: ninetyDaysAgo } } };
  }

  const customers = await prisma.customer.findMany({
    where: baseWhere,
    include: { purchases: { take: 1, orderBy: { buyingDate: 'desc' } } },
  });

  for (const c of customers) {
    if (/^\d{10}$/.test(c.mobile) && !recipientMap.has(c.mobile)) {
      recipientMap.set(c.mobile, {
        customerId: c.id,
        mobile: c.mobile,
        name: c.name,
        code: c.code,
        city: c.city,
        product: c.purchases[0]?.modelName || c.purchases[0]?.category || 'Products',
      });
    }
  }

  return [...recipientMap.values()];
}

export async function syncBroadcastCampaignCounters(campaignId: string) {
  const grouped = await prisma.broadcastRecipient.groupBy({
    by: ['status'],
    where: { campaignId },
    _count: { _all: true },
  });
  const countOf = (st: string) => grouped.find((g) => g.status === st)?._count._all || 0;
  const pending = countOf('PENDING');
  const failed = countOf('FAILED');
  const sentOnly = countOf('SENT');
  const deliveredOnly = countOf('DELIVERED');
  const read = countOf('READ');
  const sentCount = sentOnly + deliveredOnly + read;
  const deliveredCount = deliveredOnly + read;
  const totalCount = pending + failed + sentOnly + deliveredOnly + read;

  const current = await prisma.broadcastCampaign.findUnique({
    where: { id: campaignId },
    select: { status: true },
  });
  let nextStatus = current?.status || 'SENDING';
  if (totalCount > 0 && pending === 0 && ['SENDING', 'SCHEDULED'].includes(nextStatus)) {
    nextStatus = failed === totalCount ? 'FAILED' : 'COMPLETED';
  }

  return prisma.broadcastCampaign.update({
    where: { id: campaignId },
    data: {
      totalCount,
      sentCount,
      deliveredCount,
      readCount: read,
      failedCount: failed,
      status: nextStatus,
      ...(nextStatus === 'COMPLETED' || nextStatus === 'FAILED' ? { completedAt: new Date() } : {}),
    },
  });
}

export async function runBroadcastCampaign(input: {
  templateName: string;
  audience: BroadcastAudience;
  customMobiles?: string[];
  paramsOverride?: string[];
}) {
  await ensureSeededTemplatesAndAutomations();
  const tpl = await prisma.whatsAppTemplate.findFirst({
    where: { name: input.templateName },
  });
  if (!tpl) throw new Error(`Template "${input.templateName}" not found`);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const targets = await resolveBroadcastAudience(input.audience, input.customMobiles);
  const exampleVals = Array.isArray(tpl.exampleValues) ? (tpl.exampleValues as string[]) : [];
  const varCount = Array.isArray(tpl.variables) ? tpl.variables.length : exampleVals.length;
  const results: Array<{ mobile: string; name: string; sent: boolean; whatsappMsgId?: string; error?: string }> = [];

  for (const r of targets) {
    let params = input.paramsOverride?.length ? [...input.paramsOverride] : [...exampleVals];
    if (!input.paramsOverride?.length && varCount > 0) {
      if (tpl.name.startsWith('emi_reminder_')) {
        params = [
          r.name,
          r.product || exampleVals[1] || 'Product',
          r.amount || exampleVals[2] || '0',
          r.dueDate || exampleVals[3] || today.toDateString(),
        ];
      } else {
        params[0] = r.name || params[0];
        if (tpl.name === 'nathan_customer_visit_welcome' && params.length >= 3) {
          params[1] = r.code || params[1];
          params[2] = r.city || params[2];
        }
      }
    }
    params = params.slice(0, varCount);

    const renderedBody = renderTemplatePreview(
      {
        name: tpl.name,
        module: tpl.module as any,
        title: tpl.title,
        description: tpl.description || '',
        language: (tpl.language as any) || 'en',
        category: (tpl.category as any) || 'UTILITY',
        headerText: tpl.headerText || '',
        bodyText: tpl.bodyText,
        footerText: tpl.footerText || '',
        variables: (tpl.variables as string[]) || [],
        exampleValues: exampleVals,
      },
      params
    );

    try {
      const msgId = await sendErpTemplate(r.mobile, tpl.name, params, tpl.language);
      await prisma.whatsAppMessageLog.create({
        data: {
          direction: 'OUTBOUND',
          mobile: r.mobile,
          customerName: r.name,
          templateName: tpl.name,
          automationSlug: 'broadcast',
          messageBody: renderedBody,
          whatsappMsgId: msgId,
          status: 'SENT',
        },
      });
      results.push({ mobile: r.mobile, name: r.name, sent: true, whatsappMsgId: msgId });
    } catch (err: any) {
      const msg = explainMetaApiError(err);
      await prisma.whatsAppMessageLog.create({
        data: {
          direction: 'OUTBOUND',
          mobile: r.mobile,
          customerName: r.name,
          templateName: tpl.name,
          automationSlug: 'broadcast',
          messageBody: renderedBody,
          status: 'FAILED',
          errorDetail: msg,
        },
      });
      results.push({ mobile: r.mobile, name: r.name, sent: false, error: msg });
    }
  }

  return {
    templateName: tpl.name,
    audience: input.audience,
    totalTargets: targets.length,
    sentCount: results.filter((x) => x.sent).length,
    failedCount: results.filter((x) => !x.sent).length,
    results,
  };
}

function isWithinIstTimeWindow(windowStr: string | null | undefined): boolean {
  if (!windowStr || !windowStr.includes('-')) return false;
  const [startStr, endStr] = windowStr.split('-').map((s) => s.trim());
  const parseMin = (hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  };
  const start = parseMin(startStr);
  const end = parseMin(endStr);

  // Convert current UTC time to IST (+05:30)
  const nowUtc = new Date();
  const istMinutes = ((nowUtc.getUTCHours() * 60 + nowUtc.getUTCMinutes() + 330) % 1440 + 1440) % 1440;
  if (start <= end) return istMinutes >= start && istMinutes <= end;
  return istMinutes >= start || istMinutes <= end;
}

async function buildLiveCustomerEmiReply(mobile: string, fallbackName: string): Promise<string | null> {
  const customer = await prisma.customer.findUnique({
    where: { mobile },
    include: {
      purchases: {
        include: {
          emiPlan: {
            include: { installments: { orderBy: { dueDate: 'asc' } } },
          },
        },
      },
    },
  });
  if (!customer) return null;

  const pending = customer.purchases
    .flatMap((p) =>
      (p.emiPlan?.installments || [])
        .filter((i) => i.status !== 'PAID')
        .map((i) => ({ ...i, model: p.modelName || p.category, billNo: p.billNo }))
    )
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

  if (pending.length === 0) {
    return (
      `வணக்கம் ${customer.name || fallbackName}! All EMI installments on your Nathan & Co account are cleared (₹0 pending). நன்றி!`
    );
  }

  const totalPending = pending.reduce((sum, i) => sum + Number(i.amount), 0);
  const next = pending[0];
  return (
    `NATHAN & CO - LIVE EMI STATUS\n\n` +
    `வணக்கம் ${customer.name},\n` +
    `Product: ${next.model} (${next.billNo})\n` +
    `Next EMI #${next.installmentNo}: ₹${next.amount} on ${next.dueDate.toDateString()}\n` +
    `Pending Installments: ${pending.length} (Total ₹${totalPending})\n\n` +
    `நன்றி!`
  );
}

export async function runInboundAutomation(input: {
  mobile: string;
  text: string;
  senderName?: string;
  sendViaMeta?: boolean;
}) {
  await ensureSeededTemplatesAndAutomations();
  const cleanMobile = input.mobile.replace(/\D/g, '').slice(-10);
  if (!/^\d{10}$/.test(cleanMobile)) {
    throw new Error('Valid 10-digit customer mobile is required');
  }

  const priorInboundCount = await prisma.whatsAppMessageLog.count({
    where: { mobile: cleanMobile, direction: 'INBOUND' },
  });

  await prisma.whatsAppMessageLog.create({
    data: {
      direction: 'INBOUND',
      mobile: cleanMobile,
      customerName: input.senderName || null,
      messageBody: input.text,
      status: 'RECEIVED',
    },
  });

  const customer = await prisma.customer.findUnique({ where: { mobile: cleanMobile } });
  const displayName = customer?.name || input.senderName || 'Customer';
  const trimmedLower = input.text.trim().toLowerCase();
  const lower = trimmedLower;

  // Handle STOP / Unsubscribe opt-out replies immediately for Meta Marketing compliance
  const stopWords = ['stop', 'stop offers', 'unsubscribe', 'opt out', 'optout', 'நிறுத்து'];
  if (stopWords.some((w) => trimmedLower === w || trimmedLower.startsWith(`${w} `))) {
    await prisma.customer.updateMany({
      where: { mobile: cleanMobile },
      data: { whatsappOptIn: false },
    });
    const optOutReply =
      `Hello ${displayName}, you have been unsubscribed from Nathan & Co promotional offers on WhatsApp. You will still receive important EMI & service alerts. Reply START anytime to re-subscribe.`;
    let whatsappMsgId: string | undefined;
    let deliveryStatus: 'SENT' | 'FAILED' = 'SENT';
    let errorDetail: string | null = null;
    if (input.sendViaMeta !== false) {
      try {
        whatsappMsgId = await sendFreeformText(cleanMobile, optOutReply);
      } catch (err: any) {
        deliveryStatus = 'FAILED';
        errorDetail = explainMetaApiError(err);
      }
    }
    await prisma.whatsAppMessageLog.create({
      data: {
        direction: 'OUTBOUND',
        mobile: cleanMobile,
        customerName: displayName,
        automationSlug: 'whatsapp_stop_opt_out',
        messageBody: optOutReply,
        whatsappMsgId,
        status: deliveryStatus,
        errorDetail,
      },
    });
    return {
      matched: true,
      optedOut: true,
      ruleSlug: 'whatsapp_stop_opt_out',
      ruleName: 'Marketing Offer Opt-Out (STOP)',
      replySent: deliveryStatus === 'SENT',
      replyText: optOutReply,
      whatsappMsgId,
    };
  }

  if (['start', 'start offers', 'subscribe', 'optin'].includes(trimmedLower)) {
    await prisma.customer.updateMany({
      where: { mobile: cleanMobile },
      data: { whatsappOptIn: true },
    });
  }

  const rules = await prisma.whatsAppAutomationRule.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'asc' },
  });

  let matchedRule =
    rules.find((r) => r.triggerType === 'OUT_OF_OFFICE' && isWithinIstTimeWindow(r.timeWindow)) ||
    rules.find(
      (r) =>
        r.triggerType === 'INBOUND_KEYWORD' &&
        (r.keywords || '')
          .split(',')
          .map((k) => k.trim().toLowerCase())
          .filter(Boolean)
          .some((kw) => lower.includes(kw))
    ) ||
    (priorInboundCount === 0
      ? rules.find((r) => r.triggerType === 'FIRST_INBOUND_MESSAGE')
      : undefined);

  if (!matchedRule) {
    return { matched: false, replySent: false, replyText: null, ruleSlug: null };
  }

  let replyText = (matchedRule.replyText || '').replaceAll('{{name}}', displayName);
  if (matchedRule.slug === 'inbound_emi_balance_keyword') {
    const liveEmiReply = await buildLiveCustomerEmiReply(cleanMobile, displayName);
    if (liveEmiReply) replyText = liveEmiReply;
  }
  if (!replyText) {
    replyText = `Hello ${displayName}, thank you for contacting Nathan & Co.`;
  }

  let whatsappMsgId: string | undefined;
  let deliveryStatus: 'SENT' | 'FAILED' = 'SENT';
  let errorDetail: string | null = null;

  if (input.sendViaMeta !== false) {
    try {
      whatsappMsgId = await sendFreeformText(cleanMobile, replyText);
    } catch (err: any) {
      deliveryStatus = 'FAILED';
      errorDetail = explainMetaApiError(err);
    }
  }

  await prisma.whatsAppAutomationRule.update({
    where: { id: matchedRule.id },
    data: { runCount: { increment: 1 }, lastRunAt: new Date() },
  });

  await prisma.whatsAppMessageLog.create({
    data: {
      direction: 'OUTBOUND',
      mobile: cleanMobile,
      customerName: displayName,
      templateName: matchedRule.templateName,
      automationSlug: matchedRule.slug,
      messageBody: replyText,
      whatsappMsgId: whatsappMsgId || null,
      status: deliveryStatus,
      errorDetail,
    },
  });

  return {
    matched: true,
    ruleSlug: matchedRule.slug,
    ruleName: matchedRule.name,
    replySent: deliveryStatus === 'SENT',
    whatsappMsgId: whatsappMsgId || null,
    replyText,
    error: errorDetail,
  };
}

export function verifyMetaWebhookSignatureIfConfigured(
  rawBody: string | undefined,
  signatureHeader: string | undefined
): boolean {
  const rawSecrets = process.env.META_APP_SECRET?.trim();
  if (!rawSecrets) return true; // Optional in local dev when META_APP_SECRET is not set
  if (!rawBody || !signatureHeader || !signatureHeader.startsWith('sha256=')) return false;

  const secrets = rawSecrets
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  let matched = false;
  for (const secret of secrets) {
    const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    const a = Buffer.from(signatureHeader);
    const b = Buffer.from(expected);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      matched = true;
    }
  }
  return matched;
}

export async function handleMetaWebhookPayload(body: any) {
  const entries = Array.isArray(body?.entry) ? body.entry : [];
  for (const entry of entries) {
    const changes = Array.isArray(entry?.changes) ? entry.changes : [];
    for (const change of changes) {
      const field = String(change?.field || '');
      const value = change?.value || {};

      // 1. Template lifecycle webhooks (from wacrm template-webhook.ts)
      if (field === 'message_template_status_update') {
        const name = String(value.message_template_name || '');
        const lang = String(value.message_template_language || 'en');
        const nextStatus = normalizeMetaTemplateStatus(value.event);
        const reason = value.reason && value.reason !== 'NONE' ? String(value.reason) : null;
        if (name) {
          await prisma.whatsAppTemplate.updateMany({
            where: { name, language: lang },
            data: {
              metaStatus: nextStatus,
              rejectedReason: nextStatus === 'APPROVED' ? null : reason,
              syncedAt: new Date(),
            },
          });
        }
        continue;
      }

      if (field === 'message_template_quality_update') {
        const name = String(value.message_template_name || '');
        const lang = String(value.message_template_language || 'en');
        const score = String(value.new_quality_score || '').toUpperCase() || null;
        if (name && score) {
          await prisma.whatsAppTemplate.updateMany({
            where: { name, language: lang },
            data: { qualityScore: score, syncedAt: new Date() },
          });
        }
        continue;
      }

      // 2. Delivery status webhooks (ReminderLog + WhatsAppMessageLog + BroadcastRecipient)
      const statuses = Array.isArray(value?.statuses) ? value.statuses : [];
      const affectedCampaignIds = new Set<string>();
      for (const st of statuses) {
        if (!st?.id) continue;
        const normalized = String(st.status || '').toUpperCase();
        await prisma.reminderLog.updateMany({
          where: { whatsappMsgId: st.id },
          data: { status: normalized as any },
        });
        await prisma.whatsAppMessageLog.updateMany({
          where: { whatsappMsgId: st.id },
          data: { status: normalized },
        });

        const broadcastMatches = await prisma.broadcastRecipient.findMany({
          where: { whatsappMsgId: st.id },
          select: { id: true, campaignId: true, status: true },
        });
        if (broadcastMatches.length > 0) {
          const rank: Record<string, number> = {
            PENDING: 0,
            FAILED: 1,
            SENT: 2,
            DELIVERED: 3,
            READ: 4,
          };
          const errMsg = st.errors?.[0]?.title || st.errors?.[0]?.message || null;
          for (const rec of broadcastMatches) {
            const currentRank = rank[rec.status] ?? 0;
            const nextRank = rank[normalized] ?? 0;
            if (nextRank >= currentRank || normalized === 'FAILED') {
              await prisma.broadcastRecipient.update({
                where: { id: rec.id },
                data: {
                  status: normalized,
                  ...(normalized === 'DELIVERED' ? { deliveredAt: new Date() } : {}),
                  ...(normalized === 'READ' ? { readAt: new Date() } : {}),
                  ...(normalized === 'FAILED' && errMsg ? { error: String(errMsg) } : {}),
                },
              });
              affectedCampaignIds.add(rec.campaignId);
            }
          }
        }
      }

      if (affectedCampaignIds.size > 0) {
        for (const cid of affectedCampaignIds) {
          await syncBroadcastCampaignCounters(cid);
        }
      }

      // 3. Inbound WhatsApp messages -> self-hosted automation engine
      const messages = Array.isArray(value?.messages) ? value.messages : [];
      const contacts = Array.isArray(value?.contacts) ? value.contacts : [];
      for (const msg of messages) {
        const from = String(msg?.from || '');
        const textBody = msg?.text?.body || msg?.button?.text || msg?.interactive?.button_reply?.title;
        if (from && textBody) {
          const contactName = contacts[0]?.profile?.name;
          await runInboundAutomation({
            mobile: from,
            text: String(textBody),
            senderName: contactName ? String(contactName) : undefined,
            sendViaMeta: true,
          }).catch((e) => console.error('Inbound automation failed:', e.message));
        }
      }
    }
  }
}
