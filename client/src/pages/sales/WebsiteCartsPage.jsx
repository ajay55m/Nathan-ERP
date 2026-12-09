import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCartShopping,
  faRotate,
  faBagShopping,
  faBoxesStacked,
  faAddressBook,
  faArrowRightArrowLeft,
  faTruckFast,
  faCheck,
  faIndianRupeeSign,
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import {
  PageHeader,
  DataTable,
  Modal,
  Tabs,
  FormInput,
  StatCard,
} from '../../components';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

const fmtINR = (v) =>
  `₹${Number(v || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export default function WebsiteCartsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  const validTabs = ['carts', 'orders', 'catalog', 'leads'];
  const [activeTab, setActiveTab] = useState(
    paramTab && validTabs.includes(paramTab) ? paramTab : 'carts'
  );

  useEffect(() => {
    if (paramTab && validTabs.includes(paramTab) && paramTab !== activeTab) {
      setActiveTab(paramTab);
    }
  }, [paramTab]);
  const [actionModal, setActionModal] = useState(null); // { mode: 'remind'|'convert', cart }
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');

  const { data: overview, isLoading } = useQuery({
    queryKey: ['website-admin-overview'],
    queryFn: async () => (await api.get('/website/admin/overview')).data,
    refetchInterval: 15000,
  });

  const { data: catalog = [] } = useQuery({
    queryKey: ['website-catalog'],
    queryFn: async () => (await api.get('/website/catalog')).data,
  });

  const syncCatalogMutation = useMutation({
    mutationFn: async () => (await api.post('/website/admin/sync-catalog', {})).data,
    onSuccess: (res) => {
      toast.success(
        `Catalog synced: ${res.created || 0} created, ${res.updated || 0} updated`
      );
      queryClient.invalidateQueries({ queryKey: ['website-admin-overview'] });
      queryClient.invalidateQueries({ queryKey: ['website-catalog'] });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.error || 'Failed to sync website catalog'),
  });

  const cartActionMutation = useMutation({
    mutationFn: async ({ mode, cartId, name, mobile }) => {
      if (mode === 'remind') {
        return (
          await api.post(`/website/admin/carts/${cartId}/remind`, { mobile })
        ).data;
      }
      return (
        await api.post(`/website/admin/carts/${cartId}/convert`, {
          customerName: name,
          mobile,
        })
      ).data;
    },
    onSuccess: (_res, vars) => {
      toast.success(
        vars.mode === 'remind'
          ? 'WhatsApp cart reminder sent!'
          : 'Cart converted to ERP Sale Order!'
      );
      setActionModal(null);
      queryClient.invalidateQueries({ queryKey: ['website-admin-overview'] });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.error || 'Cart action failed'),
  });

  const orderStatusMutation = useMutation({
    mutationFn: async ({ id, status }) =>
      (await api.patch(`/website/admin/orders/${id}`, { status })).data,
    onSuccess: (_res, vars) => {
      toast.success(`Order updated to ${vars.status}`);
      queryClient.invalidateQueries({ queryKey: ['website-admin-overview'] });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.error || 'Failed to update order status'),
  });

  const leadStatusMutation = useMutation({
    mutationFn: async ({ id, status }) =>
      (await api.patch(`/website/admin/leads/${id}`, { status })).data,
    onSuccess: (_res, vars) => {
      toast.success(`Lead marked ${vars.status}`);
      queryClient.invalidateQueries({ queryKey: ['website-admin-overview'] });
    },
    onError: (err) =>
      toast.error(err?.response?.data?.error || 'Failed to update lead'),
  });

  const summary = overview?.summary || {};
  const carts = overview?.carts || [];
  const orders = overview?.orders || [];
  const leads = overview?.leads || [];

  const openCartModal = (mode, cart) => {
    setCustomerName(cart.customerName || 'Website Customer');
    setCustomerMobile(cart.customerMobile || '');
    setActionModal({ mode, cart });
  };

  const cartRows = carts.map((c) => {
    const itemsArr = Array.isArray(c.items) ? c.items : [];
    const itemsText = itemsArr
      .map((i) => `${i.name} (x${i.quantity})`)
      .join(', ');
    return {
      ...c,
      customerDisplay: c.customerName || 'Anonymous Shopper',
      mobileDisplay: c.customerMobile || 'Not captured',
      itemsSummary: itemsText || 'Empty cart',
      totalDisplay: fmtINR(c.total),
      updatedDisplay: c.updatedAt
        ? new Date(c.updatedAt).toLocaleString('en-IN')
        : '-',
    };
  });

  const orderRows = orders.map((o) => {
    const itemsArr = Array.isArray(o.items) ? o.items : [];
    return {
      ...o,
      customerDisplay: `${o.customerName} (${o.customerMobile})`,
      locationDisplay: [o.town, o.pincode].filter(Boolean).join(' - '),
      itemsSummary:
        itemsArr.map((i) => `${i.name} x${i.qty || i.quantity || 1}`).join(', ') ||
        '-',
      totalDisplay: fmtINR(o.total),
      createdDisplay: o.createdAt
        ? new Date(o.createdAt).toLocaleString('en-IN')
        : '-',
    };
  });

  const catalogRows = catalog.map((item) => ({
    ...item,
    mrpDisplay: fmtINR(item.mrp),
    sellingDisplay: fmtINR(item.sellingPrice),
    stockStatus: item.stock > 0 ? 'In Stock' : 'Out of Stock',
  }));

  const leadRows = leads.map((l) => ({
    ...l,
    contactDisplay: `${l.name}${l.shopName ? ` / ${l.shopName}` : ''}`,
    createdDisplay: l.createdAt
      ? new Date(l.createdAt).toLocaleString('en-IN')
      : '-',
  }));

  return (
    <div className="page-container">
      <PageHeader
        title="Website Carts & Online Storefront"
        subtitle="Live shopping carts, online checkout orders, catalog stock sync & wholesale leads from nathanagencies.in"
        breadcrumb={[{ label: 'Sales & POS', path: '/sales/pos' }, 'Website Carts']}
        actions={
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                queryClient.invalidateQueries({
                  queryKey: ['website-admin-overview'],
                })
              }
            >
              <FontAwesomeIcon icon={faRotate} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={syncCatalogMutation.isPending}
              onClick={() => syncCatalogMutation.mutate()}
            >
              <FontAwesomeIcon icon={faBoxesStacked} />
              <span>
                {syncCatalogMutation.isPending
                  ? 'Syncing Catalog...'
                  : 'Sync Website Catalog to ERP'}
              </span>
            </button>
          </div>
        }
      />

      <div className="kpi-grid" style={{ marginBottom: 20 }}>
        <StatCard
          label="Active Website Carts"
          value={summary.activeCartsCount ?? 0}
          sub={`Cart value: ${fmtINR(summary.activeCartsValue)}`}
          icon={faCartShopping}
        />
        <StatCard
          label="Website Orders"
          value={summary.ordersCount ?? 0}
          sub={`${summary.pendingOrdersCount ?? 0} pending dispatch`}
          icon={faBagShopping}
        />
        <StatCard
          label="Website Revenue"
          value={fmtINR(summary.websiteRevenue)}
          sub="Synced to ERP SaleOrders"
          icon={faIndianRupeeSign}
        />
        <StatCard
          label="Contact & Dealer Leads"
          value={`${summary.newLeadsCount ?? 0} / ${leads.length}`}
          sub="New / Total enquiries"
          icon={faAddressBook}
        />
      </div>

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'carts', label: `Live Carts (${carts.length})` },
          { id: 'orders', label: `Website Orders (${orders.length})` },
          { id: 'catalog', label: `Synced Catalog SKUs (${catalog.length})` },
          { id: 'leads', label: `Website Leads (${leads.length})` },
        ]}
      />

      {activeTab === 'carts' && (
        <div style={{ marginTop: 16 }}>
          <DataTable
            loading={isLoading}
            columns={[
              { key: 'sessionId', label: 'Session ID' },
              { key: 'customerDisplay', label: 'Customer' },
              { key: 'mobileDisplay', label: 'Mobile' },
              { key: 'itemsSummary', label: 'Cart Items' },
              { key: 'itemCount', label: 'Qty' },
              { key: 'totalDisplay', label: 'Cart Total' },
              { key: 'status', label: 'Status', type: 'status' },
              { key: 'updatedDisplay', label: 'Last Activity' },
              {
                key: 'actions',
                label: 'Actions',
                render: (_v, row) =>
                  row.status === 'ACTIVE' && row.itemCount > 0 ? (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() => openCartModal('remind', row)}
                      >
                        <FontAwesomeIcon
                          icon={faWhatsapp}
                          style={{ color: '#25D366' }}
                        />
                        <span>Remind</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() => openCartModal('convert', row)}
                      >
                        <FontAwesomeIcon icon={faArrowRightArrowLeft} />
                        <span>Convert Order</span>
                      </button>
                    </div>
                  ) : (
                    <span style={{ color: '#64748b', fontSize: 12 }}>
                      {row.orderId ? `Order ${row.orderId}` : 'Closed'}
                    </span>
                  ),
              },
            ]}
            data={cartRows}
          />
        </div>
      )}

      {activeTab === 'orders' && (
        <div style={{ marginTop: 16 }}>
          <DataTable
            loading={isLoading}
            columns={[
              { key: 'orderNo', label: 'Order No' },
              { key: 'customerDisplay', label: 'Customer' },
              { key: 'locationDisplay', label: 'Delivery Area' },
              { key: 'itemsSummary', label: 'Items' },
              { key: 'paymentMode', label: 'Payment' },
              { key: 'totalDisplay', label: 'Total' },
              { key: 'status', label: 'Status', type: 'status' },
              { key: 'createdDisplay', label: 'Placed On' },
              {
                key: 'actions',
                label: 'Workflow',
                render: (_v, row) => (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {row.status === 'PENDING' && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() =>
                          orderStatusMutation.mutate({
                            id: row.id,
                            status: 'CONFIRMED',
                          })
                        }
                      >
                        <FontAwesomeIcon icon={faCheck} />
                        <span>Confirm</span>
                      </button>
                    )}
                    {(row.status === 'PENDING' || row.status === 'CONFIRMED') && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() =>
                          orderStatusMutation.mutate({
                            id: row.id,
                            status: 'DISPATCHED',
                          })
                        }
                      >
                        <FontAwesomeIcon icon={faTruckFast} />
                        <span>Dispatch</span>
                      </button>
                    )}
                    {row.status === 'DISPATCHED' && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() =>
                          orderStatusMutation.mutate({
                            id: row.id,
                            status: 'DELIVERED',
                          })
                        }
                      >
                        <FontAwesomeIcon icon={faCheck} />
                        <span>Delivered</span>
                      </button>
                    )}
                  </div>
                ),
              },
            ]}
            data={orderRows}
          />
        </div>
      )}

      {activeTab === 'catalog' && (
        <div style={{ marginTop: 16 }}>
          <DataTable
            columns={[
              { key: 'code', label: 'ERP SKU Code' },
              { key: 'name', label: 'Product Name' },
              { key: 'brand', label: 'Brand' },
              { key: 'category', label: 'Category' },
              { key: 'mrpDisplay', label: 'MRP' },
              { key: 'sellingDisplay', label: 'Website Price' },
              { key: 'stock', label: 'ERP Stock' },
              { key: 'stockStatus', label: 'Availability', type: 'status' },
            ]}
            data={catalogRows}
          />
        </div>
      )}

      {activeTab === 'leads' && (
        <div style={{ marginTop: 16 }}>
          <DataTable
            columns={[
              { key: 'leadNo', label: 'Ref No' },
              { key: 'type', label: 'Type' },
              { key: 'contactDisplay', label: 'Contact / Shop' },
              { key: 'phone', label: 'Mobile' },
              { key: 'city', label: 'City' },
              { key: 'topicOrType', label: 'Topic / Business' },
              { key: 'message', label: 'Message' },
              { key: 'status', label: 'Status', type: 'status' },
              { key: 'createdDisplay', label: 'Submitted' },
              {
                key: 'actions',
                label: 'Actions',
                render: (_v, row) =>
                  row.status === 'NEW' ? (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                      onClick={() =>
                        leadStatusMutation.mutate({
                          id: row.id,
                          status: 'CONTACTED',
                        })
                      }
                    >
                      Mark Contacted
                    </button>
                  ) : null,
              },
            ]}
            data={leadRows}
          />
        </div>
      )}

      {actionModal && (
        <Modal
          isOpen={!!actionModal}
          onClose={() => setActionModal(null)}
          title={
            actionModal.mode === 'remind'
              ? 'Send WhatsApp Cart Recovery'
              : 'Convert Website Cart to ERP Sale Order'
          }
        >
          <div style={{ display: 'grid', gap: 14 }}>
            {actionModal.mode === 'convert' && (
              <FormInput
                label="Customer Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer full name"
              />
            )}
            <FormInput
              label="Customer 10-digit WhatsApp / Mobile"
              value={customerMobile}
              onChange={(e) =>
                setCustomerMobile(e.target.value.replace(/\D/g, '').slice(0, 10))
              }
              placeholder="e.g. 9876543210"
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setActionModal(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={cartActionMutation.isPending}
                onClick={() =>
                  cartActionMutation.mutate({
                    mode: actionModal.mode,
                    cartId: actionModal.cart.id,
                    name: customerName,
                    mobile: customerMobile,
                  })
                }
              >
                {cartActionMutation.isPending
                  ? 'Processing...'
                  : actionModal.mode === 'remind'
                  ? 'Send WhatsApp Reminder'
                  : 'Create ERP Sale Order'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
