export default function ProductFields({ purchase, setPurchase, inputClass, labelClass }) {
  const setField = (key, value) => setPurchase((prev) => ({ ...prev, [key]: value }));

  return (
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
          className={inputClass}
          value={purchase.brand}
          onChange={(e) => setField('brand', e.target.value)}
          placeholder="Samsung / LG / Vivo"
        />
      </div>
      <div>
        <label className={labelClass}>Model Name</label>
        <input
          className={inputClass}
          value={purchase.modelName}
          onChange={(e) => setField('modelName', e.target.value)}
          placeholder="Galaxy A55 / 43 inch TV"
        />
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
              <option>Smartphone</option>
              <option>iPhone</option>
              <option>Tablet</option>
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
              <option>6GB / 128GB</option>
              <option>8GB / 128GB</option>
              <option>8GB / 256GB</option>
              <option>12GB / 256GB</option>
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
              <option>TV</option>
              <option>Fridge</option>
              <option>Washing Machine</option>
              <option>AC</option>
              <option>Mixer / Grinder</option>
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
              <option>Sofa</option>
              <option>Cot</option>
              <option>Dining Table</option>
              <option>Wardrobe</option>
              <option>TV Stand</option>
              <option>Pooja Stand</option>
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
              <option>Teak Wood</option>
              <option>Plywood</option>
              <option>Fabric</option>
              <option>Steel</option>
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
  );
}
