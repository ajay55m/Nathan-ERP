export const initialReceipts = [
  { id: 1, receiptNo: 'RCPT-2026-401', date: '2026-12-01', party: 'Priya Nair', invoiceNo: 'INV-2026-002', mode: 'Card', reference: 'TXN-HDFC-9901', amount: 70980, status: 'Paid' },
  { id: 2, receiptNo: 'RCPT-2026-402', date: '2026-12-01', party: 'Arjun Deshmukh', invoiceNo: 'INV-2026-001', mode: 'UPI', reference: 'UPI-41029384', amount: 25000, status: 'Paid' },
  { id: 3, receiptNo: 'RCPT-2026-403', date: '2026-11-30', party: 'Vikramjit Singh', invoiceNo: 'INV-2026-003', mode: 'Bank', reference: 'NEFT-8839201', amount: 135490, status: 'Paid' },
  { id: 4, receiptNo: 'RCPT-2026-404', date: '2026-11-29', party: 'Meenakshi Iyer', invoiceNo: 'INV-2026-004', mode: 'Finance', reference: 'BAJAJ-77120', amount: 20000, status: 'Partial' },
  { id: 5, receiptNo: 'RCPT-2026-405', date: '2026-11-28', party: 'Rohan Kulkarni', invoiceNo: 'INV-2026-005', mode: 'UPI', reference: 'UPI-99201933', amount: 45900, status: 'Paid' },
  { id: 6, receiptNo: 'RCPT-2026-406', date: '2026-11-27', party: 'Sneha Reddy', invoiceNo: 'INV-2026-006', mode: 'Card', reference: 'TXN-ICICI-3312', amount: 89980, status: 'Paid' },
  { id: 7, receiptNo: 'RCPT-2026-407', date: '2026-11-26', party: 'Karan Malhotra', invoiceNo: 'INV-2026-007', mode: 'Cash', reference: 'COUNTER-01', amount: 30990, status: 'Paid' },
  { id: 8, receiptNo: 'RCPT-2026-408', date: '2026-11-22', party: 'Suresh Patel', invoiceNo: 'INV-2026-009', mode: 'Finance', reference: 'HDFC-CD-912', amount: 88490, status: 'Partial' },
];

export const initialPaymentModes = [
  { id: 1, name: 'Cash', code: 'CASH', provider: 'Showroom Counter Till', chargesPct: 0, settlementDays: 'Instant', status: 'Active' },
  { id: 2, name: 'UPI', code: 'UPI', provider: 'PhonePe / GPay / Paytm QR', chargesPct: 0, settlementDays: 'T+0', status: 'Active' },
  { id: 3, name: 'Card', code: 'CARD', provider: 'PineLabs POS (Visa/Master/RuPay)', chargesPct: 1.2, settlementDays: 'T+1', status: 'Active' },
  { id: 4, name: 'Bank', code: 'BANK', provider: 'HDFC Current A/c (NEFT/RTGS/IMPS)', chargesPct: 0, settlementDays: 'Instant', status: 'Active' },
  { id: 5, name: 'Finance', code: 'FIN', provider: 'Bajaj Finserv / HDFC Consumer Durable', chargesPct: 1.5, settlementDays: 'T+2', status: 'Active' },
  { id: 6, name: 'Cheque', code: 'CHQ', provider: 'HDFC Clearing Desk', chargesPct: 0, settlementDays: 'T+3', status: 'Active' },
  { id: 7, name: 'Store Wallet / Credit Note', code: 'CRN', provider: 'Internal Loyalty & Credit', chargesPct: 0, settlementDays: 'Instant', status: 'Active' },
  { id: 8, name: 'Corporate Credit (30D)', code: 'CORP', provider: 'Approved B2B Accounts', chargesPct: 0, settlementDays: '30 Days', status: 'Active' },
];

export const initialAdvances = [
  { id: 1, bookingNo: 'ADV-2026-01', date: '2026-11-28', customer: 'Nikhil Rao', itemBooked: 'Royal Teakwood 5-Seater L-Shape Sofa Set', totalValue: 46500, advancePaid: 15000, balance: 31500, deliveryTarget: '2026-12-06', status: 'Partial' },
  { id: 2, bookingNo: 'ADV-2026-02', date: '2026-11-29', customer: 'Kavita Deshpande', itemBooked: 'Italian Marble 6-Seater Dining Table Set', totalValue: 52500, advancePaid: 20000, balance: 32500, deliveryTarget: '2026-12-08', status: 'Partial' },
  { id: 3, bookingNo: 'ADV-2026-03', date: '2026-11-30', customer: 'Manish Tiwari', itemBooked: 'Sony Bravia 65" 4K Google TV', totalValue: 82990, advancePaid: 25000, balance: 57990, deliveryTarget: '2026-12-04', status: 'Pending' },
  { id: 4, bookingNo: 'ADV-2026-04', date: '2026-11-25', customer: 'Shalini Menon', itemBooked: 'Daikin 1.5 Ton 5-Star Inverter Split AC (x2)', totalValue: 89980, advancePaid: 40000, balance: 49980, deliveryTarget: '2026-12-03', status: 'Partial' },
  { id: 5, bookingNo: 'ADV-2026-05', date: '2026-11-22', customer: 'Harshvardhan Jain', itemBooked: 'Sheesham Hydraulic King Bed with Storage', totalValue: 38900, advancePaid: 38900, balance: 0, deliveryTarget: '2026-12-02', status: 'Paid' },
  { id: 6, bookingNo: 'ADV-2026-06', date: '2026-11-20', customer: 'Pooja Bhatia', itemBooked: '4-Door Sliding Wardrobe with Mirror', totalValue: 31500, advancePaid: 10000, balance: 21500, deliveryTarget: '2026-12-07', status: 'Pending' },
  { id: 7, bookingNo: 'ADV-2026-07', date: '2026-11-18', customer: 'Vivek Agarwal', itemBooked: 'Apple iPhone 16 (128GB, Ultramarine)', totalValue: 75900, advancePaid: 75900, balance: 0, deliveryTarget: '2026-11-29', status: 'Completed' },
  { id: 8, bookingNo: 'ADV-2026-08', date: '2026-12-01', customer: 'Ritika Sen', itemBooked: 'LG 340L Frost-Free Double Door Refrigerator', totalValue: 36990, advancePaid: 12000, balance: 24990, deliveryTarget: '2026-12-05', status: 'Partial' },
];

export const initialFinancePartners = [
  { id: 1, partnerName: 'Bajaj Finserv Ltd.', schemeCode: 'BFL-NO-COST', maxTenure: '18 Months', zeroDownPayment: 'Yes (Select Cards)', dealerCommission: 1.5, activeCases: 42, disbursedVolume: 1850000, status: 'Active' },
  { id: 2, partnerName: 'HDFC Bank Consumer Loans', schemeCode: 'HDFC-CD-EASY', maxTenure: '24 Months', zeroDownPayment: 'No (Min 10%)', dealerCommission: 1.25, activeCases: 31, disbursedVolume: 1420000, status: 'Active' },
  { id: 3, partnerName: 'ICICI Bank EMI Finance', schemeCode: 'ICICI-INSTA', maxTenure: '18 Months', zeroDownPayment: 'Yes', dealerCommission: 1.4, activeCases: 19, disbursedVolume: 940000, status: 'Active' },
  { id: 4, partnerName: 'IDFC First Consumer Finance', schemeCode: 'IDFC-FURN', maxTenure: '24 Months', zeroDownPayment: 'No (Min 15%)', dealerCommission: 1.8, activeCases: 24, disbursedVolume: 1120000, status: 'Active' },
  { id: 5, partnerName: 'Kotak Mahindra Consumer Loans', schemeCode: 'KMB-SMART', maxTenure: '12 Months', zeroDownPayment: 'No (Min 20%)', dealerCommission: 1.2, activeCases: 14, disbursedVolume: 620000, status: 'Active' },
  { id: 6, partnerName: 'HDB Financial Services', schemeCode: 'HDB-APPL', maxTenure: '18 Months', zeroDownPayment: 'No (Min 10%)', dealerCommission: 1.6, activeCases: 18, disbursedVolume: 785000, status: 'Active' },
  { id: 7, partnerName: 'Home Credit India', schemeCode: 'HCI-LITE', maxTenure: '12 Months', zeroDownPayment: 'No (Min 25%)', dealerCommission: 2.0, activeCases: 9, disbursedVolume: 310000, status: 'Active' },
  { id: 8, partnerName: 'Pine Labs Brand EMI', schemeCode: 'PINE-BRAND', maxTenure: '12 Months', zeroDownPayment: 'Yes', dealerCommission: 1.0, activeCases: 27, disbursedVolume: 1290000, status: 'Active' },
];

export const initialCashBook = [
  { id: 1, date: '2026-12-01', particulars: 'Opening Cash Balance', voucherType: 'Opening', inflow: 45000, outflow: 0, closingBalance: 45000, status: 'Verified' },
  { id: 2, date: '2026-12-01', particulars: 'Counter Cash Sale — Karan Malhotra (INV-2026-007)', voucherType: 'Receipt', inflow: 30990, outflow: 0, closingBalance: 75990, status: 'Verified' },
  { id: 3, date: '2026-12-01', particulars: 'EMI Installment Cash — Meenakshi Iyer', voucherType: 'EMI Receipt', inflow: 10120, outflow: 0, closingBalance: 86110, status: 'Verified' },
  { id: 4, date: '2026-12-01', particulars: 'Showroom Freight & Tempo Unloading Charges', voucherType: 'Expense', inflow: 0, outflow: 3200, closingBalance: 82910, status: 'Verified' },
  { id: 5, date: '2026-12-01', particulars: 'Advance Booking Cash — Ritika Sen', voucherType: 'Advance', inflow: 12000, outflow: 0, closingBalance: 94910, status: 'Verified' },
  { id: 6, date: '2026-12-01', particulars: 'Staff Tea, Refreshments & Stationery', voucherType: 'Expense', inflow: 0, outflow: 1450, closingBalance: 93460, status: 'Verified' },
  { id: 7, date: '2026-12-01', particulars: 'Cash Deposit to HDFC Bank Current A/c', voucherType: 'Contra', inflow: 0, outflow: 50000, closingBalance: 43460, status: 'Verified' },
  { id: 8, date: '2026-12-01', particulars: 'Installation Technician Conveyance', voucherType: 'Expense', inflow: 0, outflow: 850, closingBalance: 42610, status: 'Pending' },
];
