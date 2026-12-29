-- Clinic catalogue update, 25 December 2026. Keep as drafts pending clinic publication approval.
INSERT INTO packages (
  slug, name_ar, name_en, description_ar, description_en, features_ar, features_en, price, currency
)
VALUES (
  'two-attempt-breeding',
  'فتح كارت محاولتين', 'Two-Attempt Breeding Package',
  'باقة لفرس واحدة تشمل محاولتين أو دورتين. عند عدم حدوث حمل في المحاولة الأولى، تُستخدم المحاولة الثانية في الدورة التالية.',
  'Two attempts or cycles for one mare. If the first attempt does not result in pregnancy, the second is used in the next cycle.',
  E'متابعة نمو البويضات بالسونار\nإبر التبويض\nالتلقيح الطبيعي أو الصناعي حسب الاتفاق\nتأكيد الحمل بالسونار',
  E'Ultrasound monitoring of follicle growth\nOvulation injections\nNatural breeding or artificial insemination as agreed\nPregnancy confirmation by ultrasound',
  1500, 'SAR'
), (
  'frozen-semen-two-attempt',
  'فتح كارت سيمن مجمد محاولتين', 'Frozen Semen Two-Attempt Package',
  'باقة لفرس واحدة تشمل محاولتين باستخدام السيمن المجمد.',
  'Two attempts for one mare using frozen semen.',
  'متابعة دقيقة بالسونار', 'Close ultrasound monitoring',
  2500, 'SAR'
)
ON CONFLICT (slug) DO NOTHING;
