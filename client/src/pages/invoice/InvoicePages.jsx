import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faPrint,
  faFilePdf,
  faEnvelope,
  faCheck,
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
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
import { initialInvoices, initialCreditDebitNotes } from '../../data/invoices';
import { initialCustomers } from '../../data/customers';
import { initialItems } from '../../data/items';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, todayISO } from '../../utils/formatters';

function InvoicePreviewPaper({ invoice, templateType }) {
  const activeTemplate = templateType || invoice.template || 'Tax Invoice';
  return (
    <div className="invoice-paper">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, borderBottom: '2px solid #E2E8F0', paddingBottom: 16, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: '#4F46E5', fontWeight: 700 }}>
            {activeTemplate}
          </div>
          <h2 style={{ margin: '4px 0', color: '#0F172A' }}>FurnTech Showroom Pvt. Ltd.</h2>
          <div style={{ fontSize: 12.5, color: '#64748B' }}>
            #108, 100 Feet Road, Indiranagar, Bengaluru 560038<br />
            GSTIN: 29AABCF9912K1Z4 &nbsp;|&nbsp; Ph: +91 80 4123 8900
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#4F46E5' }}>{invoice.invoiceNo}</div>
          <div style={{ fontSize: 12.5, color: '#64748B' }}>Invoice Date: {invoice.date}</div>
          <div style={{ fontSize: 12.5, color: '#64748B' }}>Due Date: {invoice.dueDate}</div>
          <div style={{ marginTop: 6 }}><StatusBadge status={invoice.status} /></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 18, fontSize: 13 }}>
        <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 8 }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', color: '#64748B', fontWeight: 600 }}>Billed To</div>
          <div style={{ fontWeight: 700, marginTop: 3 }}>{invoice.customer}</div>
          <div style={{ color: '#475569' }}>{invoice.address}</div>
          <div style={{ color: '#475569' }}>Phone: {invoice.phone}</div>
          {invoice.gstin && <div style={{ color: '#475569' }}>GSTIN: {invoice.gstin}</div>}
        </div>
        <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 8 }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', color: '#64748B', fontWeight: 600 }}>Payment Summary</div>
          <div style={{ marginTop: 4 }}>Mode: <strong>{invoice.paymentMode}</strong></div>
          <div>Paid Amount: <strong style={{ color: '#059669' }}>{formatCurrency(invoice.paidAmount)}</strong></div>
          <div>Balance Due: <strong style={{ color: '#DC2626' }}>{formatCurrency(Math.max(0, invoice.totalAmount - invoice.paidAmount))}</strong></div>
        </div>
      </div>

      <table className="data-table" style={{ border: '1px solid #E2E8F0' }}>
        <thead>
          <tr>
            <th>Item Description</th>
            <th>HSN</th>
            <th style={{ textAlign: 'center' }}>Qty</th>
            <th style={{ textAlign: 'right' }}>Rate</th>
            <th style={{ textAlign: 'center' }}>GST</th>
            <th style={{ textAlign: 'right' }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {(invoice.items || []).map((it, idx) => (
            <tr key={idx}>
              <td>{it.name}</td>
              <td>{it.hsn}</td>
              <td style={{ textAlign: 'center' }}>{it.qty}</td>
              <td style={{ textAlign: 'right' }}>{formatCurrency(it.rate)}</td>
              <td style={{ textAlign: 'center' }}>{it.gst}%</td>
              <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatCurrency(it.rate * it.qty)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
        <div style={{ fontSize: 12, color: '#64748B', maxWidth: 360 }}>
          {activeTemplate === 'EMI Invoice' && (
            <div style={{ color: '#4F46E5', fontWeight: 600, marginBottom: 4 }}>
              * Financed under FurnTech EMI Scheme — Subject to timely monthly installments.
            </div>
          )}
          Declaration: Goods once sold will be covered under manufacturer warranty only. Subject to Bengaluru jurisdiction.
        </div>
        <div style={{ textAlign: 'right', fontSize: 13.5 }}>
          <div>Taxable Value: <strong>{formatCurrency(invoice.subtotal)}</strong></div>
          <div>Total GST (CGST + SGST): <strong>{formatCurrency(invoice.gstTotal)}</strong></div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#4F46E5', marginTop: 6 }}>
            Grand Total: {formatCurrency(invoice.totalAmount)}
          </div>
        </div>
      </div>
    </div>
  );
}

export function InvoiceListPage() {
  const toast = useToast();
  const [invoices, setInvoices] = useState(initialInvoices);
  const [viewInvoice, setViewInvoice] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    invoiceNo: `INV-2026-0${invoices.length + 1}`,
    date: todayISO(),
    dueDate: todayISO(),
    customer: initialCustomers[0].name,
    template: 'Tax Invoice',
    paymentMode: 'UPI',
    itemName: initialItems[0].name,
    qty: 1,
    paidAmount: initialItems[0].sellingPrice,
  });

  const handleCreate = () => {
    const item = initialItems.find((i) => i.name === form.itemName) || initialItems[0];
    const cust = initialCustomers.find((c) => c.name === form.customer) || initialCustomers[0];
    const qty = Math.max(1, Number(form.qty) || 1);
    const totalAmount = item.sellingPrice * qty;
    const subtotal = Math.round(totalAmount / (1 + item.gst / 100));
    const gstTotal = totalAmount - subtotal;
    const paidAmount = Math.min(totalAmount, Number(form.paidAmount) || 0);
    const status = paidAmount >= totalAmount ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending';

    const newInv = {
      id: Date.now(),
      invoiceNo: form.invoiceNo,
      date: form.date,
      dueDate: form.dueDate,
      customer: cust.name,
      phone: cust.phone,
      address: cust.address,
      gstin: cust.gstin,
      template: form.template,
      paymentMode: form.paymentMode,
      subtotal,
      gstTotal,
      discount: 0,
      totalAmount,
      paidAmount,
      status,
      items: [{ name: item.name, hsn: item.hsn, qty, rate: item.sellingPrice, gst: item.gst }],
    };

    setInvoices((prev) => [newInv, ...prev]);
    toast.success(`Generated ${newInv.invoiceNo}`);
    setModalOpen(false);
    setViewInvoice(newInv);
  };

  return (
    <div>
      <PageHeader
        title="Invoices & Billing"
        breadcrumb={[{ label: 'Invoice', path: '/invoice/generate' }, 'Generate Invoice']}
        actions={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setForm((p) => ({ ...p, invoiceNo: `INV-2026-0${invoices.length + 1}` }));
              setModalOpen(true);
            }}
          >
            <FontAwesomeIcon icon={faPlus} />
            <span>Generate Invoice</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'invoiceNo', label: 'Invoice #' },
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'customer', label: 'Customer' },
          { key: 'template', label: 'Template' },
          { key: 'paymentMode', label: 'Mode' },
          { key: 'totalAmount', label: 'Total', type: 'currency', align: 'right' },
          { key: 'paidAmount', label: 'Paid', type: 'currency', align: 'right' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={invoices}
        searchPlaceholder="Search invoice #, customer, mode..."
        onView={(r) => setViewInvoice(r)}
        onPrint={(r) => {
          setViewInvoice(r);
          toast.info(`Ready to print ${r.invoiceNo}`);
        }}
        onDelete={(r) => setDeleteTarget(r)}
      />

      {/* Generate Invoice Popup */}
      <Modal
        isOpen={modalOpen}
        title="Generate New Invoice"
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleCreate}
        saveLabel="Generate Invoice"
      >
        <div className="grid-form-2">
          <FormInput label="Invoice #" name="invoiceNo" required value={form.invoiceNo} onChange={(e) => setForm((p) => ({ ...p, invoiceNo: e.target.value }))} />
          <FormSelect label="Template" name="template" value={form.template} onChange={(e) => setForm((p) => ({ ...p, template: e.target.value }))} options={['Tax Invoice', 'Cash Bill', 'EMI Invoice']} />
          <FormDate label="Invoice Date" name="date" value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} />
          <FormDate label="Due Date" name="dueDate" value={form.dueDate} onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))} />
          <FormSelect label="Customer" name="customer" value={form.customer} onChange={(e) => setForm((p) => ({ ...p, customer: e.target.value }))} options={initialCustomers.map((c) => c.name)} />
          <FormSelect label="Payment Mode" name="paymentMode" value={form.paymentMode} onChange={(e) => setForm((p) => ({ ...p, paymentMode: e.target.value }))} options={['UPI', 'Card', 'Cash', 'NEFT', 'EMI']} />
          <FormSelect
            label="Product"
            name="itemName"
            value={form.itemName}
            onChange={(e) => {
              const found = initialItems.find((i) => i.name === e.target.value);
              setForm((p) => ({
                ...p,
                itemName: e.target.value,
                paidAmount: (found?.sellingPrice || 0) * (Number(p.qty) || 1),
              }));
            }}
            options={initialItems.map((i) => i.name)}
          />
          <FormInput
            label="Quantity"
            name="qty"
            type="number"
            min={1}
            value={form.qty}
            onChange={(e) => setForm((p) => ({ ...p, qty: e.target.value }))}
          />
        </div>
        <FormInput
          label="Amount Paid (₹)"
          name="paidAmount"
          type="number"
          value={form.paidAmount}
          onChange={(e) => setForm((p) => ({ ...p, paidAmount: e.target.value }))}
        />
      </Modal>

      {/* Printable Invoice View Modal with Print / PDF / WhatsApp / Email */}
      <Modal
        isOpen={Boolean(viewInvoice)}
        title={`Invoice Preview — ${viewInvoice?.invoiceNo}`}
        size="lg"
        onClose={() => setViewInvoice(null)}
        footer={
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, width: '100%', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => window.print()}
              >
                <FontAwesomeIcon icon={faPrint} />
                <span>Print</span>
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => toast.success(`Downloaded ${viewInvoice?.invoiceNo}.pdf`)}
              >
                <FontAwesomeIcon icon={faFilePdf} />
                <span>Export PDF</span>
              </button>
              <button
                type="button"
                className="btn btn-success"
                onClick={() => toast.success(`Sent ${viewInvoice?.invoiceNo} via WhatsApp to ${viewInvoice?.phone}`)}
              >
                <FontAwesomeIcon icon={faWhatsapp} />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => toast.info(`Emailed invoice ${viewInvoice?.invoiceNo} to ${viewInvoice?.customer}`)}
              >
                <FontAwesomeIcon icon={faEnvelope} />
                <span>Email</span>
              </button>
            </div>
            <button type="button" className="btn btn-outline" onClick={() => setViewInvoice(null)}>
              Close
            </button>
          </div>
        }
      >
        {viewInvoice && <InvoicePreviewPaper invoice={viewInvoice} />}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          setInvoices((p) => p.filter((i) => i.id !== deleteTarget.id));
          toast.success(`Deleted ${deleteTarget.invoiceNo}`);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function InvoiceTemplatesPage() {
  const toast = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState('Tax Invoice');
  const templates = [
    { id: 'Tax Invoice', desc: 'Standard B2B/B2C GST invoice with HSN & CGST/SGST breakup' },
    { id: 'Cash Bill', desc: 'Compact counter receipt for instant Cash/UPI sales' },
    { id: 'EMI Invoice', desc: 'Includes finance terms, down payment, and EMI declaration' },
  ];

  return (
    <div>
      <PageHeader
        title="Invoice Templates"
        breadcrumb={[{ label: 'Invoice', path: '/invoice/list' }, 'Templates']}
        actions={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => toast.success(`Default template set to "${selectedTemplate}"`)}
          >
            <FontAwesomeIcon icon={faCheck} />
            <span>Set as Default Template</span>
          </button>
        }
      />

      <div className="grid-3" style={{ marginBottom: 20 }}>
        {templates.map((tpl) => {
          const active = selectedTemplate === tpl.id;
          return (
            <label
              key={tpl.id}
              className="card"
              style={{
                padding: 16,
                cursor: 'pointer',
                borderColor: active ? 'var(--primary)' : 'var(--border)',
                boxShadow: active ? '0 0 0 2px var(--primary-soft)' : undefined,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <input
                  type="radio"
                  name="invoiceTpl"
                  checked={active}
                  onChange={() => setSelectedTemplate(tpl.id)}
                />
                <strong style={{ fontSize: 15 }}>{tpl.id}</strong>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{tpl.desc}</div>
            </label>
          );
        })}
      </div>

      <InvoicePreviewPaper invoice={initialInvoices[0]} templateType={selectedTemplate} />
    </div>
  );
}

export function CreditDebitNotesPage() {
  const toast = useToast();
  const [notes, setNotes] = useState(initialCreditDebitNotes);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    noteNo: `CN-2026-0${notes.length + 1}`,
    noteType: 'Credit Note',
    refInvoice: 'INV-2026-001',
    party: initialCustomers[0].name,
    date: todayISO(),
    amount: '',
    reason: '',
    status: 'Pending',
  });

  const handleSave = () => {
    if (!form.amount || !form.reason.trim()) {
      toast.error('Amount and reason are required');
      return;
    }
    setNotes((p) => [{ ...form, amount: Number(form.amount), id: Date.now() }, ...p]);
    toast.success(`${form.noteType} ${form.noteNo} created`);
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Credit Note & Debit Note Register"
        breadcrumb={[{ label: 'Invoice', path: '/invoice/generate' }, 'Credit / Debit Notes']}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <FontAwesomeIcon icon={faPlus} />
            <span>New Note</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'noteNo', label: 'Note #' },
          { key: 'noteType', label: 'Type' },
          { key: 'refInvoice', label: 'Ref Invoice/Bill' },
          { key: 'party', label: 'Customer / Supplier' },
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'amount', label: 'Amount', type: 'currency', align: 'right' },
          { key: 'reason', label: 'Reason' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={notes}
        onPrint={(r) => toast.info(`Printing ${r.noteNo}`)}
        onDelete={(r) => setDeleteTarget(r)}
      />

      <Modal
        isOpen={modalOpen}
        title="Add Credit / Debit Note"
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      >
        <div className="grid-form-2">
          <FormInput label="Note #" name="noteNo" value={form.noteNo} onChange={(e) => setForm((p) => ({ ...p, noteNo: e.target.value }))} />
          <FormSelect label="Note Type" name="noteType" value={form.noteType} onChange={(e) => setForm((p) => ({ ...p, noteType: e.target.value }))} options={['Credit Note', 'Debit Note']} />
          <FormInput label="Reference Invoice / Bill" name="refInvoice" value={form.refInvoice} onChange={(e) => setForm((p) => ({ ...p, refInvoice: e.target.value }))} />
          <FormInput label="Party Name" name="party" value={form.party} onChange={(e) => setForm((p) => ({ ...p, party: e.target.value }))} />
          <FormDate label="Date" name="date" value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} />
          <FormInput label="Amount (₹)" name="amount" type="number" required value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} />
        </div>
        <FormInput label="Reason" name="reason" required value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))} />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          setNotes((p) => p.filter((n) => n.id !== deleteTarget.id));
          toast.success('Note deleted');
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
