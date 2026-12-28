-- Up Migration
CREATE TABLE horse_display_labels (
    field text NOT NULL CHECK (field IN ('type', 'breed', 'color', 'ownership', 'publication')),
    code text NOT NULL CHECK (btrim(code) <> ''),
    label_ar text NOT NULL CHECK (btrim(label_ar) <> ''),
    label_en text NOT NULL CHECK (btrim(label_en) <> ''),
    PRIMARY KEY (field, code)
);

-- Preserve the existing translations as editable reference data.
INSERT INTO horse_display_labels (field, code, label_ar, label_en) VALUES
    ('type', 'stallion', 'فحل', 'Stallion'),
    ('type', 'mare', 'فرس', 'Mare'),
    ('breed', 'Arabian', 'عربي', 'Arabian'),
    ('color', 'Grey', 'رمادي', 'Grey'),
    ('color', 'Bay', 'كميت', 'Bay'),
    ('color', 'Black', 'أسود', 'Black'),
    ('color', 'Chestnut', 'أشقر', 'Chestnut'),
    ('ownership', 'clinic', 'العيادة', 'Clinic'),
    ('ownership', 'customer', 'العميل', 'Customer'),
    ('publication', 'true', 'منشور', 'Published'),
    ('publication', 'false', 'غير منشور', 'Unpublished');

CREATE VIEW staff_horse_display AS
SELECT h.id, h.name_ar, h.name_en, h.horse_type, h.breed, h.color,
       h.ownership, h.published, h.owner_id,
       json_build_object(
         'ar', json_build_object(
           'type', COALESCE(t.label_ar, h.horse_type),
           'breed', COALESCE(b.label_ar, h.breed),
           'color', COALESCE(c.label_ar, h.color),
           'ownership', o.label_ar,
           'publication', p.label_ar
         ),
         'en', json_build_object(
           'type', COALESCE(t.label_en, h.horse_type),
           'breed', COALESCE(b.label_en, h.breed),
           'color', COALESCE(c.label_en, h.color),
           'ownership', o.label_en,
           'publication', p.label_en
         )
       ) AS labels
FROM horses h
LEFT JOIN horse_display_labels t ON t.field = 'type' AND t.code = h.horse_type
LEFT JOIN horse_display_labels b ON b.field = 'breed' AND b.code = h.breed
LEFT JOIN horse_display_labels c ON c.field = 'color' AND c.code = h.color
LEFT JOIN horse_display_labels o ON o.field = 'ownership' AND o.code = h.ownership
LEFT JOIN horse_display_labels p ON p.field = 'publication' AND p.code = h.published::text;

-- Down Migration
DROP VIEW staff_horse_display;
DROP TABLE horse_display_labels;
