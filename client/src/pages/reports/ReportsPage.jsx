import React, { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFileExcel,
  faFilePdf,
  faPrint,
  faChartLine,
  faIndianRupeeSign,
  faReceipt,
} from '@fortawesome/free-solid-svg-icons';
import { PageHeader, DataTable, StatCard } from '../../components';
import { initialSales } from '../../data/sales';
import { initialPurchaseOrders } from '../../data/purchase';
import { initialItems } from '../../data/items';
import { initialEmiReceipts } from '../../data/emi';
import { initialGstSummary } from '../../data/accounts';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

const REPORT_CONFIGS = {
  sales: {
    title: 'Sales Report',
    columns: [
      { key: 'saleNo', label: 'Sale #' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'customer', label: 'Customer' },
      { key: 'itemsSummary', label: 'Items' },
      { key: 'paymentMode', label: 'Mode' },
      { key: 'total', label: 'Total (₹)', type: 'currency', align: 'right' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
    getData: () => initialSales,
    amountKey: 'total',
  },
  purchase: {
    title: 'Purchase Report',
    columns: [
      { key: 'poNumber', label: 'PO #' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'supplier', label: 'Supplier' },
      { key: 'itemsCount', label: 'Qty', align: 'center' },
      { key: 'taxAmount', label: 'GST (₹)', type: 'currency', align: 'right' },
      { key: 'totalAmount', label: 'Total (₹)', type: 'currency', align: 'right' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
    getData: () => initialPurchaseOrders,
    amountKey: 'totalAmount',
  },
  stock: {
    title: 'Stock Valuation Report',
    columns: [
      { key: 'code', label: 'SKU' },
      { key: 'name', label: 'Item Name' },
      { key: 'category', label: 'Category' },
      { key: 'brand', label: 'Brand' },
      { key: 'stock', label: 'Stock Qty', align: 'center' },
      { key: 'purchasePrice', label: 'Unit Cost', type: 'currency', align: 'right' },
      { key: 'stockVal', label: 'Total Value', type: 'currency', align: 'right' },
    ],
    getData: () => initialItems.map((i) => ({ ...i, stockVal: i.stock * i.purchasePrice })),
    amountKey: 'stockVal',
  },
  emi: {
    title: 'EMI Collection Report',
    columns: [
      { key: 'receiptNo', label: 'Receipt #' },
      { key: 'emiNo', label: 'EMI #' },
      { key: 'customer', label: 'Customer' },
      { key: 'instNo', label: 'Installment' },
      { key: 'paidDate', label: 'Paid Date', type: 'date' },
      { key: 'mode', label: 'Mode' },
      { key: 'amount', label: 'Collected (₹)', type: 'currency', align: 'right' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
    getData: () => initialEmiReceipts,
    amountKey: 'amount',
  },
  profit: {
    title: 'Product Margin & Profit Report',
    columns: [
      { key: 'code', label: 'SKU' },
      { key: 'name', label: 'Item Name' },
      { key: 'category', label: 'Category' },
      { key: 'purchasePrice', label: 'Cost Price', type: 'currency', align: 'right' },
      { key: 'sellingPrice', label: 'Selling Price', type: 'currency', align: 'right' },
      { key: 'margin', label: 'Unit Margin', type: 'currency', align: 'right' },
      { key: 'marginPct', label: 'Margin %', align: 'center' },
    ],
    getData: () =>
      initialItems.map((i) => {
        const margin = i.sellingPrice - i.purchasePrice;
        return {
          ...i,
          margin,
          marginPct: `${Math.round((margin / i.sellingPrice) * 100)}%`,
        };
      }),
    amountKey: 'margin',
  },
  tax: {
    title: 'GST & Tax Summary Report',
    columns: [
      { key: 'returnType', label: 'Return' },
      { key: 'hsnCode', label: 'HSN' },
      { key: 'description', label: 'Category / Description' },
      { key: 'taxableValue', label: 'Taxable Value', type: 'currency', align: 'right' },
      { key: 'gstRate', label: 'Rate', align: 'center' },
      { key: 'totalTax', label: 'Total Tax', type: 'currency', align: 'right' },
      { key: 'status', label: 'Status', type: 'status' },
    ],
    getData: () => initialGstSummary,
    amountKey: 'totalTax',
  },
};

export default function ReportsPage({ reportType = 'sales' }) {
  const toast = useToast();
  const cfg = REPORT_CONFIGS[reportType] || REPORT_CONFIGS.sales;

  const [fromDate, setFromDate] = useState('2026-11-01');
  const [toDate, setToDate] = useState('2026-12-31');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const rawData = useMemo(() => cfg.getData(), [cfg]);

  const filteredData = useMemo(() => {
    return rawData.filter((row) => {
      const dateVal = row.date || row.paidDate;
      if (dateVal) {
        if (fromDate && dateVal < fromDate) return false;
        if (toDate && dateVal > toDate) return false;
      }
      if (categoryFilter !== 'All' && row.category && row.category !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [rawData, fromDate, toDate, categoryFilter]);

  const totalAmount = filteredData.reduce((s, r) => s + (Number(r[cfg.amountKey]) || 0), 0);

  return (
    <div>
      <PageHeader
        title={cfg.title}
        breadcrumb={[{ label: 'Reports', path: '/reports/sales' }, cfg.title]}
        actions={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => toast.success(`Exported ${cfg.title} to Excel (.xlsx)`)}
            >
              <FontAwesomeIcon icon={faFileExcel} style={{ color: 'var(--success)' }} />
              <span>Export Excel</span>
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => toast.success(`Exported ${cfg.title} to PDF`)}
            >
              <FontAwesomeIcon icon={faFilePdf} style={{ color: 'var(--danger)' }} />
              <span>Export PDF</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <FontAwesomeIcon icon={faPrint} />
              <span>Print</span>
            </button>
          </>
        }
      />

      {/* Filter Bar */}
      <div className="card no-print" style={{ marginBottom: 18, padding: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-end' }}>
          <div>
            <label className="form-label" style={{ display: 'block', marginBottom: 4 }}>From Date</label>
            <input type="date" className="form-control" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div>
            <label className="form-label" style={{ display: 'block', marginBottom: 4 }}>To Date</label>
            <input type="date" className="form-control" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
          <div>
            <label className="form-label" style={{ display: 'block', marginBottom: 4 }}>Category</label>
            <select className="form-control" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="All">All Categories</option>
              <option value="Furniture">Furniture</option>
              <option value="Electronics">Electronics</option>
            </select>
          </div>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setFromDate('2026-11-01');
              setToDate('2026-12-31');
              setCategoryFilter('All');
            }}
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="stats-grid">
        <StatCard icon={faReceipt} title="Total Records" value={filteredData.length} trend={`${fromDate} to ${toDate}`} trendType="neutral" />
        <StatCard icon={faIndianRupeeSign} title="Aggregate Value" value={formatCurrency(totalAmount)} trend="Filtered period total" color="var(--success)" bg="var(--success-soft)" />
        <StatCard icon={faChartLine} title="Average per Entry" value={formatCurrency(filteredData.length ? totalAmount / filteredData.length : 0)} trend="Across active rows" color="var(--info)" bg="var(--info-soft)" />
      </div>

      <DataTable columns={cfg.columns} data={filteredData} />
    </div>
  );
}
