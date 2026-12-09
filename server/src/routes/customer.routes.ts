import { Router } from 'express';
import prisma from '../config/prisma';
import { z } from 'zod';
import { auth, roleCheck } from '../middleware/auth';
import { sendErpTemplate } from '../services/whatsappService';

const router = Router();

const customerSchema = z.object({
  code: z.string().optional(),
  name: z.string().min(2),
  mobile: z.string().length(10),
  altMobile: z.string().optional(),
  email: z.string().optional(),
  city: z.string().optional(),
  address: z.string().optional(),
  gstin: z.string().optional(),
  kycStatus: z.string().optional(),
  status: z.string().optional(),
  whatsappOptIn: z.boolean().optional(),
});

// Create or update customer (used by Add EMI Sale & ERP Customer Form)
router.post('/', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const data = customerSchema.parse(req.body);
    const existing = await prisma.customer.findUnique({ where: { mobile: data.mobile } });
    const customer = await prisma.customer.upsert({
      where: { mobile: data.mobile },
      update: {
        name: data.name,
        ...(data.code !== undefined ? { code: data.code } : {}),
        ...(data.altMobile !== undefined ? { altMobile: data.altMobile } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.city !== undefined ? { city: data.city } : {}),
        ...(data.address !== undefined ? { address: data.address } : {}),
        ...(data.gstin !== undefined ? { gstin: data.gstin } : {}),
        ...(data.kycStatus !== undefined ? { kycStatus: data.kycStatus } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.whatsappOptIn !== undefined ? { whatsappOptIn: data.whatsappOptIn } : {}),
      },
      create: { ...data, createdBy: req.user!.id },
    });
    if ((!existing || req.body.sendWelcome === true) && /^\d{10}$/.test(customer.mobile)) {
      void sendErpTemplate(customer.mobile, 'nathan_customer_visit_welcome', [
        customer.name,
        customer.code || 'NEW-CUST',
        customer.city || 'Main Showroom',
      ]).catch((err) => console.warn('WhatsApp welcome notification failed:', err.message));
    }
    return res.json(customer);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// GET All Customers with Search & Live EMI Totals
router.get('/', auth, async (req, res) => {
  const search = String(req.query.search || '');
  const customers = await prisma.customer.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { mobile: { contains: search } },
            { city: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {},
    include: {
      purchases: { include: { emiPlan: { include: { installments: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const now = new Date();
  const result = customers.map((c, idx) => {
    const allInstallments = c.purchases.flatMap((p) => p.emiPlan?.installments || []);
    const paid = allInstallments.filter((i) => i.status === 'PAID');
    const pending = allInstallments.filter((i) => i.status === 'PENDING');
    const overdue = pending.filter((i) => new Date(i.dueDate) < now);
    const totalPurchases = c.purchases.reduce((s, p) => s + Number(p.totalAmount), 0);
    const totalPending = pending.reduce((s, i) => s + Number(i.amount), 0);
    return {
      id: c.id,
      code: c.code || `CUST-${101 + idx}`,
      name: c.name,
      mobile: c.mobile,
      phone: c.mobile,
      email: c.email || '',
      city: c.city || '',
      address: c.address || '',
      gstin: c.gstin || '',
      kycStatus: c.kycStatus,
      status: c.status,
      whatsappOptIn: c.whatsappOptIn,
      totalProducts: c.purchases.length,
      totalPurchases,
      outstanding: totalPending,
      totalEmiPlans: c.purchases.filter((p) => p.emiPlan).length,
      totalPaid: paid.reduce((s, i) => s + Number(i.amount), 0),
      totalPending,
      overdueCount: overdue.length,
      nextDueDate:
        pending.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0]
          ?.dueDate || null,
    };
  });
  return res.json(result);
});

// Search by Mobile (for Add EMI form) — kept above /:id
router.get('/search/by-mobile', auth, async (req, res) => {
  const customer = await prisma.customer.findUnique({
    where: { mobile: String(req.query.mobile || '') },
  });
  return res.json(customer);
});

// GET Single Customer A-Z Details (360 View)
router.get('/:id', auth, async (req, res) => {
  const customer = await prisma.customer.findUnique({
    where: { id: String(req.params.id) },
    include: {
      purchases: {
        include: {
          emiPlan: {
            include: {
              installments: { orderBy: { installmentNo: 'asc' }, include: { reminderLogs: true } },
            },
          },
        },
        orderBy: { buyingDate: 'desc' },
      },
    },
  });
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  return res.json(customer);
});

router.patch('/:id', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const b = req.body;
    const updated = await prisma.customer.update({
      where: { id: String(req.params.id) },
      data: {
        ...(b.code !== undefined ? { code: b.code } : {}),
        ...(b.name !== undefined ? { name: b.name } : {}),
        ...(b.mobile !== undefined ? { mobile: b.mobile } : {}),
        ...(b.altMobile !== undefined ? { altMobile: b.altMobile } : {}),
        ...(b.email !== undefined ? { email: b.email } : {}),
        ...(b.city !== undefined ? { city: b.city } : {}),
        ...(b.address !== undefined ? { address: b.address } : {}),
        ...(b.gstin !== undefined ? { gstin: b.gstin } : {}),
        ...(b.kycStatus !== undefined ? { kycStatus: b.kycStatus } : {}),
        ...(b.status !== undefined ? { status: b.status } : {}),
        ...(b.whatsappOptIn !== undefined ? { whatsappOptIn: Boolean(b.whatsappOptIn) } : {}),
      },
    });
    return res.json(updated);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.delete('/:id', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    await prisma.customer.delete({ where: { id: String(req.params.id) } });
    return res.json({ success: true });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

export default router;
