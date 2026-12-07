import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import prisma from '../config/prisma';
import { auth, roleCheck } from '../middleware/auth';
import { sendErpTemplate } from '../services/whatsappService';
import { explainMetaApiError } from '../services/wacrmValidators';

const router = Router();

const normalizeName = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

async function matchErpItemForLine(tx: any, line: { erpItemId?: string; id?: string; slug?: string; name?: string }) {
  if (line.erpItemId) {
    const byId = await tx.erpItem.findUnique({ where: { id: String(line.erpItemId) } });
    if (byId) return byId;
  }
  const codeCandidate = line.id ? `WEB-${String(line.id).toUpperCase()}` : null;
  if (codeCandidate) {
    const byCode = await tx.erpItem.findUnique({ where: { code: codeCandidate } });
    if (byCode) return byCode;
  }
  if (line.name) {
    const all = await tx.erpItem.findMany({ select: { id: true, name: true, code: true, stock: true } });
    const target = normalizeName(line.name);
    const matched = all.find(
      (item: any) =>
        normalizeName(item.name) === target ||
        normalizeName(item.name).includes(target.slice(0, 14)) ||
        target.includes(normalizeName(item.name).slice(0, 14))
    );
    if (matched) return matched;
  }
  return null;
}

// ============================================================
// PUBLIC STOREFRONT ENDPOINTS (Used by Next.js Website :3000)
// ============================================================

// Live ERP inventory & pricing feed for website catalog
router.get('/catalog', async (_req, res) => {
  const items = await prisma.erpItem.findMany({
    where: { status: 'Active' },
    select: {
      id: true,
      code: true,
      name: true,
      category: true,
      subCategory: true,
      brand: true,
      mrp: true,
      sellingPrice: true,
      emiPrice: true,
      gst: true,
      stock: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  return res.json(items);
});

// Get synced cart for website session
router.get('/cart/:sessionId', async (req, res) => {
  const cart = await prisma.websiteCart.findUnique({
    where: { sessionId: String(req.params.sessionId) },
  });
  return res.json(cart || null);
});

// Live upsert cart from website (synced on every cart mutation)
router.post('/cart', async (req, res) => {
  try {
    const b = req.body || {};
    const sessionId = String(b.sessionId || '').trim();
    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });

    const items = Array.isArray(b.items) ? b.items : [];
    const itemCount = items.reduce((s: number, i: any) => s + Number(i.quantity || 0), 0);
    const subtotal = items.reduce(
      (s: number, i: any) => s + Number(i.price || 0) * Number(i.quantity || 0),
      0
    );
    const deliveryFee = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 49;
    const total = subtotal + deliveryFee;

    const existing = await prisma.websiteCart.findUnique({ where: { sessionId } });
    const nextStatus = items.length > 0 ? 'ACTIVE' : existing?.status === 'CHECKED_OUT' ? 'CHECKED_OUT' : 'CLEARED';

    const cart = await prisma.websiteCart.upsert({
      where: { sessionId },
      update: {
        ...(b.customerName !== undefined ? { customerName: b.customerName || null } : {}),
        ...(b.customerMobile !== undefined ? { customerMobile: b.customerMobile || null } : {}),
        ...(b.customerEmail !== undefined ? { customerEmail: b.customerEmail || null } : {}),
        items,
        itemCount,
        subtotal,
        deliveryFee,
        total,
        status: nextStatus,
      },
      create: {
        sessionId,
        customerName: b.customerName || null,
        customerMobile: b.customerMobile || null,
        customerEmail: b.customerEmail || null,
        items,
        itemCount,
        subtotal,
        deliveryFee,
        total,
        status: items.length > 0 ? 'ACTIVE' : 'CLEARED',
      },
    });

    return res.json(cart);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// Complete Website Checkout -> Customer + WebsiteOrder + ERP SaleOrder + Stock Decrement + Cart Close
router.post('/checkout', async (req, res) => {
  try {
    const b = req.body || {};
    const mobile = String(b.customerMobile || '').replace(/\D/g, '').slice(-10);
    const customerName = String(b.customerName || '').trim();
    const items = Array.isArray(b.items) ? b.items : [];

    if (!customerName || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({ error: 'Customer name and valid 10-digit mobile are required' });
    }
    if (items.length === 0) {
      return res.status(400).json({ error: 'Cart items cannot be empty' });
    }

    const subtotal = items.reduce(
      (s: number, i: any) => s + Number(i.price || 0) * Number(i.quantity || 0),
      0
    );
    const deliveryFee = subtotal >= 999 ? 0 : 49;
    const total = subtotal + deliveryFee;
    const gstAmount = Math.round(subtotal - subtotal / 1.18);
    const taxable = subtotal - gstAmount;
    const totalQty = items.reduce((s: number, i: any) => s + Number(i.quantity || 1), 0);
    const summaryText = items.map((i: any) => `${i.name} (x${i.quantity})`).join(', ');

    const stamp = Date.now().toString().slice(-6);
    const orderNo = `NA-WEB-${stamp}`;
    const saleNo = `SAL-WEB-${stamp}`;
    const invoiceNo = `INV-WEB-${stamp}`;
    const paymentMode = String(b.paymentMode || 'COD').toUpperCase();
    const todayStr = new Date().toISOString().slice(0, 10);

    const created = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: { mobile },
        update: {
          name: customerName,
          city: b.town || undefined,
          address: [b.addressLine1, b.landmark, b.town, b.pincode].filter(Boolean).join(', '),
        },
        create: {
          code: `CUST-WEB-${stamp.slice(-4)}`,
          name: customerName,
          mobile,
          city: b.town || 'Thuckalay',
          address: [b.addressLine1, b.landmark, b.town, b.pincode].filter(Boolean).join(', '),
        },
      });

      const saleItemsPayload: any[] = [];
      for (const line of items) {
        const qty = Math.max(1, Number(line.quantity || 1));
        const matched = await matchErpItemForLine(tx, line);
        if (matched && matched.stock >= qty) {
          await tx.erpItem.updateMany({
            where: { id: matched.id, stock: { gte: qty } },
            data: { stock: { decrement: qty } },
          });
        }
        saleItemsPayload.push({
          itemId: matched?.id || null,
          productId: line.id || null,
          name: line.name,
          qty,
          rate: Number(line.price || 0),
        });
      }

      const saleOrder = await tx.saleOrder.create({
        data: {
          saleNo,
          invoiceNo,
          date: todayStr,
          customerId: customer.id,
          customerName,
          customerMobile: mobile,
          itemsSummary: summaryText.slice(0, 240),
          qty: totalQty,
          paymentMode,
          subtotal: taxable,
          gstAmount,
          discountAmount: 0,
          total,
          status: paymentMode === 'COD' ? 'Pending' : 'Paid',
          items: saleItemsPayload,
        },
      });

      const websiteOrder = await tx.websiteOrder.create({
        data: {
          orderNo,
          sessionId: b.sessionId || null,
          customerId: customer.id,
          customerName,
          customerMobile: mobile,
          addressLine1: String(b.addressLine1 || ''),
          landmark: b.landmark || null,
          town: String(b.town || ''),
          pincode: String(b.pincode || ''),
          addressType: String(b.addressType || 'home'),
          deliveryDate: b.deliveryDate || null,
          deliverySlot: b.deliverySlot || null,
          installation: b.installation !== false,
          paymentMode,
          upiId: b.upiId || null,
          subtotal,
          deliveryFee,
          total,
          status: paymentMode === 'COD' ? 'PENDING' : 'CONFIRMED',
          items: saleItemsPayload,
          saleOrderId: saleOrder.id,
        },
      });

      if (b.sessionId) {
        await tx.websiteCart.upsert({
          where: { sessionId: String(b.sessionId) },
          update: {
            customerName,
            customerMobile: mobile,
            items: [],
            itemCount: 0,
            subtotal: 0,
            deliveryFee: 0,
            total: 0,
            status: 'CHECKED_OUT',
            orderId: orderNo,
          },
          create: {
            sessionId: String(b.sessionId),
            customerName,
            customerMobile: mobile,
            items: [],
            itemCount: 0,
            subtotal: 0,
            deliveryFee: 0,
            total: 0,
            status: 'CHECKED_OUT',
            orderId: orderNo,
          },
        });
      }

      return { websiteOrder, saleOrder, customer };
    });

    // Non-blocking WhatsApp order confirmation via ERP engine
    void sendErpTemplate(mobile, 'nathan_pos_purchase_receipt', [
      customerName,
      created.websiteOrder.orderNo,
      summaryText.slice(0, 60),
      String(total),
      paymentMode,
    ])
      .then((msgId) =>
        prisma.whatsAppMessageLog.create({
          data: {
            direction: 'OUTBOUND',
            mobile,
            customerName,
            templateName: 'nathan_pos_purchase_receipt',
            automationSlug: 'website_checkout',
            messageBody: `Website Order ${created.websiteOrder.orderNo} (₹${total}) confirmed`,
            whatsappMsgId: msgId,
            status: 'SENT',
          },
        })
      )
      .catch((err) => console.warn('Website checkout WhatsApp notification skipped:', err.message));

    return res.json({
      success: true,
      order: created.websiteOrder,
      saleOrderNo: created.saleOrder.saleNo,
      invoiceNo: created.saleOrder.invoiceNo,
    });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// Storefront Customer Login / Register synced to ERP Customers table
router.post('/auth/login', async (req, res) => {
  try {
    const identifier = String(req.body?.identifier || '').trim();
    const digits = identifier.replace(/\D/g, '').slice(-10);
    const customer = await prisma.customer.findFirst({
      where: {
        OR: [
          ...(digits.length === 10 ? [{ mobile: digits }] : []),
          { email: identifier },
        ],
      },
    });
    if (!customer) {
      return res.status(404).json({ error: 'Account not found. Please register below.' });
    }
    const orders = await prisma.websiteOrder.findMany({
      where: { customerMobile: customer.mobile },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    return res.json({ success: true, customer, orders });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.post('/auth/register', async (req, res) => {
  try {
    const b = req.body || {};
    const mobile = String(b.phone || '').replace(/\D/g, '').slice(-10);
    if (!/^\d{10}$/.test(mobile) || !b.name?.trim()) {
      return res.status(400).json({ error: 'Name and 10-digit mobile number are required' });
    }
    const customer = await prisma.customer.upsert({
      where: { mobile },
      update: {
        name: b.name.trim(),
        ...(b.email ? { email: String(b.email) } : {}),
        ...(b.shopName ? { address: `Shop: ${b.shopName}` } : {}),
      },
      create: {
        code: `CUST-WEB-${mobile.slice(-4)}`,
        name: b.name.trim(),
        mobile,
        email: b.email || null,
        address: b.shopName ? `Shop: ${b.shopName}` : null,
      },
    });
    return res.json({ success: true, customer });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.get('/orders/track', async (req, res) => {
  const mobile = String(req.query.mobile || '').replace(/\D/g, '').slice(-10);
  if (!/^\d{10}$/.test(mobile)) return res.json([]);
  const orders = await prisma.websiteOrder.findMany({
    where: { customerMobile: mobile },
    orderBy: { createdAt: 'desc' },
  });
  return res.json(orders);
});

// Storefront Contact & Dealer Enquiry Form Submissions -> PostgreSQL WebsiteLead
router.post('/leads', async (req, res) => {
  try {
    const b = req.body || {};
    const type = String(b.type || 'CONTACT').toUpperCase();
    const prefix = type === 'DEALER' ? 'DQ' : 'ENQ';
    const leadNo = `${prefix}${Date.now().toString().slice(-6)}`;
    const lead = await prisma.websiteLead.create({
      data: {
        leadNo,
        type,
        name: String(b.name || b.ownerName || 'Website Visitor'),
        shopName: b.shopName || null,
        phone: String(b.phone || ''),
        email: b.email || null,
        city: b.city || null,
        gstin: b.gstin || null,
        topicOrType: b.topic || b.businessType || null,
        message: b.message || null,
        items: b.items || null,
        status: 'NEW',
      },
    });
    return res.json({ success: true, lead });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// ============================================================
// ERP ADMIN ENDPOINTS (Authenticated for ERP Staff/Manager/Owner)
// ============================================================

router.get('/admin/overview', auth, async (_req, res) => {
  const [carts, orders, leads, erpItems] = await Promise.all([
    prisma.websiteCart.findMany({ orderBy: { updatedAt: 'desc' }, take: 100 }),
    prisma.websiteOrder.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
    prisma.websiteLead.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
    prisma.erpItem.findMany({ orderBy: { updatedAt: 'desc' }, take: 100 }),
  ]);

  const activeCarts = carts.filter((c) => c.status === 'ACTIVE' && c.itemCount > 0);
  const websiteRevenue = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((s, o) => s + Number(o.total || 0), 0);

  return res.json({
    summary: {
      activeCartsCount: activeCarts.length,
      activeCartsValue: activeCarts.reduce((s, c) => s + Number(c.total || 0), 0),
      ordersCount: orders.length,
      pendingOrdersCount: orders.filter((o) => o.status === 'PENDING').length,
      websiteRevenue,
      newLeadsCount: leads.filter((l) => l.status === 'NEW').length,
    },
    carts,
    orders,
    leads,
    erpItemsCount: erpItems.length,
  });
});

// Sync website catalog products into ERP inventory (`ErpItem`)
router.post('/admin/sync-catalog', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    let products = Array.isArray(req.body?.products) ? req.body.products : [];
    if (products.length === 0) {
      const candidates = [
        path.resolve(__dirname, '../../prisma/websiteProducts.json'),
        path.resolve(__dirname, '../../../website/src/data/products.json'),
      ];
      const jsonPath = candidates.find((p) => fs.existsSync(p));
      if (jsonPath) {
        products = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
      }
    }
    let created = 0;
    let updated = 0;

    for (const p of products) {
      const code = `WEB-${String(p.id).toUpperCase()}`;
      const existing = await prisma.erpItem.findUnique({ where: { code } });
      if (existing) {
        await prisma.erpItem.update({
          where: { id: existing.id },
          data: {
            mrp: Number(p.mrp || existing.mrp),
            sellingPrice: Number(p.price || existing.sellingPrice),
            emiPrice: Number(p.price || existing.emiPrice),
          },
        });
        updated += 1;
      } else {
        await prisma.erpItem.create({
          data: {
            code,
            name: String(p.name),
            category: String(p.category || 'Electronics'),
            brand: p.brand || null,
            unit: 'Pcs',
            gst: 18,
            taxType: 'Inclusive',
            purchasePrice: Math.round(Number(p.price || 0) * 0.85),
            mrp: Number(p.mrp || p.price || 0),
            sellingPrice: Number(p.price || 0),
            emiPrice: Number(p.price || 0),
            stock: Number(p.stock ?? 5),
            reorderLevel: 3,
            status: p.inStock === false ? 'Inactive' : 'Active',
          },
        });
        created += 1;
      }
    }

    return res.json({ success: true, created, updated, total: created + updated });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// Update WebsiteOrder status (e.g., PENDING -> CONFIRMED -> DISPATCHED -> DELIVERED)
router.patch('/admin/orders/:id', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const status = String(req.body?.status || '').toUpperCase();
    const order = await prisma.websiteOrder.update({
      where: { id: String(req.params.id) },
      data: { status },
    });

    if (order.saleOrderId && (status === 'DELIVERED' || status === 'CONFIRMED')) {
      await prisma.saleOrder.updateMany({
        where: { id: order.saleOrderId },
        data: { status: status === 'DELIVERED' ? 'Paid' : 'Confirmed' },
      });
    }

    if (status === 'DISPATCHED' && /^\d{10}$/.test(order.customerMobile)) {
      const itemsArr = Array.isArray(order.items) ? (order.items as any[]) : [];
      void sendErpTemplate(order.customerMobile, 'nathan_sales_delivery_update', [
        order.customerName,
        order.orderNo,
        itemsArr[0]?.name || 'Order items',
        order.deliveryDate || new Date().toDateString(),
      ]).catch((err) => console.warn('Dispatch WhatsApp alert skipped:', err.message));
    }

    return res.json({ success: true, order });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// Send WhatsApp cart recovery reminder from ERP Cart Monitor
router.post('/admin/carts/:id/remind', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const cart = await prisma.websiteCart.findUnique({ where: { id: String(req.params.id) } });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });
    const mobile = String(req.body?.mobile || cart.customerMobile || '').replace(/\D/g, '').slice(-10);
    if (!/^\d{10}$/.test(mobile)) {
      return res.status(400).json({ error: 'Customer 10-digit mobile number is required to send WhatsApp' });
    }

    const cartItems = Array.isArray(cart.items) ? (cart.items as any[]) : [];
    const summary = cartItems.map((i) => `${i.name} (x${i.quantity})`).join(', ') || 'Selected products';

    const msgId = await sendErpTemplate(mobile, 'nathan_store_visit_enquiry', [
      cart.customerName || 'Customer',
      summary.slice(0, 60),
      cart.sessionId.slice(-8).toUpperCase(),
      'Online Store Cart Desk',
    ]);

    await prisma.websiteCart.update({
      where: { id: cart.id },
      data: { lastReminderAt: new Date(), customerMobile: mobile },
    });

    await prisma.whatsAppMessageLog.create({
      data: {
        direction: 'OUTBOUND',
        mobile,
        customerName: cart.customerName || 'Website Shopper',
        templateName: 'nathan_store_visit_enquiry',
        automationSlug: 'website_cart_recovery',
        messageBody: `Cart reminder sent for ${summary} (₹${cart.total})`,
        whatsappMsgId: msgId,
        status: 'SENT',
      },
    });

    return res.json({ success: true, whatsappMsgId: msgId, to: mobile });
  } catch (e: any) {
    return res.status(400).json({ error: explainMetaApiError(e) });
  }
});

// Convert an active/abandoned website cart into an ERP SaleOrder + WebsiteOrder
router.post('/admin/carts/:id/convert', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const cart = await prisma.websiteCart.findUnique({ where: { id: String(req.params.id) } });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });
    const items = Array.isArray(cart.items) ? (cart.items as any[]) : [];
    if (items.length === 0) return res.status(400).json({ error: 'Cart is empty' });

    const mobile = String(req.body?.mobile || cart.customerMobile || '').replace(/\D/g, '').slice(-10);
    const name = String(req.body?.customerName || cart.customerName || 'Website Customer').trim();
    if (!/^\d{10}$/.test(mobile)) {
      return res.status(400).json({ error: 'Enter customer 10-digit mobile number to convert cart to order' });
    }

    const stamp = Date.now().toString().slice(-6);
    const orderNo = `NA-WEB-${stamp}`;
    const saleNo = `SAL-WEB-${stamp}`;
    const summaryText = items.map((i: any) => `${i.name} (x${i.quantity})`).join(', ');
    const total = Number(cart.total || 0);
    const subtotal = Number(cart.subtotal || 0);
    const gstAmount = Math.round(subtotal - subtotal / 1.18);

    const created = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: { mobile },
        update: { name },
        create: { code: `CUST-WEB-${stamp.slice(-4)}`, name, mobile },
      });

      for (const line of items) {
        const qty = Math.max(1, Number(line.quantity || 1));
        const matched = await matchErpItemForLine(tx, line);
        if (matched && matched.stock >= qty) {
          await tx.erpItem.updateMany({
            where: { id: matched.id, stock: { gte: qty } },
            data: { stock: { decrement: qty } },
          });
        }
      }

      const saleOrder = await tx.saleOrder.create({
        data: {
          saleNo,
          invoiceNo: `INV-WEB-${stamp}`,
          date: new Date().toISOString().slice(0, 10),
          customerId: customer.id,
          customerName: name,
          customerMobile: mobile,
          itemsSummary: summaryText.slice(0, 240),
          qty: cart.itemCount,
          paymentMode: 'UPI',
          subtotal: subtotal - gstAmount,
          gstAmount,
          discountAmount: 0,
          total,
          status: 'Confirmed',
          items,
        },
      });

      const websiteOrder = await tx.websiteOrder.create({
        data: {
          orderNo,
          sessionId: cart.sessionId,
          customerId: customer.id,
          customerName: name,
          customerMobile: mobile,
          addressLine1: 'Converted from ERP Cart Monitor',
          town: 'Thuckalay',
          pincode: '629175',
          paymentMode: 'UPI',
          subtotal,
          deliveryFee: Number(cart.deliveryFee || 0),
          total,
          status: 'CONFIRMED',
          items,
          saleOrderId: saleOrder.id,
        },
      });

      await tx.websiteCart.update({
        where: { id: cart.id },
        data: {
          status: 'CHECKED_OUT',
          orderId: orderNo,
          customerName: name,
          customerMobile: mobile,
        },
      });

      return { websiteOrder, saleOrder };
    });

    return res.json({ success: true, ...created });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

// Update WebsiteLead status
router.patch('/admin/leads/:id', auth, roleCheck('OWNER', 'MANAGER', 'STAFF'), async (req, res) => {
  try {
    const updated = await prisma.websiteLead.update({
      where: { id: String(req.params.id) },
      data: { status: String(req.body?.status || 'CONTACTED').toUpperCase() },
    });
    return res.json({ success: true, lead: updated });
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

export default router;
