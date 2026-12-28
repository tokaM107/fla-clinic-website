-- Up Migration
CREATE TABLE payment_status_labels (
    code text PRIMARY KEY,
    label_ar text NOT NULL CHECK (btrim(label_ar) <> ''),
    label_en text NOT NULL CHECK (btrim(label_en) <> '')
);

INSERT INTO payment_status_labels (code, label_ar, label_en) VALUES
    ('pending', 'بانتظار الدفع', 'Pending'),
    ('partially_paid', 'مدفوع جزئيًا', 'Partially paid'),
    ('paid', 'مدفوع', 'Paid'),
    ('failed', 'فشل الدفع', 'Failed'),
    ('refunded', 'مسترد', 'Refunded');

-- Down Migration
DROP TABLE payment_status_labels;
