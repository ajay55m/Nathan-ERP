import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faUsers, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  DataTable,
  Modal,
  ConfirmDialog,
  Tabs,
  FormInput,
  FormSelect,
} from '../../components';
import { initialRolePermissions } from '../../data/accounts';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

const MODULES = ['Dashboard', 'Items', 'Purchase', 'Stock', 'Sales', 'EMI', 'Accounts', 'Settings'];

export default function SettingsUsersPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('users');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    password: '',
    role: 'STAFF',
    branch: 'Nathan & Co Salem Main',
    isActive: true,
  });

  const [roles, setRoles] = useState(initialRolePermissions);
  const [selectedRole, setSelectedRole] = useState(initialRolePermissions[0].role);

  const { data: users = [] } = useQuery({
    queryKey: ['erpUsers'],
    queryFn: async () => (await api.get('/users')).data,
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? api.patch(`/users/${editing.id}`, payload) : api.post('/users', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['erpUsers'] });
      toast.success(editing ? `Updated user ${form.name}` : `Added user ${form.name}`);
      setModalOpen(false);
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
    setForm({
      name: '',
      mobile: '',
      email: '',
      password: '',
      role: 'STAFF',
      branch: 'Nathan & Co Salem Main',
      isActive: true,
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
    saveMutation.mutate({
      ...form,
      mobile: form.mobile.trim(),
      ...(form.password ? { password: form.password } : {}),
    });
  };

  const togglePerm = (moduleName, action) => {
    setRoles((prev) =>
      prev.map((r) => {
        if (r.role !== selectedRole) return r;
        return {
          ...r,
          permissions: {
            ...r.permissions,
            [moduleName]: {
              ...r.permissions[moduleName],
              [action]: !r.permissions[moduleName][action],
            },
          },
        };
      })
    );
  };

  const currentRoleObj = roles.find((r) => r.role === selectedRole) || roles[0];

  const tabs = [
    {
      id: 'users',
      label: 'Users Directory',
      icon: faUsers,
      content: (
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
          onEdit={(r) => {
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
          }}
          onDelete={(r) => setDeleteTarget(r)}
        />
      ),
    },
    {
      id: 'roles',
      label: 'Roles & Permissions Matrix',
      icon: faShieldHalved,
      content: (
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <strong>Select Role:</strong>
              <select
                className="form-control"
                style={{ width: 220 }}
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
              >
                {roles.map((r) => (
                  <option key={r.role} value={r.role}>
                    {r.role}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => toast.success(`Saved permission matrix for ${selectedRole}`)}
            >
              Save Role Permissions
            </button>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Module</th>
                  <th style={{ textAlign: 'center' }}>View</th>
                  <th style={{ textAlign: 'center' }}>Create / Add</th>
                  <th style={{ textAlign: 'center' }}>Edit</th>
                  <th style={{ textAlign: 'center' }}>Delete</th>
                </tr>
              </thead>
              <tbody>
                {MODULES.map((mod) => {
                  const p = currentRoleObj.permissions[mod] || {};
                  return (
                    <tr key={mod}>
                      <td style={{ fontWeight: 600 }}>{mod}</td>
                      {['view', 'add', 'edit', 'delete'].map((act) => (
                        <td key={act} style={{ textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={Boolean(p[act])}
                            onChange={() => togglePerm(mod, act)}
                            style={{ width: 17, height: 17, accentColor: 'var(--primary)', cursor: 'pointer' }}
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Settings — Users & Roles"
        breadcrumb={[{ label: 'Settings', path: '/settings/users' }, 'Users & Roles']}
        actions={
          activeTab === 'users' && (
            <button type="button" className="btn btn-primary" onClick={openAdd}>
              <FontAwesomeIcon icon={faPlus} />
              <span>Add Staff User</span>
            </button>
          )
        }
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      <Modal
        isOpen={modalOpen}
        title={editing ? 'Edit Staff User' : 'Add New Staff User'}
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSaveUser}
      >
        <div className="grid-form-2">
          <FormInput label="Full Name" name="name" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          <FormInput label="10-Digit Mobile (Login ID)" name="mobile" required maxLength={10} value={form.mobile} onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))} />
          <FormInput label="Email (Optional)" name="email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
          <FormInput
            label={editing ? 'New Password (leave blank to keep)' : 'Password (min 6 chars)'}
            name="password"
            type="password"
            required={!editing}
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          />
          <FormSelect
            label="Role"
            name="role"
            value={form.role}
            onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            options={['OWNER', 'MANAGER', 'STAFF']}
          />
          <FormInput label="Branch" name="branch" value={form.branch} onChange={(e) => setForm((p) => ({ ...p, branch: e.target.value }))} />
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
