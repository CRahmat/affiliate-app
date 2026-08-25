-- Rename createdAt/updatedAt -> DateIn/DateUp, add UserIn/UserUp/IsDeleted audit trail
-- columns on admin-managed models, and add helpful IsDeleted indexes. Existing timestamp
-- data is preserved via RENAME COLUMN (not drop+add). `id` generation switches from
-- cuid() to uuid() at the Prisma-client level only (String column, no DB change needed).

-- ===== Full audit trail: DateIn, DateUp, UserIn, UserUp, IsDeleted =====

ALTER TABLE `Theme`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Theme_IsDeleted_idx` ON `Theme`(`IsDeleted`);

ALTER TABLE `Component`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Component_IsDeleted_idx` ON `Component`(`IsDeleted`);

ALTER TABLE `PlatformAdmin`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `PlatformAdmin_IsDeleted_idx` ON `PlatformAdmin`(`IsDeleted`);

ALTER TABLE `Organization`
  RENAME COLUMN `createdAt` TO `DateIn`,
  ADD COLUMN `DateUp` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Organization_IsDeleted_idx` ON `Organization`(`IsDeleted`);

ALTER TABLE `Domain`
  RENAME COLUMN `createdAt` TO `DateIn`,
  ADD COLUMN `DateUp` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Domain_organizationId_IsDeleted_idx` ON `Domain`(`organizationId`, `IsDeleted`);

ALTER TABLE `AdminUser`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `AdminUser_organizationId_IsDeleted_idx` ON `AdminUser`(`organizationId`, `IsDeleted`);

ALTER TABLE `Role`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Role_organizationId_IsDeleted_idx` ON `Role`(`organizationId`, `IsDeleted`);

ALTER TABLE `Privilege`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Privilege_IsDeleted_idx` ON `Privilege`(`IsDeleted`);

ALTER TABLE `Category`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Category_organizationId_IsDeleted_idx` ON `Category`(`organizationId`, `IsDeleted`);

ALTER TABLE `Platform`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Platform_organizationId_IsDeleted_idx` ON `Platform`(`organizationId`, `IsDeleted`);

ALTER TABLE `Product`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Product_organizationId_IsDeleted_idx` ON `Product`(`organizationId`, `IsDeleted`);
CREATE INDEX `Product_organizationId_IsDeleted_DateIn_idx` ON `Product`(`organizationId`, `IsDeleted`, `DateIn`);

ALTER TABLE `Brand`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Brand_organizationId_IsDeleted_idx` ON `Brand`(`organizationId`, `IsDeleted`);

ALTER TABLE `ProductReview`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `ProductReview_productId_IsDeleted_idx` ON `ProductReview`(`productId`, `IsDeleted`);

ALTER TABLE `SiteSetting`
  ADD COLUMN `DateIn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE `StaffMember`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `StaffMember_organizationId_IsDeleted_idx` ON `StaffMember`(`organizationId`, `IsDeleted`);

ALTER TABLE `Milestone`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Milestone_organizationId_IsDeleted_idx` ON `Milestone`(`organizationId`, `IsDeleted`);

ALTER TABLE `Article`
  RENAME COLUMN `createdAt` TO `DateIn`,
  RENAME COLUMN `updatedAt` TO `DateUp`,
  ADD COLUMN `UserIn` VARCHAR(191) NULL,
  ADD COLUMN `UserUp` VARCHAR(191) NULL,
  ADD COLUMN `IsDeleted` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `Article_organizationId_IsDeleted_idx` ON `Article`(`organizationId`, `IsDeleted`);

-- ===== createdAt -> DateIn rename only (child collections replaced wholesale, no
-- individual edit/delete UI, so no soft-delete columns needed) =====

ALTER TABLE `ProductImage`
  RENAME COLUMN `createdAt` TO `DateIn`;

ALTER TABLE `ProductPlatformLink`
  RENAME COLUMN `createdAt` TO `DateIn`;
