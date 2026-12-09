import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faBell,
  faPaperPlane,
  faCircleCheck,
  faCommentSms,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  PageHeader,
  DataTable,
  Modal,
  ConfirmDialog,
  Tabs,
  FormInput,
  FormSelect,
  StatCard,
} from '../../components';
import { initialPenaltyRules, initialGuarantors } from '../../data/emi';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';
import api from '../../api/axios';
import AddEMI from '../AddEMI';
import DueManagement from '../DueManagement';
import Customers from '../Customers';
import WhatsAppHubPage from './WhatsAppHubPage';

// 1. Real FinanceScheme CRUD (/api/emi/schemes)
export function EmiPlansPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    schemeName: '',
    financeType: 'BAJAJ',
    category: 'HOME_APPLIANCE',
    interestType: 'REDUCING',
    interestRate: 12,
    processingFee: 499,
    minAmount: 10000,
    maxTenure: 12,
    isActive: true,
  });

  const { data: schemes = [] } = useQuery({
    queryKey: ['financeSchemesAll'],
    queryFn: async () => (await api.get('/emi/schemes?includeInactive=true')).data,
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing
        ? api.patch(`/emi/schemes/${editing.id}`, payload)
        : api.post('/emi/schemes', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financeSchemesAll'] });
      toast.success(editing ? 'Finance scheme updated' : 'Finance scheme created');
      setModalOpen(false);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to save scheme'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/emi/schemes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financeSchemesAll'] });
      toast.success('Scheme deleted');
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to delete scheme'),
  });

  const handleSave = () => {
    if (!form.schemeName.trim()) {
      toast.error('Scheme name is required');
      return;
    }
    saveMutation.mutate(form);
  };

  return (
    <div>
      <PageHeader
        title="EMI Plans & Finance Schemes"
        breadcrumb={[{ label: 'EMI & Finance', path: '/emi/due' }, 'Finance Schemes']}
        actions={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditing(null);
              setForm({
                schemeName: '',
                financeType: 'BAJAJ',
                category: 'HOME_APPLIANCE',
                interestType: 'REDUCING',
                interestRate: 12,
                processingFee: 499,
                minAmount: 10000,
                maxTenure: 12,
                isActive: true,
              });
              setModalOpen(true);
            }}
          >
            <FontAwesomeIcon icon={faPlus} />
            <span>Add Finance Scheme</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'schemeName', label: 'Scheme Name' },
          { key: 'financeType', label: 'Finance Provider' },
          { key: 'category', label: 'Category' },
          { key: 'interestType', label: 'Method' },
          { key: 'interestRate', label: 'Rate', render: (v) => `${Number(v)}% p.a.` },
          { key: 'processingFee', label: 'Fee', type: 'currency', align: 'right' },
          { key: 'maxTenure', label: 'Max Tenure', render: (v) => `${v} Months` },
          {
            key: 'isActive',
            label: 'Status',
            type: 'status',
            render: undefined,
          },
        ]}
        data={schemes.map((s) => ({ ...s, isActive: s.isActive ? 'Active' : 'Inactive' }))}
        onEdit={(r) => {
          setEditing(r);
          setForm({
            ...r,
            interestRate: Number(r.interestRate),
            processingFee: Number(r.processingFee),
            minAmount: Number(r.minAmount),
            isActive: r.isActive === 'Active' || r.isActive === true,
          });
          setModalOpen(true);
        }}
        onDelete={(r) => setDeleteTarget(r)}
      />

      <Modal
        isOpen={modalOpen}
        title={editing ? 'Edit Finance Scheme' : 'New Finance Scheme'}
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      >
        <FormInput
          label="Scheme Name"
          name="schemeName"
          required
          value={form.schemeName}
          onChange={(e) => setForm((p) => ({ ...p, schemeName: e.target.value }))}
        />
        <div className="grid-form-2">
          <FormSelect
            label="Finance Provider"
            name="financeType"
            value={form.financeType}
            onChange={(e) => setForm((p) => ({ ...p, financeType: e.target.value }))}
            options={['BAJAJ', 'HDFC', 'TVS_CREDIT', 'HDB', 'IN_HOUSE', 'BANK', 'CREDIT_CARD']}
          />
          <FormSelect
            label="Category"
            name="category"
            value={form.category}
            onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            options={['MOBILE', 'HOME_APPLIANCE', 'FURNITURE', 'ALL']}
          />
          <FormSelect
            label="Interest Method"
            name="interestType"
            value={form.interestType}
            onChange={(e) => setForm((p) => ({ ...p, interestType: e.target.value }))}
            options={['NO_COST', 'REDUCING', 'FLAT']}
          />
          <FormInput
            label="Interest Rate (% p.a.)"
            name="interestRate"
            type="number"
            step="0.1"
            value={form.interestRate}
            onChange={(e) => setForm((p) => ({ ...p, interestRate: e.target.value }))}
          />
          <FormInput
            label="Processing Fee (₹)"
            name="processingFee"
            type="number"
            value={form.processingFee}
            onChange={(e) => setForm((p) => ({ ...p, processingFee: e.target.value }))}
          />
          <FormInput
            label="Max Tenure (Months)"
            name="maxTenure"
            type="number"
            value={form.maxTenure}
            onChange={(e) => setForm((p) => ({ ...p, maxTenure: e.target.value }))}
          />
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
      />
      <div style={{ marginTop: 20 }}>
        <EmiClosurePage embedded />
      </div>
    </div>
  );
}

// 2. Real 4-Step Dynamic EMI Creation & Finance Engine
export function CreateEmiPage() {
  return <AddEMI />;
}

// 3. Real EMI Customers (PostgreSQL + Customer 360 + Penalty, Guarantor & Closure Tabs)
export function EmiCustomersPage() {
  const [activeTab, setActiveTab] = useState('customers');

  return (
    <div>
      <PageHeader
        title="EMI Customers (360°) & Loan Administration"
        subtitle="View customer ledgers alongside late fee rules, guarantors, and closed loan NOCs."
        breadcrumb={[{ label: 'EMI & Finance', path: '/emi/due' }, 'EMI Customers (360°)']}
      />
      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'customers', label: 'All EMI Customers (360°)' },
          { id: 'penalty', label: 'Late Fee / Penalty' },
          { id: 'guarantors', label: 'Guarantors' },
          { id: 'closure', label: 'EMI Closure & NOC' },
        ]}
      />
      {activeTab === 'customers' && <Customers />}
      {activeTab === 'penalty' && <PenaltySettingsPage embedded />}
      {activeTab === 'guarantors' && <GuarantorsPage embedded />}
      {activeTab === 'closure' && <EmiClosurePage embedded />}
    </div>
  );
}

// 4. Real Installment Schedule Calendar (/api/emi/installments?tab=all)
export function EmiSchedulePage() {
  const navigate = useNavigate();
  const { data: list = [] } = useQuery({
    queryKey: ['allInstallmentsCalendar'],
    queryFn: async () => (await api.get('/emi/installments?tab=all')).data,
  });

  const rows = list.map((i) => ({
    id: i.id,
    customerId: i.emiPlan?.purchase?.customer?.id,
    billNo: i.emiPlan?.purchase?.billNo || '-',
    customer: i.emiPlan?.purchase?.customer?.name || '-',
    mobile: i.emiPlan?.purchase?.customer?.mobile || '-',
    instNo: `#${i.installmentNo} / ${i.emiPlan?.tenureMonths || '-'}`,
    finance: i.emiPlan?.financeType || '-',
    dueDate: i.dueDate,
    amount: Number(i.amount || 0),
    status:
      i.status === 'PAID'
        ? 'Paid'
        : new Date(i.dueDate) < new Date()
          ? 'Overdue'
          : 'Pending',
  }));

  return (
    <div>
      <PageHeader
        title="EMI Schedule & Installment Calendar"
        breadcrumb={[{ label: 'EMI & Finance', path: '/emi/due' }, 'EMI Schedule']}
      />
      <DataTable
        columns={[
          { key: 'billNo', label: 'Bill #' },
          { key: 'customer', label: 'Customer' },
          { key: 'mobile', label: 'Mobile' },
          { key: 'finance', label: 'Finance' },
          { key: 'instNo', label: 'Installment' },
          { key: 'dueDate', label: 'Due Date', type: 'date' },
          { key: 'amount', label: 'EMI Amount', type: 'currency', align: 'right' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={rows}
        onRowClick={(r) => r.customerId && navigate(`/customers/${r.customerId}`)}
      />
    </div>
  );
}

// 5. Real Due Management & Collection
export function CollectEmiPage() {
  return <DueManagement />;
}

export function DueOverdueEmiPage() {
  return <DueManagement />;
}

// 6. Self-Hosted WhatsApp Templates, Automations, Broadcasts & Logs
export function EmiRemindersPage() {
  return <WhatsAppHubPage />;
}

// 7. Penalty Settings, Guarantors, Closure, Reports
export function PenaltySettingsPage({ embedded = false } = {}) {
  const toast = useToast();
  const [rules, setRules] = useState(initialPenaltyRules);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ruleName: '', graceDays: 3, feeType: 'Fixed ₹', value: 250, status: 'Active' });

  return (
    <div>
      {!embedded ? (
        <PageHeader
          title="Late Fee & Penalty Rules"
          breadcrumb={[{ label: 'EMI & Finance', path: '/emi/due' }, 'Penalty Settings']}
          actions={
            <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
              <FontAwesomeIcon icon={faPlus} />
              <span>Add Rule</span>
            </button>
          }
        />
      ) : (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Add Late Fee Rule</span>
          </button>
        </div>
      )}
      <DataTable
        columns={[
          { key: 'ruleName', label: 'Rule Name' },
          { key: 'graceDays', label: 'Grace Days' },
          { key: 'feeType', label: 'Fee Type' },
          { key: 'value', label: 'Charge' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={rules}
      />
      <Modal
        isOpen={modalOpen}
        title="New Penalty Rule"
        size="sm"
        onClose={() => setModalOpen(false)}
        onSave={() => {
          if (!form.ruleName.trim()) return toast.error('Rule name required');
          setRules((p) => [{ ...form, id: Date.now() }, ...p]);
          toast.success('Rule added');
          setModalOpen(false);
        }}
      >
        <FormInput label="Rule Name" name="ruleName" value={form.ruleName} onChange={(e) => setForm((p) => ({ ...p, ruleName: e.target.value }))} />
        <FormInput label="Grace Days" name="graceDays" type="number" value={form.graceDays} onChange={(e) => setForm((p) => ({ ...p, graceDays: e.target.value }))} />
        <FormSelect label="Fee Type" name="feeType" value={form.feeType} onChange={(e) => setForm((p) => ({ ...p, feeType: e.target.value }))} options={['Fixed ₹', 'Percentage %']} />
        <FormInput label="Value" name="value" type="number" value={form.value} onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))} />
      </Modal>
    </div>
  );
}

export function GuarantorsPage({ embedded = false } = {}) {
  const toast = useToast();
  const [rows, setRows] = useState(initialGuarantors);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', relation: 'Spouse', emiNo: '', city: '', status: 'Verified' });

  return (
    <div>
      {!embedded ? (
        <PageHeader
          title="EMI Guarantor Details"
          breadcrumb={[{ label: 'EMI & Finance', path: '/emi/due' }, 'Guarantors']}
          actions={
            <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
              <FontAwesomeIcon icon={faPlus} />
              <span>Add Guarantor</span>
            </button>
          }
        />
      ) : (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Add Guarantor</span>
          </button>
        </div>
      )}
      <DataTable
        columns={[
          { key: 'name', label: 'Guarantor Name' },
          { key: 'phone', label: 'Phone' },
          { key: 'relation', label: 'Relation' },
          { key: 'emiNo', label: 'Linked EMI' },
          { key: 'city', label: 'City' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={rows}
      />
      <Modal
        isOpen={modalOpen}
        title="Add Guarantor"
        size="sm"
        onClose={() => setModalOpen(false)}
        onSave={() => {
          if (!form.name.trim()) return toast.error('Guarantor name required');
          setRows((p) => [{ ...form, id: Date.now() }, ...p]);
          toast.success('Guarantor saved');
          setModalOpen(false);
        }}
      >
        <FormInput label="Full Name" name="name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
        <FormInput label="Mobile" name="phone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
        <FormInput label="Relation" name="relation" value={form.relation} onChange={(e) => setForm((p) => ({ ...p, relation: e.target.value }))} />
        <FormInput label="City" name="city" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
      </Modal>
    </div>
  );
}

export function EmiClosurePage({ embedded = false } = {}) {
  const navigate = useNavigate();
  const { data: customers = [] } = useQuery({
    queryKey: ['customersClosure'],
    queryFn: async () => (await api.get('/customers')).data,
  });

  const rows = customers.map((c) => ({
    id: c.id,
    name: c.name,
    mobile: c.mobile,
    plans: c.totalEmiPlans,
    totalPaid: c.totalPaid,
    totalPending: c.totalPending,
    status: c.totalPending === 0 && c.totalEmiPlans > 0 ? 'Closed' : 'Active',
  }));

  return (
    <div>
      {!embedded && (
        <PageHeader
          title="EMI Closure & NOC Status"
          breadcrumb={[{ label: 'EMI & Finance', path: '/emi/due' }, 'EMI Closure']}
        />
      )}
      <DataTable
        columns={[
          { key: 'name', label: 'Customer' },
          { key: 'mobile', label: 'Mobile' },
          { key: 'plans', label: 'EMI Plans' },
          { key: 'totalPaid', label: 'Total Paid', type: 'currency', align: 'right' },
          { key: 'totalPending', label: 'Remaining', type: 'currency', align: 'right' },
          { key: 'status', label: 'Loan Status', type: 'status' },
        ]}
        data={rows}
        onRowClick={(r) => navigate(`/customers/${r.id}`)}
      />
    </div>
  );
}

export function EmiReportsPage() {
  const { data: stats } = useQuery({
    queryKey: ['emiStats'],
    queryFn: async () => (await api.get('/emi/stats')).data,
  });
  const { data: customers = [] } = useQuery({
    queryKey: ['customersReport'],
    queryFn: async () => (await api.get('/customers')).data,
  });

  return (
    <div>
      <PageHeader
        title="EMI Portfolio & Collection Reports"
        breadcrumb={[{ label: 'EMI & Finance', path: '/emi/due' }, 'EMI Reports']}
      />
      <div className="stats-grid">
        <StatCard
          icon={faCircleCheck}
          title="Total Collected"
          value={formatCurrency(stats?.paid?.amount || 0)}
          trend={`${stats?.paid?.count || 0} installments paid`}
          trendType="up"
          color="var(--success)"
          bg="var(--success-soft)"
        />
        <StatCard
          icon={faBell}
          title="Overdue Balance"
          value={formatCurrency(stats?.overdue?.amount || 0)}
          trend={`${stats?.overdue?.count || 0} overdue installments`}
          trendType="down"
          color="var(--danger)"
          bg="var(--danger-soft)"
        />
        <StatCard
          icon={faCommentSms}
          title="Upcoming (30 Days)"
          value={formatCurrency(stats?.upcoming?.amount || 0)}
          trend={`${stats?.upcoming?.count || 0} scheduled`}
          trendType="neutral"
          color="var(--info)"
          bg="var(--info-soft)"
        />
        <StatCard
          icon={faUsers}
          title="Active EMI Customers"
          value={String(customers.length)}
          trend="Live PostgreSQL count"
          trendType="up"
          color="var(--primary)"
          bg="var(--primary-soft)"
        />
      </div>
      <div style={{ marginTop: 20 }}>
        <EmiClosurePage embedded />
      </div>
    </div>
  );
}
