import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faFloppyDisk } from '@fortawesome/free-solid-svg-icons';
import { PageHeader, FormInput, FormSelect, FormTextarea } from '../../components';
import { useCustomers } from '../../context/CustomerContext';
import { useToast } from '../../context/ToastContext';

const EMPTY_CUSTOMER = {
  code: '',
  name: '',
  phone: '',
  email: '',
  city: '',
  address: '',
  gstin: '',
  kycStatus: 'Pending',
  status: 'Active',
  whatsappOptIn: true,
};

export default function CustomerFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { customers, addCustomer, updateCustomer } = useCustomers();

  const [form, setForm] = useState(() => ({
    ...EMPTY_CUSTOMER,
    code: `CUST-${101 + customers.length}`,
  }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit) {
      const existing = customers.find((c) => String(c.id) === String(id));
      if (existing) {
        setForm({ ...EMPTY_CUSTOMER, ...existing, phone: existing.mobile || existing.phone || '' });
      }
    } else {
      setForm({
        ...EMPTY_CUSTOMER,
        code: `CUST-${101 + customers.length}`,
      });
    }
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, customers.length]);

  const handleField = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErr = {};
    const digits = String(form.phone || '').replace(/\D/g, '');
    if (!form.name.trim()) nextErr.name = 'Customer name is required';
    if (digits.length !== 10) nextErr.phone = 'Valid 10-digit mobile number is required';
    if (Object.keys(nextErr).length) {
      setErrors(nextErr);
      toast.error('Customer name and 10-digit mobile number are required');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await updateCustomer(id, { ...form, mobile: digits });
        toast.success(`Updated customer ${form.name}`);
      } else {
        await addCustomer({ ...form, mobile: digits });
        toast.success(`Added customer ${form.name}`);
      }
      navigate('/customers/list');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save customer');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={isEdit ? `Edit Customer — ${form.name || form.code}` : 'Add New Customer'}
        breadcrumb={[
          { label: 'Customers', path: '/customers/list' },
          isEdit ? 'Edit Customer' : 'Add Customer',
        ]}
        actions={
          <button type="button" className="btn btn-outline" onClick={() => navigate('/customers/list')}>
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Back to Customer List</span>
          </button>
        }
      />

      <form className="card" onSubmit={handleSubmit}>
        <div className="card-header">
          <h3 className="card-title">{isEdit ? 'Update Customer Information' : 'Customer Details'}</h3>
        </div>
        <div className="card-body">
          <div className="grid-form-2">
            <FormInput label="Customer Code" name="code" value={form.code} onChange={handleField} />
            <FormInput
              label="Customer Full Name"
              name="name"
              required
              value={form.name}
              onChange={handleField}
              error={errors.name}
            />
            <FormInput
              label="10-Digit Mobile Number"
              name="phone"
              required
              maxLength={10}
              value={form.phone}
              onChange={handleField}
              error={errors.phone}
              placeholder="9876543210"
            />
            <FormInput label="Email" name="email" type="email" value={form.email} onChange={handleField} />
            <FormInput label="City / Town" name="city" value={form.city} onChange={handleField} />
            <FormInput label="GSTIN (Optional)" name="gstin" value={form.gstin} onChange={handleField} />
            <FormSelect
              label="KYC Status"
              name="kycStatus"
              value={form.kycStatus}
              onChange={handleField}
              options={['Verified', 'Pending', 'Rejected']}
            />
            <FormSelect
              label="Account Status"
              name="status"
              value={form.status}
              onChange={handleField}
              options={['Active', 'Inactive']}
            />
          </div>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              margin: '8px 0 12px',
              fontSize: 13.5,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={form.whatsappOptIn !== false}
              onChange={(e) => setForm((p) => ({ ...p, whatsappOptIn: e.target.checked }))}
            />
            <span>WhatsApp Offer &amp; Campaign Opt-In (Customer agrees to receive festival offer posters)</span>
          </label>
          <FormTextarea label="Full Address" name="address" value={form.address} onChange={handleField} />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/customers/list')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <FontAwesomeIcon icon={faFloppyDisk} />
              <span>{saving ? 'Saving...' : isEdit ? 'Update Customer' : 'Save Customer'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
