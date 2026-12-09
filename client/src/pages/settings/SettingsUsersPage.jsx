import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  DataTable,
  Modal,
  ConfirmDialog,
  FormInput,
  FormSelect,
} from '../../components';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

const DEFAULT_USER_FORM = {
  name: '',
  mobile: '',
  email: '',
  password: '',
  role: 'STAFF',
  branch: 'Nathan & Co Salem Main',
  isActive: true,
};

export default function SettingsUsersPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(DEFAULT_USER_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: users = [] } = useQuery({
    queryKey: ['erpUsers'],
    queryFn: async () => {
      const data = (await api.get('/users')).data;
      return Array.isArray(data) ? data : [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? api.patch(`/users/${editing.id}`, payload) : api.post('/users', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['erpUsers'] });
      toast.success(editing ? `Updated user ${form.name}` : `Created user ${form.name}`);
      setModalOpen(false);
      setEditing(null);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to save user'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['erpUsers'] });
      toast.success('User deleted');
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to delete user'),
  });

  const openAdd = () => {
    setEditing(null);
    setForm(DEFAULT_USER_FORM);
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      name: r.name,
      mobile: r.mobile,
      email: r.email || '',
      password: '',
      role: r.role,
      branch: r.branch || 'Nathan & Co Salem Main',
      isActive: r.status === 'Active' || r.isActive === true,
    });
    setModalOpen(true);
  };

  const handleSaveUser = () => {
    if (!form.name.trim() || !/^\d{10}$/.test(form.mobile.trim())) {
      toast.error('Staff name and 10-digit mobile number are required');
      return;
    }
    if (!editing && (!form.password || form.password.length < 6)) {
      toast.error('Password (min 6 characters) is required for new users');
      return;
    }
    if (editing && form.password && form.password.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    saveMutation.mutate({
      name: form.name.trim(),
      mobile: form.mobile.trim(),
      email: form.email.trim(),
      role: form.role,
      branch: form.branch.trim() || 'Nathan & Co Salem Main',
      isActive: Boolean(form.isActive),
      ...(form.password ? { password: form.password } : {}),
    });
  };

  return (
    <div>
      <PageHeader
        title="Settings — User Create"
        breadcrumb={[{ label: 'Settings', path: '/settings/users' }, 'User Create']}
        actions={
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Add New</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'mobile', label: 'Mobile' },
          { key: 'email', label: 'Email' },
          { key: 'role', label: 'Role' },
          { key: 'branch', label: 'Branch' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={users.map((u) => ({ ...u, status: u.isActive ? 'Active' : 'Inactive' }))}
        searchPlaceholder="Search staff by name, mobile, role, or branch..."
        onEdit={openEdit}
        onDelete={(r) => setDeleteTarget(r)}
      />

      <Modal
        isOpen={modalOpen}
        title={editing ? 'Edit Staff User' : 'Add New Staff User'}
        size="md"
        saveLabel={saveMutation.isPending ? 'Saving...' : editing ? 'Save Changes' : 'Create User'}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveUser}
      >
        <div className="grid-form-2">
          <FormInput
            label="Full Name"
            name="name"
            required
            placeholder="e.g., Karthik Kumar"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <FormInput
            label="10-Digit Mobile (Login ID)"
            name="mobile"
            required
            maxLength={10}
            placeholder="10-digit mobile number"
            value={form.mobile}
            onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
          />
          <FormInput
            label="Email (Optional)"
            name="email"
            type="email"
            placeholder="staff@nathanagencies.in"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          />
          <FormInput
            label={editing ? 'New Password (leave blank to keep)' : 'Password (min 6 chars)'}
            name="password"
            type="password"
            required={!editing}
            placeholder="Enter password"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          />
          <FormSelect
            label="Role"
            name="role"
            required
            value={form.role}
            onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            options={['OWNER', 'MANAGER', 'STAFF']}
          />
          <FormInput
            label="Branch"
            name="branch"
            value={form.branch}
            onChange={(e) => setForm((p) => ({ ...p, branch: e.target.value }))}
          />
          <FormSelect
            label="Account Status"
            name="isActive"
            value={form.isActive ? 'active' : 'inactive'}
            onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.value === 'active' }))}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
          />
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete User"
        message={`Are you sure you want to delete user "${deleteTarget?.name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}

const SHOP_SETTINGS_KEY = 'nathan_shop_settings_v1';

export function ShopSettingsPage() {
  const toast = useToast();
  const [shop, setShop] = useState(() => {
    try {
      const saved = localStorage.getItem(SHOP_SETTINGS_KEY);
      return saved
        ? JSON.parse(saved)
        : {
            shopName: 'Nathan Agencies (Nathan & Co)',
            tagline: 'Mobiles • Home Appliances • GP Furnitures',
            gstin: '33AAACN1234F1Z5',
            phone: '9876543210',
            whatsapp: '9876543210',
            address: 'Near Head Post Office, Main Road, Thuckalay, Kanyakumari - 629175',
            graceDays: '3',
            defaultLateFee: '250',
            invoiceFooter: 'Thank you for shopping at Nathan Agencies!',
          };
    } catch {
      return {
        shopName: 'Nathan Agencies (Nathan & Co)',
        tagline: 'Mobiles • Home Appliances • GP Furnitures',
        gstin: '33AAACN1234F1Z5',
        phone: '9876543210',
        whatsapp: '9876543210',
        address: 'Near Head Post Office, Main Road, Thuckalay, Kanyakumari - 629175',
        graceDays: '3',
        defaultLateFee: '250',
        invoiceFooter: 'Thank you for shopping at Nathan Agencies!',
      };
    }
  });

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem(SHOP_SETTINGS_KEY, JSON.stringify(shop));
    toast.success('Shop settings saved');
  };

  return (
    <div>
      <PageHeader
        title="Showroom & Billing Settings"
        subtitle="Configure Nathan Agencies branch details, GSTIN, WhatsApp support desk, and EMI grace days."
        breadcrumb={[{ label: 'Settings' }, 'Shop Settings']}
      />
      <form className="card" onSubmit={handleSave}>
        <div className="card-header">
          <h3 className="card-title">Store Profile &amp; Preferences</h3>
        </div>
        <div className="card-body">
          <div className="grid-form-2">
            <FormInput label="Showroom / Business Name" name="shopName" value={shop.shopName} onChange={(e) => setShop((p) => ({ ...p, shopName: e.target.value }))} />
            <FormInput label="Tagline / Segments" name="tagline" value={shop.tagline} onChange={(e) => setShop((p) => ({ ...p, tagline: e.target.value }))} />
            <FormInput label="GSTIN" name="gstin" value={shop.gstin} onChange={(e) => setShop((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))} />
            <FormInput label="Support Phone" name="phone" value={shop.phone} onChange={(e) => setShop((p) => ({ ...p, phone: e.target.value }))} />
            <FormInput label="WhatsApp Desk Number" name="whatsapp" value={shop.whatsapp} onChange={(e) => setShop((p) => ({ ...p, whatsapp: e.target.value }))} />
            <FormInput label="EMI Grace Period (Days)" name="graceDays" type="number" value={shop.graceDays} onChange={(e) => setShop((p) => ({ ...p, graceDays: e.target.value }))} />
            <FormInput label="Default Late Fee (₹)" name="defaultLateFee" type="number" value={shop.defaultLateFee} onChange={(e) => setShop((p) => ({ ...p, defaultLateFee: e.target.value }))} />
            <FormInput label="Invoice Footer Note" name="invoiceFooter" value={shop.invoiceFooter} onChange={(e) => setShop((p) => ({ ...p, invoiceFooter: e.target.value }))} />
          </div>
          <FormInput label="Showroom Address" name="address" value={shop.address} onChange={(e) => setShop((p) => ({ ...p, address: e.target.value }))} />
          <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">
              Save Shop Settings
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
