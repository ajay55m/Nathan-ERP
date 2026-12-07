import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
import { initialSuppliers } from '../data/suppliers';
import { useAuth } from './AuthContext';

const SupplierContext = createContext(null);

const normalizeSupplier = (s) => ({
  ...s,
  balancePayable: Number(s.balancePayable || 0),
});

export function SupplierProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [suppliers, setSuppliers] = useState(initialSuppliers);

  const refreshSuppliers = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/erp/suppliers');
      if (Array.isArray(res.data) && res.data.length > 0) {
        setSuppliers(res.data.map(normalizeSupplier));
      }
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshSuppliers();
  }, [refreshSuppliers]);

  const addSupplier = async (supplier) => {
    try {
      const res = await api.post('/erp/suppliers', supplier);
      setSuppliers((prev) => [normalizeSupplier(res.data), ...prev]);
      return res.data;
    } catch {
      const local = normalizeSupplier({ ...supplier, id: Date.now() });
      setSuppliers((prev) => [local, ...prev]);
      return local;
    }
  };

  const updateSupplier = async (id, updated) => {
    try {
      const res = await api.patch(`/erp/suppliers/${id}`, updated);
      const saved = normalizeSupplier(res.data);
      setSuppliers((prev) => prev.map((s) => (String(s.id) === String(id) ? saved : s)));
      return saved;
    } catch {
      setSuppliers((prev) =>
        prev.map((s) => (String(s.id) === String(id) ? normalizeSupplier({ ...updated, id: s.id }) : s))
      );
    }
  };

  const deleteSupplier = async (id) => {
    try {
      await api.delete(`/erp/suppliers/${id}`);
    } catch {
      // ignore
    }
    setSuppliers((prev) => prev.filter((s) => String(s.id) !== String(id)));
  };

  return (
    <SupplierContext.Provider
      value={{ suppliers, refreshSuppliers, addSupplier, updateSupplier, deleteSupplier }}
    >
      {children}
    </SupplierContext.Provider>
  );
}

export const useSuppliers = () => useContext(SupplierContext);
