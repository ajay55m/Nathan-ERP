import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faCouch,
  faTruckFast,
  faCheck,
  faPaperPlane,
} from '@fortawesome/free-solid-svg-icons';
import {
  PageHeader,
  DataTable,
  Modal,
  Tabs,
  FormInput,
  FormSelect,
  FormDate,
  StatCard,
} from '../../components';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, todayISO } from '../../utils/formatters';
import api from '../../api/axios';

const STORAGE_KEY = 'nathan_furniture_orders_v1';

const SEED_FURNITURE_ORDERS = [
  {
    id: 'fo-1',
    orderNo: 'FUR-CUST-201',
    customer: 'Karthik Raja',
    mobile: '9842155678',
    item: 'Custom 3+1+1 Teakwood Sofa Set',
    specs: 'Burma Teak • Wine Velvet Cushion',
    deliveryDate: '2026-12-14',
    total: 52000,
    advance: 20000,
    status: 'In Workshop',
  },
  {
    id: 'fo-2',
    orderNo: 'FUR-CUST-202',
    customer: 'Meenakshi Sundaram',
    mobile: '9443122334',
    item: '6-Seater Dining Table + Chairs',
    specs: 'Sheesham Walnut Polish • Glass Top',
    deliveryDate: '2026-12-11',
    total: 38500,
    advance: 15000,
    status: 'Ready',
  },
  {
    id: 'fo-3',
    orderNo: 'FUR-CUST-203',
    customer: 'Aravind Kumar',
    mobile: '9789044112',
    item: 'Hydraulic King Cot + 2 Side Tables',
    specs: 'Natural Teak Matte • Storage Box',
    deliveryDate: '2026-12-10',
    total: 46000,
    advance: 25000,
    status: 'Ready',
  },
  {
    id: 'fo-4',
    orderNo: 'FUR-CUST-204',
    customer: 'Priya Dharshini',
    mobile: '6382564062',
    item: '4-Door Sliding Wardrobe with Mirror',
    specs: 'GP Ivory & Walnut Laminate',
    deliveryDate: '2026-12-08',
    total: 41000,
    advance: 41000,
    status: 'Delivered',
  },
];

export default function FurnitureOrdersPage({ defaultTab = 'custom' }) {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : SEED_FURNITURE_ORDERS;
    } catch {
      return SEED_FURNITURE_ORDERS;
    }
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    customer: '',
    mobile: '',
    item: '',
    specs: '',
    deliveryDate: todayISO(),
    total: '',
    advance: '',
    status: 'In Workshop',
  });

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage quota errors
    }
  }, [orders]);

  const customList = orders.filter((o) => o.status === 'In Workshop' || o.status === 'Polishing');
  const readyList = orders.filter((o) => o.status === 'Ready');
  const deliveredList = orders.filter((o) => o.status === 'Delivered');

  const visibleRows =
    activeTab === 'custom'
      ? customList
      : activeTab === 'ready'
        ? readyList
        : activeTab === 'delivered'
          ? deliveredList
          : orders;

  const rowsWithBalance = visibleRows.map((o) => ({
    ...o,
    balance: Math.max(0, Number(o.total || 0) - Number(o.advance || 0)),
    statusDisplay: o.status === 'Ready' ? 'Approved' : o.status === 'In Workshop' ? 'Processing' : o.status,
  }));

  const updateOrderStatus = (id, nextStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: nextStatus } : o)));
    toast.success(`Order moved to ${nextStatus}`);
  };

  const notifyCustomer = async (order) => {
    const mobile = String(order.mobile || '').replace(/\D/g, '').slice(-10);
    if (!/^\d{10}$/.test(mobile)) {
      toast.error('Valid 10-digit customer mobile required');
      return;
    }
    try {
      await api.post('/whatsapp/send-template', {
        mobile,
        templateName: 'nathan_sales_delivery_update',
        params: [order.customer, order.orderNo, order.item, order.deliveryDate],
      });
      toast.success(`WhatsApp delivery update sent to ${order.customer}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not send WhatsApp update');
    }
  };

  const handleSave = () => {
    if (!form.customer.trim() || !form.item.trim()) {
      toast.error('Customer name and furniture item are required');
      return;
    }
    const created = {
      id: `fo-${Date.now()}`,
      orderNo: `FUR-CUST-${201 + orders.length}`,
      customer: form.customer.trim(),
      mobile: form.mobile.replace(/\D/g, '').slice(0, 10),
      item: form.item.trim(),
      specs: form.specs.trim() || 'Standard Finish',
      deliveryDate: form.deliveryDate,
      total: Number(form.total || 0),
      advance: Number(form.advance || 0),
      status: form.status,
    };
    setOrders((prev) => [created, ...prev]);
    setModalOpen(false);
    setForm({
      customer: '',
      mobile: '',
      item: '',
      specs: '',
      deliveryDate: todayISO(),
      total: '',
      advance: '',
      status: 'In Workshop',
    });
    toast.success(`Created furniture order ${created.orderNo}`);
  };

  return (
    <div>
      <PageHeader
        title="Furniture Orders & Delivery Desk"
        subtitle="Track made-to-order GP Furnitures, workshop polishing stages, and items ready for delivery."
        breadcrumb={[{ label: 'Furniture Orders' }, activeTab === 'ready' ? 'Ready For Delivery' : 'Custom Orders']}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <FontAwesomeIcon icon={faPlus} />
            <span>New Custom Order</span>
          </button>
        }
      />

      <div className="stats-grid">
        <StatCard
          icon={faCouch}
          title="In Workshop / Custom"
          value={customList.length}
          trend="Made-to-order jobs"
          trendType="neutral"
          color="var(--warning)"
          bg="var(--warning-soft)"
        />
        <StatCard
          icon={faTruckFast}
          title="Ready For Delivery"
          value={readyList.length}
          trend="Finished & ready to dispatch"
          trendType="up"
          color="#7C3AED"
          bg="#F3EEFF"
        />
        <StatCard
          icon={faCheck}
          title="Delivered Orders"
          value={deliveredList.length}
          trend="Completed customer deliveries"
          trendType="up"
          color="var(--success)"
          bg="var(--success-soft)"
        />
      </div>

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'custom', label: `Custom Orders (${customList.length})` },
          { id: 'ready', label: `Ready For Delivery (${readyList.length})` },
          { id: 'delivered', label: `Delivered (${deliveredList.length})` },
          { id: 'all', label: `All (${orders.length})` },
        ]}
      />

      <DataTable
        columns={[
          { key: 'orderNo', label: 'Order #' },
          { key: 'customer', label: 'Customer' },
          { key: 'mobile', label: 'Mobile' },
          { key: 'item', label: 'Furniture Item' },
          { key: 'specs', label: 'Wood / Finish' },
          { key: 'deliveryDate', label: 'Due Date', type: 'date' },
          { key: 'total', label: 'Total', type: 'currency', align: 'right' },
          { key: 'balance', label: 'Balance', type: 'currency', align: 'right' },
          { key: 'status', label: 'Stage', type: 'status' },
          {
            key: 'actions',
            label: 'Workflow',
            render: (_v, row) => (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {row.status !== 'Ready' && row.status !== 'Delivered' && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => updateOrderStatus(row.id, 'Ready')}
                  >
                    Mark Ready
                  </button>
                )}
                {row.status === 'Ready' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => updateOrderStatus(row.id, 'Delivered')}
                    >
                      Mark Delivered
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => notifyCustomer(row)}
                    >
                      <FontAwesomeIcon icon={faPaperPlane} /> Notify
                    </button>
                  </>
                )}
              </div>
            ),
          },
        ]}
        data={rowsWithBalance}
        searchPlaceholder="Search customer, order #, wood specs..."
      />

      <Modal
        isOpen={modalOpen}
        title="New Custom Furniture Order"
        size="md"
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        saveLabel="Save Order"
      >
        <div className="grid-form-2">
          <FormInput
            label="Customer Name"
            name="customer"
            required
            value={form.customer}
            onChange={(e) => setForm((p) => ({ ...p, customer: e.target.value }))}
            placeholder="e.g. Karthik Raja"
          />
          <FormInput
            label="Mobile Number"
            name="mobile"
            value={form.mobile}
            onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
            placeholder="10-digit WhatsApp number"
          />
          <FormInput
            label="Furniture Item & Size"
            name="item"
            required
            value={form.item}
            onChange={(e) => setForm((p) => ({ ...p, item: e.target.value }))}
            placeholder="e.g. L-Shape Teak Sofa"
          />
          <FormInput
            label="Wood / Polish / Fabric"
            name="specs"
            value={form.specs}
            onChange={(e) => setForm((p) => ({ ...p, specs: e.target.value }))}
            placeholder="e.g. Burma Teak • Royal Grey"
          />
          <FormDate
            label="Expected Delivery Date"
            name="deliveryDate"
            value={form.deliveryDate}
            onChange={(e) => setForm((p) => ({ ...p, deliveryDate: e.target.value }))}
          />
          <FormSelect
            label="Initial Stage"
            name="status"
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            options={['In Workshop', 'Polishing', 'Ready']}
          />
          <FormInput
            label="Total Amount (₹)"
            name="total"
            type="number"
            value={form.total}
            onChange={(e) => setForm((p) => ({ ...p, total: e.target.value }))}
          />
          <FormInput
            label="Advance Paid (₹)"
            name="advance"
            type="number"
            value={form.advance}
            onChange={(e) => setForm((p) => ({ ...p, advance: e.target.value }))}
          />
        </div>
      </Modal>
    </div>
  );
}
