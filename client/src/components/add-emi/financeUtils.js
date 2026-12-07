export const DEFAULT_SCHEMES = [
  { id: '1', financeType: 'BAJAJ', category: 'MOBILE', schemeName: 'Bajaj Mobile 0% - 9 Months', interestRate: 0, interestType: 'NO_COST', processingFee: 499 },
  { id: '2', financeType: 'BAJAJ', category: 'HOME_APPLIANCE', schemeName: 'Bajaj Appliance 12% - 12 Months', interestRate: 12, interestType: 'REDUCING', processingFee: 599 },
  { id: '3', financeType: 'HDFC', category: 'HOME_APPLIANCE', schemeName: 'HDFC Appliance 15% - 12 Months', interestRate: 15, interestType: 'REDUCING', processingFee: 499 },
  { id: '4', financeType: 'TVS_CREDIT', category: 'HOME_APPLIANCE', schemeName: 'TVS Credit 14% - 12 Months', interestRate: 14, interestType: 'REDUCING', processingFee: 399 },
  { id: '5', financeType: 'IN_HOUSE', category: 'FURNITURE', schemeName: 'In-House Furniture 18% Flat', interestRate: 18, interestType: 'FLAT', processingFee: 0 },
  { id: '6', financeType: 'IN_HOUSE', category: 'MOBILE', schemeName: 'In-House Mobile 18% Flat', interestRate: 18, interestType: 'FLAT', processingFee: 0 },
  { id: '7', financeType: 'BAJAJ', category: 'FURNITURE', schemeName: 'Bajaj Furniture 16% - 12 Months', interestRate: 16, interestType: 'REDUCING', processingFee: 999 },
];

export function calculateFinance({ loanAmount, tenureMonths, interestRate, interestType }) {
  if (!loanAmount || !tenureMonths) {
    return { monthlyEmi: 0, totalInterest: 0, totalPayable: 0, schedule: [] };
  }
  if (interestType === 'NO_COST' || interestRate === 0) {
    const emi = Math.ceil(loanAmount / tenureMonths);
    return { monthlyEmi: emi, totalInterest: 0, totalPayable: emi * tenureMonths, schedule: [] };
  }
  if (interestType === 'FLAT') {
    const totalInterest = loanAmount * (interestRate / 100) * (tenureMonths / 12);
    const totalPayable = loanAmount + totalInterest;
    const emi = Math.ceil(totalPayable / tenureMonths);
    return {
      monthlyEmi: emi,
      totalInterest: Math.round(totalInterest),
      totalPayable: Math.round(totalPayable),
      schedule: [],
    };
  }
  const r = interestRate / 100 / 12;
  const emi = Math.ceil((loanAmount * r * Math.pow(1 + r, tenureMonths)) / (Math.pow(1 + r, tenureMonths) - 1));
  let balance = loanAmount;
  const schedule = [];
  for (let i = 1; i <= tenureMonths; i++) {
    const interest = balance * r;
    const principal = emi - interest;
    balance -= principal;
    schedule.push({
      month: i,
      principal: Math.round(principal),
      interest: Math.round(interest),
      emi,
      balance: Math.max(0, Math.round(balance)),
    });
  }
  return {
    monthlyEmi: emi,
    totalInterest: emi * tenureMonths - loanAmount,
    totalPayable: emi * tenureMonths,
    schedule,
  };
}
