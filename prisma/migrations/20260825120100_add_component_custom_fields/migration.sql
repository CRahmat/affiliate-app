-- Adds support for platform-admin-uploaded "custom" template components: sourceType
-- distinguishes hand-coded (BUILTIN) components from uploaded ones (CUSTOM), reviewStatus
-- gates whether an uploaded component has been approved yet (existing rows default to
-- APPROVED so they stay visible), and the new content columns hold the sanitized HTML/CSS
-- template plus its editable-field schema.

-- AlterTable
ALTER TABLE `Component`
  ADD COLUMN `sourceType` ENUM('BUILTIN', 'CUSTOM') NOT NULL DEFAULT 'BUILTIN',
  ADD COLUMN `reviewStatus` ENUM('DRAFT', 'APPROVED') NOT NULL DEFAULT 'APPROVED',
  ADD COLUMN `htmlTemplate` TEXT NULL,
  ADD COLUMN `cssSource` TEXT NULL,
  ADD COLUMN `fieldSchema` JSON NULL,
  ADD COLUMN `sourceUploadName` VARCHAR(191) NULL;

CREATE INDEX `Component_sourceType_idx` ON `Component`(`sourceType`);
CREATE INDEX `Component_reviewStatus_idx` ON `Component`(`reviewStatus`);
