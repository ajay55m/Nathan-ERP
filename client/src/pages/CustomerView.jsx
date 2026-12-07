import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Phone, MapPin, Package, Receipt, MessageSquare } from 'lucide-react';
import api from '../api/axios';
import Badge from '../components/ui/Badge';
import { Card, SkeletonRows } from '../components/ui/Card';

export default function CustomerView() {
  const { id } = useParams();
  const { data: c, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: async () => (await api.get(`/customers/${id}`)).data,
  });

  if (isLoading) {
    return (
      <Card>
        <SkeletonRows count={5} />
      </Card>
    );
  }

  if (!c) {
    return (
      <Card className="p-10 text-center">
        <p className="text-base font-bold text-slate-900">Customer not found</p>
        <Link to="/customers" className="text-sm text-crimson-600 font-semibold mt-2 inline-block">
          ← Back to Customers
        </Link>
      </Card>
    );
  }

  const allInstallments = c.purchases.flatMap((p) => p.emiPlan?.installments || []);
  const totalPaid = allInstallments
    .filter((i) => i.status === 'PAID')
    .reduce((s, i) => s + Number(i.amount), 0);
  const totalPending = allInstallments
    .filter((i) => i.status !== 'PAID')
    .reduce((s, i) => s + Number(i.amount), 0);

  return (
    <div className="space-y-6">
      <Link
        to="/customers"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Customers
      </Link>

      {/* Customer Summary Header */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-display font-extrabold text-xl shrink-0">
              {c.name?.charAt(0)?.toUpperCase() || 'C'}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{c.name}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500 mt-1">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Phone className="h-3.5 w-3.5" /> {c.mobile}
                  {c.altMobile && ` • Alt: ${c.altMobile}`}
                </span>
                {c.address && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" /> {c.address}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[260px]">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                Total Paid
              </p>
              <p className="text-lg font-extrabold text-emerald-700 tabular-nums">
                ₹{totalPaid.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pending
              </p>
              <p className="text-lg font-extrabold text-slate-900 tabular-nums">
                ₹{totalPending.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Purchases & Installment Ledgers */}
      {c.purchases.map((p) => {
        const inst = p.emiPlan?.installments || [];
        const paidCount = inst.filter((i) => i.status === 'PAID').length;
        const progress = inst.length ? Math.round((paidCount / inst.length) * 100) : 0;

        return (
          <Card key={p.id} className="overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-slate-50/50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Package className="h-5 w-5 text-crimson-600 shrink-0" />
                  <h2 className="text-lg font-bold text-slate-900">
                    {p.brand} {p.modelName || p.subCategory || p.category}
                  </h2>
                  <Badge variant="neutral">{p.category.replace('_', ' ')}</Badge>
                </div>
                <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                  ₹{Number(p.totalAmount).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Receipt className="h-3.5 w-3.5" /> Bill: {p.billNo}
                </span>
                {p.serialNoImei && <span>IMEI / Serial: {p.serialNoImei}</span>}
                <span>
                  Bought:{' '}
                  {new Date(p.buyingDate).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>

              {p.emiPlan && (
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 tabular-nums">
                  <span>
                    Finance: <strong className="text-slate-900">{p.emiPlan.financeType}</strong>
                  </span>
                  <span>
                    Loan:{' '}
                    <strong className="text-slate-900">
                      ₹{Number(p.emiPlan.loanAmount).toLocaleString('en-IN')}
                    </strong>
                  </span>
                  <span>
                    Monthly EMI:{' '}
                    <strong className="text-slate-900">
                      ₹{Number(p.emiPlan.monthlyEmi).toLocaleString('en-IN')}
                    </strong>{' '}
                    × {p.emiPlan.tenureMonths} months
                  </span>
                  {Number(p.emiPlan.interestRate) > 0 && (
                    <span>
                      Rate: {Number(p.emiPlan.interestRate)}% ({p.emiPlan.interestType})
                    </span>
                  )}
                </div>
              )}

              <div className="mt-4">
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5 tabular-nums">
                  <span>
                    Repayment Progress: {paidCount} / {inst.length} EMIs Paid
                  </span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-emerald-600 h-2.5 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                    <th className="px-5 py-3">EMI</th>
                    <th className="px-5 py-3">Due Date</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">WhatsApp</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inst.map((i) => {
                    const isOverdue = i.status !== 'PAID' && new Date(i.dueDate) < new Date();
                    const variant = i.status === 'PAID' ? 'paid' : isOverdue ? 'overdue' : 'today';
                    const text = i.status === 'PAID' ? 'PAID' : isOverdue ? 'OVERDUE' : 'PENDING';
                    const lastLog = i.reminderLogs?.[i.reminderLogs.length - 1];
                    return (
                      <tr key={i.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3 font-semibold text-slate-900 tabular-nums">
                          #{i.installmentNo}
                        </td>
                        <td className="px-5 py-3 text-slate-600 tabular-nums">
                          {new Date(i.dueDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-5 py-3 font-bold text-slate-900 tabular-nums">
                          ₹{Number(i.amount).toLocaleString('en-IN')}
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-500">
                          {lastLog ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                              <MessageSquare className="h-3.5 w-3.5" /> {lastLog.status}
                            </span>
                          ) : (
                            'Scheduled'
                          )}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Badge variant={variant}>{text}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
