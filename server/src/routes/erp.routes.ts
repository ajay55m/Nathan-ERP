import { Router } from 'express';
import prisma from '../config/prisma';
import { auth, roleCheck } from '../middleware/auth';
import { sendErpTemplate } from '../services/whatsappService';

const router = Router();

// --- ITEMS & STOCK ---
router.get('/items', auth, async (_req, res) => {
  const items = await prisma.erpItem.findMany({ orderBy: { createdAt: 'desc' } });
  return res.json(items);
});

router.post('/items', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const b = req.body;
    const item = await prisma.erpItem.create({
      data: {
        code: b.code,
        name: b.name,
        category: b.category,
        subCategory: b.subCategory || null,
        brand: b.brand || null,
        unit: b.unit || 'Pcs',
        hsn: b.hsn || null,
        gst: Number(b.gst ?? 18),
        taxType: b.taxType || 'Inclusive',
        purchasePrice: Number(b.purchasePrice || 0),
        mrp: Number(b.mrp || 0),
        sellingPrice: Number(b.sellingPrice || 0),
        wholesalePrice: Number(b.wholesalePrice || 0),
        emiPrice: Number(b.emiPrice || b.sellingPrice || 0),
        discount: Number(b.discount || 0),
        stock: Number(b.stock || 0),
        reorderLevel: Number(b.reorderLevel ?? 5),
        barcode: b.barcode || null,
        status: b.status || 'Active',
        description: b.description || null,
      },
    });
    return res.json(item);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.patch('/items/:id', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const b = req.body;
    const item = await prisma.erpItem.update({
      where: { id: String(req.params.id) },
      data: {
        ...(b.code !== undefined ? { code: b.code } : {}),
        ...(b.name !== undefined ? { name: b.name } : {}),
        ...(b.category !== undefined ? { category: b.category } : {}),
        ...(b.subCategory !== undefined ? { subCategory: b.subCategory } : {}),
        ...(b.brand !== undefined ? { brand: b.brand } : {}),
        ...(b.unit !== undefined ? { unit: b.unit } : {}),
        ...(b.hsn !== undefined ? { hsn: b.hsn } : {}),
        ...(b.gst !== undefined ? { gst: Number(b.gst) } : {}),
        ...(b.taxType !== undefined ? { taxType: b.taxType } : {}),
        ...(b.purchasePrice !== undefined ? { purchasePrice: Number(b.purchasePrice) } : {}),
        ...(b.mrp !== undefined ? { mrp: Number(b.mrp) } : {}),
        ...(b.sellingPrice !== undefined ? { sellingPrice: Number(b.sellingPrice) } : {}),
        ...(b.wholesalePrice !== undefined ? { wholesalePrice: Number(b.wholesalePrice) } : {}),
        ...(b.emiPrice !== undefined ? { emiPrice: Number(b.emiPrice) } : {}),
        ...(b.discount !== undefined ? { discount: Number(b.discount) } : {}),
        ...(b.stock !== undefined ? { stock: Number(b.stock) } : {}),
        ...(b.reorderLevel !== undefined ? { reorderLevel: Number(b.reorderLevel) } : {}),
        ...(b.barcode !== undefined ? { barcode: b.barcode } : {}),
        ...(b.status !== undefined ? { status: b.status } : {}),
        ...(b.description !== undefined ? { description: b.description } : {}),
      },
    });
    return res.json(item);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.delete('/items/:id', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    await prisma.erpItem.delete({ where: { id: String(req.params.id) } });
    return res.json({ success: true });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// --- SUPPLIERS ---
router.get('/suppliers', auth, async (_req, res) => {
  const suppliers = await prisma.supplier.findMany({ orderBy: { createdAt: 'desc' } });
  return res.json(suppliers);
});

router.post('/suppliers', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const b = req.body;
    const sup = await prisma.supplier.create({
      data: {
        code: b.code,
        name: b.name,
        contactPerson: b.contactPerson || null,
        phone: b.phone,
        email: b.email || null,
        city: b.city || null,
        address: b.address || null,
        gstin: b.gstin || null,
        category: b.category || null,
        balancePayable: Number(b.balancePayable || 0),
        status: b.status || 'Active',
      },
    });
    return res.json(sup);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.patch('/suppliers/:id', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const b = req.body;
    const sup = await prisma.supplier.update({
      where: { id: String(req.params.id) },
      data: {
        ...(b.code !== undefined ? { code: b.code } : {}),
        ...(b.name !== undefined ? { name: b.name } : {}),
        ...(b.contactPerson !== undefined ? { contactPerson: b.contactPerson } : {}),
        ...(b.phone !== undefined ? { phone: b.phone } : {}),
        ...(b.email !== undefined ? { email: b.email } : {}),
        ...(b.city !== undefined ? { city: b.city } : {}),
        ...(b.address !== undefined ? { address: b.address } : {}),
        ...(b.gstin !== undefined ? { gstin: b.gstin } : {}),
        ...(b.category !== undefined ? { category: b.category } : {}),
        ...(b.balancePayable !== undefined ? { balancePayable: Number(b.balancePayable) } : {}),
        ...(b.status !== undefined ? { status: b.status } : {}),
      },
    });
    return res.json(sup);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.delete('/suppliers/:id', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    await prisma.supplier.delete({ where: { id: String(req.params.id) } });
    return res.json({ success: true });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// --- PURCHASE ORDERS ---
router.get('/purchases', auth, async (_req, res) => {
  const orders = await prisma.purchaseOrder.findMany({ orderBy: { createdAt: 'desc' } });
  return res.json(orders);
});

router.post('/purchases', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const b = req.body;
    const po = await prisma.purchaseOrder.create({
      data: {
        poNumber: b.poNumber,
        supplier: b.supplier,
        date: b.date,
        expectedDate: b.expectedDate || null,
        itemsCount: Number(b.itemsCount || (Array.isArray(b.items) ? b.items.length : 1)),
        subtotal: Number(b.subtotal || 0),
        taxAmount: Number(b.taxAmount || 0),
        totalAmount: Number(b.totalAmount || 0),
        status: b.status || 'Pending',
        items: b.items || [],
      },
    });
    return res.json(po);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.patch('/purchases/:id', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const b = req.body;
    const po = await prisma.purchaseOrder.update({
      where: { id: String(req.params.id) },
      data: {
        ...(b.supplier !== undefined ? { supplier: b.supplier } : {}),
        ...(b.date !== undefined ? { date: b.date } : {}),
        ...(b.expectedDate !== undefined ? { expectedDate: b.expectedDate } : {}),
        ...(b.itemsCount !== undefined ? { itemsCount: Number(b.itemsCount) } : {}),
        ...(b.subtotal !== undefined ? { subtotal: Number(b.subtotal) } : {}),
        ...(b.taxAmount !== undefined ? { taxAmount: Number(b.taxAmount) } : {}),
        ...(b.totalAmount !== undefined ? { totalAmount: Number(b.totalAmount) } : {}),
        ...(b.status !== undefined ? { status: b.status } : {}),
        ...(b.items !== undefined ? { items: b.items } : {}),
      },
    });
    return res.json(po);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.delete('/purchases/:id', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    await prisma.purchaseOrder.delete({ where: { id: String(req.params.id) } });
    return res.json({ success: true });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// --- POS SALES & INVOICES ---
router.get('/sales', auth, async (_req, res) => {
  const sales = await prisma.saleOrder.findMany({ orderBy: { createdAt: 'desc' } });
  return res.json(sales);
});

router.post('/sales', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const b = req.body;
    const created = await prisma.$transaction(async (tx) => {
      const sale = await tx.saleOrder.create({
        data: {
          saleNo: b.saleNo,
          invoiceNo: b.invoiceNo || null,
          date: b.date,
          customerId: b.customerId || null,
          customerName: b.customerName,
          customerMobile: b.customerMobile || null,
          itemsSummary: b.itemsSummary,
          qty: Number(b.qty || 1),
          paymentMode: b.paymentMode || 'UPI',
          subtotal: Number(b.subtotal || 0),
          gstAmount: Number(b.gstAmount || 0),
          discountAmount: Number(b.discountAmount || 0),
          total: Number(b.total || 0),
          status: b.status || 'Paid',
          items: b.items || [],
        },
      });

      if (Array.isArray(b.items)) {
        for (const line of b.items) {
          if (line.itemId && Number(line.qty) > 0) {
            await tx.erpItem.updateMany({
              where: { id: String(line.itemId), stock: { gte: Number(line.qty) } },
              data: { stock: { decrement: Number(line.qty) } },
            });
          }
        }
      }
      return sale;
    });

    if (b.customerMobile && /^\d{10}$/.test(String(b.customerMobile).trim())) {
      void sendErpTemplate(String(b.customerMobile).trim(), 'nathan_pos_purchase_receipt', [
        String(b.customerName || 'Customer'),
        String(created.invoiceNo || created.saleNo),
        String(created.itemsSummary || 'Items'),
        String(created.total),
        String(created.paymentMode || 'UPI'),
      ]).catch((err) => console.warn('WhatsApp POS receipt notification failed:', err.message));
    }

    return res.json(created);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// --- ACCOUNTS (EXPENSES & INCOMES) ---
router.get('/accounts', auth, async (req, res) => {
  const entryType = req.query.type ? String(req.query.type) : undefined;
  const entries = await prisma.accountEntry.findMany({
    where: entryType ? { entryType } : {},
    orderBy: { createdAt: 'desc' },
  });
  return res.json(entries);
});

router.post('/accounts', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const b = req.body;
    const entry = await prisma.accountEntry.create({
      data: {
        voucherNo: b.voucherNo,
        entryType: b.entryType,
        date: b.date,
        category: b.category,
        party: b.party,
        mode: b.mode || 'UPI',
        amount: Number(b.amount || 0),
        notes: b.notes || null,
        status: b.status || (b.entryType === 'INCOME' ? 'Received' : 'Paid'),
      },
    });
    return res.json(entry);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// --- KYC DOCUMENTS ---
router.get('/kyc', auth, async (_req, res) => {
  const docs = await prisma.kycDocument.findMany({ orderBy: { createdAt: 'desc' } });
  return res.json(docs);
});

router.post('/kyc', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const b = req.body;
    const doc = await prisma.kycDocument.create({
      data: {
        customerId: b.customerId || null,
        customerName: b.customerName,
        aadhaarNo: b.aadhaarNo,
        panNo: b.panNo,
        docType: b.docType || 'Aadhaar + PAN + Photo',
        submittedOn: b.submittedOn,
        status: b.status || 'Verified',
      },
    });
    return res.json(doc);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

export default router;
