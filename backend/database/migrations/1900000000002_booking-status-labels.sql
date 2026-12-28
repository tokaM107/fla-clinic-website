-- Up Migration
CREATE TABLE booking_status_labels (
    code text PRIMARY KEY,
    label_ar text NOT NULL CHECK (btrim(label_ar) <> ''),
    label_en text NOT NULL CHECK (btrim(label_en) <> '')
);

INSERT INTO booking_status_labels (code, label_ar, label_en) VALUES
    ('requested', 'قيد الطلب', 'Requested'),
    ('confirmed', 'مؤكد', 'Confirmed'),
    ('rejected', 'مرفوض', 'Rejected'),
    ('cancelled', 'ملغي', 'Cancelled');

-- Down Migration
DROP TABLE booking_status_labels;
