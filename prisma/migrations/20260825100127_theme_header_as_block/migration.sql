-- Fold each theme's separate `headerVariant` column into a real "header" block prepended
-- to `blocks`, so header is structured/edited/stored exactly like the other blocks
-- (hero, footer, etc.) instead of living in its own column with its own code path.
UPDATE `Theme`
SET `blocks` = JSON_MERGE_PRESERVE(
  JSON_ARRAY(
    JSON_OBJECT(
      'id', CONCAT('blk_header_', REPLACE(UUID(), '-', '')),
      'type', 'header',
      'variant', `headerVariant`,
      'colorOverride', JSON_OBJECT('accent', NULL, 'background', NULL, 'text', NULL),
      'style', JSON_OBJECT('fontFamily', NULL, 'fontSize', NULL, 'fontWeight', NULL, 'textAlign', NULL),
      'contentWidth', NULL
    )
  ),
  COALESCE(`blocks`, JSON_ARRAY())
)
WHERE `headerVariant` <> 'none';

-- AlterTable
ALTER TABLE `Theme` DROP COLUMN `headerVariant`;
