import {
  fas,
  faGaugeHigh,
  faBoxesStacked,
  faList,
  faLayerGroup,
  faSitemap,
  faTags,
  faCartShopping,
  faFileCirclePlus,
  faListCheck,
  faFileInvoice,
  faRotateLeft,
  faMoneyBillTransfer,
  faChartColumn,
  faWarehouse,
  faCubes,
  faSliders,
  faBoxOpen,
  faTriangleExclamation,
  faSackDollar,
  faCashRegister,
  faReceipt,
  faArrowRotateLeft,
  faTruckFast,
  faHandHoldingDollar,
  faChartLine,
  faFileInvoiceDollar,
  faFileCircleMinus,
  faCalendarCheck,
  faPercent,
  faFileSignature,
  faUsers,
  faCalendarDays,
  faIndianRupeeSign,
  faBell,
  faGavel,
  faCommentSms,
  faUserShield,
  faCircleCheck,
  faChartPie,
  faAddressBook,
  faIdCard,
  faAddressCard,
  faCalculator,
  faMoneyBillWave,
  faCoins,
  faBuildingColumns,
  faBookBookmark,
  faScaleBalanced,
  faChartSimple,
  faGear,
  faUserLock,
  faUserPlus,
  faBarsStaggered,
  faFolderOpen,
  faStore,
  faClipboardList,
  faChartArea,
  faWallet,
  faFileLines,
} from '@fortawesome/free-solid-svg-icons';

export const MENU_ICONS = {
  faGaugeHigh,
  faBoxesStacked,
  faList,
  faLayerGroup,
  faSitemap,
  faTags,
  faCartShopping,
  faFileCirclePlus,
  faListCheck,
  faFileInvoice,
  faRotateLeft,
  faMoneyBillTransfer,
  faChartColumn,
  faWarehouse,
  faCubes,
  faSliders,
  faBoxOpen,
  faTriangleExclamation,
  faSackDollar,
  faCashRegister,
  faReceipt,
  faArrowRotateLeft,
  faTruckFast,
  faHandHoldingDollar,
  faChartLine,
  faFileInvoiceDollar,
  faFileCircleMinus,
  faCalendarCheck,
  faPercent,
  faFileSignature,
  faUsers,
  faCalendarDays,
  faIndianRupeeSign,
  faBell,
  faGavel,
  faCommentSms,
  faUserShield,
  faCircleCheck,
  faChartPie,
  faAddressBook,
  faIdCard,
  faAddressCard,
  faCalculator,
  faMoneyBillWave,
  faCoins,
  faBuildingColumns,
  faBookBookmark,
  faScaleBalanced,
  faChartSimple,
  faGear,
  faUserLock,
  faUserPlus,
  faBarsStaggered,
  faFolderOpen,
  faStore,
  faClipboardList,
  faChartArea,
  faWallet,
  faFileLines,
};

export const MENU_ICON_OPTIONS = [
  { value: 'faList', label: 'List' },
  { value: 'faGaugeHigh', label: 'Dashboard' },
  { value: 'faUsers', label: 'Users' },
  { value: 'faUserPlus', label: 'User Create' },
  { value: 'faUserLock', label: 'Permissions' },
  { value: 'faUserShield', label: 'Shield / Security' },
  { value: 'faBarsStaggered', label: 'Menu / Structure' },
  { value: 'faSitemap', label: 'Hierarchy' },
  { value: 'faGear', label: 'Settings' },
  { value: 'faBoxesStacked', label: 'Inventory / Catalog' },
  { value: 'faCartShopping', label: 'Sales / Cart' },
  { value: 'faReceipt', label: 'Billing / Receipt' },
  { value: 'faFileInvoiceDollar', label: 'Invoice / GST' },
  { value: 'faWarehouse', label: 'Warehouse / Stock' },
  { value: 'faCalendarCheck', label: 'EMI / Schedule' },
  { value: 'faCalculator', label: 'Accounts' },
  { value: 'faChartSimple', label: 'Reports' },
  { value: 'faStore', label: 'Store / Branch' },
  { value: 'faFolderOpen', label: 'Module / Folder' },
  { value: 'faClipboardList', label: 'Orders / Tasks' },
  { value: 'faWallet', label: 'Payments' },
  { value: 'faFileLines', label: 'Documents' },
];

export function normalizeIconKey(raw) {
  const input = String(raw || '').trim();
  if (!input) return 'faList';
  const cleaned = input
    .replace(/\b(fa-solid|fa-regular|fa-light|fas|far)\b/gi, '')
    .trim();
  const token = cleaned.split(/\s+/)[0] || '';
  if (!token) return 'faList';
  if (/^fa[A-Z0-9]/.test(token) && fas[token]) return token;
  const withoutPrefix = token.replace(/^fa-/i, '').replace(/^fa(?=[A-Z])/, '');
  const camel = withoutPrefix
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
  const candidate = camel ? `fa${camel}` : 'faList';
  if (fas[candidate]) return candidate;
  if (fas[token]) return token;
  return token;
}

export function resolveMenuIcon(item) {
  if (!item) return faList;
  const key = item.iconKey || (typeof item === 'string' ? item : '');
  if (key) {
    if (MENU_ICONS[key]) return MENU_ICONS[key];
    if (fas[key]) return fas[key];
    const normalized = normalizeIconKey(key);
    if (MENU_ICONS[normalized]) return MENU_ICONS[normalized];
    if (fas[normalized]) return fas[normalized];
  }
  if (item.icon && typeof item.icon === 'object' && item.icon.iconName) return item.icon;
  return faList;
}

export const menuConfig = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: faGaugeHigh,
    route: '/dashboard',
  },
  {
    id: 'emi',
    label: 'EMI & Finance',
    icon: faCalendarCheck,
    submenus: [
      { id: 'emi-create', label: 'New EMI Sale', icon: faFileSignature, route: '/emi/create' },
      { id: 'emi-due', label: 'Due Management', icon: faBell, route: '/emi/due' },
      { id: 'emi-plans', label: 'Finance Schemes', icon: faPercent, route: '/emi/plans' },
      { id: 'emi-customers', label: 'EMI Customers (360°)', icon: faUsers, route: '/emi/customers', matchPrefixes: ['/customers/'] },
      { id: 'emi-reminders', label: 'WhatsApp Reminders', icon: faCommentSms, route: '/emi/reminders' },
      { id: 'emi-schedule', label: 'EMI Schedule', icon: faCalendarDays, route: '/emi/schedule' },
      { id: 'emi-collect', label: 'Collect EMI Payment', icon: faIndianRupeeSign, route: '/emi/collect' },
      { id: 'emi-penalty', label: 'Late Fee / Penalty', icon: faGavel, route: '/emi/penalty' },
      { id: 'emi-guarantors', label: 'Guarantor Details', icon: faUserShield, route: '/emi/guarantors' },
      { id: 'emi-closure', label: 'EMI Closure', icon: faCircleCheck, route: '/emi/closure' },
      { id: 'emi-reports', label: 'EMI Reports', icon: faChartPie, route: '/emi/reports' },
    ],
  },
  {
    id: 'master',
    label: 'Master Catalog',
    icon: faBoxesStacked,
    submenus: [
      { id: 'master-items', label: 'Item List', icon: faList, route: '/items/list', matchPrefixes: ['/items/add', '/items/edit'] },
      { id: 'master-categories', label: 'Categories', icon: faLayerGroup, route: '/items/categories' },
      { id: 'master-subcategories', label: 'Sub-Categories', icon: faSitemap, route: '/items/sub-categories' },
      { id: 'master-brands', label: 'Brands', icon: faTags, route: '/items/brands' },
      { id: 'master-customers', label: 'Customer Directory', icon: faAddressBook, route: '/customers/list', matchPrefixes: ['/customers/add', '/customers/edit'] },
      { id: 'master-kyc', label: 'KYC Documents', icon: faIdCard, route: '/customers/kyc' },
      { id: 'master-suppliers', label: 'Supplier List', icon: faAddressCard, route: '/suppliers/list', matchPrefixes: ['/suppliers/add', '/suppliers/edit'] },
    ],
  },
  {
    id: 'sales',
    label: 'Sales & POS',
    icon: faSackDollar,
    submenus: [
      { id: 'sales-pos', label: 'POS Billing', icon: faCashRegister, route: '/sales/pos' },
      { id: 'sales-list', label: 'Sales List', icon: faReceipt, route: '/sales/list' },
      { id: 'sales-website-carts', label: 'Website Carts & Orders', icon: faCartShopping, route: '/sales/website-carts' },
      { id: 'sales-returns', label: 'Sales Return', icon: faArrowRotateLeft, route: '/sales/returns' },
      { id: 'sales-delivery', label: 'Delivery Challan', icon: faTruckFast, route: '/sales/delivery' },
      { id: 'sales-payments', label: 'Customer Payments', icon: faHandHoldingDollar, route: '/sales/payments' },
      { id: 'sales-reports', label: 'Sales Reports', icon: faChartLine, route: '/sales/reports' },
    ],
  },
  {
    id: 'purchase',
    label: 'Purchase',
    icon: faCartShopping,
    submenus: [
      { id: 'purchase-new', label: 'New Purchase Order', icon: faFileCirclePlus, route: '/purchase/new' },
      { id: 'purchase-orders', label: 'Purchase Order List', icon: faListCheck, route: '/purchase/orders' },
      { id: 'purchase-bills', label: 'Purchase Bills', icon: faFileInvoice, route: '/purchase/bills' },
      { id: 'purchase-returns', label: 'Purchase Return', icon: faRotateLeft, route: '/purchase/returns' },
      { id: 'purchase-payments', label: 'Supplier Payments', icon: faMoneyBillTransfer, route: '/purchase/payments', hidden: true },
      { id: 'purchase-reports', label: 'Purchase Reports', icon: faChartColumn, route: '/purchase/reports' },
    ],
  },
  {
    id: 'stock',
    label: 'Stock',
    icon: faWarehouse,
    submenus: [
      { id: 'stock-current', label: 'Current Stock', icon: faCubes, route: '/stock/current' },
      { id: 'stock-adjustment', label: 'Stock Adjustment', icon: faSliders, route: '/stock/adjustment' },
      { id: 'stock-opening', label: 'Opening Stock', icon: faBoxOpen, route: '/stock/opening' },
      { id: 'stock-alerts', label: 'Low Stock Alerts', icon: faTriangleExclamation, route: '/stock/alerts' },
    ],
  },
  {
    id: 'invoice',
    label: 'Invoices & GST',
    icon: faFileInvoiceDollar,
    submenus: [
      { id: 'invoice-generate', label: 'Generate Invoice', icon: faFileCirclePlus, route: '/invoice/generate' },
      { id: 'invoice-notes', label: 'Credit / Debit Note', icon: faFileCircleMinus, route: '/invoice/notes' },
    ],
  },
  {
    id: 'accounts',
    label: 'Accounts',
    icon: faCalculator,
    submenus: [
      { id: 'accounts-expenses', label: 'Expenses', icon: faMoneyBillWave, route: '/accounts/expenses' },
      { id: 'accounts-income', label: 'Income', icon: faCoins, route: '/accounts/income' },
      { id: 'accounts-cashbank', label: 'Cash / Bank Book', icon: faBuildingColumns, route: '/accounts/cash-bank' },
      { id: 'accounts-daybook', label: 'Day Book', icon: faBookBookmark, route: '/accounts/day-book' },
      { id: 'accounts-pnl', label: 'Profit & Loss', icon: faScaleBalanced, route: '/accounts/profit-loss' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: faChartSimple,
    submenus: [
      { id: 'reports-sales', label: 'Sales Report', icon: faChartLine, route: '/reports/sales' },
      { id: 'reports-purchase', label: 'Purchase Report', icon: faChartColumn, route: '/reports/purchase' },
      { id: 'reports-stock', label: 'Stock Report', icon: faCubes, route: '/reports/stock' },
      { id: 'reports-emi', label: 'EMI Collection Report', icon: faChartPie, route: '/reports/emi' },
      { id: 'reports-profit', label: 'Profit Report', icon: faScaleBalanced, route: '/reports/profit' },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: faGear,
    submenus: [
      { id: 'settings-menus', label: 'Menu Create', icon: faBarsStaggered, iconKey: 'faBarsStaggered', route: '/settings/menus' },
      { id: 'settings-users', label: 'User Create', icon: faUserPlus, iconKey: 'faUserPlus', route: '/settings/users' },
      { id: 'settings-permissions', label: 'User Permission', icon: faUserLock, iconKey: 'faUserLock', route: '/settings/permissions' },
    ],
  },
];

export const flatMenuRoutes = menuConfig
  .filter((m) => !m.hidden)
  .flatMap((m) =>
    m.submenus
      ? m.submenus.filter((s) => !s.hidden).map((s) => ({ ...s, parent: m.label }))
      : [{ ...m, parent: 'Main' }]
  );
