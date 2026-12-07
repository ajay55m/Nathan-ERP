export const initialSales = [
  { id: 1, saleNo: 'SAL-2026-501', date: '2026-12-01', customer: 'Arjun Deshmukh', itemsSummary: 'Royal Teakwood Sofa + LG Fridge', qty: 2, paymentMode: 'EMI', total: 83490, status: 'Partial' },
  { id: 2, saleNo: 'SAL-2026-502', date: '2026-12-01', customer: 'Priya Nair', itemsSummary: 'Samsung 55" 4K LED TV + Recliner', qty: 2, paymentMode: 'Card', total: 70980, status: 'Paid' },
  { id: 3, saleNo: 'SAL-2026-503', date: '2026-11-30', customer: 'Vikramjit Singh', itemsSummary: 'Italian Marble Dining Set + Sony 65" TV', qty: 2, paymentMode: 'NEFT', total: 135490, status: 'Paid' },
  { id: 4, saleNo: 'SAL-2026-504', date: '2026-11-29', customer: 'Meenakshi Iyer', itemsSummary: 'Apple iPhone 16 (128GB)', qty: 1, paymentMode: 'EMI', total: 75900, status: 'Pending' },
  { id: 5, saleNo: 'SAL-2026-505', date: '2026-11-28', customer: 'Rohan Kulkarni', itemsSummary: 'Sheesham King Bed + Wardrobe', qty: 2, paymentMode: 'UPI', total: 70400, status: 'Partial' },
  { id: 6, saleNo: 'SAL-2026-506', date: '2026-11-27', customer: 'Sneha Reddy', itemsSummary: 'Daikin 1.5 Ton AC (x2)', qty: 2, paymentMode: 'Card', total: 89980, status: 'Paid' },
  { id: 7, saleNo: 'SAL-2026-507', date: '2026-11-26', customer: 'Karan Malhotra', itemsSummary: 'Whirlpool 7.5Kg Washing Machine', qty: 1, paymentMode: 'Cash', total: 30990, status: 'Paid' },
  { id: 8, saleNo: 'SAL-2026-508', date: '2026-11-24', customer: 'Ananya Chatterjee', itemsSummary: 'Nilkamal 3-Seater Sofa + Recliner', qty: 2, paymentMode: 'UPI', total: 38490, status: 'Overdue' },
  { id: 9, saleNo: 'SAL-2026-509', date: '2026-11-22', customer: 'Suresh Patel', itemsSummary: 'Sony Bravia 65" TV + Sofa Set', qty: 2, paymentMode: 'EMI', total: 129490, status: 'Partial' },
  { id: 10, saleNo: 'SAL-2026-510', date: '2026-11-20', customer: 'Deepika Verma', itemsSummary: 'Sheesham Hydraulic King Bed', qty: 1, paymentMode: 'UPI', total: 38900, status: 'Paid' },
];

export const initialSalesReturns = [
  { id: 1, creditNoteNo: 'CN-2026-01', invoiceNo: 'INV-2026-004', customer: 'Ananya Chatterjee', item: 'Wakefit Leatherette Recliner', qty: 1, amount: 18990, reason: 'Color mismatch requested exchange', date: '2026-11-25', status: 'Completed' },
  { id: 2, creditNoteNo: 'CN-2026-02', invoiceNo: 'INV-2026-007', customer: 'Karan Malhotra', item: 'Nilkamal Compact 3-Seater Sofa', qty: 1, amount: 19500, reason: 'Did not fit apartment staircase', date: '2026-11-27', status: 'Approved' },
  { id: 3, creditNoteNo: 'CN-2026-03', invoiceNo: 'INV-2026-002', customer: 'Priya Nair', item: 'LG 340L Double Door Fridge', qty: 1, amount: 36990, reason: 'Upgraded to 420L model', date: '2026-11-22', status: 'Completed' },
  { id: 4, creditNoteNo: 'CN-2026-04', invoiceNo: 'INV-2026-008', customer: 'Suresh Patel', item: 'Daikin 1.5 Ton Split AC', qty: 1, amount: 44990, reason: 'Remote sensor issue on unboxing', date: '2026-11-24', status: 'Pending' },
  { id: 5, creditNoteNo: 'CN-2026-05', invoiceNo: 'INV-2026-005', customer: 'Rohan Kulkarni', item: '4-Door Sliding Wardrobe', qty: 1, amount: 31500, reason: 'Minor laminate scratch', date: '2026-11-29', status: 'Pending' },
  { id: 6, creditNoteNo: 'CN-2026-06', invoiceNo: 'INV-2026-001', customer: 'Arjun Deshmukh', item: 'Wakefit Leatherette Recliner', qty: 1, amount: 18990, reason: 'Duplicate billing reversed', date: '2026-11-18', status: 'Completed' },
  { id: 7, creditNoteNo: 'CN-2026-07', invoiceNo: 'INV-2026-006', customer: 'Sneha Reddy', item: 'Whirlpool Washing Machine', qty: 1, amount: 30990, reason: 'Customer opted for Bosch model', date: '2026-11-19', status: 'Approved' },
  { id: 8, creditNoteNo: 'CN-2026-08', invoiceNo: 'INV-2026-010', customer: 'Deepika Verma', item: 'Nilkamal Compact 3-Seater Sofa', qty: 1, amount: 19500, reason: 'Fabric seam defect', date: '2026-11-21', status: 'Completed' },
];

export const initialDeliveries = [
  { id: 1, challanNo: 'DC-2026-101', invoiceNo: 'INV-2026-001', customer: 'Arjun Deshmukh', phone: '+91 98201 44510', deliveryDate: '2026-12-01', address: '402, Emerald Residency, Baner, Pune', vehicleNo: 'MH-12-TR-4521', status: 'In Transit' },
  { id: 2, challanNo: 'DC-2026-102', invoiceNo: 'INV-2026-002', customer: 'Priya Nair', phone: '+91 98450 77821', deliveryDate: '2026-12-01', address: '14, 4th Cross, Indiranagar, Bengaluru', vehicleNo: 'KA-01-HG-8890', status: 'Scheduled' },
  { id: 3, challanNo: 'DC-2026-103', invoiceNo: 'INV-2026-003', customer: 'Vikramjit Singh', phone: '+91 98112 33490', deliveryDate: '2026-11-30', address: 'B-24, Lajpat Nagar II, New Delhi', vehicleNo: 'DL-1C-AB-3321', status: 'Delivered' },
  { id: 4, challanNo: 'DC-2026-104', invoiceNo: 'INV-2026-005', customer: 'Rohan Kulkarni', phone: '+91 97654 88102', deliveryDate: '2026-12-02', address: '701, Sea Breeze Towers, Powai, Mumbai', vehicleNo: 'MH-02-EQ-1190', status: 'Scheduled' },
  { id: 5, challanNo: 'DC-2026-105', invoiceNo: 'INV-2026-006', customer: 'Sneha Reddy', phone: '+91 99890 55412', deliveryDate: '2026-11-28', address: 'Plot 58, Jubilee Hills, Hyderabad', vehicleNo: 'TS-09-UB-7745', status: 'Delivered' },
  { id: 6, challanNo: 'DC-2026-106', invoiceNo: 'INV-2026-008', customer: 'Ananya Chatterjee', phone: '+91 98301 66745', deliveryDate: '2026-11-27', address: '19B, Ballygunge Circular Rd, Kolkata', vehicleNo: 'WB-02-AK-5501', status: 'Delivered' },
  { id: 7, challanNo: 'DC-2026-107', invoiceNo: 'INV-2026-009', customer: 'Suresh Patel', phone: '+91 98250 91234', deliveryDate: '2026-12-03', address: '12, Satellite Road, Ahmedabad', vehicleNo: 'GJ-01-HT-6612', status: 'Pending' },
  { id: 8, challanNo: 'DC-2026-108', invoiceNo: 'INV-2026-010', customer: 'Deepika Verma', phone: '+91 99102 34876', deliveryDate: '2026-11-25', address: 'C-88, Vaishali Nagar, Jaipur', vehicleNo: 'RJ-14-CT-9908', status: 'Delivered' },
];
