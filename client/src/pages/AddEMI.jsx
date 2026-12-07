import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Smartphone, Tv, Armchair, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import { Card, CardHeader } from '../components/ui/Card';
import ProductFields from '../components/add-emi/ProductFields';
import FinanceSection from '../components/add-emi/FinanceSection';
import { DEFAULT_SCHEMES, calculateFinance } from '../components/add-emi/financeUtils';

const CATEGORIES = [
  { id: 'MOBILE', label: 'Mobile', tamil: 'மொபைல்', icon: Smartphone },
  { id: 'HOME_APPLIANCE', label: 'Home Appliances', tamil: 'வீட்டு உபயோகம்', icon: Tv },
  { id: 'FURNITURE', label: 'Furniture', tamil: 'மரச்சாமான்கள்', icon: Armchair },
];

export default function AddEMI() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [schemes, setSchemes] = useState(DEFAULT_SCHEMES);
  const [error, setError] = useState('');
  const [customerHint, setCustomerHint] = useState('');

  const [customer, setCustomer] = useState({ name: '', mobile: '', address: '' });
  const [purchase, setPurchase] = useState({
    category: 'MOBILE',
    subCategory: 'Smartphone',
    billNo: '',
    brand: '',
    modelName: '',
    serialNoImei: '',
    totalAmount: '',
    downPayment: '',
    buyingDate: new Date().toISOString().split('T')[0],
    imei2: '',
    ramStorage: '',
    color: '',
    capacity: '',
    material: '',
    dimension: '',
    isCustomOrder: 'No',
    installation: 'No',
  });
  const [emi, setEmi] = useState({
    financeType: 'BAJAJ',
    schemeName: '',
    loanAccountNo: '',
    tenureMonths: 9,
    dueDay: 5,
    startDate: new Date().toISOString().split('T')[0],
    interestRate: 0,
    interestType: 'NO_COST',
    processingFee: 499,
    otherCharges: 0,
    advanceEmiCount: 0,
  });

  const loanAmount = Math.max(0, Number(purchase.totalAmount || 0) - Number(purchase.downPayment || 0));

  const calc = useMemo(
    () =>
      calculateFinance({
        loanAmount,
        tenureMonths: Number(emi.tenureMonths),
        interestRate: Number(emi.interestRate),
        interestType: emi.interestType,
      }),
    [loanAmount, emi.tenureMonths, emi.interestRate, emi.interestType]
  );

  const totalCustomerPays =
    Number(purchase.downPayment || 0) +
    calc.totalPayable +
    Number(emi.processingFee || 0) +
    Number(emi.otherCharges || 0);

  const filteredSchemes = schemes.filter(
    (s) => s.category === purchase.category && s.financeType === emi.financeType
  );

  useEffect(() => {
    api
      .get(`/emi/schemes?category=${purchase.category}`)
      .then((res) => {
        if (res.data?.length) setSchemes(res.data);
      })
      .catch(() => {});
  }, [purchase.category]);

  const handleCategoryChange = (catId) => {
    const defaultSub =
      catId === 'MOBILE' ? 'Smartphone' : catId === 'HOME_APPLIANCE' ? 'TV' : 'Sofa';
    setPurchase({
      ...purchase,
      category: catId,
      subCategory: defaultSub,
      serialNoImei: catId === 'FURNITURE' ? '' : purchase.serialNoImei,
    });
    setEmi({ ...emi, schemeName: '' });
  };

  const handleSchemeChange = (schemeName) => {
    const s = filteredSchemes.find((x) => x.schemeName === schemeName);
    if (s) {
      setEmi({
        ...emi,
        schemeName,
        interestRate: Number(s.interestRate),
        interestType: s.interestType,
        processingFee: Number(s.processingFee),
      });
    } else {
      setEmi({ ...emi, schemeName });
    }
  };

  const handleSearch = async () => {
    setError('');
    if (customer.mobile.length !== 10) {
      setCustomerHint('Enter a 10-digit mobile number to search.');
      return;
    }
    try {
      const res = await api.get(`/customers/search/by-mobile?mobile=${customer.mobile}`);
      if (res.data?.id) {
        setCustomer({ name: res.data.name, mobile: res.data.mobile, address: res.data.address || '' });
        setCustomerHint('Existing customer loaded.');
      } else {
        setCustomerHint('New customer — enter name and address.');
      }
    } catch {
      setCustomerHint('New customer — enter name and address.');
    }
  };

  const preview = Array.from({ length: Number(emi.tenureMonths) || 0 }, (_, i) => {
    const d = new Date(emi.startDate);
    d.setMonth(d.getMonth() + i);
    const isAdvance = i < Number(emi.advanceEmiCount);
    return { no: i + 1, date: d, amount: calc.monthlyEmi, isAdvance, ...calc.schedule[i] };
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (purchase.category === 'MOBILE' && purchase.serialNoImei.length !== 15) {
      return setError('Mobile purchases require a 15-digit IMEI 1.');
    }
    if (purchase.category === 'HOME_APPLIANCE' && !purchase.serialNoImei) {
      return setError('Home Appliance purchases require a Serial Number.');
    }
    if (loanAmount <= 0) {
      return setError('Loan Amount must be greater than ₹0.');
    }
    setLoading(true);
    try {
      const custRes = await api.post('/customers', customer);
      await api.post('/emi/create', {
        purchase: {
          customerId: custRes.data.id,
          billNo: purchase.billNo,
          buyingDate: purchase.buyingDate,
          category: purchase.category,
          subCategory: purchase.subCategory,
          brand: purchase.brand,
          modelName: purchase.modelName,
          serialNoImei: purchase.serialNoImei,
          totalAmount: Number(purchase.totalAmount),
          downPayment: Number(purchase.downPayment),
          attributes: {
            imei2: purchase.imei2,
            ramStorage: purchase.ramStorage,
            color: purchase.color,
            capacity: purchase.capacity,
            material: purchase.material,
            dimension: purchase.dimension,
            isCustomOrder: purchase.isCustomOrder,
            installation: purchase.installation,
          },
        },
        emiPlan: {
          financeType: emi.financeType,
          loanAccountNo: emi.loanAccountNo,
          loanAmount,
          tenureMonths: Number(emi.tenureMonths),
          monthlyEmi: calc.monthlyEmi,
          dueDay: Number(emi.dueDay),
          startDate: emi.startDate,
          interestRate: Number(emi.interestRate),
          interestType: emi.interestType,
          processingFee: Number(emi.processingFee),
          otherCharges: Number(emi.otherCharges),
          advanceEmiCount: Number(emi.advanceEmiCount),
          totalInterest: calc.totalInterest,
          totalPayable: calc.totalPayable,
        },
      });
      navigate('/emi/due?tab=upcoming');
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating EMI. Please check the fields.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 mt-1 focus:outline-none focus:ring-2 focus:ring-crimson-500 focus:border-crimson-500';
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-slate-500';

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            New EMI Sale <span className="text-slate-400 font-semibold text-lg">/ புதிய EMI விற்பனை</span>
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Select product category, link customer, and verify live EMI calculation
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-medium text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 1 */}
      <Card>
        <CardHeader title="Step 1: Product Category" subtitle="Fields adapt automatically by product type" />
        <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            const active = purchase.category === c.id;
            return (
              <button
                type="button"
                key={c.id}
                onClick={() => handleCategoryChange(c.id)}
                className={`p-4 rounded-xl border-2 text-left flex items-center gap-3.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500 ${
                  active
                    ? 'bg-crimson-50 border-crimson-600 text-crimson-900 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div
                  className={`p-3 rounded-lg ${
                    active ? 'bg-crimson-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">{c.label}</p>
                  <p className="text-xs text-slate-500">{c.tamil}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Step 2 */}
      <Card>
        <CardHeader
          title="Step 2: Customer Details"
          subtitle="Search by WhatsApp mobile to auto-fill returning customers"
          action={
            customerHint && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="h-3.5 w-3.5" /> {customerHint}
              </span>
            )
          }
        />
        <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>WhatsApp Mobile *</label>
            <div className="flex gap-2 mt-1">
              <input
                className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-crimson-500"
                maxLength={10}
                value={customer.mobile}
                onChange={(e) => setCustomer({ ...customer, mobile: e.target.value })}
                placeholder="9876543210"
                required
              />
              <button
                type="button"
                onClick={handleSearch}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shrink-0"
              >
                <Search className="h-3.5 w-3.5" /> Search
              </button>
            </div>
          </div>
          <div>
            <label className={labelClass}>Customer Name *</label>
            <input
              className={inputClass}
              value={customer.name}
              onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
              placeholder="Full name"
              required
            />
          </div>
          <div>
            <label className={labelClass}>Address</label>
            <input
              className={inputClass}
              value={customer.address}
              onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
              placeholder="Street / Town"
            />
          </div>
        </div>
      </Card>

      {/* Step 3 */}
      <Card>
        <CardHeader title={`Step 3: Product Details — ${purchase.category.replace('_', ' ')}`} />
        <div className="p-5">
          <ProductFields
            purchase={purchase}
            setPurchase={setPurchase}
            inputClass={inputClass}
            labelClass={labelClass}
          />
        </div>
      </Card>

      {/* Step 4 */}
      <Card>
        <CardHeader
          title="Step 4: Finance & EMI Calculation"
          subtitle="Select a finance scheme or enter custom rates to preview schedule"
        />
        <div className="p-5">
          <FinanceSection
            emi={emi}
            setEmi={setEmi}
            filteredSchemes={filteredSchemes}
            handleSchemeChange={handleSchemeChange}
            loanAmount={loanAmount}
            purchase={purchase}
            calc={calc}
            totalCustomerPays={totalCustomerPays}
            preview={preview}
            inputClass={inputClass}
            labelClass={labelClass}
          />
        </div>
      </Card>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-crimson-600 hover:bg-crimson-700 disabled:opacity-60 text-white text-base font-bold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-500 focus-visible:ring-offset-2"
        >
          {loading ? 'Saving EMI Plan...' : 'Save EMI & Activate WhatsApp Reminders'}
        </button>
      </div>
    </form>
  );
}
