import { createContext, useContext, useState } from 'react';
import { initialEmiAccounts } from '../data/emi';

const EmiContext = createContext(null);

export function EmiProvider({ children }) {
  const [emiAccounts, setEmiAccounts] = useState(initialEmiAccounts);

  const addEmiAccount = (account) => {
    setEmiAccounts((prev) => [{ ...account, id: Date.now() }, ...prev]);
  };

  return (
    <EmiContext.Provider value={{ emiAccounts, setEmiAccounts, addEmiAccount }}>
      {children}
    </EmiContext.Provider>
  );
}

export const useEmi = () => useContext(EmiContext);
