import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import prisma from '../config/prisma';
import { explainMetaApiError, extractTemplateVariables } from '../services/wacrmValidators';
import { sendOfferTemplate } from '../services/whatsappService';
import { syncBroadcastCampaignCounters } from '../services/whatsappAutomationService';

const getRedisConnection = () => {
  const rawUrl = (process.env.REDIS_URL || 'redis://localhost:6379')
    .trim()
    .replace(/^['"]+|['"]+$/g, '');
  try {
    const parsed = new URL(rawUrl);
    return {
      host: parsed.hostname,
      port: Number(parsed.port) || 6379,
      password: parsed.password ? decodeURIComponent(parsed.password) : undefined,
      username: parsed.username && parsed.username !== 'default' ? parsed.username : undefined,
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      ...(parsed.protocol === 'rediss:' ? { tls: {} } : {}),
    };
  } catch {
    return { host: 'localhost', port: 6379, maxRetriesPerRequest: null, enableReadyCheck: false };
  }
};

const hasExplicitRedis = Boolean((process.env.REDIS_URL || '').trim());

async function checkRedisAvailable(): Promise<boolean> {
  if (!hasExplicitRedis && process.env.NODE_ENV === 'production') return false;
  const conn = getRedisConnection();
  const client = new IORedis({
    ...conn,
    connectTimeout: 1200,
    retryStrategy: () => null,
    lazyConnect: true,
  });
  client.on('error', () => {});
  try {
    await client.connect();
    await client.ping();
    await client.quit();
    return true;
  } catch {
    client.disconnect();
    return false;
  }
}

export let broadcastQueue: Queue | null = null;
let broadcastWorker: Worker | null = null;

function initBullMqIfAvailable() {
  if (!hasExplicitRedis) return;
  const connection = getRedisConnection();
  broadcastQueue = new Queue('whatsapp-broadcast', { connection });
  broadcastWorker = new Worker(
    'whatsapp-broadcast',
    async (job) => {
      const { recipientId } = job.data as { recipientId: string; campaignId: string };
      const maxAttempts = job.opts?.attempts || 3;
      const isFinalAttempt = job.attemptsMade + 1 >= maxAttempts;
      await sendSingleBroadcastRecipient(recipientId, isFinalAttempt);
    },
    {
      connection,
      concurrency: 5,
      limiter: { max: 10, duration: 1000 },
    }
  );
  broadcastWorker.on('failed', (job, err) => {
    console.warn(`Broadcast job ${job?.id} failed:`, err.message);
  });
}

initBullMqIfAvailable();

function renderCampaignPreviewText(bodyText: string, params: string[]) {
  let rendered = bodyText;
  params.forEach((val, idx) => {
    rendered = rendered.replaceAll(`{{${idx + 1}}}`, val);
  });
  return rendered;
}

export async function sendSingleBroadcastRecipient(recipientId: string, markFailedOnError = true) {
  const rec = await prisma.broadcastRecipient.findUnique({
    where: { id: recipientId },
    include: { campaign: true },
  });
  if (!rec || rec.status !== 'PENDING') return;

  const { campaign } = rec;
  const tpl =
    (await prisma.whatsAppTemplate.findUnique({
      where: { name_language: { name: campaign.templateName, language: campaign.language } },
    })) ||
    (await prisma.whatsAppTemplate.findFirst({ where: { name: campaign.templateName } }));

  const varList = tpl
    ? Array.isArray(tpl.variables) && tpl.variables.length > 0
      ? (tpl.variables as string[])
      : extractTemplateVariables(tpl.bodyText)
    : ['Customer Name'];
  const exampleVals = tpl && Array.isArray(tpl.exampleValues) ? (tpl.exampleValues as string[]) : [];

  const bodyParams = varList.map((_, idx) => {
    if (idx === 0) return rec.customerName || exampleVals[0] || 'Customer';
    return exampleVals[idx] || 'Nathan Agencies';
  });

  const needsImageHeader =
    Boolean(campaign.imageUrl) && (!tpl || tpl.headerFormat === 'IMAGE');

  const previewText = tpl
    ? renderCampaignPreviewText(tpl.bodyText, bodyParams)
    : `Festival Offer (${campaign.templateName}) for ${rec.customerName || 'Customer'}`;

  try {
    const whatsappMsgId = await sendOfferTemplate({
      mobile: rec.mobile,
      templateName: campaign.templateName,
      language: campaign.language,
      imageUrl: needsImageHeader ? campaign.imageUrl : null,
      bodyParams,
    });

    await prisma.broadcastRecipient.update({
      where: { id: rec.id },
      data: {
        status: 'SENT',
        whatsappMsgId,
        sentAt: new Date(),
        error: null,
      },
    });

    await prisma.whatsAppMessageLog.create({
      data: {
        direction: 'OUTBOUND',
        mobile: rec.mobile,
        customerName: rec.customerName,
        templateName: campaign.templateName,
        automationSlug: `campaign:${campaign.id}`,
        messageBody: previewText,
        whatsappMsgId,
        status: 'SENT',
      },
    });

    await syncBroadcastCampaignCounters(campaign.id);
  } catch (err: any) {
    const errMsg = explainMetaApiError(err);
    if (!markFailedOnError) {
      throw new Error(errMsg);
    }

    await prisma.broadcastRecipient.update({
      where: { id: rec.id },
      data: {
        status: 'FAILED',
        error: errMsg,
      },
    });

    await prisma.whatsAppMessageLog.create({
      data: {
        direction: 'OUTBOUND',
        mobile: rec.mobile,
        customerName: rec.customerName,
        templateName: campaign.templateName,
        automationSlug: `campaign:${campaign.id}`,
        messageBody: previewText,
        status: 'FAILED',
        errorDetail: errMsg,
      },
    });

    await syncBroadcastCampaignCounters(campaign.id);
  }
}

const activeInProcessCampaigns = new Set<string>();

function runCampaignInProcess(campaignId: string) {
  if (activeInProcessCampaigns.has(campaignId)) return;
  activeInProcessCampaigns.add(campaignId);

  setImmediate(async () => {
    try {
      const pending = await prisma.broadcastRecipient.findMany({
        where: { campaignId, status: 'PENDING' },
        select: { id: true },
        orderBy: { createdAt: 'asc' },
      });

      for (const rec of pending) {
        let succeeded = false;
        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            await sendSingleBroadcastRecipient(rec.id, attempt === 2);
            succeeded = true;
            break;
          } catch {
            if (attempt < 2) await new Promise((r) => setTimeout(r, 1500));
          }
        }
        if (succeeded) {
          // Gentle ~8 msgs/sec pacing so Meta WABA quality score stays green
          await new Promise((r) => setTimeout(r, 120));
        }
      }
      await syncBroadcastCampaignCounters(campaignId);
    } catch (e: any) {
      console.error(`In-process campaign runner failed (${campaignId}):`, e.message);
    } finally {
      activeInProcessCampaigns.delete(campaignId);
    }
  });
}

export async function dispatchBroadcastCampaign(campaignId: string, scheduledAt?: Date | null) {
  const now = new Date();
  const isFuture = scheduledAt && scheduledAt.getTime() > now.getTime() + 15000;
  const delayMs = isFuture ? Math.max(0, scheduledAt!.getTime() - now.getTime()) : 0;

  if (!isFuture) {
    await prisma.broadcastCampaign.update({
      where: { id: campaignId },
      data: { status: 'SENDING', startedAt: new Date() },
    });
  }

  const pending = await prisma.broadcastRecipient.findMany({
    where: { campaignId, status: 'PENDING' },
    select: { id: true, mobile: true },
  });
  if (pending.length === 0) {
    await syncBroadcastCampaignCounters(campaignId);
    return { mode: 'EMPTY', count: 0 };
  }

  const useRedis = Boolean(broadcastQueue) && (await checkRedisAvailable());
  if (useRedis && broadcastQueue) {
    for (const rec of pending) {
      await broadcastQueue.add(
        'send-offer',
        { recipientId: rec.id, campaignId },
        {
          jobId: `campaign-${campaignId}-${rec.mobile}-${Date.now()}`,
          delay: delayMs,
          attempts: 3,
          backoff: { type: 'exponential', delay: 3000 },
        }
      );
    }
    return { mode: 'BULLMQ', count: pending.length };
  }

  if (isFuture) {
    // Scheduled campaigns without Redis are picked up every minute by processScheduledCampaigns()
    return { mode: 'CRON_SCHEDULED', count: pending.length };
  }

  runCampaignInProcess(campaignId);
  return { mode: 'ASYNC_WORKER', count: pending.length };
}

export async function processScheduledCampaigns() {
  const due = await prisma.broadcastCampaign.findMany({
    where: {
      status: 'SCHEDULED',
      scheduledAt: { lte: new Date() },
    },
    select: { id: true },
  });
  for (const camp of due) {
    await dispatchBroadcastCampaign(camp.id, null);
  }
  return due.length;
}
