import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faChevronDown,
  faFloppyDisk,
  faMagnifyingGlass,
  faPlus,
  faTrash,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  FormInput,
  FormSelect,
  FormDate,
} from '../../components';
import { useItems } from '../../context/ItemsContext';
import { useSuppliers } from '../../context/SupplierContext';
import { usePurchaseOrders } from '../../context/PurchaseContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, todayISO } from '../../utils/formatters';

export default function PurchaseOrderFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reorderItemId = searchParams.get('reorderItemId');
  const reorderCode = searchParams.get('reorderCode');

  const toast = useToast();
  const { items } = useItems();
  const { suppliers } = useSuppliers();
  const { orders, addOrder, updateOrder } = usePurchaseOrders();

  const buildRowFromItem = (it, qtyOverride) => ({
    itemId: it?.id || '',
    itemCode: it?.code || '',
    itemName: it?.name || '',
    brand: it?.brand || '',
    qty: qtyOverride ?? 2,
    rate: Number(it?.purchasePrice || 0),
    gst: Number(it?.gst ?? 18),
  });

  const [form, setForm] = useState(() => ({
    poNumber: `PO-2026-0${orders.length + 11}`,
    supplier: suppliers[0]?.name || '',
    date: todayISO(),
    expectedDate: todayISO(),
    status: 'Pending',
    items: [buildRowFromItem(items[0])],
  }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Searchable supplier combobox state
  const [supplierOpen, setSupplierOpen] = useState(false);
  const [supplierSearch, setSupplierSearch] = useState('');
  const supplierPickerRef = useRef(null);

  // Per-line searchable item lookup state
  const [openItemRowIdx, setOpenItemRowIdx] = useState(null);
  const [itemRowSearch, setItemRowSearch] = useState('');
  const itemsTableRef = useRef(null);

  const reorderAppliedRef = useRef(false);
  const editLoadedRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (supplierPickerRef.current && !supplierPickerRef.current.contains(e.target)) {
        setSupplierOpen(false);
      }
      if (itemsTableRef.current && !itemsTableRef.current.contains(e.target)) {
        setOpenItemRowIdx(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Load existing PO in edit mode
  useEffect(() => {
    if (!isEdit || editLoadedRef.current === id) return;
    const existing = orders.find((o) => String(o.id) === String(id));
    if (existing) {
      editLoadedRef.current = id;
      setForm({
        ...existing,
        items: existing.items?.length
          ? existing.items.map((r) => ({ ...r }))
          : [buildRowFromItem(items[0])],
      });
      setErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, orders]);

  // Reset form when switching back to New PO
  useEffect(() => {
    if (isEdit) return;
    editLoadedRef.current = null;
    reorderAppliedRef.current = false;
    setForm({
      poNumber: `PO-2026-0${orders.length + 11}`,
      supplier: suppliers[0]?.name || '',
      date: todayISO(),
      expectedDate: todayISO(),
      status: 'Pending',
      items: [buildRowFromItem(items[0])],
    });
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit]);

  // Ensure default supplier is populated when live suppliers arrive
  useEffect(() => {
    if (!isEdit && !form.supplier && suppliers.length > 0) {
      setForm((prev) => ({ ...prev, supplier: suppliers[0].name }));
    }
  }, [isEdit, form.supplier, suppliers]);

  // Apply ?reorderItemId= or ?reorderCode= once live items are available
  useEffect(() => {
    if (isEdit || reorderAppliedRef.current || (!reorderItemId && !reorderCode) || items.length === 0) {
      return;
    }
    const matched = items.find(
      (it) =>
        (reorderItemId && String(it.id) === String(reorderItemId)) ||
        (reorderCode &&
          (String(it.code || '').toLowerCase() === String(reorderCode).toLowerCase() ||
            String(it.id) === String(reorderCode)))
    );
    if (matched) {
      reorderAppliedRef.current = true;
      const suggestedQty = Math.max(
        1,
        Number(matched.reorderLevel ?? 5) * 2 - Number(matched.stock || 0)
      );
      setForm((prev) => ({
        ...prev,
        items: [buildRowFromItem(matched, suggestedQty)],
      }));
    }
  }, [isEdit, reorderItemId, reorderCode, items]);

  const filteredSuppliers = useMemo(() => {
    const q = supplierSearch.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter((s) => {
      const name = (s.name || '').toLowerCase();
      const code = (s.code || '').toLowerCase();
      const city = (s.city || '').toLowerCase();
      const phone = String(s.phone || '').toLowerCase();
      const category = (s.category || '').toLowerCase();
      return (
        name.includes(q) ||
        code.includes(q) ||
        city.includes(q) ||
        phone.includes(q) ||
        category.includes(q)
      );
    });
  }, [suppliers, supplierSearch]);

  const selectedSupplierObj = useMemo(
    () => suppliers.find((s) => s.name === form.supplier),
    [suppliers, form.supplier]
  );

  const filteredLineItems = useMemo(() => {
    const q = itemRowSearch.trim().toLowerCase();
    if (!q) return items.slice(0, 40);
    return items
      .filter(
        (it) =>
          (it.name || '').toLowerCase().includes(q) ||
          (it.brand || '').toLowerCase().includes(q) ||
          (it.code || '').toLowerCase().includes(q) ||
          (it.barcode || '').toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [items, itemRowSearch]);

  const addItemRow = () => {
    setForm((prev) => ({ ...prev, items: [...prev.items, buildRowFromItem(items[0])] }));
  };

  const removeItemRow = (idx) => {
    if (form.items.length === 1) return;
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
    if (openItemRowIdx === idx) setOpenItemRowIdx(null);
  };

  const selectItemForRow = (idx, item) => {
    setForm((prev) => {
      const next = [...prev.items];
      next[idx] = {
        ...next[idx],
        itemId: item.id,
        itemCode: item.code,
        itemName: item.name,
        brand: item.brand || '',
        rate: Number(item.purchasePrice || 0),
        gst: Number(item.gst ?? 18),
      };
      return { ...prev, items: next };
    });
    setOpenItemRowIdx(null);
    setItemRowSearch('');
  };

  const updateRow = (idx, field, value) => {
    setForm((prev) => {
      const next = [...prev.items];
      next[idx] = { ...next[idx], [field]: value };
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErr = {};
    if (!form.poNumber.trim()) nextErr.poNumber = 'PO Number is required';
    if (!form.supplier) nextErr.supplier = 'Supplier is required';
    if (!form.date) nextErr.date = 'Order date is required';
    const hasEmptyItem = form.items.some((r) => !String(r.itemName || '').trim() || Number(r.qty) <= 0);
    if (hasEmptyItem) {
      nextErr.items = 'Each line item needs a product and positive quantity';
    }
    if (Object.keys(nextErr).length) {
      setErrors(nextErr);
      toast.error(nextErr.items || 'Please fill required PO fields');
      return;
    }

    const payload = {
      ...form,
      subtotal: Math.round(totals.subtotal),
      taxAmount: Math.round(totals.taxAmount),
      totalAmount: Math.round(totals.totalAmount),
      itemsCount: totals.itemsCount,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await updateOrder(id, payload);
        toast.success(`Updated Purchase Order ${payload.poNumber}`);
      } else {
        await addOrder(payload);
        toast.success(`Created Purchase Order ${payload.poNumber}`);
      }
      navigate('/purchase/orders');
    } finally {
      setSaving(false);
    }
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

            <div className="form-group" ref={supplierPickerRef}>
              <label className="form-label" htmlFor="po-supplier-search">
                Supplier<span className="required-star">*</span>
              </label>
              <div className="dropdown-wrapper">
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                    style={{
                      position: 'absolute',
                      left: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                      fontSize: 12,
                    }}
                  />
                  <input
                    id="po-supplier-search"
                    type="text"
                    className={`form-control ${errors.supplier ? 'has-error' : ''}`}
                    style={{ paddingLeft: 30, paddingRight: 30 }}
                    placeholder="Search supplier by name, city, phone..."
                    value={supplierOpen ? supplierSearch : form.supplier}
                    onFocus={() => {
                      setSupplierOpen(true);
                      setSupplierSearch('');
                    }}
                    onChange={(e) => {
                      setSupplierSearch(e.target.value);
                      setSupplierOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setSupplierOpen(false);
                      } else if (e.key === 'Enter' && supplierOpen && filteredSuppliers.length > 0) {
                        e.preventDefault();
                        const s = filteredSuppliers[0];
                        setForm((p) => ({ ...p, supplier: s.name }));
                        setErrors((p) => ({ ...p, supplier: '' }));
                        setSupplierOpen(false);
                        setSupplierSearch('');
                      }
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Toggle supplier dropdown"
                    onClick={() => {
                      setSupplierOpen((v) => !v);
                      setSupplierSearch('');
                    }}
                    style={{
                      position: 'absolute',
                      right: 8,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'transparent',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: 4,
                    }}
                  >
                    <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 11 }} />
                  </button>
                </div>

                {supplierOpen && (
                  <div className="search-results-dropdown">
                    {filteredSuppliers.length === 0 ? (
                      <div style={{ padding: '10px 12px', fontSize: 12.5, color: 'var(--text-muted)' }}>
                        No suppliers match &ldquo;{supplierSearch}&rdquo;.
                      </div>
                    ) : (
                      filteredSuppliers.map((s) => {
                        const isSelected = s.name === form.supplier;
                        return (
                          <div
                            key={s.id}
                            className="search-result-item"
                            onClick={() => {
                              setForm((p) => ({ ...p, supplier: s.name }));
                              setErrors((p) => ({ ...p, supplier: '' }));
                              setSupplierOpen(false);
                              setSupplierSearch('');
                            }}
                            style={{
                              background: isSelected ? 'var(--table-hover)' : undefined,
                            }}
                          >
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 600 }}>{s.name}</div>
                              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                                {s.code ? `${s.code} • ` : ''}
                                {s.city || '-'}
                                {s.phone ? ` • ${s.phone}` : ''}
                              </div>
                            </div>
                            {isSelected && <span className="badge badge-primary">Selected</span>}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
              {selectedSupplierObj && (
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
                  {selectedSupplierObj.city ? `${selectedSupplierObj.city} • ` : ''}
                  {selectedSupplierObj.phone || ''}
                  {selectedSupplierObj.gstin ? ` • GSTIN: ${selectedSupplierObj.gstin}` : ''}
                </span>
              )}
              {errors.supplier && <span className="form-error">{errors.supplier}</span>}
            </div>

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
            <div>
              <strong>Line Items</strong>
              {(reorderItemId || reorderCode) && (
                <span className="badge badge-info" style={{ marginLeft: 10, fontSize: 11 }}>
                  Pre-selected from Low Stock Alert
                </span>
              )}
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={addItemRow}>
              <FontAwesomeIcon icon={faPlus} />
              <span>Add Row</span>
            </button>
          </div>

          <div
            ref={itemsTableRef}
            style={{
              border: '1px solid var(--border)',
              borderRadius: 8,
              overflow: 'visible',
            }}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item (Search by Name / Brand / SKU)</th>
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
                  const isOpen = openItemRowIdx === idx;
                  const matchedMeta = items.find(
                    (it) =>
                      (row.itemId && String(it.id) === String(row.itemId)) ||
                      it.name === row.itemName
                  );

                  return (
                    <tr key={idx}>
                      <td>
                        <div className="dropdown-wrapper">
                          <div style={{ position: 'relative' }}>
                            <FontAwesomeIcon
                              icon={faMagnifyingGlass}
                              style={{
                                position: 'absolute',
                                left: 10,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: 'var(--text-muted)',
                                fontSize: 12,
                              }}
                            />
                            <input
                              type="text"
                              className="form-control"
                              style={{ paddingLeft: 30, paddingRight: 28 }}
                              placeholder="Search item by Name, Brand, or SKU..."
                              value={isOpen ? itemRowSearch : row.itemName}
                              onFocus={() => {
                                setOpenItemRowIdx(idx);
                                setItemRowSearch('');
                              }}
                              onChange={(e) => {
                                setItemRowSearch(e.target.value);
                                setOpenItemRowIdx(idx);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Escape') {
                                  setOpenItemRowIdx(null);
                                } else if (e.key === 'Enter' && isOpen && filteredLineItems.length > 0) {
                                  e.preventDefault();
                                  selectItemForRow(idx, filteredLineItems[0]);
                                }
                              }}
                            />
                            {isOpen && itemRowSearch && (
                              <button
                                type="button"
                                aria-label="Clear item search"
                                onClick={() => setItemRowSearch('')}
                                style={{
                                  position: 'absolute',
                                  right: 8,
                                  top: '50%',
                                  transform: 'translateY(-50%)',
                                  border: 'none',
                                  background: 'transparent',
                                  color: 'var(--text-muted)',
                                  cursor: 'pointer',
                                  padding: 4,
                                }}
                              >
                                <FontAwesomeIcon icon={faXmark} />
                              </button>
                            )}
                          </div>

                          {matchedMeta && (
                            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                              {matchedMeta.code}
                              {matchedMeta.brand ? ` • ${matchedMeta.brand}` : ''}
                              {` • Stock: ${matchedMeta.stock}`}
                            </div>
                          )}

                          {isOpen && (
                            <div
                              className="search-results-dropdown"
                              style={{ minWidth: 340, maxHeight: 260 }}
                            >
                              {filteredLineItems.length === 0 ? (
                                <div style={{ padding: '10px 12px', fontSize: 12.5, color: 'var(--text-muted)' }}>
                                  No items match &ldquo;{itemRowSearch}&rdquo;.
                                </div>
                              ) : (
                                filteredLineItems.map((it) => {
                                  const selected =
                                    String(it.id) === String(row.itemId) || it.name === row.itemName;
                                  return (
                                    <div
                                      key={it.id}
                                      className="search-result-item"
                                      onClick={() => selectItemForRow(idx, it)}
                                      style={{
                                        background: selected ? 'var(--table-hover)' : undefined,
                                        gap: 10,
                                      }}
                                    >
                                      <div style={{ minWidth: 0 }}>
                                        <div style={{ fontSize: 13, fontWeight: 600 }}>{it.name}</div>
                                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                                          {it.code}
                                          {it.brand ? ` • ${it.brand}` : ''}
                                          {` • Stock: ${it.stock}`}
                                        </div>
                                      </div>
                                      <div style={{ textAlign: 'right', whiteSpace: 'nowrap', fontSize: 12 }}>
                                        <strong>{formatCurrency(it.purchasePrice)}</strong>
                                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                          GST {it.gst}%
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          )}
                        </div>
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
          <button type="submit" disabled={saving} className="btn btn-primary">
            <FontAwesomeIcon icon={faFloppyDisk} />
            <span>{saving ? 'Saving...' : isEdit ? 'Update PO' : 'Create PO'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
