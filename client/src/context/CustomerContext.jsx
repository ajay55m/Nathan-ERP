import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CustomerContext = createContext(null);

export function CustomerProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [customers, setCustomers] = useState([]);

  const refreshCustomers = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/customers');
      setCustomers(Array.isArray(res.data) ? res.data : []);
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCustomers();
  }, [refreshCustomers]);

  const addCustomer = async (customer) => {
    const mobile = String(customer.phone || customer.mobile || '').replace(/\D/g, '').slice(-10);
    const res = await api.post('/customers', {
      code: customer.code || undefined,
      name: customer.name,
      mobile,
      email: customer.email || undefined,
      city: customer.city || undefined,
      address: customer.address || undefined,
      gstin: customer.gstin || undefined,
      kycStatus: customer.kycStatus || 'Pending',
      status: customer.status || 'Active',
    });
    await refreshCustomers();
    return res.data;
  };

  const updateCustomer = async (id, updated) => {
    const mobile = String(updated.phone || updated.mobile || '').replace(/\D/g, '').slice(-10);
    const res = await api.patch(`/customers/${id}`, {
      ...updated,
      ...(mobile.length === 10 ? { mobile } : {}),
    });
    await refreshCustomers();
    return res.data;
  };

  const deleteCustomer = async (id) => {
    await api.delete(`/customers/${id}`);
    setCustomers((prev) => prev.filter((c) => String(c.id) !== String(id)));
  };

  return (
    <CustomerContext.Provider
      value={{ customers, refreshCustomers, addCustomer, updateCustomer, deleteCustomer }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export const useCustomers = () => useContext(CustomerContext);
