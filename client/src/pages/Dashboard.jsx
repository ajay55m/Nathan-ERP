import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  AlertTriangle,
  Clock,
  IndianRupee,
  Plus,
  ArrowRight,
  Users,
  CheckCircle2,
  Phone,
} from 'lucide-react';
import api from '../api/axios';
import Badge from '../components/ui/Badge';
import { Card, CardHeader, SkeletonRows } from '../components/ui/Card';

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['emiStats'],
    queryFn: async () => (await api.get('/emi/stats')).data,
  });

  const { data: dueToday = [], isLoading: dueLoading } = useQuery({
    queryKey: ['dueToday'],
    queryFn: async () => (await api.get('/emi/due-today')).data,
  });

  const { data: upcoming = [], isLoading: upcomingLoading } = useQuery({
    queryKey: ['upcomingDashboard'],
    queryFn: async () => (await api.get('/emi/installments?tab=upcoming')).data,
  });

  const { data: customers = [], isLoading: customersLoading } = useQuery({
    queryKey: ['customersSummary'],
    queryFn: async () => (await api.get('/customers')).data,
  });

  const totalPendingAll = customers.reduce((sum, c) => sum + Number(c.totalPending || 0), 0);

  const kpis = [
    {
      label: 'Due Today',
      value: stats?.today.count ?? dueToday.length,
      sub: `Expected ₹${(stats?.today.amount ?? 0).toLocaleString('en-IN')}`,
      to: '/due?tab=today',
      icon: CalendarCheck,
      accent: 'border-l-amber-500',
      iconBg: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Overdue EMIs',
      value: stats?.overdue.count ?? 0,
      sub: `Amount ₹${(stats?.overdue.amount ?? 0).toLocaleString('en-IN')}`,
      to: '/due?tab=overdue',
      icon: AlertTriangle,
      accent: 'border-l-rose-600',
      iconBg: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Upcoming (30 Days)',
      value: stats?.upcoming.count ?? upcoming.length,
      sub: `Scheduled ₹${(stats?.upcoming.amount ?? 0).toLocaleString('en-IN')}`,
      to: '/due?tab=upcoming',
      icon: Clock,
      accent: 'border-l-sky-600',
      iconBg: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Total Collected',
      value: `₹${(stats?.paid.amount ?? 0).toLocaleString('en-IN')}`,
      sub: `${customers.length} customers • Pending ₹${totalPendingAll.toLocaleString('en-IN')}`,
      to: '/customers',
      icon: IndianRupee,
      accent: 'border-l-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Owner Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time EMI collections, upcoming dues, and customer portfolio
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/due"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            Due Management
          </Link>
          <Link
            to="/add-emi"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-crimson-600 hover:bg-crimson-700 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Plus className="h-4 w-4" />
            New EMI Sale
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              to={kpi.to}
              className={`group bg-white border border-slate-200/80 border-l-4 ${kpi.accent} rounded-xl p-5 shadow-sm hover:shadow-md transition-all`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {kpi.label}
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5 tabular-nums">
                    {statsLoading ? '—' : kpi.value}
                  </p>
                </div>
                <div className={`p-2.5 rounded-lg ${kpi.iconBg}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-3 tabular-nums flex items-center justify-between">
                <span className="truncate">{kpi.sub}</span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </p>
            </Link>
          );
        })}
      </div>

      {/* Due Today + Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Today Due List"
            subtitle="Installments scheduled for collection today"
            action={<Badge variant={dueToday.length > 0 ? 'today' : 'neutral'}>{dueToday.length} due</Badge>}
          />
          {dueLoading ? (
            <SkeletonRows count={3} />
          ) : dueToday.length === 0 ? (
            <div className="p-8 text-center">
              <CheckCircle2 className="h-9 w-9 text-emerald-500 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">All clear for today</p>
              <p className="text-xs text-slate-500 mt-1">No pending installments due today.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {dueToday.map((item) => (
                <li key={item.id}>
                  <Link
                    to={`/customers/${item.emiPlan.purchase.customer.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {item.emiPlan.purchase.customer.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {item.emiPlan.purchase.modelName ||
                          item.emiPlan.purchase.subCategory ||
                          item.emiPlan.purchase.category}{' '}
                        • {item.emiPlan.purchase.customer.mobile}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-slate-900 tabular-nums shrink-0">
                      ₹{Number(item.amount).toLocaleString('en-IN')}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Upcoming EMIs (Next 30 Days)"
            subtitle="Scheduled installments with automated WhatsApp reminders"
            action={
              <Link
                to="/due?tab=upcoming"
                className="text-xs font-semibold text-crimson-600 hover:text-crimson-700 inline-flex items-center gap-1"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {upcomingLoading ? (
            <SkeletonRows count={3} />
          ) : upcoming.length === 0 ? (
            <div className="p-8 text-center">
              <Clock className="h-9 w-9 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">No upcoming dues</p>
              <p className="text-xs text-slate-500 mt-1">
                No installments scheduled within the next 30 days.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcoming.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <Link
                    to={`/customers/${item.emiPlan.purchase.customer.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {item.emiPlan.purchase.customer.name}
                        </p>
                        <Badge variant="upcoming">EMI #{item.installmentNo}</Badge>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {item.emiPlan.purchase.brand}{' '}
                        {item.emiPlan.purchase.modelName || item.emiPlan.purchase.subCategory} • Due{' '}
                        {new Date(item.dueDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-sky-700 tabular-nums shrink-0">
                      ₹{Number(item.amount).toLocaleString('en-IN')}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Recent Customers Table */}
      <Card>
        <CardHeader
          title={`Recent Customers (${customers.length})`}
          subtitle="Click any customer to view their 360° purchase and payment ledger"
          action={
            <Link
              to="/customers"
              className="text-xs font-semibold text-crimson-600 hover:text-crimson-700 inline-flex items-center gap-1"
            >
              All customers <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        {customersLoading ? (
          <SkeletonRows count={3} />
        ) : customers.length === 0 ? (
          <div className="p-8 text-center">
            <Users className="h-9 w-9 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-800">No customers yet</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Record your first EMI sale to start tracking installments.
            </p>
            <Link
              to="/add-emi"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-crimson-600 text-white text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add EMI Sale
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Products</th>
                  <th className="px-5 py-3">Next Due</th>
                  <th className="px-5 py-3 text-right">Paid</th>
                  <th className="px-5 py-3 text-right">Pending</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.slice(0, 6).map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/customers/${c.id}`}
                        className="font-semibold text-slate-900 hover:text-crimson-600 block"
                      >
                        {c.name}
                      </Link>
                      <span className="text-xs text-slate-500 inline-flex items-center gap-1 tabular-nums">
                        <Phone className="h-3 w-3" /> {c.mobile}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 tabular-nums">{c.totalProducts}</td>
                    <td className="px-5 py-3.5 text-slate-600 tabular-nums">
                      {c.nextDueDate
                        ? new Date(c.nextDueDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-emerald-700 tabular-nums">
                      ₹{Number(c.totalPaid || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                      ₹{Number(c.totalPending || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
