-- Development examples only. Never overwrite a service edited by a developer.
INSERT INTO services (name_ar, name_en, booking_method, published, bookable, base_price)
SELECT name_ar, name_en, method, true, false, price
FROM (VALUES
  ('كشف بيطري (تجريبي)', 'Veterinary examination (demo)', 'appointment', 200),
  ('إيواء (تجريبي)', 'Boarding (demo)', 'flexible', 100)
) AS demo(name_ar, name_en, method, price)
WHERE NOT EXISTS (SELECT 1 FROM services s WHERE s.name_en = demo.name_en);
