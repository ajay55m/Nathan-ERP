import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faCoins, faMoneyBillWave, faScaleBalanced, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  DataTable,
  Modal,
  FormInput,
  FormSelect,
  FormDate,
  StatCard,
} from '../../components';
import { initialGstSummary } from '../../data/accounts';
import { initialCashBook } from '../../data/billing';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, todayISO } from '../../utils/formatters';
import api from '../../api/axios';

function VoucherCrudPage({ title, breadcrumb, entryType, defaultCode, categories }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    voucherNo: '',
    date: todayISO(),
    category: categories[0],
    party: '',
    mode: 'UPI',
    amount: '',
    notes: '',
  });

  const { data: rows = [] } = useQuery({
    queryKey: ['accountEntries', entryType],
    queryFn: async () => (await api.get(`/erp/accounts?type=${entryType}`)).data,
  });

  const createMutation = useMutation({
    mutationFn: (payload) => api.post('/erp/accounts', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accountEntries'] });
      toast.success(`${breadcrumb} voucher saved`);
      setModalOpen(false);
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to save voucher'),
  });

  const isExpense = entryType === 'EXPENSE';

  const openAdd = () => {
    setForm({
      voucherNo: `${defaultCode}-${101 + rows.length}`,
      date: todayISO(),
      category: categories[0],
      party: '',
      mode: 'UPI',
      amount: '',
      notes: '',
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.amount || Number(form.amount) <= 0 || !form.party.trim()) {
      toast.error('Party name and valid amount are required');
      return;
    }
    createMutation.mutate({
      ...form,
      entryType,
      amount: Number(form.amount),
      status: isExpense ? 'Paid' : 'Received',
    });
  };

  return (
    <div>
      <PageHeader
        title={title}
        breadcrumb={[{ label: 'Accounts', path: '/accounts/expenses' }, breadcrumb]}
        actions={
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <FontAwesomeIcon icon={faPlus} />
            <span>Add {breadcrumb}</span>
          </button>
        }
      />

      <DataTable
        columns={[
          { key: 'voucherNo', label: 'Voucher #' },
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'category', label: 'Category' },
          { key: 'party', label: isExpense ? 'Vendor / Payee' : 'Income Source' },
          { key: 'mode', label: 'Mode' },
          { key: 'amount', label: 'Amount', type: 'currency', align: 'right' },
          { key: 'notes', label: 'Notes' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={rows.map((r) => ({ ...r, amount: Number(r.amount) }))}
      />

      <Modal isOpen={modalOpen} title={`New ${breadcrumb}`} size="md" onClose={() => setModalOpen(false)} onSave={handleSave}>
        <div className="grid-form-2">
          <FormInput label="Voucher #" name="voucherNo" value={form.voucherNo} onChange={(e) => setForm((p) => ({ ...p, voucherNo: e.target.value }))} />
          <FormDate label="Date" name="date" value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} />
          <FormSelect label="Category" name="category" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} options={categories} />
          <FormInput label={isExpense ? 'Vendor / Payee' : 'Source'} name="party" required value={form.party} onChange={(e) => setForm((p) => ({ ...p, party: e.target.value }))} />
          <FormSelect label="Mode" name="mode" value={form.mode} onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))} options={['UPI', 'Cash', 'NEFT', 'Card', 'Bank']} />
          <FormInput label="Amount (₹)" name="amount" type="number" required value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} />
        </div>
        <FormInput label="Notes" name="notes" value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
      </Modal>
    </div>
  );
}

export function ExpensesPage() {
  return (
    <VoucherCrudPage
      title="Showroom Expenses"
      breadcrumb="Expenses"
      entryType="EXPENSE"
      defaultCode="EXP"
      categories={['Showroom Rent', 'Logistics & Delivery', 'Electricity & Utilities', 'Staff Salaries', 'Marketing & Ads', 'Warehouse Maintenance']}
    />
  );
}

export function IncomePage() {
  return (
    <VoucherCrudPage
      title="Other & Retail Income"
      breadcrumb="Income"
      entryType="INCOME"
      defaultCode="INC"
      categories={['Retail Product Sales', 'Installation & Fitting Fee', 'EMI Interest & Processing', 'Extended Warranty Commission', 'Brand Display Rebate']}
    />
  );
}

export function CashBankBookPage() {
  return (
    <div>
      <PageHeader title="Cash & Bank Book" breadcrumb={[{ label: 'Accounts', path: '/accounts/expenses' }, 'Cash / Bank Book']} />
      <DataTable
        columns={[
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'particulars', label: 'Particulars' },
          { key: 'voucherType', label: 'Account / Type' },
          { key: 'inflow', label: 'Deposit / In', type: 'currency', align: 'right' },
          { key: 'outflow', label: 'Withdrawal / Out', type: 'currency', align: 'right' },
          { key: 'closingBalance', label: 'Balance', type: 'currency', align: 'right' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={initialCashBook}
      />
    </div>
  );
}

export function DayBookPage() {
  const { data: entries = [] } = useQuery({
    queryKey: ['accountEntriesAll'],
    queryFn: async () => (await api.get('/erp/accounts')).data,
  });

  const combined = entries
    .map((e) => ({
      id: e.id,
      date: e.date,
      voucherNo: e.voucherNo,
      type: e.entryType === 'INCOME' ? 'Income' : 'Expense',
      particulars: `${e.category} — ${e.party}`,
      credit: e.entryType === 'INCOME' ? Number(e.amount) : 0,
      debit: e.entryType === 'EXPENSE' ? Number(e.amount) : 0,
      status: e.status,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <PageHeader title="Accounting Day Book" breadcrumb={[{ label: 'Accounts', path: '/accounts/expenses' }, 'Day Book']} />
      <DataTable
        columns={[
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'voucherNo', label: 'Voucher #' },
          { key: 'type', label: 'Entry Type' },
          { key: 'particulars', label: 'Particulars' },
          { key: 'credit', label: 'Credit (+)', type: 'currency', align: 'right' },
          { key: 'debit', label: 'Debit (-)', type: 'currency', align: 'right' },
          { key: 'status', label: 'Status', type: 'status' },
        ]}
        data={combined}
      />
    </div>
  );
}

export function ProfitLossPage() {
  const { data: entries = [] } = useQuery({
    queryKey: ['accountEntriesAll'],
    queryFn: async () => (await api.get('/erp/accounts')).data,
  });
  const { data: sales = [] } = useQuery({
    queryKey: ['erpSales'],
    queryFn: async () => (await api.get('/erp/sales')).data,
  });

  const otherIncome = entries.filter((e) => e.entryType === 'INCOME').reduce((s, r) => s + Number(r.amount), 0);
  const operatingExpenses = entries.filter((e) => e.entryType === 'EXPENSE').reduce((s, r) => s + Number(r.amount), 0);
  const salesRevenue = sales.reduce((s, r) => s + Number(r.total), 0);
  const totalRevenue = salesRevenue + otherIncome;
  const netProfit = totalRevenue - operatingExpenses;

  const pnlRows = [
    { id: 1, head: 'POS & Counter Sales Revenue', group: 'Direct Income', amount: salesRevenue },
    { id: 2, head: 'Other Retail & Service Income', group: 'Indirect Income', amount: otherIncome },
    { id: 3, head: 'Showroom Operating Expenses', group: 'Operating Expense', amount: -operatingExpenses },
    { id: 4, head: 'Net Surplus / Profit', group: 'Net Summary', amount: netProfit },
  ];

  return (
    <div>
      <PageHeader title="Profit & Loss Statement" breadcrumb={[{ label: 'Accounts', path: '/accounts/expenses' }, 'Profit & Loss']} />
      <div className="stats-grid">
        <StatCard icon={faCoins} title="Total Revenue" value={formatCurrency(totalRevenue)} trend="Sales + Other Income" />
        <StatCard icon={faMoneyBillWave} title="Operating Expenses" value={formatCurrency(operatingExpenses)} trend="Recorded Expense Vouchers" trendType="neutral" color="var(--warning)" bg="var(--warning-soft)" />
        <StatCard icon={faScaleBalanced} title="Net Profit" value={formatCurrency(netProfit)} trend="Live Ledger Summary" color="var(--success)" bg="var(--success-soft)" />
      </div>
      <DataTable
        columns={[
          { key: 'head', label: 'Ledger Head' },
          { key: 'group', label: 'Account Group' },
          { key: 'amount', label: 'Amount (₹)', type: 'currency', align: 'right' },
        ]}
        data={pnlRows}
      />
    </div>
  );
}

export function GstReportsPage() {
  const toast = useToast();
  const [filterType, setFilterType] = useState('All');
  const rows = filterType === 'All' ? initialGstSummary : initialGstSummary.filter((g) => g.returnType === filterType);

  return (
    <div>
      <PageHeader
        title="GST Reports (GSTR-1 & GSTR-3B)"
        breadcrumb={[{ label: 'Accounts', path: '/accounts/expenses' }, 'GST Reports']}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => toast.success('Exported GSTR summary')}>
            <FontAwesomeIcon icon={faFilePdf} />
            <span>Export GSTR Summary</span>
          </button>
        }
      />
      <DataTable
        columns={[
          { key: 'returnType', label: 'Return' },
          { key: 'hsnCode', label: 'HSN / Section' },
          { key: 'description', label: 'Description' },
          { key: 'taxableValue', label: 'Taxable Value', type: 'currency', align: 'right' },
          { key: 'gstRate', label: 'Rate', align: 'center' },
          { key: 'cgst', label: 'CGST', type: 'currency', align: 'right' },
          { key: 'sgst', label: 'SGST', type: 'currency', align: 'right' },
          { key: 'totalTax', label: 'Total GST', type: 'currency', align: 'right' },
          { key: 'status', label: 'Filing Status', type: 'status' },
        ]}
        data={rows}
        toolbarExtra={
          <select className="form-control" style={{ width: 150, height: 34, padding: '4px 10px' }} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="All">All Returns</option>
            <option value="GSTR-1">GSTR-1</option>
            <option value="GSTR-3B">GSTR-3B</option>
          </select>
        }
      />
    </div>
  );
}
