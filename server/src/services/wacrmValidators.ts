/**
 * Self-hosted WhatsApp template validation, Meta payload builder, and error explainer
 * adapted from wacrm-main (MIT) for Nathan & Co ERP (Express + Prisma + PostgreSQL).
 */

export interface TemplateButtonDef {
  type: 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER' | 'COPY_CODE';
  text: string;
  url?: string;
  phone_number?: string;
  example?: string;
}

export interface CustomTemplateInput {
  name: string;
  language: string;
  category: 'UTILITY' | 'MARKETING' | 'AUTHENTICATION';
  module?: string;
  title: string;
  description?: string;
  headerText?: string;
  bodyText: string;
  footerText?: string;
  buttons?: TemplateButtonDef[];
  variables?: string[];
  exampleValues?: string[];
}

export const TEMPLATE_LIMITS = {
  bodyMaxLength: 1024,
  footerMaxLength: 60,
  headerTextMaxLength: 60,
  buttonTextMaxLength: 25,
  maxButtonsTotal: 10,
  maxUrlButtons: 2,
  maxPhoneButtons: 1,
  maxCopyCodeButtons: 1,
  nameRegex: /^[a-z0-9_]{1,512}$/,
} as const;

export function extractVariableIndices(text: string): number[] {
  const matches = text.matchAll(/\{\{(\d+)\}\}/g);
  const set = new Set<number>();
  for (const m of matches) {
    const n = Number(m[1]);
    if (Number.isFinite(n) && n >= 1) set.add(n);
  }
  return [...set].sort((a, b) => a - b);
}

export function extractTemplateVariables(text: string): string[] {
  const keys = new Set<string>();
  for (const m of text.matchAll(/\{\{([A-Za-z0-9_]+)\}\}/g)) keys.add(m[1]);
  const all = [...keys];
  if (all.length > 0 && all.every((k) => /^\d+$/.test(k))) {
    return extractVariableIndices(text).map(String);
  }
  return all.filter((k) => !/^\d+$/.test(k)).sort((a, b) => a.localeCompare(b));
}

export function validateTemplateInput(input: CustomTemplateInput): {
  variableKeys: string[];
  normalizedCategory: 'UTILITY' | 'MARKETING' | 'AUTHENTICATION';
} {
  const name = input.name?.trim();
  if (!name) throw new Error('Template key name is required.');
  if (!TEMPLATE_LIMITS.nameRegex.test(name)) {
    throw new Error(
      'Template name must use only lowercase letters (a-z), digits (0-9), and underscores (_).'
    );
  }

  const bodyText = input.bodyText?.trim() || '';
  if (!bodyText) throw new Error('Template body text is required.');
  if (bodyText.length > TEMPLATE_LIMITS.bodyMaxLength) {
    throw new Error(
      `Body text exceeds Meta limit (${bodyText.length}/${TEMPLATE_LIMITS.bodyMaxLength} characters).`
    );
  }

  const indices = extractVariableIndices(bodyText);
  for (let i = 0; i < indices.length; i++) {
    if (indices[i] !== i + 1) {
      throw new Error(
        `Body placeholders must be sequential starting from {{1}} (found ${indices.map((n) => `{{${n}}}`).join(', ')}).`
      );
    }
  }

  const variableKeys = extractTemplateVariables(bodyText);
  if (/^\{\{[^}]+\}\}[.!?]*$/.test(bodyText) || /^\{\{[^}]+\}\}/.test(bodyText)) {
    throw new Error(
      'Meta rejects templates that start directly with a {{variable}}. Put static greeting words before {{1}}.'
    );
  }
  if (/\{\{[^}]+\}\}[.!?]*$/.test(bodyText)) {
    throw new Error(
      'Meta rejects templates that end directly with a {{variable}}. Add closing text after the last variable.'
    );
  }

  if (input.headerText && input.headerText.length > TEMPLATE_LIMITS.headerTextMaxLength) {
    throw new Error(
      `Header text exceeds ${TEMPLATE_LIMITS.headerTextMaxLength} characters.`
    );
  }

  if (input.footerText) {
    if (input.footerText.length > TEMPLATE_LIMITS.footerMaxLength) {
      throw new Error(`Footer text exceeds ${TEMPLATE_LIMITS.footerMaxLength} characters.`);
    }
    if (extractTemplateVariables(input.footerText).length > 0) {
      throw new Error('Footer text cannot contain {{variables}}.');
    }
  }

  const examples = input.exampleValues || [];
  if (variableKeys.length > 0 && examples.length < variableKeys.length) {
    throw new Error(
      `Provide ${variableKeys.length} sample example value(s) for Meta template review.`
    );
  }
  if (variableKeys.length > 0 && examples.slice(0, variableKeys.length).some((v) => !String(v || '').trim())) {
    throw new Error('All variable sample example values must be non-empty.');
  }

  const buttons = input.buttons || [];
  if (buttons.length > TEMPLATE_LIMITS.maxButtonsTotal) {
    throw new Error(`Maximum ${TEMPLATE_LIMITS.maxButtonsTotal} buttons allowed per template.`);
  }
  let urlCount = 0;
  let phoneCount = 0;
  let copyCount = 0;
  for (let idx = 0; idx < buttons.length; idx++) {
    const b = buttons[idx];
    if (!b.text?.trim()) throw new Error(`Button #${idx + 1} requires display text.`);
    if (b.text.length > TEMPLATE_LIMITS.buttonTextMaxLength) {
      throw new Error(`Button #${idx + 1} text exceeds ${TEMPLATE_LIMITS.buttonTextMaxLength} characters.`);
    }
    if (b.type === 'URL') {
      urlCount += 1;
      if (!b.url?.startsWith('http')) throw new Error(`URL button #${idx + 1} requires a valid https:// URL.`);
    } else if (b.type === 'PHONE_NUMBER') {
      phoneCount += 1;
      if (!b.phone_number?.trim()) throw new Error(`Phone button #${idx + 1} requires a phone number.`);
    } else if (b.type === 'COPY_CODE') {
      copyCount += 1;
      if (!b.example?.trim()) throw new Error(`Copy code button #${idx + 1} requires a sample code.`);
    }
  }
  if (urlCount > TEMPLATE_LIMITS.maxUrlButtons) throw new Error('At most 2 URL buttons allowed.');
  if (phoneCount > TEMPLATE_LIMITS.maxPhoneButtons) throw new Error('At most 1 phone button allowed.');
  if (copyCount > TEMPLATE_LIMITS.maxCopyCodeButtons) throw new Error('At most 1 copy code button allowed.');

  const cat = String(input.category || 'UTILITY').toUpperCase();
  const normalizedCategory: 'UTILITY' | 'MARKETING' | 'AUTHENTICATION' =
    cat === 'MARKETING' || cat === 'AUTHENTICATION' ? cat : 'UTILITY';

  return { variableKeys, normalizedCategory };
}

export function buildMetaCreateComponents(input: {
  headerText?: string | null;
  bodyText: string;
  footerText?: string | null;
  buttons?: TemplateButtonDef[] | null;
  exampleValues?: string[] | null;
}) {
  const components: Record<string, unknown>[] = [];
  if (input.headerText?.trim()) {
    components.push({
      type: 'HEADER',
      format: 'TEXT',
      text: input.headerText.trim(),
    });
  }

  const bodyVarKeys = extractTemplateVariables(input.bodyText);
  const bodyComponent: Record<string, unknown> = {
    type: 'BODY',
    text: input.bodyText.trim(),
  };
  if (bodyVarKeys.length > 0 && input.exampleValues && input.exampleValues.length >= bodyVarKeys.length) {
    bodyComponent.example = {
      body_text: [input.exampleValues.slice(0, bodyVarKeys.length).map(String)],
    };
  }
  components.push(bodyComponent);

  if (input.footerText?.trim()) {
    components.push({
      type: 'FOOTER',
      text: input.footerText.trim(),
    });
  }

  if (Array.isArray(input.buttons) && input.buttons.length > 0) {
    components.push({
      type: 'BUTTONS',
      buttons: input.buttons.map((b) => {
        if (b.type === 'URL') {
          return {
            type: 'URL',
            text: b.text,
            url: b.url,
            ...(b.example ? { example: [b.example] } : {}),
          };
        }
        if (b.type === 'PHONE_NUMBER') {
          return { type: 'PHONE_NUMBER', text: b.text, phone_number: b.phone_number };
        }
        if (b.type === 'COPY_CODE') {
          return { type: 'COPY_CODE', text: b.text, example: [b.example || 'NATHAN500'] };
        }
        return { type: 'QUICK_REPLY', text: b.text };
      }),
    });
  }

  return components;
}

export function normalizeMetaTemplateStatus(rawStatus: string | undefined): string {
  const s = String(rawStatus || '').toUpperCase().trim();
  if (!s) return 'PENDING';
  if (s === 'APPROVED') return 'APPROVED';
  if (s.startsWith('REJECT')) return 'REJECTED';
  if (s === 'PAUSED' || s === 'DISABLED') return 'PAUSED';
  if (s === 'PENDING_DELETION') return 'DISABLED';
  return s;
}

export function explainMetaApiError(err: any): string {
  const metaErr = err?.response?.data?.error;
  if (!metaErr) return err?.message || 'Unknown Meta API error';

  const code = Number(metaErr.code);
  const baseMsg = metaErr.error_user_msg || metaErr.message || 'Meta API request failed';

  if (code === 190) {
    return (
      `${baseMsg} — Generate a fresh or permanent System User token in Meta Business Settings → System Users ` +
      `(with whatsapp_business_management & whatsapp_business_messaging) and update META_ACCESS_TOKEN in server/.env.`
    );
  }
  if (code === 131030) {
    return `${baseMsg} — In Meta Sandbox mode, add the recipient mobile number under API Setup → To (Manage phone number list).`;
  }
  if (code === 132000 || code === 132001) {
    return `${baseMsg} — Template is not approved for that language yet on Meta; fallback text mode will be used.`;
  }
  if (code === 100) {
    return `${baseMsg} — Check META_PHONE_ID, META_WABA_ID, and template placeholder examples.`;
  }
  return baseMsg;
}
