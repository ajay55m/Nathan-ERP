import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faBox,
  faPercent,
  faTag,
  faFloppyDisk,
} from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  FormInput,
  FormSelect,
  FormTextarea,
  FileUpload,
} from '../../components';
import {
  initialCategories,
  initialSubCategories,
  initialBrands,
  initialUnits,
} from '../../data/items';
import { useItems } from '../../context/ItemsContext';
import { useToast } from '../../context/ToastContext';

const EMPTY_ITEM = {
  code: '',
  name: '',
  category: 'Furniture',
  subCategory: 'Sofa Set',
  brand: 'Godrej Interio',
  unit: 'Pcs',
  description: '',
  image: '',
  status: 'Active',
  hsn: '94016100',
  gst: 18,
  taxType: 'Inclusive',
  purchasePrice: '',
  mrp: '',
  sellingPrice: '',
  stock: 10,
  reorderLevel: 4,
};

function SectionHeading({ icon, title }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        paddingBottom: 10,
        marginBottom: 16,
        borderBottom: '1px solid var(--border)',
        fontSize: 15,
        fontWeight: 600,
        color: 'var(--text)',
      }}
    >
      <FontAwesomeIcon icon={icon} style={{ color: 'var(--primary)' }} />
      <span>{title}</span>
    </div>
  );
}

export default function ItemFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { items, addItem, updateItem } = useItems();

  const [form, setForm] = useState(() => ({
    ...EMPTY_ITEM,
    code: `ITM-${String(items.length + 101)}`,
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      const existing = items.find((it) => String(it.id) === String(id));
      if (existing) {
        setForm({ ...EMPTY_ITEM, ...existing });
      } else {
        toast.error('Item not found');
        navigate('/items/list', { replace: true });
      }
    } else {
      setForm({
        ...EMPTY_ITEM,
        code: `ITM-${String(items.length + 101)}`,
      });
    }
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit]);

  const handleField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Item name is required';
    if (!form.code.trim()) nextErrors.code = 'Item code is required';
    if (!form.category) nextErrors.category = 'Category is required';
    if (!form.hsn.trim()) nextErrors.hsn = 'HSN code is required';
    if (!form.sellingPrice || Number(form.sellingPrice) <= 0) {
      nextErrors.sellingPrice = 'Valid selling price is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fill all required fields');
      return;
    }

    const payload = {
      ...form,
      gst: Number(form.gst),
      purchasePrice: Number(form.purchasePrice) || 0,
      mrp: Number(form.mrp) || Number(form.sellingPrice),
      sellingPrice: Number(form.sellingPrice),
      stock: Number(form.stock) || 0,
      reorderLevel: Number(form.reorderLevel) || 4,
    };

    if (isEdit) {
      updateItem(id, payload);
      toast.success(`Updated "${payload.name}"`);
    } else {
      addItem(payload);
      toast.success(`Added "${payload.name}" to catalog`);
    }
    navigate('/items/list');
  };

  const filteredSubCategories = initialSubCategories
    .filter((s) => !form.category || s.parentCategory === form.category)
    .map((s) => s.name);

  return (
    <div>
      <PageHeader
        title={isEdit ? `Edit Item — ${form.name || form.code}` : 'Add New Item'}
        breadcrumb={[
          { label: 'Items', path: '/items/list' },
          isEdit ? 'Edit Item' : 'Add Item',
        ]}
        actions={
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/items/list')}
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Back to Item List</span>
          </button>
        }
      />

      <form className="card" onSubmit={handleSubmit}>
        <div className="card-header">
          <h3 className="card-title">
            {isEdit ? 'Update Product Information' : 'New Product Details'}
          </h3>
        </div>

        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Section 1: Basic Details */}
          <section>
            <SectionHeading icon={faBox} title="Basic Details" />
            <div className="grid-form-2">
              <FormInput
                label="Item Name"
                name="name"
                required
                value={form.name}
                onChange={handleField}
                error={errors.name}
                placeholder="e.g., Royal Teakwood Sofa Set"
              />
              <FormInput
                label="Item Code / SKU"
                name="code"
                required
                value={form.code}
                onChange={handleField}
                error={errors.code}
                placeholder="FUR-SOF-001"
              />
            </div>
            <div className="grid-form-3">
              <FormSelect
                label="Category"
                name="category"
                required
                value={form.category}
                onChange={handleField}
                error={errors.category}
                options={initialCategories.map((c) => c.name)}
              />
              <FormSelect
                label="Sub-Category"
                name="subCategory"
                value={form.subCategory}
                onChange={handleField}
                options={
                  filteredSubCategories.length
                    ? filteredSubCategories
                    : initialSubCategories.map((s) => s.name)
                }
              />
              <FormSelect
                label="Brand"
                name="brand"
                value={form.brand}
                onChange={handleField}
                options={initialBrands.map((b) => b.name)}
              />
            </div>
            <div className="grid-form-3">
              <FormSelect
                label="Unit"
                name="unit"
                value={form.unit}
                onChange={handleField}
                options={initialUnits.map((u) => u.shortCode)}
              />
              <FormInput
                label="Opening / Current Stock"
                name="stock"
                type="number"
                value={form.stock}
                onChange={handleField}
              />
              <FormSelect
                label="Status"
                name="status"
                value={form.status}
                onChange={handleField}
                options={['Active', 'Inactive']}
              />
            </div>
            <FormTextarea
              label="Product Description"
              name="description"
              value={form.description}
              onChange={handleField}
              placeholder="Dimensions, warranty, material or technical specs..."
            />
            <FileUpload
              label="Product Image"
              name="image"
              value={form.image}
              onChange={handleField}
              accept="image/*"
            />
          </section>

          {/* Section 2: Tax / GST & HSN */}
          <section>
            <SectionHeading icon={faPercent} title="Tax / GST & HSN" />
            <div className="grid-form-3">
              <FormInput
                label="HSN / SAC Code"
                name="hsn"
                required
                value={form.hsn}
                onChange={handleField}
                error={errors.hsn}
                placeholder="e.g., 94016100 or 85287219"
              />
              <FormSelect
                label="GST Rate (%)"
                name="gst"
                required
                value={form.gst}
                onChange={handleField}
                options={[
                  { value: 5, label: '5% GST' },
                  { value: 12, label: '12% GST' },
                  { value: 18, label: '18% GST (Standard Furniture/Appliances)' },
                  { value: 28, label: '28% GST (LED TV / Air Conditioner)' },
                ]}
              />
              <FormSelect
                label="Tax Calculation Type"
                name="taxType"
                value={form.taxType}
                onChange={handleField}
                options={['Inclusive', 'Exclusive']}
              />
            </div>
            <div
              style={{
                padding: 14,
                borderRadius: 8,
                background: 'var(--body-bg)',
                border: '1px solid var(--border)',
                fontSize: 13,
                color: 'var(--text-muted)',
              }}
            >
              <strong style={{ color: 'var(--text)' }}>GST Split Preview (Intra-State):</strong>{' '}
              CGST {(Number(form.gst) || 0) / 2}% + SGST {(Number(form.gst) || 0) / 2}% = {form.gst}% total tax.
            </div>
          </section>

          {/* Section 3: Item Price List */}
          <section>
            <SectionHeading icon={faTag} title="Item Price List" />
            <div className="grid-form-3">
              <FormInput
                label="Purchase Price (₹)"
                name="purchasePrice"
                type="number"
                value={form.purchasePrice}
                onChange={handleField}
                placeholder="0.00"
              />
              <FormInput
                label="MRP (₹)"
                name="mrp"
                type="number"
                value={form.mrp}
                onChange={handleField}
                placeholder="0.00"
              />
              <FormInput
                label="Selling Price (₹)"
                name="sellingPrice"
                type="number"
                required
                value={form.sellingPrice}
                onChange={handleField}
                error={errors.sellingPrice}
                placeholder="0.00"
              />
            </div>
          </section>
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
            onClick={() => navigate('/items/list')}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            <FontAwesomeIcon icon={faFloppyDisk} />
            <span>{isEdit ? 'Update Item' : 'Save Item'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
