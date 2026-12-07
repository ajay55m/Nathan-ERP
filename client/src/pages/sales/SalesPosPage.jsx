import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faPlus,
  faMinus,
  faTrash,
  faFileInvoiceDollar,
  faPrint,
  faCouch,
  faTv,
} from '@fortawesome/free-solid-svg-icons';
import { PageHeader, Modal, FormSelect, FormInput } from '../../components';
import { useItems } from '../../context/ItemsContext';
import { useCustomers } from '../../context/CustomerContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, todayISO } from '../../utils/formatters';
import api from '../../api/axios';

export default function SalesPosPage() {
  const toast = useToast();
  const { items, refreshItems } = useItems();
  const { customers } = useCustomers();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedCustomerId, setSelectedCustomerId] = useState('walk-in');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [discountPct, setDiscountPct] = useState(0);
  const [cart, setCart] = useState([]);
  const [saving, setSaving] = useState(false);
  const [generatedInvoice, setGeneratedInvoice] = useState(null);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((i) => {
      if (categoryFilter !== 'All' && i.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        i.code.toLowerCase().includes(q) ||
        (i.brand || '').toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, categoryFilter]);

  const addToCart = (item) => {
    if (item.stock <= 0) {
      toast.error(`${item.name} is currently out of stock!`);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev.map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0)
    );
  };

  const removeLine = (id) => setCart((prev) => prev.filter((c) => c.id !== id));

  const summary = useMemo(() => {
    let gross = 0;
    let gstAmount = 0;
    cart.forEach((item) => {
      const lineGross = item.sellingPrice * item.qty;
      const base = lineGross / (1 + item.gst / 100);
      gross += lineGross;
      gstAmount += lineGross - base;
    });
    const discountAmount = (gross * (Number(discountPct) || 0)) / 100;
    const netTotal = Math.max(0, gross - discountAmount);
    const taxableBase = Math.max(0, netTotal - gstAmount);
    return {
      gross: Math.round(gross),
      taxableBase: Math.round(taxableBase),
      gstAmount: Math.round(gstAmount),
      discountAmount: Math.round(discountAmount),
      netTotal: Math.round(netTotal),
    };
  }, [cart, discountPct]);

  const selectedCustomer = customers.find((c) => String(c.id) === String(selectedCustomerId));

  const handleGenerateInvoice = async () => {
    if (!cart.length) {
      toast.error('Add at least one item to the cart');
      return;
    }
    setSaving(true);
    const suffix = Math.floor(100 + Math.random() * 899);
    const invoiceNo = `INV-2026-${suffix}`;
    const saleNo = `SAL-2026-${suffix}`;
    const customerName = selectedCustomer?.name || 'Walk-in Customer';
    const customerPhone = selectedCustomer?.mobile || selectedCustomer?.phone || '-';

    try {
      await api.post('/erp/sales', {
        saleNo,
        invoiceNo,
        date: todayISO(),
        customerId: selectedCustomer?.id || null,
        customerName,
        customerMobile: customerPhone,
        itemsSummary: cart.map((c) => `${c.name} (x${c.qty})`).join(' + '),
        qty: cart.reduce((s, c) => s + c.qty, 0),
        paymentMode,
        subtotal: summary.taxableBase,
        gstAmount: summary.gstAmount,
        discountAmount: summary.discountAmount,
        total: summary.netTotal,
        status: paymentMode === 'EMI Finance' ? 'Partial' : 'Paid',
        items: cart.map((c) => ({ itemId: c.id, name: c.name, qty: c.qty, rate: c.sellingPrice })),
      });
      await refreshItems();
      setGeneratedInvoice({
        invoiceNo,
        date: todayISO(),
        customer: customerName,
        phone: customerPhone,
        address: selectedCustomer?.address || 'Showroom Counter',
        paymentMode,
        items: cart,
        ...summary,
      });
      setCart([]);
      toast.success(`Invoice ${invoiceNo} saved to database!`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save POS sale');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="New Sale / POS Billing"
        breadcrumb={[{ label: 'Sales & POS', path: '/sales/list' }, 'POS Billing']}
      />

      <div className="pos-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-header">
              <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  style={{
                    position: 'absolute',
                    left: 11,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: 34 }}
                  placeholder="Filter by item name, SKU, or brand..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select
                className="form-control"
                style={{ maxWidth: 180 }}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="Furniture">Furniture</option>
                <option value="Electronics">Electronics</option>
                <option value="Smart Gadgets">Smart Gadgets</option>
              </select>
            </div>
            <div className="card-body">
              <div className="pos-product-grid">
                {filteredCatalog.map((item) => (
                  <div
                    key={item.id}
                    className="pos-product-card"
                    onClick={() => addToCart(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && addToCart(item)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-primary" style={{ fontSize: 10.5 }}>
                        <FontAwesomeIcon icon={item.category === 'Furniture' ? faCouch : faTv} />
                        {item.subCategory || item.category}
                      </span>
                      <span style={{ fontSize: 11, color: item.stock <= 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
                        Qty: {item.stock}
                      </span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 13, lineHeight: 1.3 }}>{item.name}</div>
                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: 'var(--primary)' }}>{formatCurrency(item.sellingPrice)}</strong>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>GST {item.gst}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Billing Cart ({cart.length} items)</h3>
              {cart.length > 0 && (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setCart([])}>
                  Clear Cart
                </button>
              )}
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th style={{ width: 120, textAlign: 'center' }}>Qty</th>
                    <th style={{ textAlign: 'right' }}>Rate</th>
                    <th style={{ textAlign: 'center' }}>GST</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                    <th style={{ width: 46 }} />
                  </tr>
                </thead>
                <tbody>
                  {cart.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                        Cart is empty. Click a product above to add to bill.
                      </td>
                    </tr>
                  ) : (
                    cart.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{c.name}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{c.code}</div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <button type="button" className="btn-icon" onClick={() => updateQty(c.id, -1)}>
                              <FontAwesomeIcon icon={faMinus} />
                            </button>
                            <strong style={{ minWidth: 20 }}>{c.qty}</strong>
                            <button type="button" className="btn-icon" onClick={() => updateQty(c.id, 1)}>
                              <FontAwesomeIcon icon={faPlus} />
                            </button>
                          </div>
                        </td>
                        <td style={{ textAlign: 'right' }}>{formatCurrency(c.sellingPrice)}</td>
                        <td style={{ textAlign: 'center' }}>{c.gst}%</td>
                        <td style={{ textAlign: 'right', fontWeight: 600 }}>
                          {formatCurrency(c.sellingPrice * c.qty)}
                        </td>
                        <td>
                          <button type="button" className="btn-icon delete" onClick={() => removeLine(c.id)}>
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card" style={{ position: 'sticky', top: 82 }}>
          <div className="card-header">
            <h3 className="card-title">Checkout &amp; Payment</h3>
          </div>
          <div className="card-body">
            <FormSelect
              label="Customer"
              name="customer"
              required
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              options={[
                { value: 'walk-in', label: 'Walk-in Counter Customer' },
                ...customers.map((c) => ({
                  value: String(c.id),
                  label: `${c.name} (${c.mobile || c.phone})`,
                })),
              ]}
            />

            <div className="grid-form-2">
              <FormSelect
                label="Payment Mode"
                name="paymentMode"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                options={['UPI', 'Cash', 'Card', 'Bank NEFT', 'EMI Finance']}
              />
              <FormInput
                label="Extra Discount (%)"
                name="discountPct"
                type="number"
                min={0}
                max={50}
                value={discountPct}
                onChange={(e) => setDiscountPct(e.target.value)}
              />
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border)',
                paddingTop: 14,
                marginTop: 6,
                display: 'flex',
                flexDirection: 'column',
                gap: 9,
                fontSize: 13.5,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Taxable Value</span>
                <span>{formatCurrency(summary.taxableBase)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Total GST (CGST + SGST)</span>
                <span>{formatCurrency(summary.gstAmount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Discount ({discountPct || 0}%)</span>
                <span style={{ color: 'var(--success)' }}>-{formatCurrency(summary.discountAmount)}</span>
              </div>
              <div
                style={{
                  borderTop: '1px dashed var(--border)',
                  paddingTop: 10,
                  marginTop: 4,
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                <span>Payable Total</span>
                <span style={{ color: 'var(--primary)' }}>{formatCurrency(summary.netTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 16px', marginTop: 18, fontSize: 15 }}
              onClick={handleGenerateInvoice}
            >
              <FontAwesomeIcon icon={faFileInvoiceDollar} />
              <span>{saving ? 'Saving Bill...' : 'Generate & Save Invoice'}</span>
            </button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={Boolean(generatedInvoice)}
        title={`Tax Invoice — ${generatedInvoice?.invoiceNo}`}
        size="lg"
        onClose={() => setGeneratedInvoice(null)}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setGeneratedInvoice(null)}>
              Close
            </button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <FontAwesomeIcon icon={faPrint} />
              <span>Print Invoice</span>
            </button>
          </>
        }
      >
        {generatedInvoice && (
          <div className="invoice-paper">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
              <div>
                <h2 style={{ margin: 0, color: '#C81E2E' }}>Nathan &amp; Co — Nathan Agencies</h2>
                <div style={{ fontSize: 12.5, color: '#64748B' }}>
                  Mobile • Home Appliances • GP Furnitures | Salem, Tamil Nadu
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{generatedInvoice.invoiceNo}</div>
                <div style={{ fontSize: 12.5, color: '#64748B' }}>Date: {generatedInvoice.date}</div>
                <div style={{ fontSize: 12.5 }}>
                  Mode: <strong>{generatedInvoice.paymentMode}</strong>
                </div>
              </div>
            </div>

            <div style={{ padding: 12, background: '#F8FAFC', borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
              <strong>Billed To:</strong> {generatedInvoice.customer} ({generatedInvoice.phone})<br />
              <span style={{ color: '#64748B' }}>{generatedInvoice.address}</span>
            </div>

            <table className="data-table" style={{ border: '1px solid #E2E8F0' }}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th style={{ textAlign: 'center' }}>Qty</th>
                  <th style={{ textAlign: 'right' }}>Rate</th>
                  <th style={{ textAlign: 'center' }}>GST</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {generatedInvoice.items.map((it) => (
                  <tr key={it.id}>
                    <td>{it.name}</td>
                    <td style={{ textAlign: 'center' }}>{it.qty}</td>
                    <td style={{ textAlign: 'right' }}>{formatCurrency(it.sellingPrice)}</td>
                    <td style={{ textAlign: 'center' }}>{it.gst}%</td>
                    <td style={{ textAlign: 'right' }}>{formatCurrency(it.sellingPrice * it.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: 16, textAlign: 'right', fontSize: 14 }}>
              <div>Taxable Value: {formatCurrency(generatedInvoice.taxableBase)}</div>
              <div>GST Total: {formatCurrency(generatedInvoice.gstAmount)}</div>
              <div>Discount: -{formatCurrency(generatedInvoice.discountAmount)}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#C81E2E', marginTop: 6 }}>
                Grand Total: {formatCurrency(generatedInvoice.netTotal)}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
