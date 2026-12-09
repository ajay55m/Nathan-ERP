-- CreateTable
CREATE TABLE "AppMenu" (
    "id" TEXT NOT NULL,
    "parentId" TEXT,
    "label" TEXT NOT NULL,
    "iconKey" TEXT NOT NULL DEFAULT 'faList',
    "route" TEXT,
    "matchPrefixes" JSONB,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "isCustom" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppMenu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoleMenuPermission" (
    "id" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "menuId" TEXT NOT NULL,
    "allowed" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RoleMenuPermission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserMenuPermission" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "menuId" TEXT NOT NULL,
    "allowed" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserMenuPermission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AppMenu_parentId_idx" ON "AppMenu"("parentId");

-- CreateIndex
CREATE INDEX "AppMenu_sortOrder_idx" ON "AppMenu"("sortOrder");

-- CreateIndex
CREATE INDEX "RoleMenuPermission_role_idx" ON "RoleMenuPermission"("role");

-- CreateIndex
CREATE UNIQUE INDEX "RoleMenuPermission_role_menuId_key" ON "RoleMenuPermission"("role", "menuId");

-- CreateIndex
CREATE INDEX "UserMenuPermission_userId_idx" ON "UserMenuPermission"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserMenuPermission_userId_menuId_key" ON "UserMenuPermission"("userId", "menuId");

-- AddForeignKey
ALTER TABLE "AppMenu" ADD CONSTRAINT "AppMenu_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "AppMenu"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoleMenuPermission" ADD CONSTRAINT "RoleMenuPermission_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "AppMenu"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMenuPermission" ADD CONSTRAINT "UserMenuPermission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMenuPermission" ADD CONSTRAINT "UserMenuPermission_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "AppMenu"("id") ON DELETE CASCADE ON UPDATE CASCADE;
