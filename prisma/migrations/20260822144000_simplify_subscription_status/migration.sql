-- AlterTable
ALTER TABLE `organization` DROP COLUMN `subscriptionPlan`,
    MODIFY `subscriptionStatus` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE';
