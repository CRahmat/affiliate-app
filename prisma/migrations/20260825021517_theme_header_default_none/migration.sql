-- AlterTable
ALTER TABLE `Domain` ALTER COLUMN `DateUp` DROP DEFAULT;

-- AlterTable
ALTER TABLE `Organization` ALTER COLUMN `DateUp` DROP DEFAULT;

-- AlterTable
ALTER TABLE `Theme` MODIFY `headerVariant` VARCHAR(191) NOT NULL DEFAULT 'none';
