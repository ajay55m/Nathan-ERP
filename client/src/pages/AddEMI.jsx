import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Smartphone, Tv, Armchair, Search, CheckCircle2, AlertCircle, UserCheck, X } from 'lucide-react';
import api from '../api/axios';
import { Card, CardHeader } from '../components/ui/Card';
import ProductFields from '../components/add-emi/ProductFields';
import FinanceSection from '../components/add-emi/FinanceSection';
import { DEFAULT_SCHEMES, calculateFinance } from '../components/add-emi/financeUtils';
import { useItems } from '../context/ItemsContext';
import { useCustomers } from '../context/CustomerContext';

const CATEGORIES = [
  { id: 'MOBILE', label: 'Mobile', tamil: 'மொபைல்', icon: Smartphone },
  { id: 'HOME_APPLIANCE', label: 'Home Appliances', tamil: 'வீட்டு உபயோகம்', icon: Tv },
  { id: 'FURNITURE', label: 'Furniture', tamil: 'மரச்சாமான்கள்', icon: Armchair },
];

const generateBillNo = () => {
  const year = new Date().getFullYear();
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `NA-${year}-${rand}`;
};

const MOBILE_NAME_RE =
  /\b(iphone|smartphone|galaxy\s*[aszm]\d+|redmi|oneplus|vivo|oppo|realme|pixel|ipad|tablet)\b/;
const TV_OR_APPLIANCE_NAME_RE =
  /\b(tv|television|fridge|refrigerator|washing\s*machine|air\s*conditioner|split\s*ac|window\s*ac|ac|microwave|mixer|grinder|fan|cooler|heater|geyser|chimney|purifier|led\s*light|switch)\b/;
const FURNITURE_NAME_RE =
  /\b(tv\s*stand|pooja\s*stand|sofa|bed|cot|dining|wardrobe|recliner|chair|mattress|cupboard|almirah|bookshelf|shoe\s*rack|dressing\s*table|study\s*table|coffee\s*table|center\s*table)\b/;

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 mt-1 focus:outline-none focus:ring-2 focus:ring-crimson-500 focus:border-crimson-500';
const LABEL_CLASS = 'block text-xs font-semibold uppercase tracking-wider text-slate-500';

export function mapErpCategory(item) {
  if (!item) return 'MOBILE';
  const rawCat = String(item.category || '').trim().toUpperCase();
  if (rawCat === 'MOBILE' || rawCat === 'HOME_APPLIANCE' || rawCat === 'FURNITURE') {
    return rawCat;
  }

  const cat = String(item.category || '').toLowerCase();
  const sub = String(item.subCategory || '').toLowerCase();
  const name = String(item.name || '').toLowerCase();
  const code = String(item.code || '').toLowerCase();

  // Run Furniture checks BEFORE TV/Appliance checks so "TV Stand" / "Pooja Stand" stays Furniture.
  if (
    cat.includes('furniture') ||
    cat.includes('mattress') ||
    cat.includes('decor') ||
    sub.includes('furniture') ||
    sub.includes('mattress') ||
    sub.includes('decor') ||
    sub.includes('sofa') ||
    sub.includes('bed') ||
    sub.includes('cot') ||
    sub.includes('dining') ||
    sub.includes('wardrobe') ||
    sub.includes('recliner') ||
    sub.includes('chair') ||
    sub.includes('table') ||
    sub.includes('tv stand') ||
    sub.includes('pooja stand') ||
    code.startsWith('fur-') ||
    code.includes('-fur-') ||
    name.includes('tv stand') ||
    name.includes('pooja stand') ||
    (FURNITURE_NAME_RE.test(name) && !TV_OR_APPLIANCE_NAME_RE.test(name)) ||
    (/\btable\b/.test(name) && !TV_OR_APPLIANCE_NAME_RE.test(name))
  ) {
    return 'FURNITURE';
  }

  // Guard against TVs (e.g. "Samsung Galaxy TV") ever being matched as Mobile.
  const isTvItem =
    cat.includes('tvs') || sub.includes('tv') || /\b(tv|television)\b/.test(name);

  if (
    !isTvItem &&
    (cat.includes('mobile') ||
      cat.includes('smart gadget') ||
      cat.includes('phone') ||
      sub.includes('mobile') ||
      sub.includes('smart gadget') ||
      sub.includes('phone') ||
      sub.includes('smartphone') ||
      sub.includes('iphone') ||
      sub.includes('tablet') ||
      code.includes('-mob-') ||
      code.startsWith('mob-') ||
      MOBILE_NAME_RE.test(name))
  ) {
    return 'MOBILE';
  }

  if (
    cat.includes('electronics') ||
    cat.includes('appliance') ||
    cat.includes('tvs') ||
    cat.includes('air-conditioners') ||
    cat.includes('refrigerators') ||
    cat.includes('washing-machines') ||
    cat.includes('fans') ||
    cat.includes('kitchen-appliances') ||
    cat.includes('lights') ||
    cat.includes('switches-wires') ||
    cat.includes('kitchen') ||
    cat.includes('cooling') ||
    cat.includes('heating') ||
    cat.includes('audio') ||
    sub.includes('tv') ||
    sub.includes('fridge') ||
    sub.includes('refrigerator') ||
    sub.includes('washing') ||
    sub.includes('air conditioner') ||
    /\bac\b/.test(sub) ||
    sub.includes('mixer') ||
    sub.includes('grinder') ||
    sub.includes('microwave') ||
    sub.includes('fan') ||
    sub.includes('light') ||
    sub.includes('switch') ||
    code.startsWith('elc-') ||
    code.includes('-elc-') ||
    TV_OR_APPLIANCE_NAME_RE.test(name)
  ) {
    return 'HOME_APPLIANCE';
  }

  return 'HOME_APPLIANCE';
}

function mapErpSubCategory(item, mappedCategory) {
  const sub = String(item?.subCategory || '').toLowerCase();
  const name = String(item?.name || '').toLowerCase();
  const combined = `${sub} ${name}`;

  if (mappedCategory === 'MOBILE') {
    if (combined.includes('iphone')) return 'iPhone';
    if (combined.includes('tablet') || combined.includes('ipad')) return 'Tablet';
    return 'Smartphone';
  }

  if (mappedCategory === 'HOME_APPLIANCE') {
    if (combined.includes('tv') || combined.includes('television')) return 'TV';
    if (combined.includes('fridge') || combined.includes('refrigerator')) return 'Fridge';
    if (combined.includes('washing')) return 'Washing Machine';
    if (/\bac\b/.test(combined) || combined.includes('air conditioner') || combined.includes('split ac')) {
      return 'AC';
    }
    if (combined.includes('mixer') || combined.includes('grinder')) return 'Mixer / Grinder';
    return item?.subCategory || 'TV';
  }

  if (combined.includes('sofa')) return 'Sofa';
  if (combined.includes('cot') || combined.includes('bed')) return 'Cot';
  if (combined.includes('dining')) return 'Dining Table';
  if (combined.includes('wardrobe')) return 'Wardrobe';
  if (combined.includes('tv stand')) return 'TV Stand';
  if (combined.includes('pooja')) return 'Pooja Stand';
  return item?.subCategory || 'Sofa';
}

function extractSpecsFromItem(item, mappedCategory) {
  const text = `${item?.name || ''} ${item?.description || ''}`;
  const lower = text.toLowerCase();

  let ramStorage = '';
  if (mappedCategory === 'MOBILE') {
    const pairMatch = text.match(/(\d+\s*GB)\s*\/\s*(\d+\s*(?:GB|TB))/i);
    if (pairMatch) {
      ramStorage = `${pairMatch[1].replace(/\s+/g, '').toUpperCase()} / ${pairMatch[2]
        .replace(/\s+/g, '')
        .toUpperCase()}`;
    } else {
      const storageMatch = text.match(/\b(64GB|128GB|256GB|512GB|1TB)\b/i);
      if (storageMatch) ramStorage = storageMatch[1].toUpperCase();
    }
  }

  let capacity = '';
  if (mappedCategory === 'HOME_APPLIANCE') {
    const inchMatch = text.match(/\b(\d{2,3})\s*(?:"|inch|inches)\b/i);
    const unitMatch = text.match(/\b(\d+(?:\.\d+)?)\s*(L|Litre|Litres|Liters|Kg|Ton)\b/i);
    if (inchMatch) {
      capacity = `${inchMatch[1]} Inch`;
    } else if (unitMatch) {
      const unitRaw = unitMatch[2];
      const normalizedUnit =
        unitRaw.toLowerCase() === 'l' || unitRaw.toLowerCase().startsWith('lit')
          ? 'L'
          : unitRaw.toLowerCase() === 'kg'
          ? 'Kg'
          : 'Ton';
      capacity =
        normalizedUnit === 'L' ? `${unitMatch[1]}L` : `${unitMatch[1]} ${normalizedUnit}`;
    }
  }

  let material = '';
  let dimension = '';
  if (mappedCategory === 'FURNITURE') {
    if (lower.includes('teak')) material = 'Teak Wood';
    else if (lower.includes('plywood') || lower.includes('engineered wood')) material = 'Plywood';
    else if (lower.includes('fabric') || lower.includes('velvet')) material = 'Fabric';
    else if (lower.includes('steel') || lower.includes('metal')) material = 'Steel';

    const dimMatch = text.match(/(\d+-Seater|\d+\s*x\s*\d+(?:\s*Cot)?|King\s*Size|Queen\s*Size|\d+-Door)/i);
    if (dimMatch) dimension = dimMatch[1];
  }

  const colorList = [
    'Midnight Black',
    'Walnut Polish',
    'Slate Grey',
    'Ultramarine',
    'Titanium',
    'Graphite',
    'Black',
    'White',
    'Blue',
    'Silver',
    'Grey',
    'Gray',
    'Gold',
    'Green',
    'Pink',
    'Walnut',
    'Brown',
    'Beige',
  ];
  const matchedColor = colorList.find((c) => lower.includes(c.toLowerCase())) || '';

  return { ramStorage, capacity, material, dimension, color: matchedColor };
}

function pickBestScheme(schemesList, category, loanAmount) {
  if (!schemesList.length) return null;
  const eligible =
    loanAmount > 0
      ? schemesList.filter((s) => Number(s.minAmount || 0) <= loanAmount)
      : schemesList;
  const pool = eligible.length > 0 ? eligible : schemesList;

  const sorted = [...pool].sort((a, b) => {
    const aExact = a.category === category ? 0 : 1;
    const bExact = b.category === category ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;

    const rateDiff = Number(a.interestRate || 0) - Number(b.interestRate || 0);
    if (rateDiff !== 0) return rateDiff;

    return Number(b.maxTenure || 0) - Number(a.maxTenure || 0);
  });

  return sorted[0];
}

function applySchemeToEmi(prev, s) {
  const parsedMaxTenure = Number(s.maxTenure);
  const validTenure =
    Number.isFinite(parsedMaxTenure) && parsedMaxTenure >= 1 && parsedMaxTenure <= 36
      ? parsedMaxTenure
      : prev.tenureMonths;
  return {
    ...prev,
    schemeName: s.schemeName,
    interestRate: Number(s.interestRate ?? 0),
    interestType: s.interestType || prev.interestType,
    processingFee: Number(s.processingFee ?? 0),
    tenureMonths: validTenure,
  };
}

export default function AddEMI() {
  const navigate = useNavigate();
  const { items = [], refreshItems } = useItems() || {};
  const { customers = [], refreshCustomers } = useCustomers() || {};

  const [loading, setLoading] = useState(false);
  const [schemes, setSchemes] = useState(DEFAULT_SCHEMES);
  const [error, setError] = useState('');
  const [customerHint, setCustomerHint] = useState('');
  const [customerSearching, setCustomerSearching] = useState(false);
  const [customerQuery, setCustomerQuery] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [erpItemId, setErpItemId] = useState('');

  const customerPickerRef = useRef(null);
  const lastFetchedMobileRef = useRef('');
  const userClearedSchemeRef = useRef(false);

  const [customer, setCustomer] = useState({ name: '', mobile: '', address: '' });
  const [purchase, setPurchase] = useState(() => ({
    category: 'MOBILE',
    subCategory: 'Smartphone',
    billNo: generateBillNo(),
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
  }));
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

  const loanAmount = useMemo(
    () => Math.max(0, Number(purchase.totalAmount || 0) - Number(purchase.downPayment || 0)),
    [purchase.totalAmount, purchase.downPayment]
  );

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

  const filteredSchemes = useMemo(
    () =>
      schemes.filter(
        (s) =>
          s.financeType === emi.financeType &&
          (s.category === purchase.category || s.category === 'ALL')
      ),
    [schemes, emi.financeType, purchase.category]
  );

  // Pre-index and group ERP items once per items change in a single O(n) pass.
  const itemsByCategory = useMemo(() => {
    const grouped = {
      MOBILE: [],
      HOME_APPLIANCE: [],
      FURNITURE: [],
    };
    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      const emiCategory = mapErpCategory(it);
      const indexed = {
        ...it,
        emiCategory,
        _searchText: `${it.name || ''} ${it.code || ''} ${it.barcode || ''} ${it.brand || ''} ${
          it.category || ''
        } ${it.subCategory || ''}`.toLowerCase(),
      };
      if (grouped[emiCategory]) {
        grouped[emiCategory].push(indexed);
      } else {
        grouped[emiCategory] = [indexed];
      }
    }
    return grouped;
  }, [items]);

  const categoryItems = useMemo(
    () => itemsByCategory[purchase.category] || [],
    [itemsByCategory, purchase.category]
  );

  const selectedErpItem = useMemo(() => {
    if (!erpItemId) return null;
    const targetId = String(erpItemId);
    return (
      categoryItems.find((it) => String(it.id) === targetId) ||
      items.find((it) => String(it.id) === targetId) ||
      null
    );
  }, [categoryItems, items, erpItemId]);

  const matchingCustomers = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    if (!q) return customers.slice(0, 8);
    return customers
      .filter((c) => {
        const name = String(c.name || '').toLowerCase();
        const mobile = String(c.mobile || c.phone || '').toLowerCase();
        const code = String(c.code || '').toLowerCase();
        return name.includes(q) || mobile.includes(q) || code.includes(q);
      })
      .slice(0, 10);
  }, [customers, customerQuery]);

  // Fetch all active finance schemes (including category: 'ALL')
  useEffect(() => {
    let active = true;
    api
      .get('/emi/schemes')
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setSchemes(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Reset manual scheme clear when Category or Finance Company changes
  useEffect(() => {
    userClearedSchemeRef.current = false;
  }, [purchase.category, emi.financeType]);

  // Auto-select the best matching scheme whenever Category / Finance Company changes or scheme becomes empty
  useEffect(() => {
    if (filteredSchemes.length === 0) {
      if (emi.schemeName) {
        setEmi((prev) => ({ ...prev, schemeName: '' }));
      }
      return;
    }
    const currentValid = filteredSchemes.some((s) => s.schemeName === emi.schemeName);
    if ((!emi.schemeName && !userClearedSchemeRef.current) || (emi.schemeName && !currentValid)) {
      const best = pickBestScheme(filteredSchemes, purchase.category, loanAmount);
      if (best) {
        setEmi((prev) => applySchemeToEmi(prev, best));
      }
    }
  }, [filteredSchemes, emi.schemeName, purchase.category, loanAmount]);

  // Close customer quick-pick dropdown on outside click
  useEffect(() => {
    const onMouseDown = (e) => {
      if (customerPickerRef.current && !customerPickerRef.current.contains(e.target)) {
        setShowCustomerDropdown(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  const lookupCustomerByMobile = useCallback(
    async (mobileDigits) => {
      setCustomerSearching(true);
      try {
        const res = await api.get(`/customers/search/by-mobile?mobile=${mobileDigits}`);
        if (res.data?.id) {
          setCustomer({
            name: res.data.name || '',
            mobile: res.data.mobile || mobileDigits,
            address: res.data.address || res.data.city || '',
          });
          setCustomerHint('Existing customer loaded.');
          return;
        }
      } catch {
        // fallback to in-memory customers list below
      } finally {
        setCustomerSearching(false);
      }

      const localMatch = customers.find(
        (c) => String(c.mobile || c.phone || '').replace(/\D/g, '').slice(-10) === mobileDigits
      );
      if (localMatch) {
        setCustomer({
          name: localMatch.name || '',
          mobile: mobileDigits,
          address: localMatch.address || localMatch.city || '',
        });
        setCustomerHint('Existing customer loaded.');
      } else {
        setCustomerHint('New customer — enter name and address.');
      }
    },
    [customers]
  );

  // Auto-fetch customer automatically when 10 digits are entered in mobile
  useEffect(() => {
    const digits = String(customer.mobile || '').replace(/\D/g, '');
    if (digits.length !== 10) {
      lastFetchedMobileRef.current = '';
      return;
    }
    if (lastFetchedMobileRef.current === digits) return;
    lastFetchedMobileRef.current = digits;

    let cancelled = false;
    setCustomerSearching(true);
    api
      .get(`/customers/search/by-mobile?mobile=${digits}`)
      .then((res) => {
        if (cancelled) return;
        if (res.data?.id) {
          setCustomer({
            name: res.data.name || '',
            mobile: res.data.mobile || digits,
            address: res.data.address || res.data.city || '',
          });
          setCustomerHint('Existing customer loaded.');
        } else {
          setCustomerHint('New customer — enter name and address.');
        }
      })
      .catch(() => {
        if (cancelled) return;
        const localMatch = customers.find(
          (c) => String(c.mobile || c.phone || '').replace(/\D/g, '').slice(-10) === digits
        );
        if (localMatch) {
          setCustomer({
            name: localMatch.name || '',
            mobile: digits,
            address: localMatch.address || localMatch.city || '',
          });
          setCustomerHint('Existing customer loaded.');
        } else {
          setCustomerHint('New customer — enter name and address.');
        }
      })
      .finally(() => {
        if (!cancelled) setCustomerSearching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [customer.mobile, customers]);

  const handleSearch = async () => {
    setError('');
    const digits = String(customer.mobile || '').replace(/\D/g, '');
    if (digits.length !== 10) {
      setCustomerHint('Enter a 10-digit mobile number to search.');
      return;
    }
    lastFetchedMobileRef.current = digits;
    await lookupCustomerByMobile(digits);
  };

  const handleSelectQuickCustomer = (c) => {
    const digits = String(c.mobile || c.phone || '').replace(/\D/g, '').slice(-10);
    lastFetchedMobileRef.current = digits;
    setCustomer({
      name: c.name || '',
      mobile: digits,
      address: c.address || c.city || '',
    });
    setCustomerHint('Existing customer loaded.');
    setCustomerQuery('');
    setShowCustomerDropdown(false);
  };

  const handleCategoryChange = useCallback(
    (catId) => {
      if (catId === purchase.category) return;
      const defaultSub =
        catId === 'MOBILE' ? 'Smartphone' : catId === 'HOME_APPLIANCE' ? 'TV' : 'Sofa';
      userClearedSchemeRef.current = false;

      const targetItems = itemsByCategory[catId] || [];
      const selectedBelongsToOther =
        Boolean(selectedErpItem) &&
        (selectedErpItem.emiCategory || mapErpCategory(selectedErpItem)) !== catId;

      const brandLower = String(purchase.brand || '').trim().toLowerCase();
      const modelLower = String(purchase.modelName || '').trim().toLowerCase();
      const brandMatchesTarget =
        !brandLower ||
        targetItems.some((it) => String(it.brand || '').trim().toLowerCase() === brandLower);
      const modelMatchesTarget =
        !modelLower ||
        targetItems.some((it) => String(it.name || '').trim().toLowerCase() === modelLower);

      const shouldClearProduct =
        selectedBelongsToOther ||
        Boolean(erpItemId) ||
        (Boolean(brandLower) && !brandMatchesTarget) ||
        (Boolean(modelLower) && !modelMatchesTarget);

      if (shouldClearProduct || erpItemId) {
        setErpItemId('');
      }

      setPurchase((prev) => ({
        ...prev,
        category: catId,
        subCategory: defaultSub,
        brand: shouldClearProduct ? '' : prev.brand,
        modelName: shouldClearProduct ? '' : prev.modelName,
        totalAmount: shouldClearProduct ? '' : prev.totalAmount,
        serialNoImei: '',
        imei2: '',
        ramStorage: '',
        capacity: '',
        material: '',
        dimension: '',
      }));
      setEmi((prev) => ({ ...prev, schemeName: '' }));
    },
    [
      purchase.category,
      purchase.brand,
      purchase.modelName,
      itemsByCategory,
      selectedErpItem,
      erpItemId,
    ]
  );

  const handleSelectStockItem = useCallback(
    (item) => {
      if (!item) {
        setErpItemId('');
        return;
      }
      const nextCategory = item.emiCategory || mapErpCategory(item);
      const nextSubCategory = mapErpSubCategory(item, nextCategory);
      const specs = extractSpecsFromItem(item, nextCategory);
      const price = Number(item.emiPrice) > 0 ? Number(item.emiPrice) : Number(item.sellingPrice || 0);

      setErpItemId(String(item.id));
      setPurchase((prev) => ({
        ...prev,
        category: nextCategory,
        subCategory: nextSubCategory,
        brand: item.brand || '',
        modelName: item.name || '',
        serialNoImei: nextCategory === 'FURNITURE' ? '' : prev.serialNoImei,
        totalAmount: price > 0 ? String(price) : prev.totalAmount,
        ramStorage: nextCategory === 'MOBILE' ? specs.ramStorage || prev.ramStorage : '',
        capacity: nextCategory === 'HOME_APPLIANCE' ? specs.capacity || prev.capacity : '',
        material: nextCategory === 'FURNITURE' ? specs.material || prev.material : '',
        dimension: nextCategory === 'FURNITURE' ? specs.dimension || prev.dimension : '',
        color: specs.color || prev.color,
      }));

      if (nextCategory !== purchase.category) {
        userClearedSchemeRef.current = false;
        setEmi((prev) => ({ ...prev, schemeName: '' }));
      }
    },
    [purchase.category]
  );

  const handleClearStockItem = useCallback(() => {
    setErpItemId('');
  }, []);

  const handleSchemeChange = useCallback(
    (schemeName) => {
      if (!schemeName) {
        userClearedSchemeRef.current = true;
        setEmi((prev) => ({ ...prev, schemeName: '' }));
        return;
      }
      userClearedSchemeRef.current = false;
      const s = filteredSchemes.find((x) => x.schemeName === schemeName);
      if (s) {
        setEmi((prev) => applySchemeToEmi(prev, s));
      } else {
        setEmi((prev) => ({ ...prev, schemeName }));
      }
    },
    [filteredSchemes]
  );

  const preview = useMemo(() => {
    const tenure = Number(emi.tenureMonths) || 0;
    const advCount = Number(emi.advanceEmiCount) || 0;
    return Array.from({ length: tenure }, (_, i) => {
      const d = new Date(emi.startDate);
      d.setMonth(d.getMonth() + i);
      const isAdvance = i < advCount;
      return { no: i + 1, date: d, amount: calc.monthlyEmi, isAdvance, ...calc.schedule[i] };
    });
  }, [emi.tenureMonths, emi.startDate, emi.advanceEmiCount, calc]);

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
          ...(erpItemId ? { erpItemId: String(erpItemId) } : {}),
          billNo: purchase.billNo,
          buyingDate: purchase.buyingDate,
          category: purchase.category,
          subCategory: purchase.subCategory,
          brand: purchase.brand,
          modelName: purchase.modelName,
          serialNoImei: purchase.serialNoImei,
          totalAmount: Number(purchase.totalAmount),
          downPayment: Number(purchase.downPayment || 0),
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
      await Promise.allSettled([refreshItems?.(), refreshCustomers?.()]);
      navigate('/emi/due?tab=upcoming');
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating EMI. Please check the fields.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = INPUT_CLASS;
  const labelClass = LABEL_CLASS;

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
          subtitle="Type 10-digit mobile for auto-lookup or quick-pick from existing customers"
          action={
            customerHint && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="h-3.5 w-3.5" /> {customerHint}
              </span>
            )
          }
        />
        <div className="p-5 space-y-4">
          {/* Searchable Customer Quick-Pick Dropdown */}
          <div ref={customerPickerRef} className="relative">
            <label className={labelClass}>Quick-Pick Existing Customer (Name / Mobile)</label>
            <div className="relative mt-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={customerQuery}
                onFocus={() => setShowCustomerDropdown(true)}
                onChange={(e) => {
                  setCustomerQuery(e.target.value);
                  setShowCustomerDropdown(true);
                }}
                placeholder="Search returning customers by name or mobile..."
                className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-slate-300 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-crimson-500 focus:border-crimson-500"
              />
              {customerQuery && (
                <button
                  type="button"
                  onClick={() => setCustomerQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Clear customer search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {showCustomerDropdown && (
              <div className="absolute z-20 mt-1.5 w-full rounded-xl border border-slate-200 bg-white shadow-lg max-h-64 overflow-y-auto">
                {matchingCustomers.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-slate-500">
                    No matching customers found — enter details below to create a new customer.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {matchingCustomers.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSelectQuickCustomer(c);
                          }}
                          className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate flex items-center gap-1.5">
                              <UserCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                              {c.name}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {c.address || c.city || 'No address recorded'}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md tabular-nums shrink-0">
                            {c.mobile || c.phone}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>WhatsApp Mobile *</label>
              <div className="flex gap-2 mt-1">
                <input
                  className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-crimson-500"
                  maxLength={10}
                  value={customer.mobile}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setCustomer((prev) => ({ ...prev, mobile: digits }));
                  }}
                  placeholder="9876543210"
                  required
                />
                <button
                  type="button"
                  onClick={handleSearch}
                  disabled={customerSearching}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold shrink-0"
                >
                  <Search className="h-3.5 w-3.5" /> {customerSearching ? 'Checking...' : 'Search'}
                </button>
              </div>
            </div>
            <div>
              <label className={labelClass}>Customer Name *</label>
              <input
                className={inputClass}
                value={customer.name}
                onChange={(e) => setCustomer((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Full name"
                required
              />
            </div>
            <div>
              <label className={labelClass}>Address</label>
              <input
                className={inputClass}
                value={customer.address}
                onChange={(e) => setCustomer((prev) => ({ ...prev, address: e.target.value }))}
                placeholder="Street / Town"
              />
            </div>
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
            items={categoryItems}
            erpItemId={erpItemId}
            selectedErpItem={selectedErpItem}
            onSelectStockItem={handleSelectStockItem}
            onClearStockItem={handleClearStockItem}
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
