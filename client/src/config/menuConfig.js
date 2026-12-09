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
  faCouch,
  faBullhorn,
  faRobot,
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
  faCouch,
  faBullhorn,
  faRobot,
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
  { value: 'faCouch', label: 'Furniture' },
  { value: 'faCommentSms', label: 'WhatsApp / SMS' },
  { value: 'faBullhorn', label: 'Campaigns' },
  { value: 'faRobot', label: 'Automation' },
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
    iconKey: 'faGaugeHigh',
    route: '/dashboard',
  },
  {
    id: 'sales',
    label: 'Sales & POS',
    icon: faCartShopping,
    iconKey: 'faCartShopping',
    submenus: [
      { id: 'sales-pos', label: 'New Sale / Billing', icon: faCashRegister, iconKey: 'faCashRegister', route: '/sales/pos' },
      { id: 'sales-list', label: 'Sales Bills List', icon: faReceipt, iconKey: 'faReceipt', route: '/sales/list' },
      { id: 'sales-quotation', label: 'Quotation / Enquiry', icon: faClipboardList, iconKey: 'faClipboardList', route: '/sales/website-carts' },
      { id: 'sales-returns', label: 'Sales Return & Exchange', icon: faArrowRotateLeft, iconKey: 'faArrowRotateLeft', route: '/sales/returns' },
      { id: 'sales-delivery', label: 'Delivery & Installation', icon: faTruckFast, iconKey: 'faTruckFast', route: '/sales/delivery' },
    ],
  },
  {
    id: 'emi',
    label: 'EMI & Finance',
    icon: faSackDollar,
    iconKey: 'faSackDollar',
    submenus: [
      { id: 'emi-create', label: 'New EMI Sale', icon: faFileSignature, iconKey: 'faFileSignature', route: '/emi/create' },
      { id: 'emi-due', label: 'Due Management', icon: faBell, iconKey: 'faBell', route: '/emi/due' },
      { id: 'emi-customers', label: 'EMI Customers (360°)', icon: faUsers, iconKey: 'faUsers', route: '/emi/customers', matchPrefixes: ['/customers/'] },
      { id: 'emi-plans', label: 'Finance Schemes', icon: faPercent, iconKey: 'faPercent', route: '/emi/plans' },
      { id: 'emi-reports', label: 'EMI Reports & Closure', icon: faChartPie, iconKey: 'faChartPie', route: '/emi/reports' },
    ],
  },
  {
    id: 'customers',
    label: 'Customers',
    icon: faAddressBook,
    iconKey: 'faAddressBook',
    submenus: [
      { id: 'customers-all', label: 'All Customers', icon: faUsers, iconKey: 'faUsers', route: '/customers/list', matchPrefixes: ['/customers/add', '/customers/edit'] },
      { id: 'customers-enquiries', label: 'Customer Enquiries (WhatsApp)', icon: faCommentSms, iconKey: 'faCommentSms', route: '/emi/reminders?tab=chats' },
    ],
  },
  {
    id: 'purchase',
    label: 'Purchase',
    icon: faBoxOpen,
    iconKey: 'faBoxOpen',
    submenus: [
      { id: 'purchase-new', label: 'New Purchase', icon: faFileCirclePlus, iconKey: 'faFileCirclePlus', route: '/purchase/new' },
      { id: 'purchase-bills', label: 'Purchase Bills List', icon: faFileInvoice, iconKey: 'faFileInvoice', route: '/purchase/bills', matchPrefixes: ['/purchase/orders', '/purchase/edit'] },
      { id: 'purchase-suppliers', label: 'Suppliers & Outstanding', icon: faAddressCard, iconKey: 'faAddressCard', route: '/suppliers/list', matchPrefixes: ['/suppliers/add', '/suppliers/edit'] },
      { id: 'purchase-returns', label: 'Purchase Return', icon: faRotateLeft, iconKey: 'faRotateLeft', route: '/purchase/returns' },
    ],
  },
  {
    id: 'stock',
    label: 'Stock',
    icon: faWarehouse,
    iconKey: 'faWarehouse',
    submenus: [
      { id: 'stock-current', label: 'Current Stock', icon: faCubes, iconKey: 'faCubes', route: '/stock/current' },
      { id: 'stock-transfer', label: 'Stock Transfer (Godown to Shop)', icon: faSliders, iconKey: 'faSliders', route: '/stock/adjustment' },
      { id: 'stock-alerts', label: 'Low Stock Alert', icon: faTriangleExclamation, iconKey: 'faTriangleExclamation', route: '/stock/alerts' },
      { id: 'stock-audit', label: 'Stock Audit', icon: faListCheck, iconKey: 'faListCheck', route: '/stock/opening' },
    ],
  },
  {
    id: 'furniture',
    label: 'Furniture Orders',
    icon: faCouch,
    iconKey: 'faCouch',
    submenus: [
      { id: 'furniture-custom', label: 'Custom Orders', icon: faCouch, iconKey: 'faCouch', route: '/furniture/custom' },
      { id: 'furniture-ready', label: 'Ready For Delivery', icon: faTruckFast, iconKey: 'faTruckFast', route: '/furniture/ready' },
    ],
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp Automation',
    icon: faCommentSms,
    iconKey: 'faCommentSms',
    submenus: [
      { id: 'wa-templates', label: 'Templates', icon: faFileLines, iconKey: 'faFileLines', route: '/emi/reminders?tab=templates' },
      { id: 'wa-rules', label: 'Automation Rules', icon: faRobot, iconKey: 'faRobot', route: '/emi/reminders?tab=automations' },
      { id: 'wa-campaign', label: 'Send Offer / Campaign', icon: faBullhorn, iconKey: 'faBullhorn', route: '/emi/reminders?tab=broadcast' },
      { id: 'wa-logs', label: 'Message Logs', icon: faCalendarCheck, iconKey: 'faCalendarCheck', route: '/emi/reminders?tab=messages' },
    ],
  },
  {
    id: 'accounts',
    label: 'Accounts',
    icon: faFileInvoiceDollar,
    iconKey: 'faFileInvoiceDollar',
    submenus: [
      { id: 'accounts-income', label: 'Income', icon: faCoins, iconKey: 'faCoins', route: '/accounts/income' },
      { id: 'accounts-expenses', label: 'Expenses', icon: faMoneyBillWave, iconKey: 'faMoneyBillWave', route: '/accounts/expenses' },
      { id: 'accounts-cashbank', label: 'Cash & Bank (Day Close)', icon: faBuildingColumns, iconKey: 'faBuildingColumns', route: '/accounts/cash-bank', matchPrefixes: ['/accounts/day-book'] },
      { id: 'accounts-supplier-pay', label: 'Supplier Payments', icon: faMoneyBillTransfer, iconKey: 'faMoneyBillTransfer', route: '/purchase/payments' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: faChartSimple,
    iconKey: 'faChartSimple',
    submenus: [
      { id: 'reports-sales', label: 'Sales Report', icon: faChartLine, iconKey: 'faChartLine', route: '/reports/sales' },
      { id: 'reports-purchase-stock', label: 'Purchase & Stock Report', icon: faChartColumn, iconKey: 'faChartColumn', route: '/reports/purchase', matchPrefixes: ['/reports/stock'] },
      { id: 'reports-emi', label: 'EMI Collection Report', icon: faIndianRupeeSign, iconKey: 'faIndianRupeeSign', route: '/reports/emi' },
      { id: 'reports-pnl', label: 'Profit & Loss', icon: faScaleBalanced, iconKey: 'faScaleBalanced', route: '/accounts/profit-loss' },
      { id: 'reports-gst', label: 'GST Reports', icon: faFileInvoice, iconKey: 'faFileInvoice', route: '/reports/gst', matchPrefixes: ['/invoice/generate', '/invoice/notes'] },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: faGear,
    iconKey: 'faGear',
    submenus: [
      { id: 'settings-masters', label: 'Products & Masters', icon: faBoxesStacked, iconKey: 'faBoxesStacked', route: '/settings/masters', matchPrefixes: ['/items/'] },
      { id: 'settings-menus', label: 'Menu Create', icon: faBarsStaggered, iconKey: 'faBarsStaggered', route: '/settings/menus' },
      { id: 'settings-users', label: 'User Create', icon: faUserPlus, iconKey: 'faUserPlus', route: '/settings/users' },
      { id: 'settings-permissions', label: 'User Permission', icon: faUserLock, iconKey: 'faUserLock', route: '/settings/permissions' },
      { id: 'settings-shop', label: 'Shop Settings', icon: faStore, iconKey: 'faStore', route: '/settings/shop' },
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
