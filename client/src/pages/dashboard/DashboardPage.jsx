import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  faIndianRupeeSign,
  faCartShopping,
  faHandHoldingDollar,
  faBell,
  faTriangleExclamation,
  faFileSignature,
  faCashRegister,
  faStore,
  faCommentSms,
  faArrowRight,
  faBoxOpen,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { PageHeader, StatCard, DataTable, StatusBadge } from '../../components';
import { useItems } from '../../context/ItemsContext';
import { usePurchase } from '../../context/PurchaseContext';
import { formatCurrency } from '../../utils/formatters';
import api from '../../api/axios';

const monthlyPerformanceData = [
  { month: 'Jul', sales: 840000, purchase: 590000 },
  { month: 'Aug', sales: 920000, purchase: 640000 },
  { month: 'Sep', sales: 1120000, purchase: 780000 },
  { month: 'Oct', sales: 1450000, purchase: 980000 },
  { month: 'Nov', sales: 1320000, purchase: 865000 },
  { month: 'Dec', sales: 1585000, purchase: 940000 },
];

const MIX_COLORS = ['#7C3AED', '#A855F7', '#EC4899', '#0EA5E9'];

function ProgressRing({ percent, label, sub, color }) {
  const safePct = Math.max(0, Math.min(100, Math.round(percent || 0)));
  const r = 34;
  const circumference = 2 * Math.PI * r;
  const strokeDashoffset = circumference - (safePct / 100) * circumference;

  return (
    <div className="ring-item">
      <div style={{ position: 'relative', width: 88, height: 88 }}>
        <svg width="88" height="88" viewBox="0 0 88 88" aria-label={label}>
          <circle
            cx="44"
            cy="44"
            r={r}
            fill="none"
            stroke="var(--border)"
            strokeWidth="8"
          />
          <circle
            cx="44"
            cy="44"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 44 44)"
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            fontWeight: 800,
            fontSize: 16,
            color: 'var(--text)',
          }}
        >
          {safePct}%
        </div>
      </div>
      <div style={{ fontWeight: 600, fontSize: 13 }}>{label}</div>
      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{sub}</div>
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { items } = useItems();
  const { purchaseOrders } = usePurchase();

  const { data: rawStats } = useQuery({
    queryKey: ['emiStats'],
    queryFn: async () => (await api.get('/emi/stats')).data,
  });

  const { data: rawUpcoming = [] } = useQuery({
    queryKey: ['upcomingDashboard'],
    queryFn: async () => (await api.get('/emi/installments?tab=upcoming')).data,
  });

  const { data: rawOverdue = [] } = useQuery({
    queryKey: ['overdueDashboard'],
    queryFn: async () => (await api.get('/emi/installments?tab=overdue')).data,
  });

  const { data: rawSales = [] } = useQuery({
    queryKey: ['erpSales'],
    queryFn: async () => (await api.get('/erp/sales')).data,
  });

  const { data: rawCustomers = [] } = useQuery({
    queryKey: ['customersSummary'],
    queryFn: async () => (await api.get('/customers')).data,
  });

  const { data: webOverview } = useQuery({
    queryKey: ['website-admin-overview'],
    queryFn: async () => (await api.get('/website/admin/overview')).data,
    staleTime: 20000,
  });

  const stats = rawStats && typeof rawStats === 'object' ? rawStats : {};
  const upcoming = Array.isArray(rawUpcoming) ? rawUpcoming : [];
  const overdue = Array.isArray(rawOverdue) ? rawOverdue : [];
  const sales = Array.isArray(rawSales) ? rawSales : [];
  const customers = Array.isArray(rawCustomers) ? rawCustomers : [];
  const webSummary = webOverview?.summary || {};
  const webOrders = Array.isArray(webOverview?.orders) ? webOverview.orders : [];

  const totalSalesAmt = sales.reduce((s, x) => s + Number(x.total || 0), 0);
  const totalPurchaseAmt = purchaseOrders.reduce((s, x) => s + Number(x.totalAmount || 0), 0);
  const totalPendingAll = customers.reduce((s, c) => s + Number(c.totalPending || 0), 0);

  const paidCount = Number(stats?.paid?.count || 0);
  const upcomingCount = Number(stats?.today?.count || 0) + Number(stats?.upcoming?.count || 0);
  const overdueCount = Number(stats?.overdue?.count || 0);
  const totalInstCount = Math.max(1, paidCount + upcomingCount + overdueCount);

  const channelMixData = useMemo(() => {
    const posRevenue = sales
      .filter((s) => !String(s.saleNo || '').startsWith('SAL-WEB-'))
      .reduce((sum, s) => sum + Number(s.total || 0), 0);
    const websiteRev = Number(webSummary.websiteRevenue || 0);
    const emiCollected = Number(stats?.paid?.amount || 0);

    const rows = [
      { name: 'Counter POS', value: posRevenue || 1 },
      { name: 'Website Store', value: websiteRev || 0 },
      { name: 'EMI Collected', value: emiCollected || 0 },
    ].filter((r) => r.value > 0);

    return rows.length ? rows : [{ name: 'Counter POS', value: 1 }];
  }, [sales, webSummary.websiteRevenue, stats?.paid?.amount]);

  const channelTotal = Math.max(
    1,
    channelMixData.reduce((sum, item) => sum + item.value, 0)
  );

  const emiAlerts = [...overdue, ...upcoming].slice(0, 6).map((inst) => ({
    id: inst.id,
    customerId: inst.emiPlan?.purchase?.customer?.id,
    customer: inst.emiPlan?.purchase?.customer?.name || 'Customer',
    product:
      inst.emiPlan?.purchase?.modelName ||
      inst.emiPlan?.purchase?.subCategory ||
      inst.emiPlan?.purchase?.category ||
      '-',
    dueDate: inst.dueDate,
    totalDue: Number(inst.amount || 0),
    status:
      inst.status === 'PAID'
        ? 'Paid'
        : new Date(inst.dueDate) < new Date()
          ? 'Overdue'
          : 'Upcoming',
  }));

  const recentOrders = useMemo(() => {
    if (webOrders.length > 0) {
      return webOrders.slice(0, 6).map((o) => ({
        id: o.id,
        orderNo: o.orderNo,
        customer: o.customerName,
        channel: `Website (${o.paymentMode})`,
        total: Number(o.total || 0),
        status: o.status,
        target: '/sales/website-carts',
      }));
    }
    return sales.slice(0, 6).map((s) => ({
      id: s.id,
      orderNo: s.invoiceNo || s.saleNo,
      customer: s.customerName,
      channel: `POS (${s.paymentMode})`,
      total: Number(s.total || 0),
      status: s.status || 'Paid',
      target: '/sales/list',
    }));
  }, [webOrders, sales]);

  const lowStockItems = items
    .filter((i) => i.stock <= i.reorderLevel)
    .slice(0, 5)
    .map((i) => ({
      ...i,
      stockStatus: i.stock === 0 ? 'Out of Stock' : 'Low Stock',
    }));

  const catalogHighlights = lowStockItems.length > 0 ? lowStockItems : items.slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Dashboard Overview"
        subtitle="Simple daily workspace for store billing, online orders, EMI dues, and WhatsApp follow-ups."
        breadcrumb={['Dashboard']}
        actions={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/emi/reminders?tab=chats')}
            >
              <FontAwesomeIcon icon={faCommentSms} />
              <span>WhatsApp Chats</span>
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/emi/create')}
            >
              <FontAwesomeIcon icon={faFileSignature} />
              <span>New EMI Sale</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/sales/pos')}
            >
              <FontAwesomeIcon icon={faCashRegister} />
              <span>New POS Bill</span>
            </button>
          </>
        }
      />

      {/* Quick Daily Workflow Guide */}
      <section className="workflow-card" aria-label="Quick Daily Flow">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <div>
            <strong style={{ fontSize: 14.5 }}>Quick Daily Shop Flow</strong>
            <span style={{ marginLeft: 10, fontSize: 12.5, color: 'var(--text-muted)' }}>
              Click any step below to jump straight to that task
            </span>
          </div>
          <span className="badge badge-primary">
            <span className="badge-dot" /> Live PostgreSQL Sync
          </span>
        </div>

        <div className="workflow-strip">
          <button type="button" className="workflow-step" onClick={() => navigate('/items/list')}>
            <span className="workflow-num">1</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>Check Products &amp; Stock</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {items.length} SKUs • {lowStockItems.length} low stock
              </div>
            </div>
            <FontAwesomeIcon icon={faArrowRight} style={{ color: 'var(--text-muted)', fontSize: 12 }} />
          </button>

          <button type="button" className="workflow-step" onClick={() => navigate('/sales/pos')}>
            <span className="workflow-num">2</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>Counter POS Billing</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Instant GST bill &amp; stock update
              </div>
            </div>
            <FontAwesomeIcon icon={faArrowRight} style={{ color: 'var(--text-muted)', fontSize: 12 }} />
          </button>

          <button
            type="button"
            className="workflow-step"
            onClick={() => navigate('/sales/website-carts')}
          >
            <span className="workflow-num">3</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>Online Carts &amp; Orders</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {webSummary.pendingOrdersCount || 0} pending • {webSummary.activeCartsCount || 0} live carts
              </div>
            </div>
            <FontAwesomeIcon icon={faArrowRight} style={{ color: 'var(--text-muted)', fontSize: 12 }} />
          </button>

          <button type="button" className="workflow-step" onClick={() => navigate('/emi/due')}>
            <span className="workflow-num">4</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>Collect Due EMIs</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {overdueCount} overdue • {stats?.today?.count || 0} due today
              </div>
            </div>
            <FontAwesomeIcon icon={faArrowRight} style={{ color: 'var(--text-muted)', fontSize: 12 }} />
          </button>
        </div>
      </section>

      {/* Top KPI Cards */}
      <div className="stats-grid">
        <StatCard
          icon={faIndianRupeeSign}
          title="Total Sales Revenue"
          value={formatCurrency(totalSalesAmt)}
          trend={`${sales.length} bills (POS + Website)`}
          trendType="up"
          color="#7C3AED"
          bg="#F3EEFF"
        />
        <StatCard
          icon={faStore}
          title="Online Website Orders"
          value={`${webSummary.ordersCount || 0}`}
          trend={`${webSummary.activeCartsCount || 0} active carts (${formatCurrency(webSummary.activeCartsValue || 0)})`}
          trendType="neutral"
          color="#0EA5E9"
          bg="var(--info-soft)"
        />
        <StatCard
          icon={faHandHoldingDollar}
          title="EMI Collected"
          value={formatCurrency(stats?.paid?.amount || 0)}
          trend={`Pending ${formatCurrency(totalPendingAll)}`}
          trendType="up"
          color="#10B981"
          bg="var(--success-soft)"
        />
        <StatCard
          icon={faBell}
          title="EMI Due & Overdue"
          value={`${upcomingCount + overdueCount}`}
          trend={`${overdueCount} overdue installments`}
          trendType={overdueCount > 0 ? 'down' : 'neutral'}
          color="#F59E0B"
          bg="var(--warning-soft)"
        />
        <StatCard
          icon={faCartShopping}
          title="Purchase Value"
          value={formatCurrency(totalPurchaseAmt)}
          trend={`${purchaseOrders.length} purchase orders`}
          trendType="neutral"
          color="#EC4899"
          bg="rgba(236, 72, 153, 0.12)"
        />
      </div>

      {/* 3-Column Visual Summary Row (Inspired by Light SaaS Reference) */}
      <div className="dashboard-3col">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">EMI Collection Summary</h3>
              <p className="card-subtitle" style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
                Installment status breakdown across all active plans
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => navigate('/emi/due')}
            >
              View Dues
            </button>
          </div>
          <div className="card-body">
            <div className="ring-grid">
              <ProgressRing
                percent={(paidCount / totalInstCount) * 100}
                label="Collected"
                sub={`${paidCount} paid`}
                color="#7C3AED"
              />
              <ProgressRing
                percent={(upcomingCount / totalInstCount) * 100}
                label="Upcoming"
                sub={`${upcomingCount} scheduled`}
                color="#0EA5E9"
              />
              <ProgressRing
                percent={(overdueCount / totalInstCount) * 100}
                label="Overdue"
                sub={`${overdueCount} need follow-up`}
                color="#EC4899"
              />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Revenue Channels</h3>
              <p className="card-subtitle" style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
                Showroom POS vs Online vs EMI
              </p>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 145, height: 155, flexShrink: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={channelMixData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={66}
                    paddingAngle={3}
                  >
                    {channelMixData.map((entry, idx) => (
                      <Cell key={entry.name} fill={MIX_COLORS[idx % MIX_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {channelMixData.map((row, idx) => (
                <div
                  key={row.name}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5 }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: 999,
                        background: MIX_COLORS[idx % MIX_COLORS.length],
                      }}
                    />
                    <span style={{ color: 'var(--text-muted)' }}>{row.name}</span>
                  </span>
                  <strong>{Math.round((row.value / channelTotal) * 100)}%</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                {lowStockItems.length > 0 ? 'Low Stock Attention' : 'Catalog Stock Snapshot'}
              </h3>
              <p className="card-subtitle" style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
                {lowStockItems.length > 0
                  ? 'Items at or below reorder level'
                  : 'Top products synced with ERP'}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => navigate('/stock/alerts')}
            >
              All Stock
            </button>
          </div>
          <div className="card-body" style={{ padding: '10px 18px' }}>
            {catalogHighlights.length === 0 ? (
              <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                No catalog items found.
              </div>
            ) : (
              catalogHighlights.map((item) => (
                <div
                  key={item.id || item.code}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '9px 0',
                    borderBottom: '1px solid var(--border)',
                    cursor: 'pointer',
                  }}
                  onClick={() => navigate('/items/list')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: item.stock <= item.reorderLevel ? 'var(--danger-soft)' : 'var(--primary-soft)',
                        color: item.stock <= item.reorderLevel ? 'var(--danger)' : 'var(--primary)',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <FontAwesomeIcon
                        icon={item.stock <= item.reorderLevel ? faTriangleExclamation : faBoxOpen}
                        style={{ fontSize: 13 }}
                      />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: 13,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.name}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {item.code} • {item.category}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`badge ${item.stock === 0 ? 'badge-danger' : item.stock <= item.reorderLevel ? 'badge-warning' : 'badge-success'}`}
                  >
                    {item.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 2-Column Charts Row */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Sales vs Purchase Volume</h3>
              <p className="card-subtitle" style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
                Monthly showroom comparison (₹)
              </p>
            </div>
          </div>
          <div className="card-body" style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyPerformanceData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--text-muted)" tickLine={false} axisLine={false} />
                <YAxis
                  stroke="var(--text-muted)"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 100000)}L`}
                />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Legend />
                <Bar dataKey="sales" name="Sales" fill="#7C3AED" radius={[6, 6, 0, 0]} maxBarSize={22} />
                <Bar dataKey="purchase" name="Purchase" fill="#EC4899" radius={[6, 6, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Total Revenue Curve</h3>
              <p className="card-subtitle" style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
                Monthly revenue growth trajectory
              </p>
            </div>
          </div>
          <div className="card-body" style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyPerformanceData}>
                <defs>
                  <linearGradient id="revVioletFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--text-muted)" tickLine={false} axisLine={false} />
                <YAxis
                  stroke="var(--text-muted)"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 100000)}L`}
                />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Area
                  type="monotone"
                  dataKey="sales"
                  name="Revenue"
                  stroke="#7C3AED"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#revVioletFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Live Action Tables */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recent Website &amp; POS Orders</h3>
              <p className="card-subtitle" style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
                Latest customer orders needing attention
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => navigate('/sales/website-carts')}
            >
              Open Orders
            </button>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <DataTable
              searchable={false}
              columns={[
                { key: 'orderNo', label: 'Order / Inv' },
                { key: 'customer', label: 'Customer' },
                { key: 'channel', label: 'Channel' },
                { key: 'total', label: 'Total', type: 'currency', align: 'right' },
                {
                  key: 'status',
                  label: 'Status',
                  render: (val) => <StatusBadge status={val} />,
                },
              ]}
              data={recentOrders}
              onView={(row) => navigate(row.target)}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">EMI Due &amp; Overdue Alerts</h3>
              <p className="card-subtitle" style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>
                Click View to inspect customer 360° ledger
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => navigate('/emi/due')}
            >
              Manage Dues
            </button>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <DataTable
              searchable={false}
              columns={[
                { key: 'customer', label: 'Customer' },
                { key: 'product', label: 'Product' },
                { key: 'dueDate', label: 'Due Date', type: 'date' },
                { key: 'totalDue', label: 'EMI Amt', type: 'currency', align: 'right' },
                { key: 'status', label: 'Status', type: 'status' },
              ]}
              data={emiAlerts}
              onView={(row) => row.customerId && navigate(`/customers/${row.customerId}`)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
