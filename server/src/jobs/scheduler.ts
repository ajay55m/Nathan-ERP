import cron from 'node-cron';
import prisma from '../config/prisma';
import { reminderQueue } from './reminderJob';
import { ReminderType } from '@prisma/client';
import { ensureSeededTemplatesAndAutomations } from '../services/whatsappAutomationService';
import { processScheduledCampaigns } from './broadcastJob';

const enqueueReminders = async (
  where: { dueDate: { gte?: Date; lt: Date }; status: 'PENDING' },
  type: ReminderType,
  template: string,
  ruleSlug: string
) => {
  const rule = await prisma.whatsAppAutomationRule.findUnique({ where: { slug: ruleSlug } });
  if (rule && !rule.isActive) return 0;

  const installments = await prisma.emiInstallment.findMany({
    where,
    select: { id: true },
  });

  for (const inst of installments) {
    await reminderQueue.add(
      'send-reminder',
      { installmentId: inst.id, type, template },
      { jobId: `${inst.id}-${type}` }
    );
  }

  if (rule && installments.length > 0) {
    await prisma.whatsAppAutomationRule.update({
      where: { slug: ruleSlug },
      data: { runCount: { increment: installments.length }, lastRunAt: new Date() },
    });
  }

  return installments.length;
};

export const runDailyReminderCheck = async () => {
  await ensureSeededTemplatesAndAutomations();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const sixDaysFromNow = new Date(today);
  sixDaysFromNow.setDate(sixDaysFromNow.getDate() + 6);

  const beforeDue = await enqueueReminders(
    { dueDate: { gte: tomorrow, lt: sixDaysFromNow }, status: 'PENDING' },
    'BEFORE_DUE',
    'emi_reminder_before_due',
    'emi_before_due_5d'
  );

  const dueToday = await enqueueReminders(
    { dueDate: { gte: today, lt: tomorrow }, status: 'PENDING' },
    'DUE_TODAY',
    'emi_reminder_due_today',
    'emi_due_today'
  );

  const overdue = await enqueueReminders(
    { dueDate: { lt: today }, status: 'PENDING' },
    'OVERDUE',
    'emi_reminder_overdue',
    'emi_overdue_alert'
  );

  return { beforeDue, dueToday, overdue };
};

// Run every day at 9:00 AM
cron.schedule('0 9 * * *', () => {
  runDailyReminderCheck().catch((err) => console.error('Reminder scheduler failed:', err));
});

// Check scheduled offer broadcast campaigns every minute
cron.schedule('* * * * *', () => {
  processScheduledCampaigns().catch((err) => console.error('Campaign scheduler failed:', err));
});
