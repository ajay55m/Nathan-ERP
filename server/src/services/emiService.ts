import prisma from '../config/prisma';
import { FinanceType, InterestType, Prisma } from '@prisma/client';
import { calculateFinance } from './financeCalculator';

export interface CreateEmiInput {
  purchase: {
    customerId: string;
    billNo: string;
    buyingDate: Date;
    category: string;
    subCategory?: string;
    brand?: string;
    modelName?: string;
    serialNoImei?: string;
    totalAmount: number;
    downPayment: number;
    warrantyEnd?: Date;
    deliveryDate?: Date;
    erpItemId?: string;
    attributes?: Prisma.InputJsonValue;
  };
  emiPlan: {
    financeType: FinanceType;
    loanAccountNo?: string;
    loanAmount: number;
    tenureMonths: number;
    dueDay: number;
    startDate: Date;
    interestRate?: number;
    interestType?: InterestType;
    processingFee?: number;
    otherCharges?: number;
    advanceEmiCount?: number;
    monthlyEmi?: number;
    totalInterest?: number;
    totalPayable?: number;
  };
}

export const createEmiWithInstallments = async (data: CreateEmiInput) => {
  const interestRate = data.emiPlan.interestRate ?? 0;
  const interestType: InterestType = data.emiPlan.interestType ?? 'REDUCING';
  const processingFee = data.emiPlan.processingFee ?? 0;
  const otherCharges = data.emiPlan.otherCharges ?? 0;
  const advanceEmiCount = Math.min(
    data.emiPlan.tenureMonths,
    Math.max(0, data.emiPlan.advanceEmiCount ?? 0)
  );

  const calc = calculateFinance({
    loanAmount: data.emiPlan.loanAmount,
    tenureMonths: data.emiPlan.tenureMonths,
    interestRate,
    interestType,
    processingFee,
    otherCharges,
  });

  const monthlyEmi = calc.monthlyEmi;

  const { erpItemId, ...purchaseData } = data.purchase;

  return prisma.$transaction(async (tx) => {
    const purchase = await tx.purchase.create({ data: purchaseData });
    if (erpItemId) {
      await tx.erpItem.updateMany({
        where: { id: erpItemId, stock: { gt: 0 } },
        data: { stock: { decrement: 1 } },
      });
    }
    const plan = await tx.emiPlan.create({
      data: {
        purchaseId: purchase.id,
        financeType: data.emiPlan.financeType,
        loanAccountNo: data.emiPlan.loanAccountNo,
        loanAmount: data.emiPlan.loanAmount,
        tenureMonths: data.emiPlan.tenureMonths,
        dueDay: data.emiPlan.dueDay,
        startDate: data.emiPlan.startDate,
        interestRate,
        interestType,
        processingFee,
        otherCharges,
        advanceEmiCount,
        totalInterest: calc.totalInterest,
        totalPayable: calc.totalPayable,
        monthlyEmi,
      },
    });

    const installments: Prisma.EmiInstallmentCreateManyInput[] = [];
    const dueDate = new Date(data.emiPlan.startDate);

    for (let i = 1; i <= data.emiPlan.tenureMonths; i++) {
      if (i <= advanceEmiCount) {
        installments.push({
          emiPlanId: plan.id,
          installmentNo: i,
          dueDate: new Date(data.purchase.buyingDate),
          amount: monthlyEmi,
          status: 'PAID',
          paidDate: new Date(data.purchase.buyingDate),
          paidAmount: monthlyEmi,
          paymentMode: 'ADVANCE_EMI',
        });
      } else {
        installments.push({
          emiPlanId: plan.id,
          installmentNo: i,
          dueDate: new Date(dueDate),
          amount: monthlyEmi,
          status: 'PENDING',
        });
        dueDate.setMonth(dueDate.getMonth() + 1);
      }
    }

    await tx.emiInstallment.createMany({ data: installments });
    return { purchase, plan, calculation: calc, totalInstallments: installments.length };
  });
};
