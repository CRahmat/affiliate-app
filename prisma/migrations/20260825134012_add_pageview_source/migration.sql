-- DropForeignKey
ALTER TABLE `Category` DROP FOREIGN KEY `Category_brandId_fkey`;

-- DropForeignKey
ALTER TABLE `Page` DROP FOREIGN KEY `Brand_organizationId_fkey`;

-- DropForeignKey
ALTER TABLE `Product` DROP FOREIGN KEY `Product_brandId_fkey`;

-- AlterTable
ALTER TABLE `PageView` ADD COLUMN `source` VARCHAR(191) NOT NULL DEFAULT 'PUBLIC';

-- CreateIndex
CREATE INDEX `PageView_organizationId_source_createdAt_idx` ON `PageView`(`organizationId`, `source`, `createdAt`);

-- AddForeignKey
ALTER TABLE `Category` ADD CONSTRAINT `Category_pageId_fkey` FOREIGN KEY (`pageId`) REFERENCES `Page`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Product` ADD CONSTRAINT `Product_pageId_fkey` FOREIGN KEY (`pageId`) REFERENCES `Page`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Page` ADD CONSTRAINT `Page_organizationId_fkey` FOREIGN KEY (`organizationId`) REFERENCES `Organization`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- RenameIndex
ALTER TABLE `Category` RENAME INDEX `Category_brandId_slug_key` TO `Category_pageId_slug_key`;

-- RenameIndex
ALTER TABLE `Page` RENAME INDEX `Brand_organizationId_IsDeleted_idx` TO `Page_organizationId_IsDeleted_idx`;

-- RenameIndex
ALTER TABLE `Page` RENAME INDEX `Brand_organizationId_slug_key` TO `Page_organizationId_slug_key`;

-- RenameIndex
ALTER TABLE `Page` RENAME INDEX `Brand_sortOrder_idx` TO `Page_sortOrder_idx`;

-- RenameIndex
ALTER TABLE `Product` RENAME INDEX `Product_brandId_idx` TO `Product_pageId_idx`;
