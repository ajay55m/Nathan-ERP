import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Package, Search, X } from 'lucide-react';

const MOBILE_SUBS = ['Smartphone', 'iPhone', 'Tablet'];
const APPLIANCE_SUBS = ['TV', 'Fridge', 'Washing Machine', 'AC', 'Mixer / Grinder'];
const FURNITURE_SUBS = ['Sofa', 'Cot', 'Dining Table', 'Wardrobe', 'TV Stand', 'Pooja Stand'];
const RAM_OPTIONS = ['6GB / 128GB', '8GB / 128GB', '8GB / 256GB', '12GB / 256GB'];
const MATERIAL_OPTIONS = ['Teak Wood', 'Plywood', 'Fabric', 'Steel'];

const CATEGORY_LABELS = {
  MOBILE: 'Mobile',
  HOME_APPLIANCE: 'Home Appliances',
  FURNITURE: 'Furniture',
};

const CATEGORY_PLACEHOLDERS = {
  MOBILE: { brand: 'Apple / Samsung / Vivo', model: 'iPhone 16 / Galaxy A55' },
  HOME_APPLIANCE: { brand: 'LG / Samsung / Daikin', model: '43 inch TV / 1.5 Ton AC' },
  FURNITURE: { brand: 'Godrej Interio / Urban Ladder / Wakefit', model: '5-Seater Sofa / King Bed' },
};

function ProductFields({
  purchase,
  setPurchase,
  items = [],
  erpItemId = '',
  selectedErpItem = null,
  onSelectStockItem,
  onClearStockItem,
  inputClass,
  labelClass,
}) {
  const [stockQuery, setStockQuery] = useState('');
  const [showStockDropdown, setShowStockDropdown] = useState(false);
  const stockPickerRef = useRef(null);

  const categoryLabel = CATEGORY_LABELS[purchase.category] || 'Product';
  const placeholders = CATEGORY_PLACEHOLDERS[purchase.category] || CATEGORY_PLACEHOLDERS.MOBILE;

  const setField = (key, value) => setPurchase((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    setStockQuery('');
    setShowStockDropdown(false);
  }, [purchase.category]);

  useEffect(() => {
    const onMouseDown = (e) => {
      if (stockPickerRef.current && !stockPickerRef.current.contains(e.target)) {
        setShowStockDropdown(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  const filteredStockItems = useMemo(() => {
    const q = stockQuery.trim().toLowerCase();
    if (!q) return items.slice(0, 15);
    const matches = [];
    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      const hay =
        it._searchText ??
        `${it.name || ''} ${it.code || ''} ${it.barcode || ''} ${it.brand || ''} ${
          it.category || ''
        } ${it.subCategory || ''}`.toLowerCase();
      if (hay.includes(q)) {
        matches.push(it);
        if (matches.length >= 15) break;
      }
    }
    return matches;
  }, [items, stockQuery]);

  const brandSuggestions = useMemo(() => {
    const unique = new Set();
    items.forEach((it) => {
      if (it.brand && String(it.brand).trim()) {
        unique.add(String(it.brand).trim());
      }
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const modelSuggestions = useMemo(() => {
    const brandLower = String(purchase.brand || '').trim().toLowerCase();
    if (!brandLower) return items;
    const byBrand = items.filter(
      (it) => String(it.brand || '').trim().toLowerCase() === brandLower
    );
    return byBrand.length > 0 ? byBrand : items;
  }, [items, purchase.brand]);

  const handlePickItem = (item) => {
    onSelectStockItem?.(item);
    setStockQuery('');
    setShowStockDropdown(false);
  };

  const handleBrandChange = (val) => {
    const trimmed = val.trim().toLowerCase();
    setPurchase((prev) => ({ ...prev, brand: val }));

    const modelLower = String(purchase.modelName || '').trim().toLowerCase();
    if (modelLower) {
      const matched = items.find(
        (it) =>
          String(it.name || '').trim().toLowerCase() === modelLower &&
          (!trimmed || String(it.brand || '').trim().toLowerCase() === trimmed)
      );
      if (matched) {
        onSelectStockItem?.(matched);
        return;
      }
    }

    if (
      selectedErpItem &&
      String(selectedErpItem.brand || '').trim().toLowerCase() !== trimmed
    ) {
      onClearStockItem?.();
    }
  };

  const handleModelChange = (val) => {
    const valLower = val.trim().toLowerCase();
    const brandLower = String(purchase.brand || '').trim().toLowerCase();

    const exactMatch =
      items.find(
        (it) =>
          String(it.name || '').trim().toLowerCase() === valLower &&
          (!brandLower || String(it.brand || '').trim().toLowerCase() === brandLower)
      ) ||
      items.find((it) => String(it.name || '').trim().toLowerCase() === valLower);

    if (exactMatch) {
      onSelectStockItem?.(exactMatch);
      return;
    }

    setPurchase((prev) => ({ ...prev, modelName: val }));
    if (erpItemId) {
      onClearStockItem?.();
    }
  };

  const stockCount = selectedErpItem ? Number(selectedErpItem.stock ?? 0) : null;

  return (
    <div className="space-y-5">
      {/* Live ERP Stock Item Search Picker */}
      <div
        ref={stockPickerRef}
        className="relative rounded-xl border border-slate-200 bg-slate-50/80 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <label className={`${labelClass} flex items-center gap-1.5 text-slate-700`}>
            <Package className="h-3.5 w-3.5 text-crimson-600" />
            Search {categoryLabel} Stock (Name / SKU / Barcode / Brand)
          </label>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full tabular-nums">
              Showing {items.length} {categoryLabel} {items.length === 1 ? 'item' : 'items'}
            </span>
            {selectedErpItem && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums ${
                  stockCount > 0
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-100 text-rose-800 border border-rose-200'
                }`}
              >
                {stockCount} in stock
              </span>
            )}
          </div>
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={stockQuery}
            onFocus={() => setShowStockDropdown(true)}
            onChange={(e) => {
              setStockQuery(e.target.value);
              setShowStockDropdown(true);
            }}
            placeholder={`Search ${categoryLabel} Stock by Name, SKU Code, Barcode, or Brand (or type manually below)...`}
            className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-crimson-500 focus:border-crimson-500"
          />
          {stockQuery && (
            <button
              type="button"
              onClick={() => setStockQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear stock search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {items.length === 0 && (
          <p className="mt-2 text-xs text-slate-500">
            No {categoryLabel} stock items found — enter details manually below.
          </p>
        )}

        {showStockDropdown && (
          <div className="absolute left-4 right-4 z-20 mt-1.5 rounded-xl border border-slate-200 bg-white shadow-xl max-h-72 overflow-y-auto">
            {filteredStockItems.length === 0 ? (
              <p className="px-4 py-3 text-xs text-slate-500">
                {items.length === 0
                  ? `No ${categoryLabel} stock items found — enter details manually below`
                  : `No ${categoryLabel} stock item matched — you can enter Brand, Model Name, and Amount manually below.`}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {filteredStockItems.map((it) => {
                  const st = Number(it.stock ?? 0);
                  const displayPrice =
                    Number(it.emiPrice) > 0 ? Number(it.emiPrice) : Number(it.sellingPrice || 0);
                  return (
                    <li key={it.id}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handlePickItem(it);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{it.name}</p>
                          <p className="text-xs text-slate-500 truncate">
                            {it.brand ? `${it.brand} • ` : ''}
                            SKU: {it.code}
                            {it.barcode ? ` • Barcode: ${it.barcode}` : ''}
                            {it.subCategory ? ` • ${it.subCategory}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="text-xs font-bold text-slate-900 tabular-nums">
                            ₹{displayPrice.toLocaleString('en-IN')}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                              st > 0
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {st} in stock
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {selectedErpItem && (
          <div className="mt-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs">
              <div className="flex items-center gap-2 text-slate-700 min-w-0">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="truncate">
                  Linked Stock: <strong className="text-slate-900">{selectedErpItem.name}</strong>{' '}
                  <span className="text-slate-500">({selectedErpItem.code})</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => onClearStockItem?.()}
                className="text-xs font-semibold text-slate-500 hover:text-crimson-600 shrink-0"
              >
                Unlink Stock
              </button>
            </div>

            {stockCount <= 0 && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-medium text-amber-800"
              >
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>0 in stock — saving will record override without decrementing stock</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className={labelClass}>Bill No *</label>
          <input
            className={inputClass}
            value={purchase.billNo}
            onChange={(e) => setField('billNo', e.target.value)}
            placeholder="NA-2026-101"
            required
          />
        </div>
        <div>
          <label className={labelClass}>Brand</label>
          <input
            list="emi-brand-options"
            className={inputClass}
            value={purchase.brand}
            onChange={(e) => handleBrandChange(e.target.value)}
            placeholder={placeholders.brand}
          />
          <datalist id="emi-brand-options">
            {brandSuggestions.map((b) => (
              <option key={b} value={b} />
            ))}
          </datalist>
        </div>
        <div>
          <div className="flex items-center justify-between gap-2">
            <label className={labelClass}>Model Name</label>
            {selectedErpItem && (
              <span
                className={`text-[11px] font-bold tabular-nums ${
                  stockCount > 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {stockCount} in stock
              </span>
            )}
          </div>
          <input
            list="emi-model-options"
            className={inputClass}
            value={purchase.modelName}
            onChange={(e) => handleModelChange(e.target.value)}
            placeholder={placeholders.model}
          />
          <datalist id="emi-model-options">
            {modelSuggestions.map((it) => (
              <option
                key={it.id}
                value={it.name}
                label={`${it.brand ? `${it.brand} • ` : ''}${it.code} • ${Number(
                  it.stock ?? 0
                )} in stock`}
              />
            ))}
          </datalist>
          {modelSuggestions.length > 0 && (
            <p className="text-[11px] text-slate-400 mt-1">
              {modelSuggestions.length} stock model{modelSuggestions.length === 1 ? '' : 's'} available
              {purchase.brand ? ` for ${purchase.brand}` : ` in ${categoryLabel}`}
            </p>
          )}
        </div>

        {purchase.category === 'MOBILE' && (
          <>
            <div>
              <label className={labelClass}>Sub Category</label>
              <select
                className={inputClass}
                value={purchase.subCategory}
                onChange={(e) => setField('subCategory', e.target.value)}
              >
                {MOBILE_SUBS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
                {purchase.subCategory && !MOBILE_SUBS.includes(purchase.subCategory) && (
                  <option value={purchase.subCategory}>{purchase.subCategory}</option>
                )}
              </select>
            </div>
            <div>
              <label className={labelClass}>IMEI 1 * (15 Digits)</label>
              <input
                className={`${inputClass} tabular-nums`}
                maxLength={15}
                value={purchase.serialNoImei}
                onChange={(e) => setField('serialNoImei', e.target.value)}
                placeholder="15-digit IMEI number"
                required
              />
            </div>
            <div>
              <label className={labelClass}>IMEI 2</label>
              <input
                className={`${inputClass} tabular-nums`}
                maxLength={15}
                value={purchase.imei2}
                onChange={(e) => setField('imei2', e.target.value)}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className={labelClass}>RAM / Storage</label>
              <select
                className={inputClass}
                value={purchase.ramStorage}
                onChange={(e) => setField('ramStorage', e.target.value)}
              >
                <option value="">Select</option>
                {RAM_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
                {purchase.ramStorage && !RAM_OPTIONS.includes(purchase.ramStorage) && (
                  <option value={purchase.ramStorage}>{purchase.ramStorage}</option>
                )}
              </select>
            </div>
            <div>
              <label className={labelClass}>Color</label>
              <input
                className={inputClass}
                value={purchase.color}
                onChange={(e) => setField('color', e.target.value)}
                placeholder="Midnight Black"
              />
            </div>
          </>
        )}

        {purchase.category === 'HOME_APPLIANCE' && (
          <>
            <div>
              <label className={labelClass}>Appliance Type</label>
              <select
                className={inputClass}
                value={purchase.subCategory}
                onChange={(e) => setField('subCategory', e.target.value)}
              >
                {APPLIANCE_SUBS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
                {purchase.subCategory && !APPLIANCE_SUBS.includes(purchase.subCategory) && (
                  <option value={purchase.subCategory}>{purchase.subCategory}</option>
                )}
              </select>
            </div>
            <div>
              <label className={labelClass}>Serial Number *</label>
              <input
                className={inputClass}
                value={purchase.serialNoImei}
                onChange={(e) => setField('serialNoImei', e.target.value)}
                placeholder="Product Serial No"
                required
              />
            </div>
            <div>
              <label className={labelClass}>Capacity / Size</label>
              <input
                className={inputClass}
                value={purchase.capacity}
                onChange={(e) => setField('capacity', e.target.value)}
                placeholder="43 Inch / 260L / 1.5 Ton"
              />
            </div>
            <div>
              <label className={labelClass}>Installation Needed?</label>
              <select
                className={inputClass}
                value={purchase.installation}
                onChange={(e) => setField('installation', e.target.value)}
              >
                <option>No</option>
                <option>Yes</option>
              </select>
            </div>
          </>
        )}

        {purchase.category === 'FURNITURE' && (
          <>
            <div>
              <label className={labelClass}>Furniture Type</label>
              <select
                className={inputClass}
                value={purchase.subCategory}
                onChange={(e) => setField('subCategory', e.target.value)}
              >
                {FURNITURE_SUBS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
                {purchase.subCategory && !FURNITURE_SUBS.includes(purchase.subCategory) && (
                  <option value={purchase.subCategory}>{purchase.subCategory}</option>
                )}
              </select>
            </div>
            <div>
              <label className={labelClass}>Material</label>
              <select
                className={inputClass}
                value={purchase.material}
                onChange={(e) => setField('material', e.target.value)}
              >
                <option value="">Select</option>
                {MATERIAL_OPTIONS.map((mat) => (
                  <option key={mat} value={mat}>
                    {mat}
                  </option>
                ))}
                {purchase.material && !MATERIAL_OPTIONS.includes(purchase.material) && (
                  <option value={purchase.material}>{purchase.material}</option>
                )}
              </select>
            </div>
            <div>
              <label className={labelClass}>Size / Dimension</label>
              <input
                className={inputClass}
                value={purchase.dimension}
                onChange={(e) => setField('dimension', e.target.value)}
                placeholder="6 x 4 Cot / 3 Seater"
              />
            </div>
            <div>
              <label className={labelClass}>Custom Order?</label>
              <select
                className={inputClass}
                value={purchase.isCustomOrder}
                onChange={(e) => setField('isCustomOrder', e.target.value)}
              >
                <option>No</option>
                <option>Yes</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Color / Polish</label>
              <input
                className={inputClass}
                value={purchase.color}
                onChange={(e) => setField('color', e.target.value)}
                placeholder="Walnut Polish"
              />
            </div>
          </>
        )}

        <div>
          <label className={labelClass}>Buying Date</label>
          <input
            type="date"
            className={`${inputClass} tabular-nums`}
            value={purchase.buyingDate}
            onChange={(e) => setField('buyingDate', e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Total Product Amount ₹ *</label>
          <input
            type="number"
            min={1}
            className={`${inputClass} tabular-nums`}
            value={purchase.totalAmount}
            onChange={(e) => setField('totalAmount', e.target.value)}
            placeholder="30000"
            required
          />
        </div>
        <div>
          <label className={labelClass}>Down Payment ₹</label>
          <input
            type="number"
            min={0}
            className={`${inputClass} tabular-nums`}
            value={purchase.downPayment}
            onChange={(e) => setField('downPayment', e.target.value)}
            placeholder="0"
          />
        </div>
      </div>
    </div>
  );
}

export default memo(ProductFields);
