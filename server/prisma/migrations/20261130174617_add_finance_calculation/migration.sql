-- CreateEnum
CREATE TYPE "InterestType" AS ENUM ('FLAT', 'REDUCING', 'NO_COST');

-- AlterTable
ALTER TABLE "EmiPlan" ADD COLUMN     "advanceEmiCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "interestRate" DECIMAL(5,2) NOT NULL DEFAULT 0,
ADD COLUMN     "interestType" "InterestType" NOT NULL DEFAULT 'REDUCING',
ADD COLUMN     "otherCharges" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "processingFee" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN     "totalInterest" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "totalPayable" DECIMAL(12,2) NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "finance_schemes" (
    "id" TEXT NOT NULL,
    "financeType" "FinanceType" NOT NULL,
    "category" TEXT NOT NULL,
    "schemeName" TEXT NOT NULL,
    "interestRate" DECIMAL(5,2) NOT NULL,
    "interestType" "InterestType" NOT NULL,
    "processingFee" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "minAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "maxTenure" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "finance_schemes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "finance_schemes_schemeName_key" ON "finance_schemes"("schemeName");
