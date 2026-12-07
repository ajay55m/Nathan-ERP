import { FinanceType, InterestType, PrismaClient } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

const DEFAULT_SCHEMES: {
  financeType: FinanceType;
  category: string;
  schemeName: string;
  interestRate: number;
  interestType: InterestType;
  processingFee: number;
  minAmount: number;
  maxTenure: number;
}[] = [
    {
      financeType: 'BAJAJ',
      category: 'MOBILE',
      schemeName: 'Mobile Bajaj 0% (9 Months)',
      interestRate: 0,
      interestType: 'NO_COST',
      processingFee: 299,
      minAmount: 10000,
      maxTenure: 9,
    },
    {
      financeType: 'BAJAJ',
      category: 'MOBILE',
      schemeName: 'Mobile Bajaj 0% (6 Months)',
      interestRate: 0,
      interestType: 'NO_COST',
      processingFee: 199,
      minAmount: 8000,
      maxTenure: 6,
    },
    {
      financeType: 'BAJAJ',
      category: 'HOME_APPLIANCE',
      schemeName: 'Appliance Bajaj 12% Reducing',
      interestRate: 12,
      interestType: 'REDUCING',
      processingFee: 499,
      minAmount: 10000,
      maxTenure: 24,
    },
    {
      financeType: 'HDFC',
      category: 'HOME_APPLIANCE',
      schemeName: 'Appliance HDFC 15% Reducing',
      interestRate: 15,
      interestType: 'REDUCING',
      processingFee: 499,
      minAmount: 10000,
      maxTenure: 24,
    },
    {
      financeType: 'TVS_CREDIT',
      category: 'HOME_APPLIANCE',
      schemeName: 'Appliance TVS Credit 14% Reducing',
      interestRate: 14,
      interestType: 'REDUCING',
      processingFee: 399,
      minAmount: 8000,
      maxTenure: 18,
    },
    {
      financeType: 'IN_HOUSE',
      category: 'FURNITURE',
      schemeName: 'Furniture In-House 18% Flat',
      interestRate: 18,
      interestType: 'FLAT',
      processingFee: 0,
      minAmount: 5000,
      maxTenure: 24,
    },
    {
      financeType: 'BAJAJ',
      category: 'FURNITURE',
      schemeName: 'Furniture Bajaj 16% Reducing',
      interestRate: 16,
      interestType: 'REDUCING',
      processingFee: 499,
      minAmount: 10000,
      maxTenure: 18,
    },
  ];

const DEFAULT_ITEMS = [
  {
    code: 'FUR-SOF-001',
    name: 'GP Royal Teakwood 5-Seater L-Shape Sofa',
    category: 'Furniture',
    subCategory: 'Sofa Set',
    brand: 'GP Furnitures',
    unit: 'Set',
    hsn: '94016100',
    gst: 18,
    taxType: 'Inclusive',
    purchasePrice: 34500,
    mrp: 54990,
    sellingPrice: 46500,
    wholesalePrice: 41000,
    emiPrice: 48500,
    discount: 15,
    stock: 14,
    reorderLevel: 5,
    barcode: '890100100101',
    status: 'Active',
    description: 'Solid teakwood frame with stain-resistant velvet upholstery.',
  },
  {
    code: 'FUR-BED-002',
    name: 'Sheesham Hydraulic King Bed with Storage',
    category: 'Furniture',
    subCategory: 'King Bed',
    brand: 'GP Furnitures',
    unit: 'Pcs',
    hsn: '94035010',
    gst: 18,
    taxType: 'Inclusive',
    purchasePrice: 28000,
    mrp: 45900,
    sellingPrice: 38900,
    wholesalePrice: 34500,
    emiPrice: 40500,
    discount: 15,
    stock: 9,
    reorderLevel: 4,
    barcode: '890100100102',
    status: 'Active',
    description: 'Hydraulic storage king cot in walnut polish.',
  },
  {
    code: 'ELC-TV-005',
    name: 'Samsung 55" Crystal 4K UHD Smart LED TV',
    category: 'Electronics',
    subCategory: 'LED TV',
    brand: 'Samsung',
    unit: 'Unit',
    hsn: '85287219',
    gst: 28,
    taxType: 'Inclusive',
    purchasePrice: 41000,
    mrp: 64900,
    sellingPrice: 51990,
    wholesalePrice: 48500,
    emiPrice: 53990,
    discount: 19,
    stock: 4,
    reorderLevel: 5,
    barcode: '890100200205',
    status: 'Active',
    description: '4K Crystal Processor smart LED television.',
  },
  {
    code: 'ELC-FRG-006',
    name: 'LG 340L Frost-Free Double Door Refrigerator',
    category: 'Electronics',
    subCategory: 'Refrigerator',
    brand: 'LG',
    unit: 'Unit',
    hsn: '84181090',
    gst: 18,
    taxType: 'Inclusive',
    purchasePrice: 29500,
    mrp: 42990,
    sellingPrice: 36990,
    wholesalePrice: 34000,
    emiPrice: 38490,
    discount: 14,
    stock: 7,
    reorderLevel: 4,
    barcode: '890100200206',
    status: 'Active',
    description: 'Smart inverter compressor with convertible freezer.',
  },
  {
    code: 'ELC-MOB-009',
    name: 'Samsung Galaxy A55 5G (8GB / 128GB)',
    category: 'Smart Gadgets',
    subCategory: 'Mobile Phone',
    brand: 'Samsung',
    unit: 'Pcs',
    hsn: '85171300',
    gst: 18,
    taxType: 'Inclusive',
    purchasePrice: 31500,
    mrp: 39999,
    sellingPrice: 38000,
    wholesalePrice: 35500,
    emiPrice: 38000,
    discount: 5,
    stock: 11,
    reorderLevel: 4,
    barcode: '890100300309',
    status: 'Active',
    description: 'Super AMOLED 120Hz 5G smartphone.',
  },
  {
    code: 'ELC-AC-008',
    name: 'Daikin 1.5 Ton 5-Star Inverter Split AC',
    category: 'Electronics',
    subCategory: 'Air Conditioner (AC)',
    brand: 'Daikin',
    unit: 'Unit',
    hsn: '84151010',
    gst: 28,
    taxType: 'Inclusive',
    purchasePrice: 35000,
    mrp: 54900,
    sellingPrice: 44990,
    wholesalePrice: 41500,
    emiPrice: 46500,
    discount: 18,
    stock: 0,
    reorderLevel: 3,
    barcode: '890100200208',
    status: 'Active',
    description: 'Heavy duty cooling inverter split AC.',
  },
];

const DEFAULT_SUPPLIERS = [
  {
    code: 'SUP-001',
    name: 'Samsung India Electronics Pvt Ltd',
    contactPerson: 'Nikhil Arora',
    phone: '9810033445',
    email: 'b2b.sales@samsung.in',
    city: 'Chennai',
    gstin: '33AAACS5123K1Z8',
    category: 'Electronics',
    balancePayable: 185000,
    status: 'Active',
  },
  {
    code: 'SUP-002',
    name: 'LG Electronics India Distributor',
    contactPerson: 'Prakash Menon',
    phone: '9845166778',
    email: 'lg.south@electroworld.in',
    city: 'Coimbatore',
    gstin: '33AABCL4411M1Z4',
    category: 'Electronics',
    balancePayable: 92000,
    status: 'Active',
  },
  {
    code: 'SUP-003',
    name: 'GP Timber & Furniture Works',
    contactPerson: 'Senthil Nathan',
    phone: '9443322110',
    email: 'dispatch@gpfurnitures.in',
    city: 'Salem',
    gstin: '33AAACG1395D1Z2',
    category: 'Furniture',
    balancePayable: 64000,
    status: 'Active',
  },
];

async function main() {
  const hash = await argon2.hash('Admin@123');
  await prisma.user.upsert({
    where: { mobile: '9999999999' },
    update: { email: 'owner@nathanagencies.in', branch: 'Nathan & Co Salem Main' },
    create: {
      name: 'Nathan Owner',
      mobile: '9999999999',
      email: 'owner@nathanagencies.in',
      branch: 'Nathan & Co Salem Main',
      passwordHash: hash,
      role: 'OWNER',
    },
  });
  console.log('Owner created: 9999999999 / Admin@123');

  for (const scheme of DEFAULT_SCHEMES) {
    await prisma.financeScheme.upsert({
      where: { schemeName: scheme.schemeName },
      update: scheme,
      create: scheme,
    });
  }
  console.log(`Seeded ${DEFAULT_SCHEMES.length} finance schemes.`);

  for (const item of DEFAULT_ITEMS) {
    await prisma.erpItem.upsert({
      where: { code: item.code },
      update: {},
      create: item,
    });
  }

  for (const sup of DEFAULT_SUPPLIERS) {
    await prisma.supplier.upsert({
      where: { code: sup.code },
      update: {},
      create: sup,
    });
  }

  await prisma.purchaseOrder.upsert({
    where: { poNumber: 'PO-2026-011' },
    update: {},
    create: {
      poNumber: 'PO-2026-011',
      supplier: 'Samsung India Electronics Pvt Ltd',
      date: '2026-11-28',
      expectedDate: '2026-12-05',
      itemsCount: 10,
      subtotal: 315000,
      taxAmount: 56700,
      totalAmount: 371700,
      status: 'Approved',
      items: [{ itemName: 'Samsung Galaxy A55 5G (8GB / 128GB)', qty: 10, rate: 31500, gst: 18 }],
    },
  });

  await prisma.saleOrder.upsert({
    where: { saleNo: 'SAL-2026-501' },
    update: {},
    create: {
      saleNo: 'SAL-2026-501',
      invoiceNo: 'INV-2026-501',
      date: '2026-12-02',
      customerName: 'Ajay L',
      customerMobile: '6382564062',
      itemsSummary: 'Samsung Galaxy A55 5G (x1)',
      qty: 1,
      paymentMode: 'EMI',
      subtotal: 32203,
      gstAmount: 5797,
      discountAmount: 0,
      total: 38000,
      status: 'Partial',
    },
  });

  await prisma.accountEntry.upsert({
    where: { voucherNo: 'EXP-101' },
    update: {},
    create: {
      voucherNo: 'EXP-101',
      entryType: 'EXPENSE',
      date: '2026-12-01',
      category: 'Showroom Rent',
      party: 'Nathan Commercial Complex',
      mode: 'NEFT',
      amount: 45000,
      notes: 'December showroom lease',
      status: 'Paid',
    },
  });

  await prisma.accountEntry.upsert({
    where: { voucherNo: 'INC-201' },
    update: {},
    create: {
      voucherNo: 'INC-201',
      entryType: 'INCOME',
      date: '2026-12-02',
      category: 'Retail Product Sales',
      party: 'Showroom & POS Counter',
      mode: 'UPI',
      amount: 128500,
      notes: 'Mobile & Home Appliance counter sales',
      status: 'Received',
    },
  });

  console.log('Seeded ERP items, suppliers, POs, sales, and accounts.');
}

main().finally(() => prisma.$disconnect());
