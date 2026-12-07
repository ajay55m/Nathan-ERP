import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faFloppyDisk, faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  FormInput,
  FormSelect,
  FormDate,
} from '../../components';
import { initialSuppliers } from '../../data/suppliers';
import { useItems } from '../../context/ItemsContext';
import { usePurchaseOrders } from '../../context/PurchaseContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, todayISO } from '../../utils/formatters';

export default function PurchaseOrderFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { items } = useItems();
  const { orders, addOrder, updateOrder } = usePurchaseOrders();

  const defaultRow = () => ({
    itemName: items[0]?.name || '',
    qty: 2,
    rate: items[0]?.purchasePrice || 0,
    gst: items[0]?.gst || 18,
  });

  const [form, setForm] = useState(() => ({
    poNumber: `PO-2026-0${orders.length + 11}`,
    supplier: initialSuppliers[0].name,
    date: todayISO(),
    expectedDate: todayISO(),
    status: 'Pending',
    items: [defaultRow()],
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      const existing = orders.find((o) => String(o.id) === String(id));
      if (existing) {
        setForm({
          ...existing,
          items: existing.items?.length ? existing.items.map((r) => ({ ...r })) : [defaultRow()],
        });
      } else {
        toast.error('Purchase Order not found');
        navigate('/purchase/orders', { replace: true });
      }
    } else {
      setForm({
        poNumber: `PO-2026-0${orders.length + 11}`,
        supplier: initialSuppliers[0].name,
        date: todayISO(),
        expectedDate: todayISO(),
        status: 'Pending',
        items: [defaultRow()],
      });
    }
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit]);

  const addItemRow = () => {
    setForm((prev) => ({ ...prev, items: [...prev.items, defaultRow()] }));
  };

  const removeItemRow = (idx) => {
    if (form.items.length === 1) return;
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const updateRow = (idx, field, value) => {
    setForm((prev) => {
      const next = [...prev.items];
      next[idx] = { ...next[idx], [field]: value };
      if (field === 'itemName') {
        const found = items.find((i) => i.name === value);
        if (found) {
          next[idx].rate = found.purchasePrice;
          next[idx].gst = found.gst;
        }
      }
      return { ...prev, items: next };
    });
  };

  const totals = form.items.reduce(
    (acc, row) => {
      const base = (Number(row.qty) || 0) * (Number(row.rate) || 0);
      const tax = (base * (Number(row.gst) || 0)) / 100;
      acc.subtotal += base;
      acc.taxAmount += tax;
      acc.totalAmount += base + tax;
      acc.itemsCount += Number(row.qty) || 0;
      return acc;
    },
    { subtotal: 0, taxAmount: 0, totalAmount: 0, itemsCount: 0 }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErr = {};
    if (!form.poNumber.trim()) nextErr.poNumber = 'PO Number is required';
    if (!form.supplier) nextErr.supplier = 'Supplier is required';
    if (!form.date) nextErr.date = 'Order date is required';
    if (Object.keys(nextErr).length) {
      setErrors(nextErr);
      toast.error('Please fill required PO fields');
      return;
    }

    const payload = {
      ...form,
      subtotal: Math.round(totals.subtotal),
      taxAmount: Math.round(totals.taxAmount),
      totalAmount: Math.round(totals.totalAmount),
      itemsCount: totals.itemsCount,
    };

    if (isEdit) {
      updateOrder(id, payload);
      toast.success(`Updated Purchase Order ${payload.poNumber}`);
    } else {
      addOrder(payload);
      toast.success(`Created Purchase Order ${payload.poNumber}`);
    }
    navigate('/purchase/orders');
  };

  return (
    <div>
      <PageHeader
        title={isEdit ? `Edit Purchase Order — ${form.poNumber}` : 'New Purchase Order'}
        breadcrumb={[
          { label: 'Purchase', path: '/purchase/orders' },
          isEdit ? 'Edit PO' : 'New Purchase Order',
        ]}
        actions={
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/purchase/orders')}
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Back to PO List</span>
          </button>
        }
      />

      <form className="card" onSubmit={handleSubmit}>
        <div className="card-header">
          <h3 className="card-title">
            {isEdit ? 'Update Purchase Order Details' : 'Purchase Order Details'}
          </h3>
        </div>

        <div className="card-body">
          <div className="grid-form-3">
            <FormInput
              label="PO Number"
              name="poNumber"
              required
              value={form.poNumber}
              error={errors.poNumber}
              onChange={(e) => {
                setForm((p) => ({ ...p, poNumber: e.target.value }));
                setErrors((p) => ({ ...p, poNumber: '' }));
              }}
            />
            <FormSelect
              label="Supplier"
              name="supplier"
              required
              value={form.supplier}
              onChange={(e) => {
                setForm((p) => ({ ...p, supplier: e.target.value }));
                setErrors((p) => ({ ...p, supplier: '' }));
              }}
              options={initialSuppliers.map((s) => s.name)}
              error={errors.supplier}
            />
            <FormDate
              label="PO Date"
              name="date"
              required
              value={form.date}
              onChange={(e) => {
                setForm((p) => ({ ...p, date: e.target.value }));
                setErrors((p) => ({ ...p, date: '' }));
              }}
              error={errors.date}
            />
          </div>

          <div className="grid-form-2">
            <FormDate
              label="Expected Delivery Date"
              name="expectedDate"
              value={form.expectedDate}
              onChange={(e) => setForm((p) => ({ ...p, expectedDate: e.target.value }))}
            />
            <FormSelect
              label="Order Status"
              name="status"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              options={['Pending', 'Approved', 'Received', 'Cancelled']}
            />
          </div>

          <div
            style={{
              marginTop: 12,
              marginBottom: 10,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <strong>Line Items</strong>
            <button type="button" className="btn btn-outline btn-sm" onClick={addItemRow}>
              <FontAwesomeIcon icon={faPlus} />
              <span>Add Row</span>
            </button>
          </div>

          <div className="table-responsive" style={{ border: '1px solid var(--border)', borderRadius: 8 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th style={{ width: 90 }}>Qty</th>
                  <th style={{ width: 130 }}>Rate (₹)</th>
                  <th style={{ width: 90 }}>GST %</th>
                  <th style={{ width: 135, textAlign: 'right' }}>Line Total</th>
                  <th style={{ width: 52 }} />
                </tr>
              </thead>
              <tbody>
                {form.items.map((row, idx) => {
                  const base = (Number(row.qty) || 0) * (Number(row.rate) || 0);
                  const lineTotal = base + (base * (Number(row.gst) || 0)) / 100;
                  return (
                    <tr key={idx}>
                      <td>
                        <select
                          className="form-control"
                          value={row.itemName}
                          onChange={(e) => updateRow(idx, 'itemName', e.target.value)}
                        >
                          {items.map((it) => (
                            <option key={it.id} value={it.name}>
                              {it.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="number"
                          min={1}
                          className="form-control"
                          value={row.qty}
                          onChange={(e) => updateRow(idx, 'qty', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="form-control"
                          value={row.rate}
                          onChange={(e) => updateRow(idx, 'rate', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="form-control"
                          value={row.gst}
                          onChange={(e) => updateRow(idx, 'gst', e.target.value)}
                        />
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>
                        {formatCurrency(lineTotal)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-icon delete"
                          onClick={() => removeItemRow(idx)}
                          disabled={form.items.length === 1}
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div
            style={{
              marginTop: 16,
              display: 'flex',
              justifyContent: 'flex-end',
              flexWrap: 'wrap',
              gap: 24,
              fontSize: 14,
            }}
          >
            <span>
              Subtotal: <strong>{formatCurrency(totals.subtotal)}</strong>
            </span>
            <span>
              GST: <strong>{formatCurrency(totals.taxAmount)}</strong>
            </span>
            <span style={{ color: 'var(--primary)', fontSize: 15.5 }}>
              Grand Total: <strong>{formatCurrency(totals.totalAmount)}</strong>
            </span>
          </div>
        </div>

        <div
          className="modal-footer"
          style={{
            justifyContent: 'flex-end',
            borderBottomLeftRadius: 'var(--radius)',
            borderBottomRightRadius: 'var(--radius)',
          }}
        >
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/purchase/orders')}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            <FontAwesomeIcon icon={faFloppyDisk} />
            <span>{isEdit ? 'Update PO' : 'Create PO'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
