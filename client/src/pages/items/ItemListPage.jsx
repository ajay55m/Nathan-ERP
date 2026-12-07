import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faCouch,
  faTv,
} from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  DataTable,
  Modal,
  ConfirmDialog,
  StatusBadge,
} from '../../components';
import { useItems } from '../../context/ItemsContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';

export default function ItemListPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { items, deleteItem } = useItems();
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [viewItem, setViewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteItem(deleteTarget.id);
    toast.success(`Deleted "${deleteTarget.name}"`);
    setDeleteTarget(null);
  };

  const visibleItems =
    categoryFilter === 'All'
      ? items
      : items.filter((i) => i.category === categoryFilter);

  const columns = [
    {
      key: 'image',
      label: 'Item',
      sortable: false,
      render: (_, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {row.image ? (
            <img src={row.image} alt={row.name} className="item-thumb" />
          ) : (
            <div className="item-thumb">
              <FontAwesomeIcon icon={row.category === 'Furniture' ? faCouch : faTv} />
            </div>
          )}
          <div>
            <div style={{ fontWeight: 600 }}>{row.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>HSN: {row.hsn}</div>
          </div>
        </div>
      ),
    },
    { key: 'code', label: 'Code' },
    { key: 'category', label: 'Category' },
    { key: 'brand', label: 'Brand' },
    { key: 'unit', label: 'Unit' },
    {
      key: 'gst',
      label: 'GST %',
      render: (val) => <span className="badge badge-primary">{val}%</span>,
    },
    { key: 'sellingPrice', label: 'Selling Price', type: 'currency', align: 'right' },
    {
      key: 'stock',
      label: 'Stock',
      align: 'center',
      render: (val, row) => (
        <span
          className={`badge ${
            val === 0 ? 'badge-danger' : val <= row.reorderLevel ? 'badge-warning' : 'badge-success'
          }`}
        >
          {val} {row.unit}
        </span>
      ),
    },
    { key: 'status', label: 'Status', type: 'status' },
  ];

  return (
    <div>
      <PageHeader
        title="Item Master List"
        breadcrumb={[{ label: 'Items', path: '/items/list' }, 'Item List']}
        actions={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/items/add')}
          >
            <FontAwesomeIcon icon={faPlus} />
            <span>Add New Item</span>
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={visibleItems}
        searchPlaceholder="Search by item name, SKU, brand, HSN..."
        toolbarExtra={
          <select
            className="form-control"
            style={{ width: 170, height: 34, padding: '4px 10px' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Furniture">Furniture</option>
            <option value="Electronics">Electronics</option>
          </select>
        }
        onView={(row) => setViewItem(row)}
        onEdit={(row) => navigate(`/items/edit/${row.id}`)}
        onDelete={(row) => setDeleteTarget(row)}
      />

      {/* View Item Modal */}
      <Modal
        isOpen={Boolean(viewItem)}
        title="Item Details"
        size="md"
        onClose={() => setViewItem(null)}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setViewItem(null)}>
            Close
          </button>
        }
      >
        {viewItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>{viewItem.name}</h3>
              <StatusBadge status={viewItem.status} />
            </div>
            <div className="grid-form-2" style={{ fontSize: 13.5 }}>
              <div><strong>SKU Code:</strong> {viewItem.code}</div>
              <div><strong>Category:</strong> {viewItem.category} / {viewItem.subCategory}</div>
              <div><strong>Brand:</strong> {viewItem.brand}</div>
              <div><strong>Unit:</strong> {viewItem.unit}</div>
              <div><strong>HSN Code:</strong> {viewItem.hsn}</div>
              <div><strong>GST:</strong> {viewItem.gst}% ({viewItem.taxType})</div>
              <div><strong>Purchase Price:</strong> {formatCurrency(viewItem.purchasePrice)}</div>
              <div><strong>MRP:</strong> {formatCurrency(viewItem.mrp)}</div>
              <div><strong>Selling Price:</strong> {formatCurrency(viewItem.sellingPrice)}</div>
              <div><strong>Available Stock:</strong> {viewItem.stock} {viewItem.unit}</div>
              <div><strong>Reorder Level:</strong> {viewItem.reorderLevel} {viewItem.unit}</div>
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{viewItem.description}</div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Item"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
