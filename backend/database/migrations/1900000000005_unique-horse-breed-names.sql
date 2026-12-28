-- Up Migration
CREATE UNIQUE INDEX horse_breed_label_ar_unique
    ON horse_display_labels (lower(btrim(label_ar))) WHERE field = 'breed';
CREATE UNIQUE INDEX horse_breed_label_en_unique
    ON horse_display_labels (lower(btrim(label_en))) WHERE field = 'breed';

-- Down Migration
DROP INDEX horse_breed_label_en_unique;
DROP INDEX horse_breed_label_ar_unique;
