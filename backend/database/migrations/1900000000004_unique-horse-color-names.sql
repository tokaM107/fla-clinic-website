-- Up Migration
CREATE UNIQUE INDEX horse_color_label_ar_unique
    ON horse_display_labels (lower(btrim(label_ar))) WHERE field = 'color';
CREATE UNIQUE INDEX horse_color_label_en_unique
    ON horse_display_labels (lower(btrim(label_en))) WHERE field = 'color';

-- Down Migration
DROP INDEX horse_color_label_en_unique;
DROP INDEX horse_color_label_ar_unique;
