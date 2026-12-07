-- CreateTable
CREATE TABLE "WhatsAppTemplate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "category" TEXT NOT NULL DEFAULT 'UTILITY',
    "module" TEXT NOT NULL DEFAULT 'Custom Automation',
    "title" TEXT NOT NULL,
    "description" TEXT,
    "headerText" TEXT,
    "bodyText" TEXT NOT NULL,
    "footerText" TEXT,
    "buttons" JSONB,
    "variables" JSONB NOT NULL,
    "exampleValues" JSONB NOT NULL,
    "metaId" TEXT,
    "metaStatus" TEXT NOT NULL DEFAULT 'NOT_SUBMITTED',
    "qualityScore" TEXT,
    "rejectedReason" TEXT,
    "syncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WhatsAppTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WhatsAppAutomationRule" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "triggerType" TEXT NOT NULL,
    "keywords" TEXT,
    "timeWindow" TEXT,
    "templateName" TEXT,
    "replyText" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "runCount" INTEGER NOT NULL DEFAULT 0,
    "lastRunAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WhatsAppAutomationRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WhatsAppMessageLog" (
    "id" TEXT NOT NULL,
    "direction" TEXT NOT NULL DEFAULT 'OUTBOUND',
    "mobile" TEXT NOT NULL,
    "customerName" TEXT,
    "templateName" TEXT,
    "automationSlug" TEXT,
    "messageBody" TEXT NOT NULL,
    "whatsappMsgId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'SENT',
    "errorDetail" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WhatsAppMessageLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WhatsAppTemplate_name_language_key" ON "WhatsAppTemplate"("name", "language");

-- CreateIndex
CREATE UNIQUE INDEX "WhatsAppAutomationRule_slug_key" ON "WhatsAppAutomationRule"("slug");

-- CreateIndex
CREATE INDEX "WhatsAppMessageLog_whatsappMsgId_idx" ON "WhatsAppMessageLog"("whatsappMsgId");

-- CreateIndex
CREATE INDEX "WhatsAppMessageLog_mobile_idx" ON "WhatsAppMessageLog"("mobile");
