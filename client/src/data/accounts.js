export const initialExpenses = [
  { id: 1, voucherNo: 'EXP-101', date: '2026-12-01', category: 'Showroom Rent', vendor: 'Prestige Commercial Spaces', mode: 'NEFT', amount: 85000, notes: 'December flagship showroom lease', status: 'Paid' },
  { id: 2, voucherNo: 'EXP-102', date: '2026-11-30', category: 'Logistics & Delivery', vendor: 'SafeMove Tempo Services', mode: 'UPI', amount: 14500, notes: 'Furniture home delivery runs (12 trips)', status: 'Paid' },
  { id: 3, voucherNo: 'EXP-103', date: '2026-11-29', category: 'Electricity & Utilities', vendor: 'BESCOM Power Utility', mode: 'Bank', amount: 18400, notes: 'Showroom AC & display wall power bill', status: 'Paid' },
  { id: 4, voucherNo: 'EXP-104', date: '2026-11-28', category: 'Staff Salaries', vendor: 'Monthly Payroll (14 Staff)', mode: 'NEFT', amount: 245000, notes: 'Sales, warehouse & technician salaries', status: 'Paid' },
  { id: 5, voucherNo: 'EXP-105', date: '2026-11-26', category: 'Marketing & Ads', vendor: 'Meta & Local Hoardings', mode: 'Card', amount: 22000, notes: 'Winter Electronics & Wedding Furniture campaign', status: 'Paid' },
  { id: 6, voucherNo: 'EXP-106', date: '2026-11-24', category: 'Warehouse Maintenance', vendor: 'CleanCare Facility Mgmt', mode: 'Cash', amount: 4800, notes: 'Pest control & racking repair', status: 'Paid' },
  { id: 7, voucherNo: 'EXP-107', date: '2026-11-22', category: 'Packaging & Assembly', vendor: 'Supreme Foam & Cartons', mode: 'UPI', amount: 7200, notes: 'Bubble wrap, straps, assembly kits', status: 'Pending' },
  { id: 8, voucherNo: 'EXP-108', date: '2026-11-20', category: 'Internet & Software', vendor: 'Airtel Business Fiber', mode: 'Card', amount: 3499, notes: 'Showroom leased line & POS cloud', status: 'Paid' },
];

export const initialIncomes = [
  { id: 1, voucherNo: 'INC-201', date: '2026-12-01', category: 'Retail Product Sales', source: 'Showroom & POS Billing', mode: 'Mixed', amount: 428500, notes: 'Furniture + Electronics invoices', status: 'Received' },
  { id: 2, voucherNo: 'INC-202', date: '2026-11-30', category: 'Installation & Fitting Fee', source: 'AC & Wall-Mount TV Service', mode: 'UPI', amount: 18500, notes: 'Standard & copper kit charges', status: 'Received' },
  { id: 3, voucherNo: 'INC-203', date: '2026-11-28', category: 'EMI Interest & Processing', source: 'In-House EMI Schemes', mode: 'UPI/Card', amount: 24600, notes: 'Monthly interest & file charges', status: 'Received' },
  { id: 4, voucherNo: 'INC-204', date: '2026-11-27', category: 'Extended Warranty Commission', source: 'OnsiteGo / Brand Tie-up', mode: 'NEFT', amount: 16200, notes: 'Appliance protection plan margin', status: 'Received' },
  { id: 5, voucherNo: 'INC-205', date: '2026-11-25', category: 'Delivery Charges', source: 'Outstation Furniture Transport', mode: 'Cash', amount: 9400, notes: 'Long-distance tempo recovery', status: 'Received' },
  { id: 6, voucherNo: 'INC-206', date: '2026-11-24', category: 'Late Fee Penalty', source: 'Overdue EMI Collections', mode: 'UPI', amount: 3150, notes: 'Overdue late fees collected', status: 'Received' },
  { id: 7, voucherNo: 'INC-207', date: '2026-11-22', category: 'Brand Display Rebate', source: 'Samsung & LG Quarterly Target', mode: 'NEFT', amount: 45000, notes: 'Q3 showroom display incentive', status: 'Pending' },
  { id: 8, voucherNo: 'INC-208', date: '2026-11-20', category: 'Old Appliance Exchange Margin', source: 'Exchange Buyback Program', mode: 'Cash', amount: 11800, notes: 'Resale value of refurbished exchange units', status: 'Received' },
];

export const initialGstSummary = [
  { id: 1, returnType: 'GSTR-1', hsnCode: '9401 / 9403', description: 'Wooden & Upholstered Furniture', taxableValue: 482500, gstRate: '18%', cgst: 43425, sgst: 43425, igst: 0, totalTax: 86850, status: 'Filed' },
  { id: 2, returnType: 'GSTR-1', hsnCode: '8528', description: 'LED & Smart Televisions', taxableValue: 298000, gstRate: '28%', cgst: 41720, sgst: 41720, igst: 0, totalTax: 83440, status: 'Filed' },
  { id: 3, returnType: 'GSTR-1', hsnCode: '8415', description: 'Split & Inverter Air Conditioners', taxableValue: 215000, gstRate: '28%', cgst: 30100, sgst: 30100, igst: 0, totalTax: 60200, status: 'Pending' },
  { id: 4, returnType: 'GSTR-1', hsnCode: '8418 / 8450', description: 'Refrigerators & Washing Machines', taxableValue: 312000, gstRate: '18%', cgst: 28080, sgst: 28080, igst: 0, totalTax: 56160, status: 'Filed' },
  { id: 5, returnType: 'GSTR-1', hsnCode: '8517', description: 'Smartphones & Mobile Devices', taxableValue: 227700, gstRate: '18%', cgst: 20493, sgst: 20493, igst: 0, totalTax: 40986, status: 'Pending' },
  { id: 6, returnType: 'GSTR-3B', hsnCode: 'ITC-INP', description: 'Input Tax Credit (Purchase Bills)', taxableValue: 1140000, gstRate: '18%/28%', cgst: 118500, sgst: 118500, igst: 24200, totalTax: 261200, status: 'Verified' },
  { id: 7, returnType: 'GSTR-3B', hsnCode: 'NET-TAX', description: 'Net Output GST Liability After ITC', taxableValue: 1535200, gstRate: 'Mixed', cgst: 45318, sgst: 45318, igst: 0, totalTax: 66436, status: 'Pending' },
  { id: 8, returnType: 'GSTR-1', hsnCode: '9987', description: 'Installation & Maintenance Services', taxableValue: 34500, gstRate: '18%', cgst: 3105, sgst: 3105, igst: 0, totalTax: 6210, status: 'Filed' },
];

export const initialUsers = [
  { id: 1, name: 'Rajesh Sharma', email: 'admin@demo.com', phone: '+91 98450 11223', role: 'Super Admin', branch: 'Bengaluru Flagship', lastLogin: '2026-12-01 09:15 AM', status: 'Active' },
  { id: 2, name: 'Neha Kapoor', email: 'neha.accounts@furntech.in', phone: '+91 98450 22334', role: 'Accountant', branch: 'Bengaluru Flagship', lastLogin: '2026-12-01 09:42 AM', status: 'Active' },
  { id: 3, name: 'Amit Verma', email: 'amit.store@furntech.in', phone: '+91 98450 33445', role: 'Store Manager', branch: 'Bengaluru Flagship', lastLogin: '2026-11-30 07:30 PM', status: 'Active' },
  { id: 4, name: 'Pooja Deshmukh', email: 'pooja.pos@furntech.in', phone: '+91 98450 44556', role: 'Cashier / POS', branch: 'Bengaluru Flagship', lastLogin: '2026-12-01 10:05 AM', status: 'Active' },
  { id: 5, name: 'Suresh Menon', email: 'suresh.emi@furntech.in', phone: '+91 98450 55667', role: 'EMI Officer', branch: 'Indiranagar Annex', lastLogin: '2026-11-29 06:15 PM', status: 'Active' },
  { id: 6, name: 'Karthik Reddy', email: 'karthik.wh@furntech.in', phone: '+91 98450 66778', role: 'Warehouse Staff', branch: 'Godown B', lastLogin: '2026-11-28 05:20 PM', status: 'Active' },
  { id: 7, name: 'Divya Nair', email: 'divya.sales@furntech.in', phone: '+91 98450 77889', role: 'Sales Executive', branch: 'Bengaluru Flagship', lastLogin: '2026-11-30 08:10 PM', status: 'Active' },
  { id: 8, name: 'Rakesh Tiwari', email: 'rakesh.audit@furntech.in', phone: '+91 98450 88990', role: 'Auditor', branch: 'All Branches', lastLogin: '2026-11-20 11:00 AM', status: 'Inactive' },
];

export const initialRolePermissions = [
  { role: 'Super Admin', permissions: { Dashboard: { view: true, add: true, edit: true, delete: true }, Items: { view: true, add: true, edit: true, delete: true }, Purchase: { view: true, add: true, edit: true, delete: true }, Stock: { view: true, add: true, edit: true, delete: true }, Sales: { view: true, add: true, edit: true, delete: true }, EMI: { view: true, add: true, edit: true, delete: true }, Accounts: { view: true, add: true, edit: true, delete: true }, Settings: { view: true, add: true, edit: true, delete: true } } },
  { role: 'Store Manager', permissions: { Dashboard: { view: true, add: false, edit: false, delete: false }, Items: { view: true, add: true, edit: true, delete: false }, Purchase: { view: true, add: true, edit: true, delete: false }, Stock: { view: true, add: true, edit: true, delete: false }, Sales: { view: true, add: true, edit: true, delete: false }, EMI: { view: true, add: true, edit: false, delete: false }, Accounts: { view: true, add: false, edit: false, delete: false }, Settings: { view: false, add: false, edit: false, delete: false } } },
  { role: 'Accountant', permissions: { Dashboard: { view: true, add: false, edit: false, delete: false }, Items: { view: true, add: false, edit: false, delete: false }, Purchase: { view: true, add: true, edit: true, delete: false }, Stock: { view: true, add: false, edit: false, delete: false }, Sales: { view: true, add: false, edit: true, delete: false }, EMI: { view: true, add: true, edit: true, delete: false }, Accounts: { view: true, add: true, edit: true, delete: true }, Settings: { view: false, add: false, edit: false, delete: false } } },
  { role: 'Cashier / POS', permissions: { Dashboard: { view: true, add: false, edit: false, delete: false }, Items: { view: true, add: false, edit: false, delete: false }, Purchase: { view: false, add: false, edit: false, delete: false }, Stock: { view: true, add: false, edit: false, delete: false }, Sales: { view: true, add: true, edit: false, delete: false }, EMI: { view: true, add: true, edit: false, delete: false }, Accounts: { view: false, add: false, edit: false, delete: false }, Settings: { view: false, add: false, edit: false, delete: false } } },
  { role: 'EMI Officer', permissions: { Dashboard: { view: true, add: false, edit: false, delete: false }, Items: { view: true, add: false, edit: false, delete: false }, Purchase: { view: false, add: false, edit: false, delete: false }, Stock: { view: false, add: false, edit: false, delete: false }, Sales: { view: true, add: false, edit: false, delete: false }, EMI: { view: true, add: true, edit: true, delete: false }, Accounts: { view: true, add: false, edit: false, delete: false }, Settings: { view: false, add: false, edit: false, delete: false } } },
];
