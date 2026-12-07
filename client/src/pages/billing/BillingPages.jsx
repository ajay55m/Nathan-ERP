import React, { useState } from 'react';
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
} from '../../components';
import {
  initialReceipts,
  initialPaymentModes,
  initialAdvances,
  initialFinancePartners,
  initialCashBook,
} from '../../data/billing';
import { initialInvoices } from '../../data/invoices';
import { initialCustomers } from '../../data/customers';
import { useToast } from '../../context/ToastContext';
import { todayISO } from '../../utils/formatters';

function BillingCrudPage({ title, breadcrumb, initialData, columns, fields }) {
  const toast = useToast();
  const [rows, setRows] = useState(initialData);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openAdd = () => {
    const empty = {};
    fields.forEach((f) => {
      empty[f.name] = f.defaultValue ?? '';
    });
    setEditing(null);
    setForm(empty);
    setModalOpen(true);
  };

  const handleSave = () => {
    for (const f of fields) {
      if (f.required && !String(form[f.name] ?? '').trim()) {
        toast.error(`${f.label} is required`);
        return;
      }
    }
    if (editing) {
      setRows((p) => p.map((r) => (r.id === editing.id ? { ...form, id: editing.id } : r)));
      toast.success('Record updated');
    } else {
      setRows((p) => [{ ...form, id: Date.now() }, ...p]);
      toast.success('Record added');
    }
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title={title}
        breadcrumb={[{ label: 'Billing & Payments', path: '/billing/receipts' }, breadcrumb]}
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
        onEdit={(r) => {
          setEditing(r);
          setForm({ ...r });
          setModalOpen(true);
        }}
        onPrint={(r) => toast.info(`Printing ${breadcrumb} voucher`)}
        onDelete={(r) => setDeleteTarget(r)}
      />

      <Modal isOpen={modalOpen} title={editing ? `Edit ${breadcrumb}` : `Add ${breadcrumb}`} size="md" onClose={() => setModalOpen(false)} onSave={handleSave}>
        <div className="grid-form-2">
          {fields.map((f) =>
            f.type === 'select' ? (
              <FormSelect key={f.name} label={f.label} name={f.name} required={f.required} value={form[f.name]} onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))} options={f.options} />
            ) : f.type === 'date' ? (
              <FormDate key={f.name} label={f.label} name={f.name} required={f.required} value={form[f.name]} onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))} />
            ) : (
              <FormInput key={f.name} label={f.label} name={f.name} type={f.type || 'text'} required={f.required} value={form[f.name]} onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))} />
            )
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          setRows((p) => p.filter((r) => r.id !== deleteTarget.id));
          toast.success('Record deleted');
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function PaymentReceiptsPage() {
  return (
    <BillingCrudPage
      title="Payment Receipts"
      breadcrumb="Payment Receipts"
      initialData={initialReceipts}
      columns={[
        { key: 'receiptNo', label: 'Receipt #' },
        { key: 'date', label: 'Date', type: 'date' },
        { key: 'party', label: 'Customer' },
        { key: 'invoiceNo', label: 'Invoice #' },
        { key: 'mode', label: 'Mode' },
        { key: 'reference', label: 'Ref #' },
        { key: 'amount', label: 'Amount', type: 'currency', align: 'right' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        { name: 'receiptNo', label: 'Receipt #', required: true, defaultValue: 'RCPT-2026-410' },
        { name: 'date', label: 'Date', type: 'date', required: true, defaultValue: todayISO() },
        { name: 'party', label: 'Customer', type: 'select', required: true, options: initialCustomers.map((c) => c.name), defaultValue: initialCustomers[0].name },
        { name: 'invoiceNo', label: 'Invoice #', required: true, defaultValue: 'INV-2026-001' },
        { name: 'mode', label: 'Mode', type: 'select', options: ['Cash', 'UPI', 'Card', 'Bank', 'Finance'], defaultValue: 'UPI' },
        { name: 'reference', label: 'Reference #', required: true },
        { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Paid', 'Partial', 'Pending'], defaultValue: 'Paid' },
      ]}
    />
  );
}

export function PaymentModesPage() {
  return (
    <BillingCrudPage
      title="Payment Modes Configuration"
      breadcrumb="Payment Modes"
      initialData={initialPaymentModes}
      columns={[
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Mode Name' },
        { key: 'provider', label: 'Gateway / Channel' },
        { key: 'chargesPct', label: 'MDR %', render: (v) => `${v}%` },
        { key: 'settlementDays', label: 'Settlement' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        { name: 'name', label: 'Mode Name', required: true },
        { name: 'code', label: 'Code', required: true },
        { name: 'provider', label: 'Gateway / Provider', required: true },
        { name: 'chargesPct', label: 'Charges (%)', type: 'number', defaultValue: 0 },
        { name: 'settlementDays', label: 'Settlement Cycle', defaultValue: 'T+1' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function OutstandingPaymentsPage() {
  const toast = useToast();
  const [rows, setRows] = useState(() =>
    initialInvoices
      .filter((i) => i.totalAmount > i.paidAmount)
      .map((i) => ({ ...i, balanceDue: i.totalAmount - i.paidAmount }))
  );

  return (
    <div>
      <PageHeader
        title="Outstanding & Pending Payments"
        breadcrumb={[{ label: 'Billing & Payments', path: '/billing/receipts' }, 'Outstanding Payments']}
      />
      <DataTable
        columns={[
          { key: 'invoiceNo', label: 'Invoice #' },
          { key: 'customer', label: 'Customer' },
          { key: 'phone', label: 'Phone' },
          { key: 'dueDate', label: 'Due Date', type: 'date' },
          { key: 'totalAmount', label: 'Total', type: 'currency', align: 'right' },
          { key: 'paidAmount', label: 'Paid', type: 'currency', align: 'right' },
          { key: 'balanceDue', label: 'Balance Due', type: 'currency', align: 'right' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={rows}
        extraActions={(r) => (
          <button
            type="button"
            className="btn btn-success btn-sm"
            onClick={() => {
              setRows((prev) => prev.filter((x) => x.id !== r.id));
              toast.success(`Marked ${r.invoiceNo} fully settled`);
            }}
          >
            Settle
          </button>
        )}
      />
    </div>
  );
}

export function AdvanceBookingsPage() {
  return (
    <BillingCrudPage
      title="Advance & Booking Payments"
      breadcrumb="Advance / Booking"
      initialData={initialAdvances}
      columns={[
        { key: 'bookingNo', label: 'Booking #' },
        { key: 'date', label: 'Date', type: 'date' },
        { key: 'customer', label: 'Customer' },
        { key: 'itemBooked', label: 'Booked Item' },
        { key: 'totalValue', label: 'Order Value', type: 'currency', align: 'right' },
        { key: 'advancePaid', label: 'Advance Paid', type: 'currency', align: 'right' },
        { key: 'balance', label: 'Balance', type: 'currency', align: 'right' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        { name: 'bookingNo', label: 'Booking #', required: true, defaultValue: 'ADV-2026-09' },
        { name: 'date', label: 'Booking Date', type: 'date', required: true, defaultValue: todayISO() },
        { name: 'customer', label: 'Customer', required: true },
        { name: 'itemBooked', label: 'Item Booked', required: true },
        { name: 'totalValue', label: 'Order Value (₹)', type: 'number', required: true },
        { name: 'advancePaid', label: 'Advance Paid (₹)', type: 'number', required: true },
        { name: 'balance', label: 'Balance (₹)', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Partial', 'Pending', 'Paid', 'Completed'], defaultValue: 'Partial' },
      ]}
    />
  );
}

export function BankFinanceTieupsPage() {
  return (
    <BillingCrudPage
      title="Bank & NBFC Finance Tie-ups"
      breadcrumb="Finance Tie-ups"
      initialData={initialFinancePartners}
      columns={[
        { key: 'partnerName', label: 'Finance Partner' },
        { key: 'schemeCode', label: 'Scheme Code' },
        { key: 'maxTenure', label: 'Max Tenure' },
        { key: 'zeroDownPayment', label: 'Zero Down Payment' },
        { key: 'dealerCommission', label: 'Subvention %', render: (v) => `${v}%` },
        { key: 'activeCases', label: 'Active Cases', align: 'center' },
        { key: 'disbursedVolume', label: 'Disbursed', type: 'currency', align: 'right' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        { name: 'partnerName', label: 'Partner Name', required: true },
        { name: 'schemeCode', label: 'Scheme Code', required: true },
        { name: 'maxTenure', label: 'Max Tenure', defaultValue: '18 Months' },
        { name: 'zeroDownPayment', label: 'Zero Down Payment', defaultValue: 'Yes' },
        { name: 'dealerCommission', label: 'Dealer Fee (%)', type: 'number', defaultValue: 1.5 },
        { name: 'activeCases', label: 'Active Cases', type: 'number', defaultValue: 0 },
        { name: 'disbursedVolume', label: 'Disbursed (₹)', type: 'number', defaultValue: 0 },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function DailyCashBookPage() {
  const toast = useToast();
  const [rows, setRows] = useState(initialCashBook);
  const [dayClosed, setDayClosed] = useState(false);

  return (
    <div>
      <PageHeader
        title="Daily Cash Book & Day Close"
        breadcrumb={[{ label: 'Billing & Payments', path: '/billing/receipts' }, 'Daily Cash Book']}
        actions={
          <button
            type="button"
            className={`btn ${dayClosed ? 'btn-success' : 'btn-primary'}`}
            onClick={() => {
              setDayClosed(true);
              setRows((p) => p.map((r) => ({ ...r, status: 'Verified' })));
              toast.success('Daily Cash Register reconciled & closed for 01 Dec 2026');
            }}
          >
            <span>{dayClosed ? 'Day Closed (Verified)' : 'Close Cash Register'}</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'particulars', label: 'Particulars' },
          { key: 'voucherType', label: 'Voucher Type' },
          { key: 'inflow', label: 'Cash In (₹)', type: 'currency', align: 'right' },
          { key: 'outflow', label: 'Cash Out (₹)', type: 'currency', align: 'right' },
          { key: 'closingBalance', label: 'Running Bal', type: 'currency', align: 'right' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={rows}
      />
    </div>
  );
}
