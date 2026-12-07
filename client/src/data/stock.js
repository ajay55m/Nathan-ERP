export const initialStockAdjustments = [
  { id: 1, refNo: 'ADJ-2026-01', date: '2026-11-28', itemName: 'Samsung 55" Crystal 4K UHD Smart LED TV', type: 'Damage', qty: -1, reason: 'Display panel cracked during showroom shifting', adjustedBy: 'Rajesh Sharma' },
  { id: 2, refNo: 'ADJ-2026-02', date: '2026-11-26', itemName: '4-Door Sliding Wardrobe with Mirror', type: 'Correction', qty: 1, reason: 'Physical stock count mismatch resolved', adjustedBy: 'Amit Verma' },
  { id: 3, refNo: 'ADJ-2026-03', date: '2026-11-24', itemName: 'Wakefit Leatherette Single Seater Recliner', type: 'Damage', qty: -1, reason: 'Armrest upholstery torn in godown', adjustedBy: 'Rajesh Sharma' },
  { id: 4, refNo: 'ADJ-2026-04', date: '2026-11-21', itemName: 'Apple iPhone 16 (128GB, Ultramarine)', type: 'Correction', qty: 2, reason: 'Unrecorded demo units returned to sealed shelf', adjustedBy: 'Neha Kapoor' },
  { id: 5, refNo: 'ADJ-2026-05', date: '2026-11-18', itemName: 'Nilkamal Compact 3-Seater Fabric Sofa', type: 'Loss', qty: -1, reason: 'Water seepage damage in basement bay 2', adjustedBy: 'Amit Verma' },
  { id: 6, refNo: 'ADJ-2026-06', date: '2026-11-15', itemName: 'Daikin 1.5 Ton 5-Star Inverter Split AC', type: 'Correction', qty: 1, reason: 'Returned from display wall to saleable stock', adjustedBy: 'Rajesh Sharma' },
  { id: 7, refNo: 'ADJ-2026-07', date: '2026-11-12', itemName: 'LG 340L Frost-Free Double Door Refrigerator', type: 'Damage', qty: -1, reason: 'Side panel dent during unloading', adjustedBy: 'Amit Verma' },
  { id: 8, refNo: 'ADJ-2026-08', date: '2026-11-10', itemName: 'Royal Teakwood 5-Seater L-Shape Sofa Set', type: 'Correction', qty: 1, reason: 'Audit reconciliation', adjustedBy: 'Neha Kapoor' },
];

export const initialOpeningStock = [
  { id: 1, code: 'FUR-SOF-001', itemName: 'Royal Teakwood 5-Seater L-Shape Sofa Set', category: 'Furniture', openingQty: 12, unitCost: 34500, totalValue: 414000, asOfDate: '2026-04-01' },
  { id: 2, code: 'FUR-BED-002', itemName: 'Sheesham Hydraulic King Bed with Storage', category: 'Furniture', openingQty: 8, unitCost: 28000, totalValue: 224000, asOfDate: '2026-04-01' },
  { id: 3, code: 'FUR-DIN-003', itemName: 'Italian Marble 6-Seater Dining Table Set', category: 'Furniture', openingQty: 5, unitCost: 38000, totalValue: 190000, asOfDate: '2026-04-01' },
  { id: 4, code: 'FUR-WRD-004', itemName: '4-Door Sliding Wardrobe with Mirror', category: 'Furniture', openingQty: 6, unitCost: 22500, totalValue: 135000, asOfDate: '2026-04-01' },
  { id: 5, code: 'ELC-TV-005', itemName: 'Samsung 55" Crystal 4K UHD Smart LED TV', category: 'Electronics', openingQty: 10, unitCost: 41000, totalValue: 410000, asOfDate: '2026-04-01' },
  { id: 6, code: 'ELC-REF-006', itemName: 'LG 340L Frost-Free Double Door Refrigerator', category: 'Electronics', openingQty: 9, unitCost: 29500, totalValue: 265500, asOfDate: '2026-04-01' },
  { id: 7, code: 'ELC-WM-007', itemName: 'Whirlpool 7.5Kg Front Load Washing Machine', category: 'Electronics', openingQty: 7, unitCost: 24500, totalValue: 171500, asOfDate: '2026-04-01' },
  { id: 8, code: 'ELC-AC-008', itemName: 'Daikin 1.5 Ton 5-Star Inverter Split AC', category: 'Electronics', openingQty: 8, unitCost: 35000, totalValue: 280000, asOfDate: '2026-04-01' },
];
