export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(num);
};

export const formatNumber = (num) => {
  return new Intl.NumberFormat('en-IN').format(Number(num) || 0);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const todayISO = () => new Date().toISOString().split('T')[0];

export const calculateEMI = (principal, annualRate, tenureMonths) => {
  const p = Number(principal) || 0;
  const n = Number(tenureMonths) || 1;
  const r = (Number(annualRate) || 0) / 12 / 100;
  if (p <= 0 || n <= 0) return { emi: 0, totalPayable: 0, totalInterest: 0 };
  if (r === 0) {
    const emi = Math.round(p / n);
    return { emi, totalPayable: emi * n, totalInterest: 0 };
  }
  const factor = Math.pow(1 + r, n);
  const emi = Math.round((p * r * factor) / (factor - 1));
  const totalPayable = emi * n;
  const totalInterest = Math.max(0, totalPayable - p);
  return { emi, totalPayable, totalInterest };
};
