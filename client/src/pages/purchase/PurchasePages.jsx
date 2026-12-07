import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  DataTable,
  Modal,
  ConfirmDialog,
  FormInput,
  FormSelect,
  FormDate,
  StatusBadge,
} from '../../components';
import {
  initialGrns,
  initialPurchaseBills,
  initialPurchaseReturns,
  initialSupplierPayments,
} from '../../data/purchase';
import { initialSuppliers } from '../../data/suppliers';
import { initialItems } from '../../data/items';
import { usePurchaseOrders } from '../../context/PurchaseContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, todayISO } from '../../utils/formatters';

export function PurchaseOrderListPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { orders, deleteOrder } = usePurchaseOrders();
  const [viewPO, setViewPO] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  return (
    <div>
      <PageHeader
        title="Purchase Orders"
        breadcrumb={[{ label: 'Purchase', path: '/purchase/orders' }, 'Purchase Orders']}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => navigate('/purchase/new')}>
            <FontAwesomeIcon icon={faPlus} />
            <span>New Purchase Order</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'poNumber', label: 'PO Number' },
          { key: 'supplier', label: 'Supplier' },
          { key: 'date', label: 'PO Date', type: 'date' },
          { key: 'expectedDate', label: 'Expected', type: 'date' },
          { key: 'itemsCount', label: 'Total Qty', align: 'center' },
          { key: 'taxAmount', label: 'GST', type: 'currency', align: 'right' },
          { key: 'totalAmount', label: 'Total Amount', type: 'currency', align: 'right' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={orders}
        searchPlaceholder="Search PO #, supplier..."
        onView={(row) => setViewPO(row)}
        onEdit={(row) => navigate(`/purchase/edit/${row.id}`)}
        onPrint={(row) => toast.info(`Printing PO ${row.poNumber}`)}
        onDelete={(row) => setDeleteTarget(row)}
      />

      <Modal
        isOpen={Boolean(viewPO)}
        title={`Purchase Order — ${viewPO?.poNumber}`}
        size="md"
        onClose={() => setViewPO(null)}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setViewPO(null)}>
            Close
          </button>
        }
      >
        {viewPO && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <strong>Supplier:</strong> {viewPO.supplier}
              </div>
              <StatusBadge status={viewPO.status} />
            </div>
            <div><strong>PO Date:</strong> {viewPO.date} &nbsp;|&nbsp; <strong>Expected:</strong> {viewPO.expectedDate}</div>
            <div><strong>Subtotal:</strong> {formatCurrency(viewPO.subtotal)} &nbsp;|&nbsp; <strong>GST:</strong> {formatCurrency(viewPO.taxAmount)}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--primary)' }}>
              Total Payable: {formatCurrency(viewPO.totalAmount)}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Purchase Order"
        message={`Delete PO "${deleteTarget?.poNumber}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteOrder(deleteTarget.id);
          toast.success(`Deleted ${deleteTarget.poNumber}`);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

function SimplePurchaseSubPage({ title, breadcrumb, initialData, columns, fields, codePrefix }) {
  const toast = useToast();
  const [rows, setRows] = useState(initialData);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openAdd = () => {
    const empty = {};
    fields.forEach((f) => {
      empty[f.name] = f.defaultValue ?? '';
    });
    if (codePrefix && fields[0]) {
      empty[fields[0].name] = `${codePrefix}-${rows.length + 109}`;
    }
    setEditing(null);
    setForm(empty);
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = () => {
    const nextErr = {};
    fields.forEach((f) => {
      if (f.required && !String(form[f.name] ?? '').trim()) {
        nextErr[f.name] = `${f.label} is required`;
      }
    });
    if (Object.keys(nextErr).length) {
      setErrors(nextErr);
      toast.error('Please fill required fields');
      return;
    }
    if (editing) {
      setRows((prev) => prev.map((r) => (r.id === editing.id ? { ...form, id: editing.id } : r)));
      toast.success('Record updated');
    } else {
      setRows((prev) => [{ ...form, id: Date.now() }, ...prev]);
      toast.success('Record created');
    }
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title={title}
        breadcrumb={[{ label: 'Purchase', path: '/purchase/orders' }, breadcrumb]}
        actions={
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Add New</span>
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={rows}
        onEdit={(row) => {
          setEditing(row);
          setForm({ ...row });
          setErrors({});
          setModalOpen(true);
        }}
        onPrint={(row) => toast.info(`Printing ${title} voucher`)}
        onDelete={(row) => setDeleteTarget(row)}
      />

      <Modal
        isOpen={modalOpen}
        title={editing ? `Edit ${breadcrumb}` : `Add ${breadcrumb}`}
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      >
        <div className="grid-form-2">
          {fields.map((f) =>
            f.type === 'select' ? (
              <FormSelect
                key={f.name}
                label={f.label}
                name={f.name}
                required={f.required}
                value={form[f.name]}
                onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                options={f.options}
                error={errors[f.name]}
              />
            ) : f.type === 'date' ? (
              <FormDate
                key={f.name}
                label={f.label}
                name={f.name}
                required={f.required}
                value={form[f.name]}
                onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                error={errors[f.name]}
              />
            ) : (
              <FormInput
                key={f.name}
                label={f.label}
                name={f.name}
                type={f.type || 'text'}
                required={f.required}
                value={form[f.name]}
                onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                error={errors[f.name]}
              />
            )
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
          toast.success('Record deleted');
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function GrnPage() {
  return (
    <SimplePurchaseSubPage
      title="Goods Receipt Note (GRN)"
      breadcrumb="Goods Receipt (GRN)"
      codePrefix="GRN-2026"
      initialData={initialGrns}
      columns={[
        { key: 'grnNo', label: 'GRN #' },
        { key: 'poNumber', label: 'PO #' },
        { key: 'supplier', label: 'Supplier' },
        { key: 'receivedDate', label: 'Received Date', type: 'date' },
        { key: 'warehouse', label: 'Warehouse' },
        { key: 'receivedQty', label: 'Received', align: 'center' },
        { key: 'damagedQty', label: 'Damaged', align: 'center' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        { name: 'grnNo', label: 'GRN Number', required: true },
        { name: 'poNumber', label: 'PO Number', required: true, defaultValue: 'PO-2026-014' },
        { name: 'supplier', label: 'Supplier', type: 'select', required: true, options: initialSuppliers.map((s) => s.name), defaultValue: initialSuppliers[0].name },
        { name: 'receivedDate', label: 'Received Date', type: 'date', required: true, defaultValue: todayISO() },
        { name: 'warehouse', label: 'Warehouse', type: 'select', options: ['Main Showroom Godown', 'Furniture Warehouse B', 'Electronics Vault'], defaultValue: 'Main Showroom Godown' },
        { name: 'receivedQty', label: 'Received Qty', type: 'number', required: true, defaultValue: 5 },
        { name: 'damagedQty', label: 'Damaged Qty', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Completed', 'Partial', 'Pending'], defaultValue: 'Completed' },
      ]}
    />
  );
}

export function PurchaseBillsPage() {
  return (
    <SimplePurchaseSubPage
      title="Purchase Bills / Entry"
      breadcrumb="Purchase Bills"
      codePrefix="PB"
      initialData={initialPurchaseBills}
      columns={[
        { key: 'billNo', label: 'Bill #' },
        { key: 'grnNo', label: 'GRN #' },
        { key: 'supplier', label: 'Supplier' },
        { key: 'billDate', label: 'Bill Date', type: 'date' },
        { key: 'dueDate', label: 'Due Date', type: 'date' },
        { key: 'amount', label: 'Bill Amount', type: 'currency', align: 'right' },
        { key: 'paid', label: 'Paid', type: 'currency', align: 'right' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        { name: 'billNo', label: 'Bill Number', required: true },
        { name: 'grnNo', label: 'GRN Reference', required: true, defaultValue: 'GRN-2026-101' },
        { name: 'supplier', label: 'Supplier', type: 'select', required: true, options: initialSuppliers.map((s) => s.name), defaultValue: initialSuppliers[0].name },
        { name: 'billDate', label: 'Bill Date', type: 'date', required: true, defaultValue: todayISO() },
        { name: 'dueDate', label: 'Due Date', type: 'date', defaultValue: todayISO() },
        { name: 'amount', label: 'Bill Amount (₹)', type: 'number', required: true },
        { name: 'paid', label: 'Paid Amount (₹)', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Paid', 'Partial', 'Pending', 'Overdue'], defaultValue: 'Pending' },
      ]}
    />
  );
}

export function PurchaseReturnsPage() {
  return (
    <SimplePurchaseSubPage
      title="Purchase Return (Debit Note)"
      breadcrumb="Purchase Returns"
      codePrefix="DN-2026"
      initialData={initialPurchaseReturns}
      columns={[
        { key: 'debitNoteNo', label: 'Debit Note #' },
        { key: 'billNo', label: 'Bill #' },
        { key: 'supplier', label: 'Supplier' },
        { key: 'item', label: 'Returned Item' },
        { key: 'qty', label: 'Qty', align: 'center' },
        { key: 'amount', label: 'Return Value', type: 'currency', align: 'right' },
        { key: 'reason', label: 'Reason' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        { name: 'debitNoteNo', label: 'Debit Note #', required: true },
        { name: 'billNo', label: 'Purchase Bill #', required: true, defaultValue: 'PB-8841' },
        { name: 'supplier', label: 'Supplier', type: 'select', required: true, options: initialSuppliers.map((s) => s.name), defaultValue: initialSuppliers[0].name },
        { name: 'item', label: 'Returned Item', type: 'select', required: true, options: initialItems.map((i) => i.name), defaultValue: initialItems[0].name },
        { name: 'qty', label: 'Return Qty', type: 'number', required: true, defaultValue: 1 },
        { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { name: 'reason', label: 'Return Reason', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Completed'], defaultValue: 'Pending' },
      ]}
    />
  );
}

export function SupplierPaymentsPage() {
  return (
    <SimplePurchaseSubPage
      title="Supplier Payments"
      breadcrumb="Supplier Payments"
      codePrefix="SP-2026"
      initialData={initialSupplierPayments}
      columns={[
        { key: 'voucherNo', label: 'Voucher #' },
        { key: 'supplier', label: 'Supplier' },
        { key: 'billNo', label: 'Bill #' },
        { key: 'date', label: 'Payment Date', type: 'date' },
        { key: 'mode', label: 'Mode' },
        { key: 'reference', label: 'Reference' },
        { key: 'amount', label: 'Amount Paid', type: 'currency', align: 'right' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        { name: 'voucherNo', label: 'Voucher #', required: true },
        { name: 'supplier', label: 'Supplier', type: 'select', required: true, options: initialSuppliers.map((s) => s.name), defaultValue: initialSuppliers[0].name },
        { name: 'billNo', label: 'Bill #', required: true, defaultValue: 'PB-8841' },
        { name: 'date', label: 'Payment Date', type: 'date', required: true, defaultValue: todayISO() },
        { name: 'mode', label: 'Payment Mode', type: 'select', options: ['NEFT', 'RTGS', 'IMPS', 'UPI', 'Cheque', 'Cash'], defaultValue: 'NEFT' },
        { name: 'reference', label: 'UTR / Cheque Ref', required: true },
        { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Paid', 'Partial', 'Pending'], defaultValue: 'Paid' },
      ]}
    />
  );
}
