import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faCartPlus } from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  DataTable,
  Modal,
  ConfirmDialog,
  FormInput,
  FormSelect,
  FormTextarea,
  FormDate,
} from '../../components';
import { initialItems } from '../../data/items';
import { initialStockAdjustments, initialOpeningStock } from '../../data/stock';
import { useToast } from '../../context/ToastContext';
import { todayISO } from '../../utils/formatters';

export function CurrentStockPage() {
  const [items] = useState(() =>
    initialItems.map((i) => ({
      ...i,
      stockValue: i.stock * i.purchasePrice,
      stockStatus:
        i.stock === 0 ? 'Out of Stock' : i.stock <= i.reorderLevel ? 'Low Stock' : 'In Stock',
    }))
  );

  return (
    <div>
      <PageHeader
        title="Current Stock Inventory"
        breadcrumb={[{ label: 'Stock Management', path: '/stock/current' }, 'Current Stock']}
      />
      <DataTable
        columns={[
          { key: 'code', label: 'SKU Code' },
          { key: 'name', label: 'Product Name' },
          { key: 'category', label: 'Category' },
          { key: 'brand', label: 'Brand' },
          { key: 'stock', label: 'Qty on Hand', align: 'center' },
          { key: 'reorderLevel', label: 'Reorder Level', align: 'center' },
          { key: 'stockValue', label: 'Stock Value', type: 'currency', align: 'right' },
          { key: 'stockStatus', label: 'Stock Status', type: 'status' },
        ]}
        data={items}
        searchPlaceholder="Search item, SKU, category..."
      />
    </div>
  );
}

export function StockAdjustmentPage() {
  const toast = useToast();
  const [rows, setRows] = useState(initialStockAdjustments);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    refNo: '',
    date: todayISO(),
    itemName: initialItems[0].name,
    type: 'Damage',
    qty: -1,
    reason: '',
    adjustedBy: 'Rajesh Sharma',
  });
  const [errors, setErrors] = useState({});

  const openAdd = () => {
    setEditing(null);
    setForm({
      refNo: `ADJ-2026-0${rows.length + 1}`,
      date: todayISO(),
      itemName: initialItems[0].name,
      type: 'Damage',
      qty: -1,
      reason: '',
      adjustedBy: 'Rajesh Sharma',
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = () => {
    const nextErr = {};
    if (!form.itemName) nextErr.itemName = 'Item is required';
    if (!form.qty || Number(form.qty) === 0) nextErr.qty = 'Non-zero quantity is required';
    if (!form.reason.trim()) nextErr.reason = 'Adjustment reason is required';
    if (Object.keys(nextErr).length) {
      setErrors(nextErr);
      toast.error('Please fill required fields');
      return;
    }

    const payload = { ...form, qty: Number(form.qty) };
    if (editing) {
      setRows((prev) => prev.map((r) => (r.id === editing.id ? { ...payload, id: editing.id } : r)));
      toast.success('Stock adjustment updated');
    } else {
      setRows((prev) => [{ ...payload, id: Date.now() }, ...prev]);
      toast.success('Stock adjustment recorded');
    }
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Stock Adjustments"
        breadcrumb={[{ label: 'Stock Management', path: '/stock/current' }, 'Stock Adjustment']}
        actions={
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <FontAwesomeIcon icon={faPlus} />
            <span>New Adjustment</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'refNo', label: 'Ref #' },
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'itemName', label: 'Item Name' },
          { key: 'type', label: 'Type', type: 'status' },
          {
            key: 'qty',
            label: 'Qty Delta',
            align: 'center',
            render: (v) => (
              <strong style={{ color: v < 0 ? 'var(--danger)' : 'var(--success)' }}>
                {v > 0 ? `+${v}` : v}
              </strong>
            ),
          },
          { key: 'reason', label: 'Reason' },
          { key: 'adjustedBy', label: 'Adjusted By' },
        ]}
        data={rows}
        onEdit={(row) => {
          setEditing(row);
          setForm({ ...row });
          setErrors({});
          setModalOpen(true);
        }}
        onDelete={(row) => setDeleteTarget(row)}
      />

      <Modal
        isOpen={modalOpen}
        title={editing ? 'Edit Stock Adjustment' : 'Record Stock Adjustment'}
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      >
        <div className="grid-form-2">
          <FormInput
            label="Reference #"
            name="refNo"
            value={form.refNo}
            onChange={(e) => setForm((p) => ({ ...p, refNo: e.target.value }))}
          />
          <FormDate
            label="Adjustment Date"
            name="date"
            value={form.date}
            onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
          />
        </div>
        <FormSelect
          label="Item"
          name="itemName"
          required
          value={form.itemName}
          onChange={(e) => setForm((p) => ({ ...p, itemName: e.target.value }))}
          options={initialItems.map((i) => i.name)}
          error={errors.itemName}
        />
        <div className="grid-form-2">
          <FormSelect
            label="Adjustment Type"
            name="type"
            required
            value={form.type}
            onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
            options={['Damage', 'Loss', 'Correction']}
          />
          <FormInput
            label="Quantity (+ / -)"
            name="qty"
            type="number"
            required
            value={form.qty}
            onChange={(e) => setForm((p) => ({ ...p, qty: e.target.value }))}
            error={errors.qty}
          />
        </div>
        <FormTextarea
          label="Reason / Remarks"
          name="reason"
          required
          value={form.reason}
          onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
          error={errors.reason}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
          toast.success('Adjustment deleted');
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function OpeningStockPage() {
  const toast = useToast();
  const [rows, setRows] = useState(initialOpeningStock);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: 'FUR-NEW-013',
    itemName: initialItems[0].name,
    category: 'Furniture',
    openingQty: 5,
    unitCost: 20000,
    asOfDate: '2026-04-01',
  });

  const handleSave = () => {
    if (!form.itemName || !form.openingQty) {
      toast.error('Item and opening quantity are required');
      return;
    }
    const totalValue = (Number(form.openingQty) || 0) * (Number(form.unitCost) || 0);
    setRows((prev) => [{ ...form, totalValue, id: Date.now() }, ...prev]);
    toast.success('Opening stock entry saved');
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Opening Stock"
        breadcrumb={[{ label: 'Stock Management', path: '/stock/current' }, 'Opening Stock']}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Add Opening Balance</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'code', label: 'SKU' },
          { key: 'itemName', label: 'Item Name' },
          { key: 'category', label: 'Category' },
          { key: 'openingQty', label: 'Opening Qty', align: 'center' },
          { key: 'unitCost', label: 'Unit Cost', type: 'currency', align: 'right' },
          { key: 'totalValue', label: 'Total Value', type: 'currency', align: 'right' },
          { key: 'asOfDate', label: 'As Of Date', type: 'date' },
        ]}
        data={rows}
      />

      <Modal
        isOpen={modalOpen}
        title="Add Opening Stock"
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      >
        <FormSelect
          label="Select Item"
          name="itemName"
          required
          value={form.itemName}
          onChange={(e) => {
            const it = initialItems.find((i) => i.name === e.target.value);
            setForm((p) => ({
              ...p,
              itemName: e.target.value,
              code: it?.code || p.code,
              category: it?.category || p.category,
              unitCost: it?.purchasePrice || p.unitCost,
            }));
          }}
          options={initialItems.map((i) => i.name)}
        />
        <div className="grid-form-3">
          <FormInput
            label="Opening Qty"
            name="openingQty"
            type="number"
            required
            value={form.openingQty}
            onChange={(e) => setForm((p) => ({ ...p, openingQty: e.target.value }))}
          />
          <FormInput
            label="Unit Cost (₹)"
            name="unitCost"
            type="number"
            value={form.unitCost}
            onChange={(e) => setForm((p) => ({ ...p, unitCost: e.target.value }))}
          />
          <FormDate
            label="As Of Date"
            name="asOfDate"
            value={form.asOfDate}
            onChange={(e) => setForm((p) => ({ ...p, asOfDate: e.target.value }))}
          />
        </div>
      </Modal>
    </div>
  );
}

export function LowStockAlertsPage() {
  const toast = useToast();
  const lowItems = initialItems
    .filter((i) => i.stock <= i.reorderLevel + 2)
    .map((i) => ({
      ...i,
      shortfall: Math.max(0, i.reorderLevel * 2 - i.stock),
      stockStatus: i.stock === 0 ? 'Out of Stock' : i.stock <= i.reorderLevel ? 'Low Stock' : 'In Stock',
    }));

  return (
    <div>
      <PageHeader
        title="Low Stock & Reorder Alerts"
        breadcrumb={[{ label: 'Stock Management', path: '/stock/current' }, 'Reorder Alerts']}
      />
      <DataTable
        columns={[
          { key: 'code', label: 'SKU' },
          { key: 'name', label: 'Item Name' },
          { key: 'brand', label: 'Brand' },
          { key: 'stock', label: 'Current Qty', align: 'center' },
          { key: 'reorderLevel', label: 'Min Level', align: 'center' },
          { key: 'shortfall', label: 'Suggested Reorder', align: 'center' },
          { key: 'stockStatus', label: 'Status', type: 'status' },
        ]}
        data={lowItems}
        extraActions={(row) => (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => toast.success(`Draft PO queued for ${row.name} (${row.shortfall} ${row.unit})`)}
          >
            <FontAwesomeIcon icon={faCartPlus} />
            <span>Reorder</span>
          </button>
        )}
      />
    </div>
  );
}
