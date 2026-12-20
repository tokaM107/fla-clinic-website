-- Fictional clinic horses. Default to private, with no implied owner consent.
INSERT INTO horses (ownership, name_ar, name_en, horse_type, breed, color, birth_date)
SELECT 'clinic', name_ar, name_en, horse_type, 'Arabian', color, birth_date
FROM (VALUES
  ('برق', 'Barq', 'stallion', 'Grey', DATE '2018-04-15'),
  ('شاهين', 'Shaheen', 'stallion', 'Bay', DATE '2019-05-12'),
  ('أصيل', 'Aseel', 'stallion', 'Black', DATE '2020-03-08'),
  ('نجمة', 'Najma', 'mare', 'Chestnut', DATE '2019-02-21'),
  ('لؤلؤة', 'Luluah', 'mare', 'Grey', DATE '2021-01-17')
) AS demo(name_ar, name_en, horse_type, color, birth_date)
WHERE NOT EXISTS (
  SELECT FROM horses h WHERE h.ownership = 'clinic'
    AND h.name_en = demo.name_en AND h.birth_date = demo.birth_date
);
