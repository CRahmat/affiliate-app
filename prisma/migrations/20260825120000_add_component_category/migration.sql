-- Introduce ComponentCategory as real master data, replacing the free-text
-- `Component.category` column with a proper FK. Existing distinct category values are
-- migrated into ComponentCategory rows and Component.categoryId backfilled before the
-- old column is dropped.

-- CreateTable
CREATE TABLE `ComponentCategory` (
    `id` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `label` VARCHAR(191) NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `DateIn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `DateUp` DATETIME(3) NOT NULL,
    `UserIn` VARCHAR(191) NULL,
    `UserUp` VARCHAR(191) NULL,
    `IsDeleted` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `ComponentCategory_key_key`(`key`),
    INDEX `ComponentCategory_sortOrder_idx`(`sortOrder`),
    INDEX `ComponentCategory_IsDeleted_idx`(`IsDeleted`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Backfill: one ComponentCategory row per distinct existing Component.category value.
INSERT INTO `ComponentCategory` (`id`, `key`, `label`, `sortOrder`, `DateIn`, `DateUp`, `IsDeleted`)
SELECT UUID(), `category`, `category`, 0, NOW(3), NOW(3), false
FROM (SELECT DISTINCT `category` FROM `Component`) AS distinct_categories;

-- AlterTable
ALTER TABLE `Component` ADD COLUMN `categoryId` VARCHAR(191) NULL;

-- Point every existing Component row at its migrated category.
UPDATE `Component` c
JOIN `ComponentCategory` cc ON cc.`key` = c.`category`
SET c.`categoryId` = cc.`id`;

-- AlterTable
ALTER TABLE `Component` MODIFY `categoryId` VARCHAR(191) NOT NULL;
ALTER TABLE `Component` DROP INDEX `Component_category_idx`;
ALTER TABLE `Component` DROP COLUMN `category`;
ALTER TABLE `Component` ADD CONSTRAINT `Component_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `ComponentCategory`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX `Component_categoryId_idx` ON `Component`(`categoryId`);
