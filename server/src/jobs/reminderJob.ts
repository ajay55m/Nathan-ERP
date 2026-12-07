import { Queue, Worker } from 'bullmq';
import prisma from '../config/prisma';
import { sendEmiReminder } from '../services/whatsappService';
import { ReminderType } from '@prisma/client';

const getRedisConnection = () => {
  const rawUrl = (process.env.REDIS_URL || '').trim().replace(/^["']|["']$/g, '');
  if (rawUrl) {
    const u = new URL(rawUrl);
    return {
      host: u.hostname,
      port: Number(u.port || 6379),
      username: u.username ? decodeURIComponent(u.username) : undefined,
      password: u.password ? decodeURIComponent(u.password) : undefined,
      tls: u.protocol === 'rediss:' ? {} : undefined,
      maxRetriesPerRequest: null,
    };
  }
  return {
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT || 6379),
    maxRetriesPerRequest: null,
  };
};

const connection = getRedisConnection();
export const reminderQueue = new Queue('emi-reminder', { connection });

let loggedRedisDown = false;
const logRedisError = (err: Error) => {
  if (!loggedRedisDown) {
    loggedRedisDown = true;
    console.warn(`Redis unavailable (${connection.host}:${connection.port}): ${err.message}. Check REDIS_URL or local Redis.`);
  }
};

reminderQueue.on('error', logRedisError);

interface ReminderJobData {
  installmentId: string;
  type: ReminderType;
  template: string;
}

export const reminderWorker = new Worker<ReminderJobData>(
  'emi-reminder',
  async (job) => {
    const { installmentId, type, template } = job.data;
    const idempotencyKey = `${installmentId}-${type}`;

    const exists = await prisma.reminderLog.findUnique({ where: { idempotencyKey } });
    if (exists) return; // No duplicate message

    const inst = await prisma.emiInstallment.findUnique({
      where: { id: installmentId },
      include: { emiPlan: { include: { purchase: { include: { customer: true } } } } },
    });
    if (!inst || inst.status === 'PAID') return;

    const c = inst.emiPlan.purchase.customer;
    const msgId = await sendEmiReminder(c.mobile, template, [
      c.name,
      inst.emiPlan.purchase.modelName || 'Product',
      inst.amount.toString(),
      inst.dueDate.toDateString(),
    ]);

    await prisma.reminderLog.create({
      data: { installmentId, reminderType: type, whatsappMsgId: msgId, idempotencyKey },
    });
  },
  { connection }
);

reminderWorker.on('error', logRedisError);
