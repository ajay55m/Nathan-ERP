import { Router } from 'express';
import prisma from '../config/prisma';
import { FinanceType, Prisma } from '@prisma/client';
import { z } from 'zod';
import { auth, roleCheck } from '../middleware/auth';
import { createEmiWithInstallments } from '../services/emiService';
import { calculateFinance } from '../services/financeCalculator';
import { sendErpTemplate } from '../services/whatsappService';

const router = Router();

const calculateSchema = z.object({
  loanAmount: z.coerce.number().min(0),
  tenureMonths: z.coerce.number().int().min(1).max(60),
  interestRate: z.coerce.number().min(0).max(100).default(0),
  interestType: z.enum(['FLAT', 'REDUCING', 'NO_COST']).default('REDUCING'),
  processingFee: z.coerce.number().min(0).default(0),
  otherCharges: z.coerce.number().min(0).default(0),
});

const emiSchema = z
  .object({
    purchase: z.object({
      customerId: z.string(),
      billNo: z.string().min(1),
      buyingDate: z.coerce.date(),
      category: z.enum(['MOBILE', 'HOME_APPLIANCE', 'FURNITURE']),
      subCategory: z.string().optional(),
      brand: z.string().optional(),
      modelName: z.string().optional(),
      serialNoImei: z.string().optional(),
      totalAmount: z.number().positive(),
      downPayment: z.number().min(0).default(0),
      warrantyEnd: z.coerce.date().optional(),
      deliveryDate: z.coerce.date().optional(),
      erpItemId: z.string().nullish().transform((v) => v?.trim() || undefined),
      attributes: z.record(z.string(), z.unknown()).optional(),
    }),
    emiPlan: z.object({
      financeType: z.enum(['BAJAJ', 'HDFC', 'TVS_CREDIT', 'HDB', 'IN_HOUSE', 'BANK', 'CREDIT_CARD']),
      loanAccountNo: z.string().optional(),
      loanAmount: z.number().positive(),
      tenureMonths: z.number().min(1).max(36),
      monthlyEmi: z.number().positive().optional(),
      dueDay: z.number().min(1).max(28),
      startDate: z.coerce.date(),
      interestRate: z.number().min(0).max(100).default(0),
      interestType: z.enum(['FLAT', 'REDUCING', 'NO_COST']).default('REDUCING'),
      processingFee: z.number().min(0).default(0),
      otherCharges: z.number().min(0).default(0),
      advanceEmiCount: z.number().int().min(0).max(3).default(0),
      totalInterest: z.number().min(0).default(0),
      totalPayable: z.number().positive().optional(),
    }),
  })
  .superRefine((data, ctx) => {
    const { category, serialNoImei } = data.purchase;
    if (category === 'MOBILE') {
      if (!serialNoImei || !/^\d{15}$/.test(serialNoImei.trim())) {
        ctx.addIssue({
          code: 'custom',
          path: ['purchase', 'serialNoImei'],
          message: 'IMEI 1 (15 digits) is mandatory for Mobiles',
        });
      }
    } else if (category === 'HOME_APPLIANCE') {
      if (!serialNoImei || serialNoImei.trim().length < 2) {
        ctx.addIssue({
          code: 'custom',
          path: ['purchase', 'serialNoImei'],
          message: 'Serial Number is mandatory for Home Appliances',
        });
      }
    }
  });

router.post('/calculate', auth, async (req, res) => {
  try {
    const parsed = calculateSchema.parse(req.body);
    return res.json(calculateFinance(parsed));
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.get('/schemes', auth, async (req, res) => {
  const { category, financeType, includeInactive } = req.query as Record<string, string | undefined>;
  const schemes = await prisma.financeScheme.findMany({
    where: {
      ...(includeInactive === 'true' ? {} : { isActive: true }),
      ...(category ? { category: { in: [category, 'ALL'] } } : {}),
      ...(financeType ? { financeType: financeType as FinanceType } : {}),
    },
    orderBy: { schemeName: 'asc' },
  });
  return res.json(schemes);
});

router.post('/schemes', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const b = req.body;
    const scheme = await prisma.financeScheme.create({
      data: {
        financeType: b.financeType || 'BAJAJ',
        category: b.category || 'ALL',
        schemeName: b.schemeName,
        interestRate: Number(b.interestRate || 0),
        interestType: b.interestType || 'REDUCING',
        processingFee: Number(b.processingFee || 0),
        minAmount: Number(b.minAmount || 0),
        maxTenure: Number(b.maxTenure || 12),
        isActive: b.isActive !== undefined ? Boolean(b.isActive) : true,
      },
    });
    return res.json(scheme);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.patch('/schemes/:id', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const b = req.body;
    const scheme = await prisma.financeScheme.update({
      where: { id: String(req.params.id) },
      data: {
        ...(b.financeType !== undefined ? { financeType: b.financeType } : {}),
        ...(b.category !== undefined ? { category: b.category } : {}),
        ...(b.schemeName !== undefined ? { schemeName: b.schemeName } : {}),
        ...(b.interestRate !== undefined ? { interestRate: Number(b.interestRate) } : {}),
        ...(b.interestType !== undefined ? { interestType: b.interestType } : {}),
        ...(b.processingFee !== undefined ? { processingFee: Number(b.processingFee) } : {}),
        ...(b.minAmount !== undefined ? { minAmount: Number(b.minAmount) } : {}),
        ...(b.maxTenure !== undefined ? { maxTenure: Number(b.maxTenure) } : {}),
        ...(b.isActive !== undefined ? { isActive: Boolean(b.isActive) } : {}),
      },
    });
    return res.json(scheme);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.delete('/schemes/:id', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    await prisma.financeScheme.delete({ where: { id: String(req.params.id) } });
    return res.json({ success: true });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.post('/create', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const validated = emiSchema.parse(req.body);
    const result = await createEmiWithInstallments({
      ...validated,
      purchase: {
        ...validated.purchase,
        attributes: validated.purchase.attributes as Prisma.InputJsonValue | undefined,
      },
    });

    const cust = await prisma.customer.findUnique({ where: { id: validated.purchase.customerId } });
    if (cust?.mobile && /^\d{10}$/.test(cust.mobile)) {
      void sendErpTemplate(cust.mobile, 'nathan_emi_plan_created', [
        cust.name,
        validated.purchase.modelName || validated.purchase.subCategory || validated.purchase.category,
        validated.purchase.billNo,
        String(result.plan.monthlyEmi),
        String(result.plan.tenureMonths),
        new Date(validated.emiPlan.startDate).toDateString(),
      ]).catch((err) => console.warn('WhatsApp EMI plan notification failed:', err.message));
    }

    return res.json({ success: true, data: result });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.get('/due-today', auth, async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const data = await prisma.emiInstallment.findMany({
    where: { dueDate: { gte: today, lt: tomorrow }, status: 'PENDING' },
    include: { emiPlan: { include: { purchase: { include: { customer: true } } } } },
  });
  return res.json(data);
});

router.get('/overdue', auth, async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const data = await prisma.emiInstallment.findMany({
    where: { dueDate: { lt: today }, status: 'PENDING' },
    include: { emiPlan: { include: { purchase: { include: { customer: true } } } } },
  });
  return res.json(data);
});

router.patch('/installment/:id/pay', auth, async (req, res) => {
  const updated = await prisma.emiInstallment.update({
    where: { id: String(req.params.id) },
    data: {
      status: 'PAID',
      paidDate: new Date(),
      paidAmount: req.body.amount,
      paymentMode: req.body.mode,
      collectedBy: req.user!.id,
    },
    include: {
      emiPlan: {
        include: {
          installments: { select: { status: true } },
          purchase: { include: { customer: true } },
        },
      },
    },
  });

  const cust = updated.emiPlan.purchase.customer;
  if (cust?.mobile && /^\d{10}$/.test(cust.mobile)) {
    const productLabel =
      updated.emiPlan.purchase.modelName || updated.emiPlan.purchase.category || 'Product';
    void sendErpTemplate(cust.mobile, 'nathan_emi_payment_receipt', [
      cust.name,
      String(req.body.amount ?? updated.amount),
      String(updated.installmentNo),
      productLabel,
      String(req.body.mode || 'CASH'),
    ]).catch((err) => console.warn('WhatsApp EMI receipt notification failed:', err.message));

    const remaining = updated.emiPlan.installments.filter((i) => i.status !== 'PAID').length;
    if (remaining === 0) {
      void sendErpTemplate(cust.mobile, 'nathan_emi_closure_noc', [
        cust.name,
        productLabel,
        updated.emiPlan.purchase.billNo,
        String(updated.emiPlan.totalPayable),
      ]).catch((err) => console.warn('WhatsApp EMI closure notification failed:', err.message));
    }
  }

  return res.json(updated);
});

// GET /api/emi/installments?tab=today|upcoming|overdue|paid|all&search=&finance=&category=
router.get('/installments', auth, async (req, res) => {
  const { tab = 'all', search = '', finance = '', category = '' } = req.query as Record<
    string,
    string
  >;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const next30 = new Date(today);
  next30.setDate(next30.getDate() + 30);

  let dateWhere: Prisma.EmiInstallmentWhereInput = {};
  if (tab === 'today') dateWhere = { dueDate: { gte: today, lt: tomorrow }, status: 'PENDING' };
  else if (tab === 'upcoming')
    dateWhere = { dueDate: { gte: tomorrow, lte: next30 }, status: 'PENDING' };
  else if (tab === 'overdue') dateWhere = { dueDate: { lt: today }, status: 'PENDING' };
  else if (tab === 'paid') dateWhere = { status: 'PAID' };

  const data = await prisma.emiInstallment.findMany({
    where: {
      ...dateWhere,
      emiPlan: {
        ...(finance ? { financeType: finance as FinanceType } : {}),
        purchase: {
          ...(category ? { category } : {}),
          ...(search
            ? {
                customer: {
                  OR: [
                    { name: { contains: String(search), mode: 'insensitive' } },
                    { mobile: { contains: String(search) } },
                  ],
                },
              }
            : {}),
        },
      },
    },
    include: { emiPlan: { include: { purchase: { include: { customer: true } } } } },
    orderBy: { dueDate: 'asc' },
  });
  return res.json(data);
});

// GET Stats for Due Page Header
router.get('/stats', auth, async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const next30 = new Date(today);
  next30.setDate(next30.getDate() + 30);

  const [todayDue, overdue, paid, upcoming] = await Promise.all([
    prisma.emiInstallment.findMany({
      where: { dueDate: { gte: today, lt: tomorrow }, status: 'PENDING' },
    }),
    prisma.emiInstallment.findMany({
      where: { dueDate: { lt: today }, status: 'PENDING' },
    }),
    prisma.emiInstallment.findMany({ where: { status: 'PAID' } }),
    prisma.emiInstallment.findMany({
      where: { dueDate: { gte: tomorrow, lte: next30 }, status: 'PENDING' },
    }),
  ]);
  const sum = (arr: { amount: Prisma.Decimal }[]) =>
    arr.reduce((s, i) => s + Number(i.amount), 0);
  return res.json({
    today: { count: todayDue.length, amount: sum(todayDue) },
    overdue: { count: overdue.length, amount: sum(overdue) },
    upcoming: { count: upcoming.length, amount: sum(upcoming) },
    paid: { count: paid.length, amount: sum(paid) },
  });
});

export default router;
