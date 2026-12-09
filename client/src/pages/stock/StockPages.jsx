import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faCartPlus,
  faArrowsRotate,
  faMagnifyingGlass,
  faCheck,
  faPenToSquare,
} from '@fortawesome/free-solid-svg-icons';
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
import { useItems } from '../../context/ItemsContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { todayISO } from '../../utils/formatters';

const ADJUSTMENTS_STORAGE_KEY = 'nathan_stock_adjustments_v1';
const OPENING_AUDIT_STORAGE_KEY = 'nathan_opening_stock_audit_v1';

function readStoredList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

function getStockStatus(item) {
  const stock = Number(item.stock || 0);
  const reorder = Number(item.reorderLevel ?? 5);
  if (stock <= 0) return 'Out of Stock';
  if (stock <= reorder) return 'Low Stock';
  return 'In Stock';
}

function LiveItemPicker({ items, selectedItemId, onSelect, error, label = 'Item (Search by Brand, Name, or SKU)' }) {
  const [brandFilter, setBrandFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [listOpen, setListOpen] = useState(false);

  const brandOptions = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.brand).filter(Boolean))).sort();
    return ['All', ...unique];
  }, [items]);

  const selectedItem = useMemo(
    () => items.find((i) => String(i.id) === String(selectedItemId)),
    [items, selectedItemId]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => {
        if (brandFilter !== 'All' && (i.brand || '') !== brandFilter) return false;
        if (!q) return true;
        return (
          (i.name || '').toLowerCase().includes(q) ||
          (i.brand || '').toLowerCase().includes(q) ||
          (i.code || '').toLowerCase().includes(q) ||
          (i.barcode || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 30);
  }, [items, brandFilter, query]);

  return (
    <div className="form-group">
      <label className="form-label">
        {label}
        <span className="required-star">*</span>
      </label>

      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <select
          className="form-control"
          style={{ maxWidth: 170 }}
          value={brandFilter}
          onChange={(e) => {
            setBrandFilter(e.target.value);
            setListOpen(true);
          }}
        >
          {brandOptions.map((b) => (
            <option key={b} value={b}>
              {b === 'All' ? 'All Brands' : b}
            </option>
          ))}
        </select>

        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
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
            className={`form-control ${error ? 'has-error' : ''}`}
            style={{ paddingLeft: 30 }}
            placeholder="Search by brand, item name, SKU, or barcode..."
            value={query}
            onFocus={() => setListOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setListOpen(true);
            }}
          />
        </div>
      </div>

      {selectedItem && (
        <div
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'var(--bg)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            marginBottom: listOpen ? 8 : 0,
            fontSize: 12.5,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600 }}>{selectedItem.name}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {selectedItem.code}
              {selectedItem.brand ? ` • ${selectedItem.brand}` : ''}
              {selectedItem.category ? ` • ${selectedItem.category}` : ''}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
            <span
              className={`badge ${
                selectedItem.stock <= 0
                  ? 'badge-danger'
                  : selectedItem.stock <= selectedItem.reorderLevel
                  ? 'badge-warning'
                  : 'badge-success'
              }`}
            >
              Stock: {selectedItem.stock} {selectedItem.unit || 'Pcs'}
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ padding: '2px 8px', fontSize: 11 }}
              onClick={() => setListOpen((v) => !v)}
            >
              {listOpen ? 'Hide List' : 'Change'}
            </button>
          </div>
        </div>
      )}

      {(listOpen || !selectedItem) && (
        <div
          style={{
            border: '1px solid var(--border)',
            borderRadius: 8,
            maxHeight: 190,
            overflowY: 'auto',
            background: 'var(--card-bg)',
          }}
        >
          {filteredItems.length === 0 ? (
            <div style={{ padding: 12, textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)' }}>
              No live items match your filter.
            </div>
          ) : (
            filteredItems.map((it) => {
              const isSelected = String(it.id) === String(selectedItemId);
              return (
                <div
                  key={it.id}
                  className="search-result-item"
                  onClick={() => {
                    onSelect(it);
                    setListOpen(false);
                  }}
                  style={{
                    background: isSelected ? 'var(--table-hover)' : undefined,
                    borderRadius: 0,
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{it.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {it.code}
                      {it.brand ? ` • ${it.brand}` : ''}
                      {it.category ? ` • ${it.category}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>
                      Qty: {it.stock}
                    </span>
                    {isSelected && <FontAwesomeIcon icon={faCheck} style={{ color: 'var(--primary)' }} />}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

export function CurrentStockPage() {
  const { items, refreshItems } = useItems();
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [brandFilter, setBrandFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category).filter(Boolean))).sort();
    return ['All', ...unique];
  }, [items]);

  const brandOptions = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.brand).filter(Boolean))).sort();
    return ['All', ...unique];
  }, [items]);

  const stockRows = useMemo(() => {
    return items
      .map((i) => ({
        ...i,
        stockValue: Number(i.stock || 0) * Number(i.purchasePrice || 0),
        stockStatus: getStockStatus(i),
      }))
      .filter((i) => {
        if (categoryFilter !== 'All' && i.category !== categoryFilter) return false;
        if (brandFilter !== 'All' && (i.brand || '') !== brandFilter) return false;
        if (statusFilter !== 'All' && i.stockStatus !== statusFilter) return false;
        return true;
      });
  }, [items, categoryFilter, brandFilter, statusFilter]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshItems();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Current Stock Inventory"
        breadcrumb={[{ label: 'Stock Management', path: '/stock/current' }, 'Current Stock']}
        actions={
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <FontAwesomeIcon icon={faArrowsRotate} spin={refreshing} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Live Stock'}</span>
          </button>
        }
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
        data={stockRows}
        searchPlaceholder="Search item, SKU, brand, category..."
        toolbarExtra={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <select
              className="form-control"
              style={{ width: 155, height: 34, padding: '4px 8px' }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Categories' : c}
                </option>
              ))}
            </select>
            <select
              className="form-control"
              style={{ width: 150, height: 34, padding: '4px 8px' }}
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
            >
              {brandOptions.map((b) => (
                <option key={b} value={b}>
                  {b === 'All' ? 'All Brands' : b}
                </option>
              ))}
            </select>
            <select
              className="form-control"
              style={{ width: 135, height: 34, padding: '4px 8px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        }
      />
    </div>
  );
}

export function StockAdjustmentPage() {
  const toast = useToast();
  const { user } = useAuth();
  const { items, updateItem, refreshItems } = useItems();
  const [rows, setRows] = useState(() => readStoredList(ADJUSTMENTS_STORAGE_KEY));
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    refNo: '',
    date: todayISO(),
    itemId: '',
    itemName: '',
    itemCode: '',
    brand: '',
    type: 'Godown to Shop Transfer',
    qty: 1,
    reason: '',
    adjustedBy: user?.name || 'Admin',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    writeStoredList(ADJUSTMENTS_STORAGE_KEY, rows);
  }, [rows]);

  const selectedItem = useMemo(
    () =>
      items.find(
        (i) =>
          (form.itemId && String(i.id) === String(form.itemId)) ||
          (form.itemName && i.name === form.itemName)
      ),
    [items, form.itemId, form.itemName]
  );

  const openAdd = () => {
    const first = items[0];
    setEditing(null);
    setForm({
      refNo: `ADJ-2026-${String(rows.length + 1).padStart(2, '0')}`,
      date: todayISO(),
      itemId: first?.id || '',
      itemName: first?.name || '',
      itemCode: first?.code || '',
      brand: first?.brand || '',
      type: 'Godown to Shop Transfer',
      qty: 1,
      reason: '',
      adjustedBy: user?.name || 'Admin',
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleTypeChange = (nextType) => {
    setForm((p) => {
      const currentQty = Number(p.qty || 0);
      let nextQty = p.qty;
      if ((nextType === 'Damage' || nextType === 'Loss') && currentQty > 0) {
        nextQty = -Math.abs(currentQty);
      } else if (
        (nextType === 'Godown to Shop Transfer' || nextType === 'Restock') &&
        currentQty < 0
      ) {
        nextQty = Math.abs(currentQty);
      }
      return { ...p, type: nextType, qty: nextQty };
    });
  };

  const handleSave = async () => {
    const nextErr = {};
    const delta = Number(form.qty);
    if (!selectedItem) nextErr.itemName = 'Please select a live item';
    if (!form.qty || Number.isNaN(delta) || delta === 0) {
      nextErr.qty = 'Non-zero quantity is required';
    }
    if (!form.reason.trim()) nextErr.reason = 'Transfer / adjustment reason is required';
    if (Object.keys(nextErr).length) {
      setErrors(nextErr);
      toast.error('Please fill required fields');
      return;
    }

    setSaving(true);
    try {
      const currentStock = Number(selectedItem.stock || 0);
      let netDelta = delta;

      if (editing) {
        const oldItem = items.find(
          (i) =>
            (editing.itemId && String(i.id) === String(editing.itemId)) ||
            i.name === editing.itemName
        );
        if (oldItem && String(oldItem.id) === String(selectedItem.id)) {
          netDelta = delta - Number(editing.qty || 0);
        } else if (oldItem) {
          const revertedStock = Math.max(0, Number(oldItem.stock || 0) - Number(editing.qty || 0));
          await updateItem(oldItem.id, { stock: revertedStock });
        }
      }

      const nextStock = currentStock + netDelta;
      if (nextStock < 0) {
        setErrors((p) => ({
          ...p,
          qty: `Insufficient stock (current: ${currentStock})`,
        }));
        toast.error(`Cannot reduce ${selectedItem.name} stock below 0 (current: ${currentStock})`);
        return;
      }

      await updateItem(selectedItem.id, { stock: nextStock });
      await refreshItems();

      const payload = {
        refNo: form.refNo.trim() || `ADJ-${Date.now()}`,
        date: form.date,
        itemId: selectedItem.id,
        itemCode: selectedItem.code,
        itemName: selectedItem.name,
        brand: selectedItem.brand || '-',
        type: form.type,
        qty: delta,
        prevStock: editing ? editing.prevStock : currentStock,
        newStock: nextStock,
        reason: form.reason.trim(),
        adjustedBy: form.adjustedBy || user?.name || 'Admin',
      };

      if (editing) {
        setRows((prev) =>
          prev.map((r) => (r.id === editing.id ? { ...payload, id: editing.id } : r))
        );
        toast.success(`Updated stock for ${selectedItem.name} (Stock: ${nextStock})`);
      } else {
        setRows((prev) => [{ ...payload, id: Date.now() }, ...prev]);
        toast.success(`Recorded ${form.type} for ${selectedItem.name} (New Stock: ${nextStock})`);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to update stock in PostgreSQL');
    } finally {
      setSaving(false);
    }
  };

  const previewDelta = Number(form.qty || 0);
  const previewNextStock = selectedItem
    ? Number(selectedItem.stock || 0) +
      (editing && String(editing.itemId) === String(selectedItem.id)
        ? previewDelta - Number(editing.qty || 0)
        : previewDelta)
    : null;

  return (
    <div>
      <PageHeader
        title="Godown to Shop Transfer / Stock Adjustment"
        breadcrumb={[{ label: 'Stock Management', path: '/stock/current' }, 'Stock Adjustment']}
        actions={
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <FontAwesomeIcon icon={faPlus} />
            <span>New Transfer / Adjustment</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'refNo', label: 'Ref #' },
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'itemCode', label: 'SKU' },
          { key: 'itemName', label: 'Item Name' },
          { key: 'brand', label: 'Brand' },
          { key: 'type', label: 'Type', type: 'status' },
          {
            key: 'qty',
            label: 'Qty Delta',
            align: 'center',
            render: (v) => (
              <strong style={{ color: Number(v) < 0 ? 'var(--danger)' : 'var(--success)' }}>
                {Number(v) > 0 ? `+${v}` : v}
              </strong>
            ),
          },
          { key: 'newStock', label: 'Resulting Stock', align: 'center' },
          { key: 'reason', label: 'Reason / Remarks' },
          { key: 'adjustedBy', label: 'Adjusted By' },
        ]}
        data={rows}
        searchPlaceholder="Search ref #, item, brand, reason..."
        emptyMessage="No stock transfers or adjustments recorded yet. Click 'New Transfer / Adjustment' to update live PostgreSQL stock."
        onEdit={(row) => {
          setEditing(row);
          const matched = items.find(
            (i) =>
              (row.itemId && String(i.id) === String(row.itemId)) || i.name === row.itemName
          );
          setForm({
            ...row,
            itemId: matched?.id || row.itemId || '',
            itemCode: matched?.code || row.itemCode || '',
            brand: matched?.brand || row.brand || '',
          });
          setErrors({});
          setModalOpen(true);
        }}
        onDelete={(row) => setDeleteTarget(row)}
      />

      <Modal
        isOpen={modalOpen}
        title={editing ? 'Edit Stock Adjustment' : 'Godown Transfer / Stock Adjustment'}
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        saveLabel={saving ? 'Saving...' : 'Apply & Save'}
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

        <LiveItemPicker
          items={items}
          selectedItemId={selectedItem?.id || form.itemId}
          error={errors.itemName}
          onSelect={(it) => {
            setForm((p) => ({
              ...p,
              itemId: it.id,
              itemName: it.name,
              itemCode: it.code,
              brand: it.brand || '',
            }));
            setErrors((p) => ({ ...p, itemName: '' }));
          }}
        />

        <div className="grid-form-2">
          <FormSelect
            label="Adjustment Type"
            name="type"
            required
            value={form.type}
            onChange={(e) => handleTypeChange(e.target.value)}
            options={[
              'Godown to Shop Transfer',
              'Shop to Godown Transfer',
              'Restock',
              'Correction',
              'Damage',
              'Loss',
            ]}
          />
          <FormInput
            label="Quantity (+ Add / - Deduct)"
            name="qty"
            type="number"
            required
            value={form.qty}
            onChange={(e) => {
              setForm((p) => ({ ...p, qty: e.target.value }));
              setErrors((p) => ({ ...p, qty: '' }));
            }}
            error={errors.qty}
          />
        </div>

        {selectedItem && (
          <div
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              background: previewNextStock < 0 ? 'rgba(239, 68, 68, 0.08)' : 'var(--bg)',
              border: '1px solid var(--border)',
              fontSize: 12.5,
              marginBottom: 12,
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>
              Live DB Stock: <strong>{selectedItem.stock}</strong>
            </span>
            <span>
              After Save:{' '}
              <strong style={{ color: previewNextStock < 0 ? 'var(--danger)' : 'var(--primary)' }}>
                {previewNextStock}
              </strong>
            </span>
          </div>
        )}

        <FormTextarea
          label="Reason / Transfer Remarks"
          name="reason"
          required
          placeholder="e.g., Transferred 2 units from Salem Godown to Showroom Floor"
          value={form.reason}
          onChange={(e) => {
            setForm((p) => ({ ...p, reason: e.target.value }));
            setErrors((p) => ({ ...p, reason: '' }));
          }}
          error={errors.reason}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Adjustment Log"
        message="Remove this entry from the adjustment log? (Current PostgreSQL item stock will remain unchanged; record a counter-adjustment to revert stock.)"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
          toast.success('Adjustment log removed');
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function OpeningStockPage() {
  const toast = useToast();
  const { user } = useAuth();
  const { items, updateItem, refreshItems } = useItems();
  const [auditRows, setAuditRows] = useState(() => readStoredList(OPENING_AUDIT_STORAGE_KEY));
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [brandFilter, setBrandFilter] = useState('All');

  const [form, setForm] = useState({
    itemId: '',
    code: '',
    itemName: '',
    brand: '',
    category: '',
    openingQty: 0,
    unitCost: 0,
    asOfDate: todayISO(),
    remarks: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    writeStoredList(OPENING_AUDIT_STORAGE_KEY, auditRows);
  }, [auditRows]);

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category).filter(Boolean))).sort();
    return ['All', ...unique];
  }, [items]);

  const brandOptions = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.brand).filter(Boolean))).sort();
    return ['All', ...unique];
  }, [items]);

  const latestAuditByItemId = useMemo(() => {
    const map = new Map();
    auditRows.forEach((entry) => {
      const key = String(entry.itemId || entry.code);
      if (!map.has(key)) map.set(key, entry);
    });
    return map;
  }, [auditRows]);

  const baselineRows = useMemo(() => {
    return items
      .filter((i) => {
        if (categoryFilter !== 'All' && i.category !== categoryFilter) return false;
        if (brandFilter !== 'All' && (i.brand || '') !== brandFilter) return false;
        return true;
      })
      .map((i) => {
        const audit = latestAuditByItemId.get(String(i.id)) || latestAuditByItemId.get(String(i.code));
        return {
          ...i,
          openingQty: Number(i.stock || 0),
          unitCost: Number(i.purchasePrice || 0),
          totalValue: Number(i.stock || 0) * Number(i.purchasePrice || 0),
          asOfDate: audit?.asOfDate || (i.updatedAt ? String(i.updatedAt).slice(0, 10) : todayISO()),
          auditStatus: audit ? 'Audited' : 'Live DB',
        };
      });
  }, [items, categoryFilter, brandFilter, latestAuditByItemId]);

  const selectedItem = useMemo(
    () =>
      items.find(
        (i) =>
          (form.itemId && String(i.id) === String(form.itemId)) ||
          (form.itemName && i.name === form.itemName)
      ),
    [items, form.itemId, form.itemName]
  );

  const openModalForItem = (item) => {
    const target = item || items[0];
    setForm({
      itemId: target?.id || '',
      code: target?.code || '',
      itemName: target?.name || '',
      brand: target?.brand || '',
      category: target?.category || '',
      openingQty: Number(target?.stock || 0),
      unitCost: Number(target?.purchasePrice || 0),
      asOfDate: todayISO(),
      remarks: '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async () => {
    const nextErr = {};
    const qty = Number(form.openingQty);
    const cost = Number(form.unitCost);
    if (!selectedItem) nextErr.itemName = 'Please select a live item';
    if (form.openingQty === '' || Number.isNaN(qty) || qty < 0) {
      nextErr.openingQty = 'Opening qty must be 0 or greater';
    }
    if (form.unitCost === '' || Number.isNaN(cost) || cost < 0) {
      nextErr.unitCost = 'Unit cost must be 0 or greater';
    }
    if (Object.keys(nextErr).length) {
      setErrors(nextErr);
      toast.error('Please check opening stock values');
      return;
    }

    setSaving(true);
    try {
      const prevQty = Number(selectedItem.stock || 0);
      await updateItem(selectedItem.id, {
        stock: qty,
        purchasePrice: cost,
      });
      await refreshItems();

      const auditEntry = {
        id: Date.now(),
        itemId: selectedItem.id,
        code: selectedItem.code,
        itemName: selectedItem.name,
        brand: selectedItem.brand || '-',
        category: selectedItem.category,
        prevQty,
        openingQty: qty,
        unitCost: cost,
        totalValue: qty * cost,
        asOfDate: form.asOfDate || todayISO(),
        auditedBy: user?.name || 'Admin',
        remarks: form.remarks.trim() || 'Opening stock audit update',
      };
      setAuditRows((prev) => [auditEntry, ...prev]);
      toast.success(`Audited opening stock for ${selectedItem.name} (Qty: ${qty})`);
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to update opening stock in PostgreSQL');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <PageHeader
        title="Opening Stock & Valuation Audit"
        breadcrumb={[{ label: 'Stock Management', path: '/stock/current' }, 'Opening Stock']}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => openModalForItem(null)}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Audit / Set Opening Balance</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'code', label: 'SKU' },
          { key: 'name', label: 'Item Name' },
          { key: 'brand', label: 'Brand' },
          { key: 'category', label: 'Category' },
          { key: 'openingQty', label: 'Stock Qty', align: 'center' },
          { key: 'unitCost', label: 'Unit Cost', type: 'currency', align: 'right' },
          { key: 'totalValue', label: 'Total Value', type: 'currency', align: 'right' },
          { key: 'asOfDate', label: 'As Of Date', type: 'date' },
          { key: 'auditStatus', label: 'Source', type: 'status' },
        ]}
        data={baselineRows}
        searchPlaceholder="Search SKU, item name, brand..."
        toolbarExtra={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <select
              className="form-control"
              style={{ width: 155, height: 34, padding: '4px 8px' }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Categories' : c}
                </option>
              ))}
            </select>
            <select
              className="form-control"
              style={{ width: 150, height: 34, padding: '4px 8px' }}
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
            >
              {brandOptions.map((b) => (
                <option key={b} value={b}>
                  {b === 'All' ? 'All Brands' : b}
                </option>
              ))}
            </select>
          </div>
        }
        extraActions={(row) => (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => openModalForItem(row)}
          >
            <FontAwesomeIcon icon={faPenToSquare} />
            <span>Audit</span>
          </button>
        )}
      />

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Opening Stock Audit Trail ({auditRows.length})</h3>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          <DataTable
            columns={[
              { key: 'asOfDate', label: 'As Of Date', type: 'date' },
              { key: 'code', label: 'SKU' },
              { key: 'itemName', label: 'Item Name' },
              { key: 'brand', label: 'Brand' },
              { key: 'prevQty', label: 'Prev Qty', align: 'center' },
              { key: 'openingQty', label: 'Audited Qty', align: 'center' },
              { key: 'unitCost', label: 'Unit Cost', type: 'currency', align: 'right' },
              { key: 'totalValue', label: 'Total Value', type: 'currency', align: 'right' },
              { key: 'auditedBy', label: 'Audited By' },
              { key: 'remarks', label: 'Remarks' },
            ]}
            data={auditRows}
            searchPlaceholder="Search audit entries..."
            emptyMessage="No opening stock audit entries recorded yet. Click 'Audit' on any item above to update and log opening stock."
          />
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        title="Audit / Set Opening Stock"
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        saveLabel={saving ? 'Saving...' : 'Save to PostgreSQL'}
      >
        <LiveItemPicker
          items={items}
          selectedItemId={selectedItem?.id || form.itemId}
          error={errors.itemName}
          onSelect={(it) => {
            setForm((p) => ({
              ...p,
              itemId: it.id,
              itemName: it.name,
              code: it.code,
              brand: it.brand || '',
              category: it.category,
              openingQty: Number(it.stock || 0),
              unitCost: Number(it.purchasePrice || 0),
            }));
            setErrors((p) => ({ ...p, itemName: '' }));
          }}
        />

        <div className="grid-form-3">
          <FormInput
            label="Opening Qty"
            name="openingQty"
            type="number"
            min={0}
            required
            value={form.openingQty}
            error={errors.openingQty}
            onChange={(e) => {
              setForm((p) => ({ ...p, openingQty: e.target.value }));
              setErrors((p) => ({ ...p, openingQty: '' }));
            }}
          />
          <FormInput
            label="Unit Cost (₹)"
            name="unitCost"
            type="number"
            min={0}
            value={form.unitCost}
            error={errors.unitCost}
            onChange={(e) => {
              setForm((p) => ({ ...p, unitCost: e.target.value }));
              setErrors((p) => ({ ...p, unitCost: '' }));
            }}
          />
          <FormDate
            label="As Of Date"
            name="asOfDate"
            value={form.asOfDate}
            onChange={(e) => setForm((p) => ({ ...p, asOfDate: e.target.value }))}
          />
        </div>

        <FormInput
          label="Audit Remarks"
          name="remarks"
          placeholder="e.g., Physical count verified for FY opening balance"
          value={form.remarks}
          onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))}
        />
      </Modal>
    </div>
  );
}

export function LowStockAlertsPage() {
  const navigate = useNavigate();
  const { items, refreshItems } = useItems();
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [brandFilter, setBrandFilter] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category).filter(Boolean))).sort();
    return ['All', ...unique];
  }, [items]);

  const brandOptions = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.brand).filter(Boolean))).sort();
    return ['All', ...unique];
  }, [items]);

  const lowItems = useMemo(() => {
    return items
      .filter((i) => Number(i.stock || 0) <= Number(i.reorderLevel ?? 5) + 2)
      .filter((i) => {
        if (categoryFilter !== 'All' && i.category !== categoryFilter) return false;
        if (brandFilter !== 'All' && (i.brand || '') !== brandFilter) return false;
        return true;
      })
      .map((i) => ({
        ...i,
        shortfall: Math.max(0, Number(i.reorderLevel ?? 5) * 2 - Number(i.stock || 0)),
        stockStatus: getStockStatus(i),
      }));
  }, [items, categoryFilter, brandFilter]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshItems();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Low Stock & Reorder Alerts"
        breadcrumb={[{ label: 'Stock Management', path: '/stock/current' }, 'Reorder Alerts']}
        actions={
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <FontAwesomeIcon icon={faArrowsRotate} spin={refreshing} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Live Alerts'}</span>
          </button>
        }
      />
      <DataTable
        columns={[
          { key: 'code', label: 'SKU' },
          { key: 'name', label: 'Item Name' },
          { key: 'category', label: 'Category' },
          { key: 'brand', label: 'Brand' },
          { key: 'stock', label: 'Current Qty', align: 'center' },
          { key: 'reorderLevel', label: 'Min Level', align: 'center' },
          { key: 'shortfall', label: 'Suggested Reorder', align: 'center' },
          { key: 'stockStatus', label: 'Status', type: 'status' },
        ]}
        data={lowItems}
        searchPlaceholder="Search low stock item, SKU, brand, category..."
        toolbarExtra={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <select
              className="form-control"
              style={{ width: 155, height: 34, padding: '4px 8px' }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Categories' : c}
                </option>
              ))}
            </select>
            <select
              className="form-control"
              style={{ width: 150, height: 34, padding: '4px 8px' }}
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
            >
              {brandOptions.map((b) => (
                <option key={b} value={b}>
                  {b === 'All' ? 'All Brands' : b}
                </option>
              ))}
            </select>
          </div>
        }
        extraActions={(row) => (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              navigate(`/purchase/new?reorderCode=${encodeURIComponent(row.code || row.id)}`)
            }
          >
            <FontAwesomeIcon icon={faCartPlus} />
            <span>Reorder</span>
          </button>
        )}
      />
    </div>
  );
}
