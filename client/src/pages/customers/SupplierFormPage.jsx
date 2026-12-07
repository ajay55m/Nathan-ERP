import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faFloppyDisk } from '@fortawesome/free-solid-svg-icons';
import { PageHeader, FormInput, FormSelect } from '../../components';
import { useSuppliers } from '../../context/SupplierContext';
import { useToast } from '../../context/ToastContext';

const EMPTY_SUPPLIER = {
  code: '',
  name: '',
  contactPerson: '',
  phone: '',
  email: '',
  city: '',
  gstin: '',
  category: 'Furniture',
  balancePayable: 0,
  status: 'Active',
};

export default function SupplierFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { suppliers, addSupplier, updateSupplier } = useSuppliers();

  const [form, setForm] = useState(() => ({
    ...EMPTY_SUPPLIER,
    code: `SUP-00${suppliers.length + 1}`,
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      const existing = suppliers.find((s) => String(s.id) === String(id));
      if (existing) {
        setForm({ ...EMPTY_SUPPLIER, ...existing });
      } else {
        toast.error('Supplier not found');
        navigate('/suppliers/list', { replace: true });
      }
    } else {
      setForm({
        ...EMPTY_SUPPLIER,
        code: `SUP-00${suppliers.length + 1}`,
      });
    }
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit]);

  const handleField = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErr = {};
    if (!form.name.trim()) nextErr.name = 'Company name is required';
    if (!form.phone.trim()) nextErr.phone = 'Phone number is required';
    if (Object.keys(nextErr).length) {
      setErrors(nextErr);
      toast.error('Supplier name and phone are required');
      return;
    }

    if (isEdit) {
      updateSupplier(id, form);
      toast.success(`Updated supplier ${form.name}`);
    } else {
      addSupplier(form);
      toast.success(`Added supplier ${form.name}`);
    }
    navigate('/suppliers/list');
  };

  return (
    <div>
      <PageHeader
        title={isEdit ? `Edit Supplier — ${form.name || form.code}` : 'Add New Supplier'}
        breadcrumb={[
          { label: 'Suppliers', path: '/suppliers/list' },
          isEdit ? 'Edit Supplier' : 'Add Supplier',
        ]}
        actions={
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/suppliers/list')}
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Back to Supplier List</span>
          </button>
        }
      />

      <form className="card" onSubmit={handleSubmit}>
        <div className="card-header">
          <h3 className="card-title">
            {isEdit ? 'Update Supplier Information' : 'Supplier Details'}
          </h3>
        </div>

        <div className="card-body">
          <div className="grid-form-2">
            <FormInput
              label="Supplier Code"
              name="code"
              value={form.code}
              onChange={handleField}
            />
            <FormInput
              label="Company Name"
              name="name"
              required
              value={form.name}
              onChange={handleField}
              error={errors.name}
              placeholder="e.g., Godrej & Boyce Mfg. Co. Ltd."
            />
            <FormInput
              label="Contact Person"
              name="contactPerson"
              value={form.contactPerson}
              onChange={handleField}
              placeholder="e.g., Sandeep Joshi"
            />
            <FormInput
              label="Phone"
              name="phone"
              required
              value={form.phone}
              onChange={handleField}
              error={errors.phone}
              placeholder="+91 98200 11220"
            />
            <FormInput
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleField}
              placeholder="orders@supplier.in"
            />
            <FormInput
              label="City"
              name="city"
              value={form.city}
              onChange={handleField}
              placeholder="e.g., Mumbai"
            />
            <FormInput
              label="GSTIN"
              name="gstin"
              value={form.gstin}
              onChange={handleField}
              placeholder="27AAACG1395D1Z2"
            />
            <FormSelect
              label="Segment"
              name="category"
              value={form.category}
              onChange={handleField}
              options={['Furniture', 'Electronics', 'Both']}
            />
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
            onClick={() => navigate('/suppliers/list')}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            <FontAwesomeIcon icon={faFloppyDisk} />
            <span>{isEdit ? 'Update Supplier' : 'Save Supplier'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
