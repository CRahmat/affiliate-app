-- AlterTable
ALTER TABLE `theme` ADD COLUMN `blocks` JSON NULL,
    ADD COLUMN `headerVariant` VARCHAR(191) NOT NULL DEFAULT 'classic';
