export type InterestMethod = 'FLAT' | 'REDUCING' | 'NO_COST';

export interface FinanceInput {
  loanAmount: number;
  tenureMonths: number;
  interestRate: number; // yearly %
  interestType: InterestMethod;
  processingFee?: number;
  otherCharges?: number;
}

export interface FinanceScheduleRow {
  month: number;
  principal: number;
  interest: number;
  emi: number;
  balance: number;
}

export interface FinanceResult {
  monthlyEmi: number;
  totalInterest: number;
  totalPayable: number; // loan + interest
  totalCustomerPays: number; // totalPayable + processingFee + otherCharges
  schedule: FinanceScheduleRow[];
}

export function calculateFinance(input: FinanceInput): FinanceResult {
  const { loanAmount, tenureMonths, interestRate, interestType } = input;
  const processingFee = input.processingFee || 0;
  const otherCharges = input.otherCharges || 0;

  if (loanAmount <= 0 || tenureMonths <= 0) {
    return {
      monthlyEmi: 0,
      totalInterest: 0,
      totalPayable: 0,
      totalCustomerPays: processingFee + otherCharges,
      schedule: [],
    };
  }

  // 1. NO COST EMI (mostly Mobile)
  if (interestType === 'NO_COST' || interestRate <= 0) {
    const emi = Math.ceil(loanAmount / tenureMonths);
    const totalPayable = emi * tenureMonths;
    return {
      monthlyEmi: emi,
      totalInterest: 0,
      totalPayable,
      totalCustomerPays: totalPayable + processingFee + otherCharges,
      schedule: [],
    };
  }

  // 2. FLAT INTEREST (mostly Furniture / In-House)
  // Formula: Interest = Principal * Rate% * (Months / 12)
  if (interestType === 'FLAT') {
    const totalInterest = loanAmount * (interestRate / 100) * (tenureMonths / 12);
    const totalPayable = loanAmount + totalInterest;
    const monthlyEmi = Math.ceil(totalPayable / tenureMonths);
    return {
      monthlyEmi,
      totalInterest: Math.round(totalInterest),
      totalPayable: Math.round(totalPayable),
      totalCustomerPays: Math.round(totalPayable + processingFee + otherCharges),
      schedule: [],
    };
  }

  // 3. REDUCING BALANCE (Bajaj / HDFC / Bank)
  // Formula: EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
  const r = interestRate / 100 / 12;
  const factor = Math.pow(1 + r, tenureMonths);
  const emi = (loanAmount * r * factor) / (factor - 1);
  const monthlyEmi = Math.ceil(emi);
  const totalPayable = monthlyEmi * tenureMonths;
  const totalInterest = Math.max(0, totalPayable - loanAmount);

  let balance = loanAmount;
  const schedule: FinanceScheduleRow[] = [];
  for (let i = 1; i <= tenureMonths; i++) {
    const interest = balance * r;
    const principal = monthlyEmi - interest;
    balance -= principal;
    schedule.push({
      month: i,
      principal: Math.round(principal),
      interest: Math.round(interest),
      emi: monthlyEmi,
      balance: Math.max(0, Math.round(balance)),
    });
  }

  return {
    monthlyEmi,
    totalInterest: Math.round(totalInterest),
    totalPayable,
    totalCustomerPays: totalPayable + processingFee + otherCharges,
    schedule,
  };
}
