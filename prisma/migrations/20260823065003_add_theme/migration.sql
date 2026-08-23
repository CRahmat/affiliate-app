-- CreateTable
CREATE TABLE `Theme` (
    `id` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `label` VARCHAR(191) NOT NULL,
    `mode` ENUM('LIGHT', 'DARK') NOT NULL DEFAULT 'LIGHT',
    `accent` VARCHAR(191) NOT NULL,
    `accentSoft` VARCHAR(191) NOT NULL,
    `band` VARCHAR(191) NOT NULL,
    `bandText` VARCHAR(191) NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Theme_key_key`(`key`),
    INDEX `Theme_sortOrder_idx`(`sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
