import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search, Users, Phone, ChevronRight, Plus } from 'lucide-react';
import api from '../api/axios';
import Badge from '../components/ui/Badge';
import { Card, SkeletonRows } from '../components/ui/Card';

export default function Customers() {
  const [search, setSearch] = useState('');
  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers', search],
    queryFn: async () => (await api.get(`/customers?search=${encodeURIComponent(search)}`)).data,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Customers <span className="text-slate-400 font-semibold text-lg">/ வாடிக்கையாளர்கள்</span>
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {customers.length} registered {customers.length === 1 ? 'customer' : 'customers'}
          </p>
        </div>
        <Link
          to="/add-emi"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-crimson-600 hover:bg-crimson-700 text-white text-sm font-semibold shadow-sm transition-colors w-fit"
        >
          <Plus className="h-4 w-4" /> New EMI Sale
        </Link>
      </div>

      <Card className="p-3.5">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            aria-label="Search customers by name or mobile number"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name or 10-digit mobile number..."
            className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-crimson-500 focus:border-crimson-500"
          />
        </div>
      </Card>

      {isLoading ? (
        <Card>
          <SkeletonRows count={4} />
        </Card>
      ) : customers.length === 0 ? (
        <Card className="p-10 text-center">
          <Users className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-base font-bold text-slate-900">No customers found</p>
          <p className="text-sm text-slate-500 mt-1">
            {search ? 'Try a different name or mobile number.' : 'Create your first EMI sale to add a customer.'}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {customers.map((c) => {
            const total = Number(c.totalPaid || 0) + Number(c.totalPending || 0);
            const pct = total > 0 ? Math.round((Number(c.totalPaid || 0) / total) * 100) : 0;
            return (
              <Link
                key={c.id}
                to={`/customers/${c.id}`}
                className="group bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all block"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-bold text-slate-900 group-hover:text-crimson-600 transition-colors truncate">
                        {c.name}
                      </h2>
                      {c.overdueCount > 0 && (
                        <Badge variant="overdue">{c.overdueCount} Overdue</Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 inline-flex items-center gap-2 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {c.mobile}
                      </span>
                      <span>•</span>
                      <span>{c.totalProducts} product(s)</span>
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0 mt-1" />
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                    <span className="font-semibold text-emerald-700">
                      Paid: ₹{Number(c.totalPaid || 0).toLocaleString('en-IN')}
                    </span>
                    <span className="font-semibold text-slate-700">
                      Pending: ₹{Number(c.totalPending || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-2 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {c.nextDueDate && (
                    <p className="text-xs text-slate-500 mt-2.5 tabular-nums">
                      Next due:{' '}
                      <span className="font-medium text-slate-700">
                        {new Date(c.nextDueDate).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
