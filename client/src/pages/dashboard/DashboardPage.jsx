import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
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
  faPlus,
  faCashRegister,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { PageHeader, StatCard, DataTable } from '../../components';
import { useItems } from '../../context/ItemsContext';
import { usePurchase } from '../../context/PurchaseContext';
import { formatCurrency } from '../../utils/formatters';
import api from '../../api/axios';

const salesPurchaseChartData = [
  { month: 'Jul', sales: 840000, purchase: 590000 },
  { month: 'Aug', sales: 920000, purchase: 640000 },
  { month: 'Sep', sales: 1120000, purchase: 780000 },
  { month: 'Oct', sales: 1450000, purchase: 980000 },
  { month: 'Nov', sales: 1320000, purchase: 865000 },
  { month: 'Dec', sales: 685000, purchase: 420000 },
];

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

  const stats = rawStats && typeof rawStats === 'object' ? rawStats : {};
  const upcoming = Array.isArray(rawUpcoming) ? rawUpcoming : [];
  const overdue = Array.isArray(rawOverdue) ? rawOverdue : [];
  const sales = Array.isArray(rawSales) ? rawSales : [];
  const customers = Array.isArray(rawCustomers) ? rawCustomers : [];

  const totalSalesAmt = sales.reduce((s, x) => s + Number(x.total || 0), 0);
  const totalPurchaseAmt = purchaseOrders.reduce((s, x) => s + Number(x.totalAmount || 0), 0);
  const totalPendingAll = customers.reduce((s, c) => s + Number(c.totalPending || 0), 0);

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

  const lowStockItems = items
    .filter((i) => i.stock <= i.reorderLevel)
    .map((i) => ({
      ...i,
      stockStatus: i.stock === 0 ? 'Out of Stock' : 'Low Stock',
    }));

  return (
    <div>
      <PageHeader
        title="Nathan & Co — Executive Dashboard"
        breadcrumb={['Dashboard']}
        actions={
          <>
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
              className="btn btn-outline"
              onClick={() => navigate('/items/list')}
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>Manage Items</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/sales/pos')}
            >
              <FontAwesomeIcon icon={faCashRegister} />
              <span>Open POS Billing</span>
            </button>
          </>
        }
      />

      <div className="stats-grid">
        <StatCard
          icon={faIndianRupeeSign}
          title="Counter & POS Sales"
          value={formatCurrency(totalSalesAmt)}
          trend={`${sales.length} recorded sales`}
          trendType="up"
          color="var(--primary)"
          bg="var(--primary-soft)"
        />
        <StatCard
          icon={faCartShopping}
          title="Purchase Orders"
          value={formatCurrency(totalPurchaseAmt)}
          trend={`${purchaseOrders.length} active POs`}
          trendType="neutral"
          color="var(--info)"
          bg="var(--info-soft)"
        />
        <StatCard
          icon={faHandHoldingDollar}
          title="EMI Collected"
          value={formatCurrency(stats?.paid?.amount || 0)}
          trend={`Pending ${formatCurrency(totalPendingAll)}`}
          trendType="up"
          color="var(--success)"
          bg="var(--success-soft)"
        />
        <StatCard
          icon={faBell}
          title="EMI Due / Upcoming"
          value={`${(stats?.today?.count || 0) + (stats?.upcoming?.count || 0)} EMIs`}
          trend={`${stats?.overdue?.count || 0} overdue`}
          trendType={(stats?.overdue?.count || 0) > 0 ? 'down' : 'neutral'}
          color="var(--warning)"
          bg="var(--warning-soft)"
        />
        <StatCard
          icon={faTriangleExclamation}
          title="Low Stock SKUs"
          value={`${lowStockItems.length} SKUs`}
          trend={`${items.length} total catalog items`}
          trendType={lowStockItems.length > 0 ? 'down' : 'up'}
          color="var(--danger)"
          bg="var(--danger-soft)"
        />
      </div>

      {/* Chart + EMI Alerts */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Sales vs Purchase Trend</h3>
              <p className="card-subtitle">Monthly showroom performance (in ₹)</p>
            </div>
          </div>
          <div className="card-body" style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={salesPurchaseChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" tickFormatter={(v) => `${Math.round(v / 100000)}L`} />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Legend />
                <Bar dataKey="sales" name="Sales" fill="#C81E2E" radius={[6, 6, 0, 0]} />
                <Line type="monotone" dataKey="purchase" name="Purchase" stroke="#0EA5E9" strokeWidth={3} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Live EMI Due &amp; Upcoming Alerts</h3>
              <p className="card-subtitle">Real-time installments from PostgreSQL</p>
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
              paginated={false}
              columns={[
                { key: 'customer', label: 'Customer' },
                { key: 'product', label: 'Product' },
                { key: 'dueDate', label: 'Due Date', type: 'date' },
                { key: 'totalDue', label: 'EMI Amt', type: 'currency', align: 'right' },
                { key: 'status', label: 'Status', type: 'status' },
              ]}
              data={emiAlerts}
              onRowClick={(row) => row.customerId && navigate(`/customers/${row.customerId}`)}
            />
          </div>
        </div>
      </div>

      {/* Low Stock Items */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Low Stock &amp; Reorder Alerts</h3>
            <p className="card-subtitle">Items at or below reorder threshold</p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => navigate('/stock/alerts')}
          >
            View Stock Alerts
          </button>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          <DataTable
            searchable={false}
            paginated={false}
            columns={[
              { key: 'code', label: 'SKU' },
              { key: 'name', label: 'Item Name' },
              { key: 'category', label: 'Category' },
              { key: 'stock', label: 'In Stock', align: 'right' },
              { key: 'reorderLevel', label: 'Reorder Level', align: 'right' },
              { key: 'stockStatus', label: 'Status', type: 'status' },
            ]}
            data={lowStockItems}
          />
        </div>
      </div>
    </div>
  );
}
