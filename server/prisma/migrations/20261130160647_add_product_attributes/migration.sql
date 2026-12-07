-- AlterTable
ALTER TABLE "Purchase" ADD COLUMN     "attributes" JSONB,
ADD COLUMN     "deliveryDate" TIMESTAMP(3),
ADD COLUMN     "subCategory" TEXT,
ADD COLUMN     "warrantyEnd" TIMESTAMP(3),
ALTER COLUMN "downPayment" SET DEFAULT 0;
