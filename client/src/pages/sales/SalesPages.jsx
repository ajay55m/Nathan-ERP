import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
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
  FormTextarea,
} from '../../components';
import { initialSalesReturns, initialDeliveries } from '../../data/sales';
import { initialCustomers } from '../../data/customers';
import { initialItems } from '../../data/items';
import { initialReceipts } from '../../data/billing';
import { useToast } from '../../context/ToastContext';
import { todayISO } from '../../utils/formatters';
import api from '../../api/axios';

export function SalesListPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { data: apiSales = [] } = useQuery({
    queryKey: ['erpSales'],
    queryFn: async () => (await api.get('/erp/sales')).data,
  });

  const sales = apiSales.map((s) => ({
    ...s,
    customer: s.customerName,
    total: Number(s.total || 0),
  }));

  return (
    <div>
      <PageHeader
        title="Sales Register"
        breadcrumb={[{ label: 'Sales', path: '/sales/list' }, 'Sales List']}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => navigate('/sales/pos')}>
            <FontAwesomeIcon icon={faPlus} />
            <span>New POS Sale</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'saleNo', label: 'Sale #' },
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'customer', label: 'Customer' },
          { key: 'itemsSummary', label: 'Items' },
          { key: 'qty', label: 'Qty', align: 'center' },
          { key: 'paymentMode', label: 'Mode' },
          { key: 'total', label: 'Total', type: 'currency', align: 'right' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={sales}
        onView={() => navigate('/invoice/generate')}
        onPrint={(r) => toast.info(`Printing receipt for ${r.saleNo}`)}
        onDelete={(r) => setDeleteTarget(r)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          toast.info('Recorded sales invoices cannot be deleted from register');
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function SalesReturnsPage() {
  const toast = useToast();
  const [rows, setRows] = useState(initialSalesReturns);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    creditNoteNo: '',
    invoiceNo: 'INV-2026-001',
    customer: initialCustomers[0].name,
    item: initialItems[0].name,
    qty: 1,
    amount: 18990,
    reason: '',
    date: todayISO(),
    status: 'Pending',
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      creditNoteNo: `CN-2026-0${rows.length + 1}`,
      invoiceNo: 'INV-2026-001',
      customer: initialCustomers[0].name,
      item: initialItems[0].name,
      qty: 1,
      amount: 18990,
      reason: '',
      date: todayISO(),
      status: 'Pending',
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.reason.trim() || !form.amount) {
      toast.error('Reason and return amount are required');
      return;
    }
    if (editing) {
      setRows((p) => p.map((r) => (r.id === editing.id ? { ...form, id: editing.id } : r)));
      toast.success('Credit note updated');
    } else {
      setRows((p) => [{ ...form, id: Date.now() }, ...p]);
      toast.success('Sales return recorded');
    }
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Sales Return (Credit Note)"
        breadcrumb={[{ label: 'Sales', path: '/sales/list' }, 'Sales Returns']}
        actions={
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Add Credit Note</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'creditNoteNo', label: 'Credit Note #' },
          { key: 'invoiceNo', label: 'Invoice #' },
          { key: 'customer', label: 'Customer' },
          { key: 'item', label: 'Returned Item' },
          { key: 'qty', label: 'Qty', align: 'center' },
          { key: 'amount', label: 'Refund / Credit', type: 'currency', align: 'right' },
          { key: 'reason', label: 'Reason' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={rows}
        onEdit={(r) => {
          setEditing(r);
          setForm({ ...r });
          setModalOpen(true);
        }}
        onDelete={(r) => setDeleteTarget(r)}
      />

      <Modal
        isOpen={modalOpen}
        title={editing ? 'Edit Sales Return' : 'New Sales Return'}
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      >
        <div className="grid-form-2">
          <FormInput label="Credit Note #" name="creditNoteNo" required value={form.creditNoteNo} onChange={(e) => setForm((p) => ({ ...p, creditNoteNo: e.target.value }))} />
          <FormInput label="Invoice #" name="invoiceNo" required value={form.invoiceNo} onChange={(e) => setForm((p) => ({ ...p, invoiceNo: e.target.value }))} />
          <FormSelect label="Customer" name="customer" value={form.customer} onChange={(e) => setForm((p) => ({ ...p, customer: e.target.value }))} options={initialCustomers.map((c) => c.name)} />
          <FormSelect label="Returned Item" name="item" value={form.item} onChange={(e) => setForm((p) => ({ ...p, item: e.target.value }))} options={initialItems.map((i) => i.name)} />
          <FormInput label="Quantity" name="qty" type="number" value={form.qty} onChange={(e) => setForm((p) => ({ ...p, qty: e.target.value }))} />
          <FormInput label="Credit Amount (₹)" name="amount" type="number" required value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} />
        </div>
        <FormTextarea label="Reason" name="reason" required value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))} />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          setRows((p) => p.filter((r) => r.id !== deleteTarget.id));
          toast.success('Deleted credit note');
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function DeliveryChallanPage() {
  const toast = useToast();
  const [rows, setRows] = useState(initialDeliveries);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    challanNo: '',
    invoiceNo: 'INV-2026-001',
    customer: initialCustomers[0].name,
    phone: initialCustomers[0].phone,
    deliveryDate: todayISO(),
    address: initialCustomers[0].address,
    vehicleNo: 'KA-01-HG-8890',
    status: 'Scheduled',
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      challanNo: `DC-2026-${rows.length + 101}`,
      invoiceNo: 'INV-2026-001',
      customer: initialCustomers[0].name,
      phone: initialCustomers[0].phone,
      deliveryDate: todayISO(),
      address: initialCustomers[0].address,
      vehicleNo: 'KA-01-HG-8890',
      status: 'Scheduled',
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.address.trim() || !form.deliveryDate) {
      toast.error('Delivery date and address are required');
      return;
    }
    if (editing) {
      setRows((p) => p.map((r) => (r.id === editing.id ? { ...form, id: editing.id } : r)));
      toast.success('Delivery schedule updated');
    } else {
      setRows((p) => [{ ...form, id: Date.now() }, ...p]);
      toast.success('Delivery challan created');
    }
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Delivery Challan & Schedule"
        breadcrumb={[{ label: 'Sales', path: '/sales/list' }, 'Delivery Schedule']}
        actions={
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Schedule Delivery</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'challanNo', label: 'Challan #' },
          { key: 'invoiceNo', label: 'Invoice #' },
          { key: 'customer', label: 'Customer' },
          { key: 'deliveryDate', label: 'Delivery Date', type: 'date' },
          { key: 'address', label: 'Delivery Address' },
          { key: 'vehicleNo', label: 'Vehicle #' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={rows}
        onEdit={(r) => {
          setEditing(r);
          setForm({ ...r });
          setModalOpen(true);
        }}
        onPrint={(r) => toast.info(`Printing Delivery Challan ${r.challanNo}`)}
        onDelete={(r) => setDeleteTarget(r)}
      />

      <Modal
        isOpen={modalOpen}
        title={editing ? 'Edit Delivery Challan' : 'Schedule New Delivery'}
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      >
        <div className="grid-form-2">
          <FormInput label="Challan #" name="challanNo" value={form.challanNo} onChange={(e) => setForm((p) => ({ ...p, challanNo: e.target.value }))} />
          <FormInput label="Invoice #" name="invoiceNo" value={form.invoiceNo} onChange={(e) => setForm((p) => ({ ...p, invoiceNo: e.target.value }))} />
          <FormSelect label="Customer" name="customer" value={form.customer} onChange={(e) => setForm((p) => ({ ...p, customer: e.target.value }))} options={initialCustomers.map((c) => c.name)} />
          <FormDate label="Delivery Date" name="deliveryDate" required value={form.deliveryDate} onChange={(e) => setForm((p) => ({ ...p, deliveryDate: e.target.value }))} />
          <FormInput label="Vehicle / Tempo #" name="vehicleNo" value={form.vehicleNo} onChange={(e) => setForm((p) => ({ ...p, vehicleNo: e.target.value }))} />
          <FormSelect label="Delivery Status" name="status" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} options={['Scheduled', 'In Transit', 'Delivered', 'Pending']} />
        </div>
        <FormTextarea label="Delivery Address" name="address" required value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          setRows((p) => p.filter((r) => r.id !== deleteTarget.id));
          toast.success('Delivery challan deleted');
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function CustomerPaymentsPage() {
  const toast = useToast();
  const [rows, setRows] = useState(initialReceipts);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    receiptNo: `RCPT-2026-409`,
    date: todayISO(),
    party: initialCustomers[0].name,
    invoiceNo: 'INV-2026-001',
    mode: 'UPI',
    reference: '',
    amount: '',
    status: 'Paid',
  });

  const handleSave = () => {
    if (!form.amount || Number(form.amount) <= 0) {
      toast.error('Valid amount is required');
      return;
    }
    setRows((p) => [{ ...form, amount: Number(form.amount), id: Date.now() }, ...p]);
    toast.success(`Receipt ${form.receiptNo} recorded`);
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Customer Payments & Receipts"
        breadcrumb={[{ label: 'Sales', path: '/sales/list' }, 'Customer Payments']}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Receive Payment</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'receiptNo', label: 'Receipt #' },
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'party', label: 'Customer' },
          { key: 'invoiceNo', label: 'Invoice #' },
          { key: 'mode', label: 'Mode' },
          { key: 'reference', label: 'Reference' },
          { key: 'amount', label: 'Amount', type: 'currency', align: 'right' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={rows}
        onPrint={(r) => toast.info(`Printing receipt ${r.receiptNo}`)}
      />

      <Modal
        isOpen={modalOpen}
        title="Record Customer Receipt"
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      >
        <div className="grid-form-2">
          <FormInput label="Receipt #" name="receiptNo" value={form.receiptNo} onChange={(e) => setForm((p) => ({ ...p, receiptNo: e.target.value }))} />
          <FormDate label="Date" name="date" value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} />
          <FormSelect label="Customer" name="party" value={form.party} onChange={(e) => setForm((p) => ({ ...p, party: e.target.value }))} options={initialCustomers.map((c) => c.name)} />
          <FormInput label="Invoice #" name="invoiceNo" value={form.invoiceNo} onChange={(e) => setForm((p) => ({ ...p, invoiceNo: e.target.value }))} />
          <FormSelect label="Payment Mode" name="mode" value={form.mode} onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))} options={['UPI', 'Cash', 'Card', 'Bank', 'Finance']} />
          <FormInput label="Amount (₹)" name="amount" type="number" required value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} />
        </div>
        <FormInput label="Transaction Reference" name="reference" value={form.reference} onChange={(e) => setForm((p) => ({ ...p, reference: e.target.value }))} placeholder="UPI ID / Card Approval / Bank Ref" />
      </Modal>
    </div>
  );
}
