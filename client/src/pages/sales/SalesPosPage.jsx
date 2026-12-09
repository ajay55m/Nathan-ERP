import { useEffect, useMemo, useRef, useState } from 'react';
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
  faUser,
  faXmark,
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
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false);
  const customerPickerRef = useRef(null);
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [discountPct, setDiscountPct] = useState(0);
  const [cart, setCart] = useState([]);
  const [saving, setSaving] = useState(false);
  const [generatedInvoice, setGeneratedInvoice] = useState(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (customerPickerRef.current && !customerPickerRef.current.contains(e.target)) {
        setCustomerDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category).filter(Boolean))).sort();
    return ['All', ...unique];
  }, [items]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((i) => {
      if (categoryFilter !== 'All' && i.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        (i.name || '').toLowerCase().includes(q) ||
        (i.code || '').toLowerCase().includes(q) ||
        (i.brand || '').toLowerCase().includes(q) ||
        (i.barcode || '').toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, categoryFilter]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers.slice(0, 25);
    return customers
      .filter((c) => {
        const name = (c.name || '').toLowerCase();
        const mobile = String(c.mobile || c.phone || '').toLowerCase();
        const code = (c.code || '').toLowerCase();
        return name.includes(q) || mobile.includes(q) || code.includes(q);
      })
      .slice(0, 25);
  }, [customers, customerSearch]);

  const addToCart = (item) => {
    if (item.stock <= 0) {
      toast.error(`${item.name} is currently out of stock!`);
      return;
    }
    const existing = cart.find((c) => String(c.id) === String(item.id));
    if (existing && existing.qty >= item.stock) {
      toast.error(`Only ${item.stock} unit(s) of ${item.name} available in stock`);
      return;
    }
    setCart((prev) => {
      const found = prev.find((c) => String(c.id) === String(item.id));
      if (found) {
        return prev.map((c) => (String(c.id) === String(item.id) ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    if (delta > 0) {
      const line = cart.find((c) => String(c.id) === String(id));
      if (line && line.qty + delta > line.stock) {
        toast.error(`Only ${line.stock} unit(s) available in stock`);
        return;
      }
    }
    setCart((prev) =>
      prev
        .map((c) => (String(c.id) === String(id) ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const removeLine = (id) => setCart((prev) => prev.filter((c) => String(c.id) !== String(id)));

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
                  placeholder="Filter by item name, SKU, brand, or barcode..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select
                className="form-control"
                style={{ maxWidth: 190 }}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="card-body">
              <div className="pos-product-grid">
                {filteredCatalog.length === 0 ? (
                  <div
                    style={{
                      gridColumn: '1 / -1',
                      textAlign: 'center',
                      padding: 28,
                      color: 'var(--text-muted)',
                    }}
                  >
                    No products match your search or category filter.
                  </div>
                ) : (
                  filteredCatalog.map((item) => (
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
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {item.brand ? `${item.brand} • ` : ''}
                        {item.code}
                      </div>
                      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ color: 'var(--primary)' }}>{formatCurrency(item.sellingPrice)}</strong>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>GST {item.gst}%</span>
                      </div>
                    </div>
                  ))
                )}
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
            <div className="form-group" ref={customerPickerRef}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6,
                }}
              >
                <label className="form-label" htmlFor="pos-customer-search" style={{ margin: 0 }}>
                  Customer<span className="required-star">*</span>
                </label>
                <button
                  type="button"
                  className={`btn btn-sm ${selectedCustomerId === 'walk-in' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '3px 10px', fontSize: 11.5 }}
                  onClick={() => {
                    setSelectedCustomerId('walk-in');
                    setCustomerSearch('');
                    setCustomerDropdownOpen(false);
                  }}
                >
                  <FontAwesomeIcon icon={faUser} />
                  <span>Walk-in</span>
                </button>
              </div>

              <div className="dropdown-wrapper">
                <div style={{ position: 'relative' }}>
                  <FontAwesomeIcon
                    icon={faMagnifyingGlass}
                    style={{
                      position: 'absolute',
                      left: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                      fontSize: 12.5,
                    }}
                  />
                  <input
                    id="pos-customer-search"
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: 30, paddingRight: customerSearch ? 30 : 12 }}
                    placeholder="Quick search customer name or mobile..."
                    value={customerSearch}
                    onFocus={() => setCustomerDropdownOpen(true)}
                    onChange={(e) => {
                      setCustomerSearch(e.target.value);
                      setCustomerDropdownOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setCustomerDropdownOpen(false);
                      } else if (e.key === 'Enter' && filteredCustomers.length > 0) {
                        e.preventDefault();
                        const top = filteredCustomers[0];
                        setSelectedCustomerId(String(top.id));
                        setCustomerSearch('');
                        setCustomerDropdownOpen(false);
                      }
                    }}
                  />
                  {customerSearch && (
                    <button
                      type="button"
                      aria-label="Clear customer search"
                      onClick={() => setCustomerSearch('')}
                      style={{
                        position: 'absolute',
                        right: 8,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: 4,
                      }}
                    >
                      <FontAwesomeIcon icon={faXmark} />
                    </button>
                  )}
                </div>

                {customerDropdownOpen && (
                  <div className="search-results-dropdown">
                    <div
                      className="search-result-item"
                      onClick={() => {
                        setSelectedCustomerId('walk-in');
                        setCustomerSearch('');
                        setCustomerDropdownOpen(false);
                      }}
                      style={{
                        fontWeight: selectedCustomerId === 'walk-in' ? 700 : 500,
                        borderBottom: '1px solid var(--border)',
                        marginBottom: 4,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13 }}>Walk-in Counter Customer</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          Instant counter sale without profile
                        </div>
                      </div>
                      {selectedCustomerId === 'walk-in' && (
                        <span className="badge badge-primary">Selected</span>
                      )}
                    </div>

                    {filteredCustomers.length === 0 ? (
                      <div style={{ padding: '10px 12px', fontSize: 12.5, color: 'var(--text-muted)' }}>
                        No customers match &ldquo;{customerSearch}&rdquo;.
                      </div>
                    ) : (
                      filteredCustomers.map((c) => {
                        const isSelected = String(selectedCustomerId) === String(c.id);
                        return (
                          <div
                            key={c.id}
                            className="search-result-item"
                            onClick={() => {
                              setSelectedCustomerId(String(c.id));
                              setCustomerSearch('');
                              setCustomerDropdownOpen(false);
                            }}
                            style={{
                              background: isSelected ? 'var(--table-hover)' : undefined,
                            }}
                          >
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 600 }}>{c.name}</div>
                              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                                {c.mobile || c.phone || '-'}
                                {c.city ? ` • ${c.city}` : ''}
                              </div>
                            </div>
                            {isSelected && <span className="badge badge-success">Active</span>}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <div
                style={{
                  marginTop: 8,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12.5,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {selectedCustomer ? selectedCustomer.name : 'Walk-in Counter Customer'}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {selectedCustomer
                      ? `${selectedCustomer.mobile || selectedCustomer.phone || '-'}${selectedCustomer.city ? ` • ${selectedCustomer.city}` : ''}`
                      : 'Counter Billing (No customer profile)'}
                  </div>
                </div>
                {selectedCustomer && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ padding: '2px 8px', fontSize: 11 }}
                    onClick={() => setSelectedCustomerId('walk-in')}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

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
