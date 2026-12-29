-- Up Migration
ALTER TABLE packages
  ADD COLUMN description_ar text,
  ADD COLUMN description_en text,
  ADD COLUMN features_ar text,
  ADD COLUMN features_en text,
  ADD COLUMN conditions_ar text,
  ADD COLUMN conditions_en text;

-- Down Migration
ALTER TABLE packages
  DROP COLUMN conditions_en,
  DROP COLUMN conditions_ar,
  DROP COLUMN features_en,
  DROP COLUMN features_ar,
  DROP COLUMN description_en,
  DROP COLUMN description_ar;
