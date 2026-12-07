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
  FormTextarea,
} from '../../components';
import {
  initialCategories,
  initialSubCategories,
  initialBrands,
  initialUnits,
} from '../../data/items';
import { useToast } from '../../context/ToastContext';

function CatalogCrudPage({ title, breadcrumbLabel, initialData, columns, fields, searchPlaceholder }) {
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
    setEditing(null);
    setForm(empty);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({ ...row });
    setErrors({});
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSave = () => {
    const nextErr = {};
    fields.forEach((f) => {
      if (f.required && !String(form[f.name] ?? '').trim()) {
        nextErr[f.name] = `${f.label} is required`;
      }
    });
    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      toast.error('Please fill required fields');
      return;
    }

    if (editing) {
      setRows((prev) => prev.map((r) => (r.id === editing.id ? { ...form, id: editing.id } : r)));
      toast.success(`${breadcrumbLabel} updated`);
    } else {
      setRows((prev) => [{ ...form, id: Date.now(), itemCount: form.itemCount || 0 }, ...prev]);
      toast.success(`${breadcrumbLabel} added`);
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
    toast.success(`Deleted "${deleteTarget.name}"`);
    setDeleteTarget(null);
  };

  return (
    <div>
      <PageHeader
        title={title}
        breadcrumb={[{ label: 'Items', path: '/items/list' }, breadcrumbLabel]}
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
        searchPlaceholder={searchPlaceholder}
        onEdit={openEdit}
        onDelete={(row) => setDeleteTarget(row)}
      />

      <Modal
        isOpen={modalOpen}
        title={editing ? `Edit ${breadcrumbLabel}` : `Add ${breadcrumbLabel}`}
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      >
        {fields.map((f) => {
          if (f.type === 'select') {
            return (
              <FormSelect
                key={f.name}
                label={f.label}
                name={f.name}
                required={f.required}
                value={form[f.name]}
                onChange={handleChange}
                options={f.options}
                error={errors[f.name]}
              />
            );
          }
          if (f.type === 'textarea') {
            return (
              <FormTextarea
                key={f.name}
                label={f.label}
                name={f.name}
                required={f.required}
                value={form[f.name]}
                onChange={handleChange}
                error={errors[f.name]}
              />
            );
          }
          return (
            <FormInput
              key={f.name}
              label={f.label}
              name={f.name}
              type={f.type || 'text'}
              required={f.required}
              value={form[f.name]}
              onChange={handleChange}
              error={errors[f.name]}
            />
          );
        })}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title={`Delete ${breadcrumbLabel}`}
        message={`Delete "${deleteTarget?.name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export function CategoriesPage() {
  return (
    <CatalogCrudPage
      title="Product Categories"
      breadcrumbLabel="Categories"
      initialData={initialCategories}
      searchPlaceholder="Search categories..."
      columns={[
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Category Name' },
        { key: 'description', label: 'Description' },
        { key: 'itemCount', label: 'Items', align: 'center' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        { name: 'name', label: 'Category Name', required: true },
        { name: 'code', label: 'Short Code', required: true },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function SubCategoriesPage() {
  return (
    <CatalogCrudPage
      title="Product Sub-Categories"
      breadcrumbLabel="Sub-Categories"
      initialData={initialSubCategories}
      searchPlaceholder="Search sub-categories..."
      columns={[
        { key: 'name', label: 'Sub-Category Name' },
        { key: 'parentCategory', label: 'Parent Category' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        {
          name: 'parentCategory',
          label: 'Parent Category',
          type: 'select',
          required: true,
          options: ['Furniture', 'Electronics', 'Mattresses & Decor', 'Kitchen Appliances'],
          defaultValue: 'Furniture',
        },
        { name: 'name', label: 'Sub-Category Name', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function BrandsPage() {
  return (
    <CatalogCrudPage
      title="Brands Master"
      breadcrumbLabel="Brands"
      initialData={initialBrands}
      searchPlaceholder="Search brands..."
      columns={[
        { key: 'name', label: 'Brand Name' },
        { key: 'category', label: 'Primary Segment' },
        { key: 'origin', label: 'Origin' },
        { key: 'warranty', label: 'Standard Warranty' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        { name: 'name', label: 'Brand Name', required: true },
        { name: 'category', label: 'Primary Segment', type: 'select', required: true, options: ['Furniture', 'Electronics'], defaultValue: 'Furniture' },
        { name: 'origin', label: 'Country of Origin', defaultValue: 'India' },
        { name: 'warranty', label: 'Warranty Term', defaultValue: '2 Years' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}

export function UnitsPage() {
  return (
    <CatalogCrudPage
      title="Measurement Units"
      breadcrumbLabel="Units"
      initialData={initialUnits}
      searchPlaceholder="Search units..."
      columns={[
        { key: 'name', label: 'Unit Name' },
        { key: 'shortCode', label: 'Short Code' },
        { key: 'description', label: 'Description' },
        { key: 'status', label: 'Status', type: 'status' },
      ]}
      fields={[
        { name: 'name', label: 'Unit Name', required: true },
        { name: 'shortCode', label: 'Short Code', required: true },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'], defaultValue: 'Active' },
      ]}
    />
  );
}
