import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
import { initialItems } from '../data/items';
import { useAuth } from './AuthContext';

const ItemsContext = createContext(null);

const normalizeItem = (it) => ({
  ...it,
  purchasePrice: Number(it.purchasePrice || 0),
  mrp: Number(it.mrp || 0),
  sellingPrice: Number(it.sellingPrice || 0),
  wholesalePrice: Number(it.wholesalePrice || 0),
  emiPrice: Number(it.emiPrice || 0),
  discount: Number(it.discount || 0),
  gst: Number(it.gst ?? 18),
  stock: Number(it.stock || 0),
  reorderLevel: Number(it.reorderLevel ?? 5),
});

export function ItemsProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState(initialItems);

  const refreshItems = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/erp/items');
      if (Array.isArray(res.data) && res.data.length > 0) {
        setItems(res.data.map(normalizeItem));
      }
    } catch {
      // keep existing items on transient error
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshItems();
  }, [refreshItems]);

  const addItem = async (item) => {
    try {
      const res = await api.post('/erp/items', item);
      setItems((prev) => [normalizeItem(res.data), ...prev]);
      return res.data;
    } catch {
      const local = normalizeItem({ ...item, id: Date.now() });
      setItems((prev) => [local, ...prev]);
      return local;
    }
  };

  const updateItem = async (id, updated) => {
    try {
      const res = await api.patch(`/erp/items/${id}`, updated);
      const saved = normalizeItem(res.data);
      setItems((prev) => prev.map((it) => (String(it.id) === String(id) ? saved : it)));
      return saved;
    } catch {
      setItems((prev) =>
        prev.map((it) => (String(it.id) === String(id) ? normalizeItem({ ...updated, id: it.id }) : it))
      );
    }
  };

  const deleteItem = async (id) => {
    try {
      await api.delete(`/erp/items/${id}`);
    } catch {
      // ignore if local-only
    }
    setItems((prev) => prev.filter((it) => String(it.id) !== String(id)));
  };

  return (
    <ItemsContext.Provider value={{ items, setItems, refreshItems, addItem, updateItem, deleteItem }}>
      {children}
    </ItemsContext.Provider>
  );
}

export const useItems = () => useContext(ItemsContext);
