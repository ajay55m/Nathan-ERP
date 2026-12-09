import { Router } from 'express';
import { Role } from '@prisma/client';
import prisma from '../config/prisma';
import { auth, roleCheck } from '../middleware/auth';

const router = Router();

const PROTECTED_MENU_IDS = new Set([
  'settings',
  'settings-menus',
  'settings-users',
  'settings-permissions',
]);

interface DefaultMenuSeed {
  id: string;
  label: string;
  iconKey: string;
  route?: string;
  submenus?: Array<{
    id: string;
    label: string;
    iconKey: string;
    route: string;
    matchPrefixes?: string[];
    hidden?: boolean;
  }>;
}

const DEFAULT_MENUS: DefaultMenuSeed[] = [
  { id: 'dashboard', label: 'Dashboard', iconKey: 'faGaugeHigh', route: '/dashboard' },
  {
    id: 'emi',
    label: 'EMI & Finance',
    iconKey: 'faCalendarCheck',
    submenus: [
      { id: 'emi-create', label: 'New EMI Sale', iconKey: 'faFileSignature', route: '/emi/create' },
      { id: 'emi-due', label: 'Due Management', iconKey: 'faBell', route: '/emi/due' },
      { id: 'emi-plans', label: 'Finance Schemes', iconKey: 'faPercent', route: '/emi/plans' },
      { id: 'emi-customers', label: 'EMI Customers (360°)', iconKey: 'faUsers', route: '/emi/customers', matchPrefixes: ['/customers/'] },
      { id: 'emi-reminders', label: 'WhatsApp Reminders', iconKey: 'faCommentSms', route: '/emi/reminders' },
      { id: 'emi-schedule', label: 'EMI Schedule', iconKey: 'faCalendarDays', route: '/emi/schedule' },
      { id: 'emi-collect', label: 'Collect EMI Payment', iconKey: 'faIndianRupeeSign', route: '/emi/collect' },
      { id: 'emi-penalty', label: 'Late Fee / Penalty', iconKey: 'faGavel', route: '/emi/penalty' },
      { id: 'emi-guarantors', label: 'Guarantor Details', iconKey: 'faUserShield', route: '/emi/guarantors' },
      { id: 'emi-closure', label: 'EMI Closure', iconKey: 'faCircleCheck', route: '/emi/closure' },
      { id: 'emi-reports', label: 'EMI Reports', iconKey: 'faChartPie', route: '/emi/reports' },
    ],
  },
  {
    id: 'master',
    label: 'Master Catalog',
    iconKey: 'faBoxesStacked',
    submenus: [
      { id: 'master-items', label: 'Item List', iconKey: 'faList', route: '/items/list', matchPrefixes: ['/items/add', '/items/edit'] },
      { id: 'master-categories', label: 'Categories', iconKey: 'faLayerGroup', route: '/items/categories' },
      { id: 'master-subcategories', label: 'Sub-Categories', iconKey: 'faSitemap', route: '/items/sub-categories' },
      { id: 'master-brands', label: 'Brands', iconKey: 'faTags', route: '/items/brands' },
      { id: 'master-customers', label: 'Customer Directory', iconKey: 'faAddressBook', route: '/customers/list', matchPrefixes: ['/customers/add', '/customers/edit'] },
      { id: 'master-kyc', label: 'KYC Documents', iconKey: 'faIdCard', route: '/customers/kyc' },
      { id: 'master-suppliers', label: 'Supplier List', iconKey: 'faAddressCard', route: '/suppliers/list', matchPrefixes: ['/suppliers/add', '/suppliers/edit'] },
    ],
  },
  {
    id: 'sales',
    label: 'Sales & POS',
    iconKey: 'faSackDollar',
    submenus: [
      { id: 'sales-pos', label: 'POS Billing', iconKey: 'faCashRegister', route: '/sales/pos' },
      { id: 'sales-list', label: 'Sales List', iconKey: 'faReceipt', route: '/sales/list' },
      { id: 'sales-website-carts', label: 'Website Carts & Orders', iconKey: 'faCartShopping', route: '/sales/website-carts' },
      { id: 'sales-returns', label: 'Sales Return', iconKey: 'faArrowRotateLeft', route: '/sales/returns' },
      { id: 'sales-delivery', label: 'Delivery Challan', iconKey: 'faTruckFast', route: '/sales/delivery' },
      { id: 'sales-payments', label: 'Customer Payments', iconKey: 'faHandHoldingDollar', route: '/sales/payments' },
      { id: 'sales-reports', label: 'Sales Reports', iconKey: 'faChartLine', route: '/sales/reports' },
    ],
  },
  {
    id: 'purchase',
    label: 'Purchase',
    iconKey: 'faCartShopping',
    submenus: [
      { id: 'purchase-new', label: 'New Purchase Order', iconKey: 'faFileCirclePlus', route: '/purchase/new' },
      { id: 'purchase-orders', label: 'Purchase Order List', iconKey: 'faListCheck', route: '/purchase/orders' },
      { id: 'purchase-bills', label: 'Purchase Bills', iconKey: 'faFileInvoice', route: '/purchase/bills' },
      { id: 'purchase-returns', label: 'Purchase Return', iconKey: 'faRotateLeft', route: '/purchase/returns' },
      { id: 'purchase-payments', label: 'Supplier Payments', iconKey: 'faMoneyBillTransfer', route: '/purchase/payments', hidden: true },
      { id: 'purchase-reports', label: 'Purchase Reports', iconKey: 'faChartColumn', route: '/purchase/reports' },
    ],
  },
  {
    id: 'stock',
    label: 'Stock',
    iconKey: 'faWarehouse',
    submenus: [
      { id: 'stock-current', label: 'Current Stock', iconKey: 'faCubes', route: '/stock/current' },
      { id: 'stock-adjustment', label: 'Stock Adjustment', iconKey: 'faSliders', route: '/stock/adjustment' },
      { id: 'stock-opening', label: 'Opening Stock', iconKey: 'faBoxOpen', route: '/stock/opening' },
      { id: 'stock-alerts', label: 'Low Stock Alerts', iconKey: 'faTriangleExclamation', route: '/stock/alerts' },
    ],
  },
  {
    id: 'invoice',
    label: 'Invoices & GST',
    iconKey: 'faFileInvoiceDollar',
    submenus: [
      { id: 'invoice-generate', label: 'Generate Invoice', iconKey: 'faFileCirclePlus', route: '/invoice/generate' },
      { id: 'invoice-notes', label: 'Credit / Debit Note', iconKey: 'faFileCircleMinus', route: '/invoice/notes' },
    ],
  },
  {
    id: 'accounts',
    label: 'Accounts',
    iconKey: 'faCalculator',
    submenus: [
      { id: 'accounts-expenses', label: 'Expenses', iconKey: 'faMoneyBillWave', route: '/accounts/expenses' },
      { id: 'accounts-income', label: 'Income', iconKey: 'faCoins', route: '/accounts/income' },
      { id: 'accounts-cashbank', label: 'Cash / Bank Book', iconKey: 'faBuildingColumns', route: '/accounts/cash-bank' },
      { id: 'accounts-daybook', label: 'Day Book', iconKey: 'faBookBookmark', route: '/accounts/day-book' },
      { id: 'accounts-pnl', label: 'Profit & Loss', iconKey: 'faScaleBalanced', route: '/accounts/profit-loss' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    iconKey: 'faChartSimple',
    submenus: [
      { id: 'reports-sales', label: 'Sales Report', iconKey: 'faChartLine', route: '/reports/sales' },
      { id: 'reports-purchase', label: 'Purchase Report', iconKey: 'faChartColumn', route: '/reports/purchase' },
      { id: 'reports-stock', label: 'Stock Report', iconKey: 'faCubes', route: '/reports/stock' },
      { id: 'reports-emi', label: 'EMI Collection Report', iconKey: 'faChartPie', route: '/reports/emi' },
      { id: 'reports-profit', label: 'Profit Report', iconKey: 'faScaleBalanced', route: '/reports/profit' },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    iconKey: 'faGear',
    submenus: [
      { id: 'settings-menus', label: 'Menu Create', iconKey: 'faBarsStaggered', route: '/settings/menus' },
      { id: 'settings-users', label: 'User Create', iconKey: 'faUserPlus', route: '/settings/users' },
      { id: 'settings-permissions', label: 'User Permission', iconKey: 'faUserLock', route: '/settings/permissions' },
    ],
  },
];

const STAFF_DEFAULT_IDS = new Set([
  'dashboard',
  'emi',
  'emi-create',
  'emi-due',
  'emi-customers',
  'emi-schedule',
  'emi-collect',
  'master',
  'master-items',
  'master-customers',
  'sales',
  'sales-pos',
  'sales-list',
  'stock',
  'stock-current',
  'stock-alerts',
]);

async function seedDefaultMenus(resetExisting = false) {
  if (resetExisting) {
    await prisma.appMenu.deleteMany({ where: { isCustom: true } });
  }

  for (let i = 0; i < DEFAULT_MENUS.length; i++) {
    const m = DEFAULT_MENUS[i];
    await prisma.appMenu.upsert({
      where: { id: m.id },
      update: resetExisting
        ? {
            parentId: null,
            label: m.label,
            iconKey: m.iconKey,
            route: m.route || null,
            sortOrder: i,
            hidden: false,
            isCustom: false,
          }
        : {},
      create: {
        id: m.id,
        parentId: null,
        label: m.label,
        iconKey: m.iconKey,
        route: m.route || null,
        sortOrder: i,
        hidden: false,
        isCustom: false,
      },
    });

    const subs = m.submenus || [];
    for (let j = 0; j < subs.length; j++) {
      const s = subs[j];
      await prisma.appMenu.upsert({
        where: { id: s.id },
        update: resetExisting
          ? {
              parentId: m.id,
              label: s.label,
              iconKey: s.iconKey,
              route: s.route,
              matchPrefixes: s.matchPrefixes || undefined,
              sortOrder: j,
              hidden: Boolean(s.hidden),
              isCustom: false,
            }
          : {},
        create: {
          id: s.id,
          parentId: m.id,
          label: s.label,
          iconKey: s.iconKey,
          route: s.route,
          matchPrefixes: s.matchPrefixes || undefined,
          sortOrder: j,
          hidden: Boolean(s.hidden),
          isCustom: false,
        },
      });
    }
  }

  const allMenus = await prisma.appMenu.findMany({ select: { id: true, parentId: true } });
  const existingRolePerms = await prisma.roleMenuPermission.findMany({
    select: { role: true, menuId: true },
  });
  const existingSet = new Set(existingRolePerms.map((p) => `${p.role}:${p.menuId}`));

  const toCreate: Array<{ role: Role; menuId: string; allowed: boolean }> = [];
  for (const m of allMenus) {
    const isSettings = m.id === 'settings' || m.parentId === 'settings';
    const roles: Array<{ role: Role; allowed: boolean }> = [
      { role: 'OWNER', allowed: true },
      { role: 'MANAGER', allowed: !isSettings },
      { role: 'STAFF', allowed: STAFF_DEFAULT_IDS.has(m.id) },
    ];
    for (const r of roles) {
      if (!existingSet.has(`${r.role}:${m.id}`)) {
        toCreate.push({ role: r.role, menuId: m.id, allowed: r.allowed });
      }
    }
  }

  if (toCreate.length > 0) {
    await prisma.roleMenuPermission.createMany({ data: toCreate, skipDuplicates: true });
  }
}

async function ensureMenusSeeded() {
  const count = await prisma.appMenu.count();
  if (count === 0) {
    await seedDefaultMenus(false);
  }
}

async function fetchMenuTree() {
  await ensureMenusSeeded();
  const rows = await prisma.appMenu.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });

  const childrenByParent = new Map<string, typeof rows>();
  const topLevel: typeof rows = [];

  for (const row of rows) {
    if (!row.parentId) {
      topLevel.push(row);
    } else {
      const list = childrenByParent.get(row.parentId) || [];
      list.push(row);
      childrenByParent.set(row.parentId, list);
    }
  }

  return topLevel.map((m) => {
    const subs = childrenByParent.get(m.id) || [];
    return {
      id: m.id,
      label: m.label,
      iconKey: m.iconKey,
      route: m.route || '',
      hidden: m.hidden,
      isCustom: m.isCustom,
      submenus: subs.length
        ? subs.map((s) => ({
            id: s.id,
            label: s.label,
            iconKey: s.iconKey,
            route: s.route || '',
            matchPrefixes: Array.isArray(s.matchPrefixes) ? s.matchPrefixes : undefined,
            hidden: s.hidden,
            isCustom: s.isCustom,
          }))
        : undefined,
    };
  });
}

async function fetchPermissionMaps() {
  await ensureMenusSeeded();
  const [roleRows, userRows] = await Promise.all([
    prisma.roleMenuPermission.findMany(),
    prisma.userMenuPermission.findMany(),
  ]);

  const roles: Record<Role, Record<string, boolean>> = {
    OWNER: {},
    MANAGER: {},
    STAFF: {},
  };
  for (const r of roleRows) {
    roles[r.role][r.menuId] = r.allowed;
  }

  const users: Record<string, Record<string, boolean>> = {};
  for (const u of userRows) {
    if (!users[u.userId]) users[u.userId] = {};
    users[u.userId][u.menuId] = u.allowed;
  }

  return { roles, users };
}

router.get('/bootstrap', auth, async (req, res) => {
  try {
    const [menus, permMaps] = await Promise.all([fetchMenuTree(), fetchPermissionMaps()]);
    const roleMap = permMaps.roles[req.user!.role] || {};
    const userOverride = permMaps.users[req.user!.id] || {};
    const myPermissions = { ...roleMap, ...userOverride };

    const canManage = req.user!.role === 'OWNER' || req.user!.role === 'MANAGER';
    return res.json({
      menus,
      myPermissions,
      permissions: canManage ? permMaps : undefined,
    });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.get('/menus', auth, async (_req, res) => {
  try {
    const menus = await fetchMenuTree();
    return res.json(menus);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post('/menus', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const { menuType = 'submenu', parentId, label, route, iconKey = 'faList' } = req.body || {};
    const cleanLabel = String(label || '').trim();
    if (!cleanLabel) {
      return res.status(400).json({ error: 'Menu title is required' });
    }

    await ensureMenusSeeded();

    if (menuType === 'submenu') {
      if (!parentId) {
        return res.status(400).json({ error: 'Parent menu is required for submenu' });
      }
      const parent = await prisma.appMenu.findUnique({ where: { id: String(parentId) } });
      if (!parent) {
        return res.status(404).json({ error: 'Parent menu not found' });
      }
    }

    const slug = cleanLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = `custom-${slug || 'menu'}-${Date.now().toString(36)}`;

    const rawRoute = String(route || '').trim();
    const normalizedRoute = rawRoute
      ? rawRoute.startsWith('/')
        ? rawRoute
        : `/${rawRoute}`
      : `/custom/${slug || id}`;

    const siblingAgg = await prisma.appMenu.aggregate({
      where: { parentId: menuType === 'submenu' ? String(parentId) : null },
      _max: { sortOrder: true },
    });
    const nextSort = (siblingAgg._max.sortOrder ?? -1) + 1;

    await prisma.appMenu.create({
      data: {
        id,
        parentId: menuType === 'submenu' ? String(parentId) : null,
        label: cleanLabel,
        iconKey: String(iconKey || 'faList').trim() || 'faList',
        route: normalizedRoute,
        sortOrder: nextSort,
        hidden: false,
        isCustom: true,
      },
    });

    if (menuType === 'submenu' && parentId) {
      await prisma.appMenu.update({
        where: { id: String(parentId) },
        data: { route: null },
      });
    }

    await prisma.roleMenuPermission.createMany({
      data: [
        { role: 'OWNER', menuId: id, allowed: true },
        { role: 'MANAGER', menuId: id, allowed: parentId !== 'settings' },
        { role: 'STAFF', menuId: id, allowed: false },
      ],
      skipDuplicates: true,
    });

    const menus = await fetchMenuTree();
    return res.json(menus);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.patch('/menus/:id', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const id = String(req.params.id);
    const { label, route, iconKey, hidden } = req.body || {};

    const existing = await prisma.appMenu.findUnique({
      where: { id },
      include: { _count: { select: { submenus: true } } },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Menu not found' });
    }

    const updateData: any = {};
    if (label !== undefined) {
      const cleanLabel = String(label).trim();
      if (!cleanLabel) return res.status(400).json({ error: 'Menu title cannot be empty' });
      updateData.label = cleanLabel;
    }
    if (iconKey !== undefined) {
      updateData.iconKey = String(iconKey).trim() || 'faList';
    }
    if (route !== undefined && existing._count.submenus === 0) {
      const rawRoute = String(route).trim();
      updateData.route = rawRoute ? (rawRoute.startsWith('/') ? rawRoute : `/${rawRoute}`) : null;
    }
    if (hidden !== undefined && !PROTECTED_MENU_IDS.has(id)) {
      updateData.hidden = Boolean(hidden);
    }

    await prisma.appMenu.update({ where: { id }, data: updateData });
    const menus = await fetchMenuTree();
    return res.json(menus);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.delete('/menus/:id', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const id = String(req.params.id);
    if (PROTECTED_MENU_IDS.has(id)) {
      return res.status(400).json({ error: 'Core Settings menus cannot be deleted' });
    }
    await prisma.appMenu.delete({ where: { id } });
    const menus = await fetchMenuTree();
    return res.json(menus);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.post('/menus/reset', auth, roleCheck('OWNER', 'MANAGER'), async (_req, res) => {
  try {
    await seedDefaultMenus(true);
    const menus = await fetchMenuTree();
    return res.json(menus);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.get('/permissions', auth, roleCheck('OWNER', 'MANAGER'), async (_req, res) => {
  try {
    const perms = await fetchPermissionMaps();
    return res.json(perms);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.put('/permissions/role/:role', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const roleParam = String(req.params.role).toUpperCase() as Role;
    if (!['OWNER', 'MANAGER', 'STAFF'].includes(roleParam)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const accessMap = req.body?.permissions || {};
    const validMenus = await prisma.appMenu.findMany({ select: { id: true } });
    const validIds = new Set(validMenus.map((m) => m.id));

    const entries = Object.entries(accessMap).filter(([menuId]) => validIds.has(menuId));
    await prisma.$transaction(
      entries.map(([menuId, allowed]) =>
        prisma.roleMenuPermission.upsert({
          where: { role_menuId: { role: roleParam, menuId } },
          update: { allowed: Boolean(allowed) },
          create: { role: roleParam, menuId, allowed: Boolean(allowed) },
        })
      )
    );

    const perms = await fetchPermissionMaps();
    return res.json(perms);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.put('/permissions/user/:userId', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const userId = String(req.params.userId);
    const userExists = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!userExists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const accessMap = req.body?.permissions || {};
    const validMenus = await prisma.appMenu.findMany({ select: { id: true } });
    const validIds = new Set(validMenus.map((m) => m.id));

    const entries = Object.entries(accessMap).filter(([menuId]) => validIds.has(menuId));
    await prisma.$transaction(
      entries.map(([menuId, allowed]) =>
        prisma.userMenuPermission.upsert({
          where: { userId_menuId: { userId, menuId } },
          update: { allowed: Boolean(allowed) },
          create: { userId, menuId, allowed: Boolean(allowed) },
        })
      )
    );

    const perms = await fetchPermissionMaps();
    return res.json(perms);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

router.delete('/permissions/user/:userId', auth, roleCheck('OWNER', 'MANAGER'), async (req, res) => {
  try {
    const userId = String(req.params.userId);
    await prisma.userMenuPermission.deleteMany({ where: { userId } });
    const perms = await fetchPermissionMaps();
    return res.json(perms);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
});

export default router;
