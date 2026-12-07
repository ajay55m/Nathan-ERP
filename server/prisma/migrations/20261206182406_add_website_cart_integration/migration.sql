-- CreateTable
CREATE TABLE "WebsiteCart" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "customerName" TEXT,
    "customerMobile" TEXT,
    "customerEmail" TEXT,
    "items" JSONB NOT NULL DEFAULT '[]',
    "itemCount" INTEGER NOT NULL DEFAULT 0,
    "subtotal" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "deliveryFee" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "lastReminderAt" TIMESTAMP(3),
    "orderId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteCart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteOrder" (
    "id" TEXT NOT NULL,
    "orderNo" TEXT NOT NULL,
    "sessionId" TEXT,
    "customerId" TEXT,
    "customerName" TEXT NOT NULL,
    "customerMobile" TEXT NOT NULL,
    "addressLine1" TEXT NOT NULL,
    "landmark" TEXT,
    "town" TEXT NOT NULL,
    "pincode" TEXT NOT NULL,
    "addressType" TEXT NOT NULL DEFAULT 'home',
    "deliveryDate" TEXT,
    "deliverySlot" TEXT,
    "installation" BOOLEAN NOT NULL DEFAULT true,
    "paymentMode" TEXT NOT NULL DEFAULT 'COD',
    "upiId" TEXT,
    "subtotal" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "deliveryFee" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "items" JSONB NOT NULL,
    "saleOrderId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteLead" (
    "id" TEXT NOT NULL,
    "leadNo" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shopName" TEXT,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "city" TEXT,
    "gstin" TEXT,
    "topicOrType" TEXT,
    "message" TEXT,
    "items" JSONB,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteLead_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteCart_sessionId_key" ON "WebsiteCart"("sessionId");

-- CreateIndex
CREATE INDEX "WebsiteCart_status_idx" ON "WebsiteCart"("status");

-- CreateIndex
CREATE INDEX "WebsiteCart_customerMobile_idx" ON "WebsiteCart"("customerMobile");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteOrder_orderNo_key" ON "WebsiteOrder"("orderNo");

-- CreateIndex
CREATE INDEX "WebsiteOrder_customerMobile_idx" ON "WebsiteOrder"("customerMobile");

-- CreateIndex
CREATE INDEX "WebsiteOrder_status_idx" ON "WebsiteOrder"("status");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteLead_leadNo_key" ON "WebsiteLead"("leadNo");
