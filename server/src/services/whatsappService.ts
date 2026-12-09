import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';
import prisma from '../config/prisma';
import {
  ERP_TEMPLATE_MAP,
  ERP_WHATSAPP_TEMPLATES,
  ErpTemplateDefinition,
  buildMetaTemplatePayload,
} from '../config/whatsappTemplates';

export const getGraphBase = () => {
  const version = (process.env.META_GRAPH_VERSION || 'v25.0').trim().replace(/^["']|["']$/g, '');
  return `https://graph.facebook.com/${version}`;
};
const ENV_PATH = path.resolve(__dirname, '../../.env');

export const getMetaCredentials = () => {
  dotenv.config({ path: ENV_PATH, override: true });
  const token = process.env.META_ACCESS_TOKEN?.trim();
  const phoneId = process.env.META_PHONE_ID?.trim();
  const wabaId = process.env.META_WABA_ID?.trim();
  if (!token) throw new Error('META_ACCESS_TOKEN is missing in server/.env');
  return { token, phoneId, wabaId };
};

const getMetaConfig = getMetaCredentials;

export const sendFreeformText = async (mobile: string, body: string): Promise<string> => {
  const { token, phoneId } = getMetaConfig();
  if (!phoneId) throw new Error('META_PHONE_ID is missing in server/.env');
  const res = await axios.post(
    `${getGraphBase()}/${phoneId}/messages`,
    {
      messaging_product: 'whatsapp',
      to: `91${mobile}`,
      type: 'text',
      text: { body },
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data.messages[0].id as string;
};

export const renderTemplatePreview = (tpl: ErpTemplateDefinition, params: string[]) => {
  let body = tpl.bodyText;
  tpl.variables.forEach((_, idx) => {
    const val = params[idx] ?? tpl.exampleValues[idx] ?? '';
    body = body.replaceAll(`{{${idx + 1}}}`, val);
  });
  return `${tpl.headerText}\n\n${body}\n\n${tpl.footerText}`;
};

const buildFallbackTextBody = async (templateName: string, params: string[]) => {
  const staticTpl = ERP_TEMPLATE_MAP.get(templateName);
  if (staticTpl) return renderTemplatePreview(staticTpl, params);

  const dbTpl = await prisma.whatsAppTemplate.findFirst({ where: { name: templateName } }).catch(() => null);
  if (dbTpl) {
    let body = dbTpl.bodyText;
    const vars = Array.isArray(dbTpl.variables) ? (dbTpl.variables as string[]) : [];
    const ex = Array.isArray(dbTpl.exampleValues) ? (dbTpl.exampleValues as string[]) : [];
    vars.forEach((_, idx) => {
      body = body.replaceAll(`{{${idx + 1}}}`, params[idx] ?? ex[idx] ?? '');
    });
    return `${dbTpl.headerText ? `${dbTpl.headerText}\n\n` : ''}${body}${dbTpl.footerText ? `\n\n${dbTpl.footerText}` : ''}`;
  }

  const [name = 'Customer', model = 'Product', amount = '0', dueDate = ''] = params;
  return (
    `NATHAN AGENCIES - EMI REMINDER\n\n` +
    `வணக்கம் ${name},\n` +
    `Product: ${model}\n` +
    `EMI Amount: ₹${amount}\n` +
    `Due Date: ${dueDate}\n\n` +
    `தயவு செய்து தவணையை நேரத்தில் செலுத்தவும். நன்றி!`
  );
};

export const sendErpTemplate = async (
  mobile: string,
  templateName: string,
  params: string[] = [],
  languageCode?: string
): Promise<string> => {
  const { token, phoneId } = getMetaConfig();
  if (!phoneId) throw new Error('META_PHONE_ID is missing in server/.env');

  const staticTpl = ERP_TEMPLATE_MAP.get(templateName);
  const dbTpl = !staticTpl
    ? await prisma.whatsAppTemplate.findFirst({ where: { name: templateName } }).catch(() => null)
    : null;
  const lang = languageCode || staticTpl?.language || dbTpl?.language || 'en';
  const url = `${getGraphBase()}/${phoneId}/messages`;
  const headers = { Authorization: `Bearer ${token}` };

  const templatePayload: Record<string, unknown> = {
    name: templateName,
    language: { code: lang },
  };
  if (params.length > 0) {
    templatePayload.components = [
      { type: 'body', parameters: params.map((p) => ({ type: 'text', text: String(p) })) },
    ];
  }

  try {
    const res = await axios.post(
      url,
      {
        messaging_product: 'whatsapp',
        to: `91${mobile}`,
        type: 'template',
        template: templatePayload,
      },
      { headers }
    );
    return res.data.messages[0].id as string;
  } catch (err: any) {
    const code = err.response?.data?.error?.code;
    // Fallback to formatted text message during sandbox testing if template isn't approved yet
    if (code === 132001 || code === 132000) {
      console.warn(
        `Meta template "${templateName}" (${lang}) not found (${code}); falling back to WhatsApp text message.`
      );
      const fallbackBody = await buildFallbackTextBody(templateName, params);
      const textRes = await axios.post(
        url,
        {
          messaging_product: 'whatsapp',
          to: `91${mobile}`,
          type: 'text',
          text: { body: fallbackBody },
        },
        { headers }
      );
      return textRes.data.messages[0].id as string;
    }
    throw err;
  }
};

export const sendEmiReminder = async (
  mobile: string,
  templateName: string,
  params: string[]
): Promise<string> => sendErpTemplate(mobile, templateName, params, 'ta');

export const sendTestWhatsApp = async (
  mobile: string,
  templateName = 'hello_world',
  languageCode = 'en_US'
) => {
  const { token, phoneId } = getMetaConfig();
  if (!phoneId) throw new Error('META_PHONE_ID is missing in server/.env');

  const tpl = ERP_TEMPLATE_MAP.get(templateName);
  const templatePayload: Record<string, unknown> = {
    name: templateName,
    language: { code: languageCode },
  };
  if (tpl && tpl.exampleValues.length > 0) {
    templatePayload.components = [
      { type: 'body', parameters: tpl.exampleValues.map((p) => ({ type: 'text', text: p })) },
    ];
  }

  const res = await axios.post(
    `${getGraphBase()}/${phoneId}/messages`,
    {
      messaging_product: 'whatsapp',
      to: `91${mobile}`,
      type: 'template',
      template: templatePayload,
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
};

export const sendOfferTemplate = async ({
  mobile,
  templateName,
  language = 'en',
  imageUrl,
  bodyParams = [],
}: {
  mobile: string;
  templateName: string;
  language?: string;
  imageUrl?: string | null;
  bodyParams?: string[];
}): Promise<string> => {
  const { token, phoneId } = getMetaConfig();
  if (!phoneId) throw new Error('META_PHONE_ID is missing in server/.env');

  const cleanMobile = String(mobile || '').replace(/\D/g, '').slice(-10);
  if (!/^\d{10}$/.test(cleanMobile)) {
    throw new Error(`Invalid 10-digit mobile number: ${mobile}`);
  }

  const components: Record<string, unknown>[] = [];
  if (imageUrl && /^https?:\/\//i.test(imageUrl)) {
    components.push({
      type: 'header',
      parameters: [{ type: 'image', image: { link: imageUrl } }],
    });
  }
  if (bodyParams.length > 0) {
    components.push({
      type: 'body',
      parameters: bodyParams.map((p) => ({ type: 'text', text: String(p ?? '') })),
    });
  }

  const templatePayload: Record<string, unknown> = {
    name: templateName,
    language: { code: language },
  };
  if (components.length > 0) {
    templatePayload.components = components;
  }

  const res = await axios.post(
    `${getGraphBase()}/${phoneId}/messages`,
    {
      messaging_product: 'whatsapp',
      to: `91${cleanMobile}`,
      type: 'template',
      template: templatePayload,
    },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data.messages[0].id as string;
};

export interface MetaTemplateRecord {
  id: string;
  name: string;
  status: string;
  language: string;
  category: string;
  rejected_reason?: string;
  components?: Array<{
    type: string;
    format?: string;
    text?: string;
    buttons?: any[];
  }>;
}

export const listMetaTemplates = async (): Promise<MetaTemplateRecord[]> => {
  const { token, wabaId } = getMetaConfig();
  if (!wabaId) throw new Error('META_WABA_ID is missing in server/.env');

  const res = await axios.get(`${getGraphBase()}/${wabaId}/message_templates`, {
    params: {
      fields: 'id,name,status,language,category,rejected_reason,components',
      limit: 100,
    },
    headers: { Authorization: `Bearer ${token}` },
  });
  return (res.data?.data || []) as MetaTemplateRecord[];
};

export interface TemplateSubmissionItemResult {
  name: string;
  module: string;
  language: string;
  category: string;
  action: 'SUBMITTED' | 'ALREADY_EXISTS' | 'FAILED';
  status: string;
  metaId?: string;
  error?: string;
}

export const submitAllErpTemplates = async (): Promise<{
  wabaId: string;
  summary: { total: number; submitted: number; alreadyExists: number; failed: number };
  results: TemplateSubmissionItemResult[];
}> => {
  const { token, wabaId } = getMetaConfig();
  if (!wabaId) throw new Error('META_WABA_ID is missing in server/.env');

  const existingList = await listMetaTemplates();
  const existingMap = new Map(existingList.map((m) => [`${m.name}:${m.language}`, m]));

  const results: TemplateSubmissionItemResult[] = [];
  let submitted = 0;
  let alreadyExists = 0;
  let failed = 0;

  for (const tpl of ERP_WHATSAPP_TEMPLATES.filter((t) => t.headerFormat !== 'IMAGE')) {
    const existing = existingMap.get(`${tpl.name}:${tpl.language}`);
    if (existing && ['APPROVED', 'PENDING', 'IN_APPEAL'].includes(existing.status)) {
      alreadyExists += 1;
      results.push({
        name: tpl.name,
        module: tpl.module,
        language: tpl.language,
        category: tpl.category,
        action: 'ALREADY_EXISTS',
        status: existing.status,
        metaId: existing.id,
      });
      continue;
    }

    try {
      const res = await axios.post(
        `${getGraphBase()}/${wabaId}/message_templates`,
        buildMetaTemplatePayload(tpl),
        { headers: { Authorization: `Bearer ${token}` } }
      );
      submitted += 1;
      results.push({
        name: tpl.name,
        module: tpl.module,
        language: tpl.language,
        category: tpl.category,
        action: 'SUBMITTED',
        status: res.data?.status || 'PENDING',
        metaId: res.data?.id,
      });
    } catch (err: any) {
      failed += 1;
      const metaErr = err.response?.data?.error;
      const errMsg =
        metaErr?.error_user_msg || metaErr?.message || err.message || 'Meta submission failed';
      results.push({
        name: tpl.name,
        module: tpl.module,
        language: tpl.language,
        category: tpl.category,
        action: 'FAILED',
        status: existing?.status || 'ERROR',
        error: errMsg,
      });
    }
  }

  return {
    wabaId,
    summary: {
      total: ERP_WHATSAPP_TEMPLATES.length,
      submitted,
      alreadyExists,
      failed,
    },
    results,
  };
};

export interface ActiveTemplateTestResult {
  name: string;
  module: string;
  language: string;
  sent: boolean;
  whatsappMsgId?: string;
  error?: string;
}

export const testActiveErpTemplates = async (mobile: string) => {
  const metaList = await listMetaTemplates();
  const approvedSet = new Set(
    metaList.filter((m) => m.status === 'APPROVED').map((m) => `${m.name}:${m.language}`)
  );

  const activeTemplates = ERP_WHATSAPP_TEMPLATES.filter(
    (t) => t.headerFormat !== 'IMAGE' && approvedSet.has(`${t.name}:${t.language}`)
  );

  const results: ActiveTemplateTestResult[] = [];
  for (const tpl of activeTemplates) {
    try {
      const whatsappMsgId = await sendErpTemplate(
        mobile,
        tpl.name,
        tpl.exampleValues,
        tpl.language
      );
      results.push({
        name: tpl.name,
        module: tpl.module,
        language: tpl.language,
        sent: true,
        whatsappMsgId,
      });
    } catch (err: any) {
      const metaErr = err.response?.data?.error;
      results.push({
        name: tpl.name,
        module: tpl.module,
        language: tpl.language,
        sent: false,
        error: metaErr?.error_user_msg || metaErr?.message || err.message,
      });
    }
  }

  return {
    to: mobile,
    activeCount: activeTemplates.length,
    sentCount: results.filter((r) => r.sent).length,
    failedCount: results.filter((r) => !r.sent).length,
    results,
  };
};
