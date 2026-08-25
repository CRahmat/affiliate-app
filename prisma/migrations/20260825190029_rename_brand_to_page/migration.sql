-- Rename Brand concept to Page (table + FK columns), preserving all existing rows.
RENAME TABLE `Brand` TO `Page`;
ALTER TABLE `Category` CHANGE COLUMN `brandId` `pageId` VARCHAR(191) NOT NULL;
ALTER TABLE `Product` CHANGE COLUMN `brandId` `pageId` VARCHAR(191) NOT NULL;
