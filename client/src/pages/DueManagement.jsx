import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  X,
  Calendar,
  Phone,
  Receipt,
  Sparkles,
  Send,
  BellRing,
} from 'lucide-react';
import api from '../api/axios';
import Badge from '../components/ui/Badge';
import { Card, SkeletonRows } from '../components/ui/Card';

const getStatusInfo = (item) => {
  if (item.status === 'PAID') {
    return {
      variant: 'paid',
      label: 'PAID',
      days: item.paidDate
        ? `Paid on ${new Date(item.paidDate).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}`
        : 'Paid',
    };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(item.dueDate);
  due.setHours(0, 0, 0, 0);
  const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
  if (diff === 0) return { variant: 'today', label: 'DUE TODAY', days: 'Due today' };
  if (diff > 0) return { variant: 'upcoming', label: 'UPCOMING', days: `In ${diff} days` };
  return {
    variant: 'overdue',
    label: 'OVERDUE',
    days: `${Math.abs(diff)} days overdue`,
  };
};

const PAYMENT_MODES = ['UPI', 'Cash', 'Bank Transfer', 'Auto-Debit (Finance)'];

export default function DueManagement() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'today';
  const [tab, setTab] = useState(initialTab);
  const [search, setSearch] = useState('');
  const [finance, setFinance] = useState('');
  const [category, setCategory] = useState('');
  const [payModal, setPayModal] = useState(null);
  const [payMode, setPayMode] = useState('UPI');
  const [toast, setToast] = useState('');
  const queryClient = useQueryClient();

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab && paramTab !== tab) setTab(paramTab);
  }, [searchParams]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') setPayModal(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    setSearchParams({ tab: nextTab });
  };

  const { data: stats } = useQuery({
    queryKey: ['emiStats'],
    queryFn: async () => (await api.get('/emi/stats')).data,
  });

  const { data: list = [], isLoading } = useQuery({
    queryKey: ['installments', tab, search, finance, category],
    queryFn: async () => {
      const params = new URLSearchParams({ tab, search, finance, category });
      return (await api.get(`/emi/installments?${params.toString()}`)).data;
    },
  });

  const payMutation = useMutation({
    mutationFn: ({ id, amount }) =>
      api.patch(`/emi/installment/${id}/pay`, { amount, mode: payMode }),
    onSuccess: () => {
      queryClient.invalidateQueries();
      setPayModal(null);
      setToast('Installment marked as paid.');
      setTimeout(() => setToast(''), 4000);
    },
  });

  const runAutomationMutation = useMutation({
    mutationFn: () => api.post('/whatsapp/run-reminders'),
    onSuccess: (res) => {
      const e = res.data?.enqueued || {};
      setToast(
        `Automation queued: ${e.beforeDue || 0} upcoming, ${e.dueToday || 0} due today, ${e.overdue || 0} overdue.`
      );
      setTimeout(() => setToast(''), 6000);
    },
    onError: (err) => {
      setToast(err.response?.data?.error || 'Failed to trigger reminder automation.');
    },
  });

  const sendReminderMutation = useMutation({
    mutationFn: (id) => api.post(`/whatsapp/send-installment/${id}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries();
      setToast(`WhatsApp reminder sent to ${res.data?.to} (${res.data?.type}).`);
      setTimeout(() => setToast(''), 5000);
    },
    onError: (err) => {
      setToast(err.response?.data?.error || 'WhatsApp send failed.');
    },
  });

  const tabs = [
    { id: 'today', label: 'Due Today', count: stats?.today.count ?? 0 },
    { id: 'upcoming', label: 'Upcoming (30d)', count: stats?.upcoming.count ?? 0 },
    { id: 'overdue', label: 'Overdue', count: stats?.overdue.count ?? 0 },
    { id: 'paid', label: 'Paid', count: stats?.paid.count ?? 0 },
    { id: 'all', label: 'All EMIs', count: null },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Due Management <span className="text-slate-400 font-semibold text-lg">/ நிலுவை மேலாண்மை</span>
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Filter, inspect, and mark installments collected across all finance schemes
          </p>
        </div>
        <button
          type="button"
          disabled={runAutomationMutation.isPending}
          onClick={() => runAutomationMutation.mutate()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors w-fit"
        >
          <BellRing className="h-4 w-4 text-emerald-400" />
          {runAutomationMutation.isPending ? 'Queueing...' : 'Run Reminder Automation'}
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {toast}
          </span>
          <button
            type="button"
            onClick={() => setToast('')}
            aria-label="Dismiss notification"
            className="text-emerald-700 hover:text-emerald-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Due Today</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
            {stats?.today.count || 0}
            <span className="text-sm font-semibold text-amber-600 ml-2">
              ₹{(stats?.today.amount || 0).toLocaleString('en-IN')}
            </span>
          </p>
        </Card>
        <Card className="p-4 border-rose-200/80 bg-rose-50/40">
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">Overdue</p>
          <p className="text-2xl font-extrabold text-rose-700 mt-1 tabular-nums">
            {stats?.overdue.count || 0}
            <span className="text-sm font-semibold ml-2">
              ₹{(stats?.overdue.amount || 0).toLocaleString('en-IN')}
            </span>
          </p>
        </Card>
        <Card className="p-4 border-sky-200/80 bg-sky-50/40">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
            Upcoming (30d)
          </p>
          <p className="text-2xl font-extrabold text-sky-700 mt-1 tabular-nums">
            {stats?.upcoming.count || 0}
            <span className="text-sm font-semibold ml-2">
              ₹{(stats?.upcoming.amount || 0).toLocaleString('en-IN')}
            </span>
          </p>
        </Card>
        <Card className="p-4 border-emerald-200/80 bg-emerald-50/40">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Collected
          </p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums">
            ₹{(stats?.paid.amount || 0).toLocaleString('en-IN')}
          </p>
        </Card>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-3.5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              aria-label="Search customer name or mobile"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer name or 10-digit mobile..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-crimson-500 focus:border-crimson-500"
            />
          </div>
          <select
            aria-label="Filter by product category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-crimson-500"
          >
            <option value="">All Categories</option>
            <option value="MOBILE">Mobile</option>
            <option value="HOME_APPLIANCE">Home Appliances</option>
            <option value="FURNITURE">Furniture</option>
          </select>
          <select
            aria-label="Filter by finance provider"
            value={finance}
            onChange={(e) => setFinance(e.target.value)}
            className="px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-crimson-500"
          >
            <option value="">All Finance</option>
            <option value="BAJAJ">Bajaj Finserv</option>
            <option value="HDFC">HDFC</option>
            <option value="TVS_CREDIT">TVS Credit</option>
            <option value="HDB">HDB</option>
            <option value="IN_HOUSE">In-House</option>
            <option value="BANK">Bank</option>
            <option value="CREDIT_CARD">Credit Card</option>
          </select>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="EMI status tabs">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleTabChange(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500 ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t.label}
              {t.count !== null && (
                <span
                  className={`ml-2 px-1.5 py-0.5 rounded-md text-xs tabular-nums ${
                    active ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Installment List */}
      {isLoading ? (
        <Card>
          <SkeletonRows count={4} />
        </Card>
      ) : list.length === 0 ? (
        <Card className="p-10 text-center">
          <Sparkles className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-base font-bold text-slate-900">No EMIs in this view</p>
          <p className="text-sm text-slate-500 mt-1">
            Switch to Upcoming (30d) or All EMIs to view future scheduled installments.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {list.map((item) => {
            const status = getStatusInfo(item);
            const c = item.emiPlan.purchase.customer;
            const p = item.emiPlan.purchase;
            return (
              <Card key={item.id} className="p-4 sm:p-5 hover:border-slate-300 transition-colors">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/customers/${c.id}`}
                        className="text-base font-bold text-slate-900 hover:text-crimson-600 transition-colors"
                      >
                        {c.name}
                      </Link>
                      <Badge variant={status.variant}>{status.label}</Badge>
                      <span className="text-xs font-medium text-slate-500">{status.days}</span>
                    </div>

                    <p className="text-sm text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Phone className="h-3.5 w-3.5 text-slate-400" /> {c.mobile}
                      </span>
                      <span>•</span>
                      <span>
                        {p.category.replace('_', ' ')} — {p.brand || ''}{' '}
                        {p.modelName || p.subCategory || ''}
                      </span>
                    </p>

                    <p className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Receipt className="h-3.5 w-3.5 text-slate-400" /> Bill: {p.billNo}
                      </span>
                      <span>•</span>
                      <span>Finance: {item.emiPlan.financeType}</span>
                      <span>•</span>
                      <span>EMI #{item.installmentNo}</span>
                      {item.emiPlan.loanAccountNo && (
                        <>
                          <span>•</span>
                          <span>Loan: {item.emiPlan.loanAccountNo}</span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex md:flex-col items-center md:items-end justify-between gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                    <div className="md:text-right">
                      <p className="text-xl font-extrabold text-slate-900 tabular-nums">
                        ₹{Number(item.amount).toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-slate-500 inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="h-3 w-3" />
                        {new Date(item.dueDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    {item.status !== 'PAID' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={sendReminderMutation.isPending}
                          onClick={() => sendReminderMutation.mutate(item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                        >
                          <Send className="h-3.5 w-3.5 text-emerald-600" />
                          Remind
                        </button>
                        <button
                          type="button"
                          onClick={() => setPayModal(item)}
                          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        >
                          Mark Paid
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Mark Paid Modal */}
      {payModal && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mark-paid-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="mark-paid-title" className="text-lg font-bold text-slate-900">
                  Confirm EMI Payment
                </h3>
                <p className="text-sm text-slate-500 mt-0.5">
                  {payModal.emiPlan.purchase.customer.name} • EMI #{payModal.installmentNo}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayModal(null)}
                aria-label="Close dialog"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
              <span className="text-sm text-slate-600 font-medium">Amount to Collect</span>
              <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                ₹{Number(payModal.amount).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="mt-4">
              <span className="block text-sm font-medium text-slate-700 mb-2">Payment Mode</span>
              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_MODES.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPayMode(mode)}
                    className={`px-3 py-2.5 rounded-lg border text-sm font-semibold transition-colors ${
                      payMode === mode
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setPayModal(null)}
                className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={payMutation.isPending}
                onClick={() =>
                  payMutation.mutate({ id: payModal.id, amount: Number(payModal.amount) })
                }
                className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold"
              >
                {payMutation.isPending ? 'Saving...' : 'Confirm Paid'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
