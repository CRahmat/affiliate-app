-- AlterTable
ALTER TABLE `organization` ADD COLUMN `subscriptionExpiresAt` DATETIME(3) NULL,
    ADD COLUMN `subscriptionNotes` VARCHAR(191) NULL,
    ADD COLUMN `subscriptionPlan` VARCHAR(191) NOT NULL DEFAULT 'Free',
    ADD COLUMN `subscriptionStatus` ENUM('ACTIVE', 'TRIAL', 'SUSPENDED', 'EXPIRED') NOT NULL DEFAULT 'ACTIVE';
