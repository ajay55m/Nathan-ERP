import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
import { initialPurchaseOrders } from '../data/purchase';
import { useAuth } from './AuthContext';

const PurchaseContext = createContext(null);

const normalizePo = (po) => ({
  ...po,
  subtotal: Number(po.subtotal || 0),
  taxAmount: Number(po.taxAmount || 0),
  totalAmount: Number(po.totalAmount || 0),
  itemsCount: Number(po.itemsCount || (Array.isArray(po.items) ? po.items.length : 1)),
});

export function PurchaseProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState(initialPurchaseOrders);

  const refreshPurchases = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/erp/purchases');
      if (Array.isArray(res.data) && res.data.length > 0) {
        setOrders(res.data.map(normalizePo));
      }
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshPurchases();
  }, [refreshPurchases]);

  const addOrder = async (po) => {
    try {
      const res = await api.post('/erp/purchases', po);
      const created = normalizePo(res.data);
      setOrders((prev) => [created, ...prev]);
      return created;
    } catch {
      const local = normalizePo({ ...po, id: Date.now() });
      setOrders((prev) => [local, ...prev]);
      return local;
    }
  };

  const updateOrder = async (id, updated) => {
    try {
      const res = await api.patch(`/erp/purchases/${id}`, updated);
      const saved = normalizePo(res.data);
      setOrders((prev) => prev.map((po) => (String(po.id) === String(id) ? saved : po)));
      return saved;
    } catch {
      setOrders((prev) =>
        prev.map((po) => (String(po.id) === String(id) ? normalizePo({ ...updated, id: po.id }) : po))
      );
    }
  };

  const deleteOrder = async (id) => {
    try {
      await api.delete(`/erp/purchases/${id}`);
    } catch {
      // ignore
    }
    setOrders((prev) => prev.filter((po) => String(po.id) !== String(id)));
  };

  return (
    <PurchaseContext.Provider
      value={{
        orders,
        purchaseOrders: orders,
        refreshPurchases,
        addOrder,
        addPurchaseOrder: addOrder,
        updateOrder,
        updatePurchaseOrder: updateOrder,
        deleteOrder,
        deletePurchaseOrder: deleteOrder,
      }}
    >
      {children}
    </PurchaseContext.Provider>
  );
}

export const usePurchaseOrders = () => useContext(PurchaseContext);
export const usePurchase = () => useContext(PurchaseContext);
