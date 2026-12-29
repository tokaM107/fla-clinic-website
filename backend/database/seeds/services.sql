-- Clinic catalogue update, 25 December 2026. Imports drafts without overwriting staff edits.
INSERT INTO services (
  slug, name_ar, name_en, booking_method, base_price, currency, price_unit,
  catalogue_price_note, booking_location_required, description_ar, description_en
)
VALUES
  (
    'uterine-swab', 'أخذ مسحة رحمية', 'Uterine Swab', 'appointment', 250, 'SAR', NULL, 'SAR 250', false,
    'إجراء تشخيصي تؤخذ فيه عينة من بطانة الرحم وتُرسل للمختبر، قبل التلقيح أو عند تأخر الحمل. يهدف إلى الكشف عن التهابات بكتيرية أو فطرية والمساعدة في تحديد المضاد الحيوي المناسب باختبار الحساسية.',
    'A diagnostic procedure in which a sample of the uterine lining is collected and sent to a laboratory, before breeding or when conception is delayed. It is intended to detect bacterial or fungal infection and help identify a suitable antibiotic through sensitivity testing.'
  ),
  (
    'uterine-lavage', 'غسيل رحمي', 'Uterine Lavage', 'appointment', NULL, NULL, NULL, 'SAR 200–250; confirm', false,
    'إجراء علاجي لغسل تجويف الرحم بمحلول ملحي معقم أو محاليل طبية ثم سحب السائل، لإزالة السوائل المتجمعة أو الالتهابات أو بقايا الدم والحيوانات المنوية بعد التلقيح. المضاد الحيوي غير مشمول ويُحسب منفصلًا. ورد أيضًا سعر 350 ريالًا؛ يلزم تأكيد السعر النهائي وما إذا كان يختلف حسب الحالة أو حجم الغسيل.',
    'A treatment that flushes the uterus with sterile saline or medical solutions and drains the fluid to remove accumulated fluid, inflammation, or residual blood and sperm after breeding. Antibiotics are not included and are charged separately. SAR 350 was also reported; the final price and whether it varies by case or lavage size need confirmation.'
  ),
  (
    'mare-ultrasound', 'فحص الفرس سونار', 'Mare Ultrasound Examination', 'appointment', 100, 'SAR', NULL, 'SAR 100', false,
    'فحص سونار مفرد دون فتح كارت كامل. قد يستخدم لفحص الرحم والمبايض قبل البيع أو الشراء، أو لمتابعة تبويض لمرة واحدة، أو لتأكيد الحمل وتقدير عمر الجنين وفحص نبضه.',
    'A single ultrasound examination without opening a full breeding package. It may be used to check the uterus and ovaries before sale or purchase, perform a one-off ovulation check, or confirm pregnancy and assess fetal age and heartbeat.'
  ),
  (
    'breeding-service', 'التشبية', 'Breeding Service (Teasing/Breeding)', 'breeding', NULL, NULL, NULL, 'Set after review', false,
    'خدمة واحدة يرسل العميل طلبها للعيادة. يختار Fresh أو Frozen بحسب توفر الفحل؛ تراجع العيادة التفاصيل والتوفر وتحدد الموعد والسعر النهائي. المقصود الدقيق بالتشبية وآلية تنفيذها يحتاجان إلى تأكيد.',
    'A single service requested for clinic review. The customer may request fresh or frozen semen depending on stallion availability; the clinic reviews details and availability, then sets the appointment and final price. The precise meaning and procedure of this service need confirmation.'
  ),
  (
    'semen-collection-analysis', 'تجميع سيمن وفحصه', 'Semen Collection and Analysis', 'request', 500, 'SAR', NULL, 'SAR 500', false,
    'تجمع العيادة السائل المنوي من الفحل باستخدام المهبل الاصطناعي وتنقله إلى المختبر لتقييم حجم القذفة وتركيز الحيوانات المنوية وحركتها الكلية والتقدمية والتشوهات. قد تستخدم الخدمة لتقييم خصوبة الفحل أو تجهيز جرعة طازجة أو مبردة.',
    'The clinic collects semen from the stallion using an artificial vagina and takes it to the laboratory to assess ejaculate volume, sperm concentration, total and progressive motility, and abnormalities. It may be used to assess stallion fertility or prepare a fresh or chilled dose.'
  ),
  (
    'stallion-semen-freezing', 'فرزنة سيمن من فحل', 'Stallion Semen Freezing', 'request', 2000, 'SAR', 'session', 'SAR 2,000 per session/day', false,
    'تجمع العيادة السائل المنوي وتعالجه بمواد حافظة وتبرده تدريجيًا، ثم تحفظه في قصبات داخل النيتروجين السائل عند ‎-196°م. المرحلة الواحدة تعني عملية تجميع واحدة/يومًا واحدًا؛ ويتوقف عدد القصبات على كمية السيمن وجودته.',
    'The clinic collects semen, treats it with extenders, cools it gradually, and stores it in straws in liquid nitrogen at ‎-196°C. One session means one collection/day; the number of straws depends on semen quantity and quality.'
  ),
  (
    'horse-transport', 'نقل الخيل', 'Horse Transport', 'request', NULL, NULL, NULL, 'SAR 100 داخل الرحمانية؛ SAR 3 لكل كم خارجها', true,
    'نقل الخيل بعربة مخصصة بين المرابط أو الإسطبلات والعيادة. تراجع العيادة المسافة والتوفر والتكلفة النهائية. ورد في شرح سابق نطاق الجنادرية بدل الرحمانية، لذا يلزم تأكيد النطاق الجغرافي.',
    'Transport by a dedicated horse vehicle between studs or stables and the clinic. The clinic reviews distance, availability, and final cost. An earlier description named Janadriyah rather than Al Rahmaniyah, so the geographic boundary needs confirmation.'
  ),
  (
    'embryo-transfer', 'نقل أجنة', 'Embryo Transfer', 'request', 8000, 'SAR', NULL, 'SAR 8,000', false,
    'استخراج جنين من فرس واهبة بعد نحو 7–8 أيام من التلقيح ثم نقله إلى رحم فرس مستقبلة متزامنة هرمونيًا. السعر لا يشمل الفرس المستقبلة أو الأدوية؛ ورد في تحديث سابق أيضًا أنه لا يشمل رسوم تلقيح الفرس الواهبة. يلزم اعتماد قائمة المستثنيات النهائية، إذ يذكر النص الحالي «الشبوات» دون وضوح المقصود.',
    'An embryo is recovered from a donor mare about 7–8 days after breeding and transferred to a hormonally synchronized recipient mare. The price excludes the recipient mare and medication; an earlier update also excluded the donor mare’s breeding fees. Confirm the final exclusions, since the current wording about “foals/recipients” is unclear.'
  ),
  (
    'show-preparation', 'تجهيز الخيل للعروض', 'Show Preparation', NULL, NULL, NULL, NULL, 'No fixed price', false,
    'خدمة بطلب تواصل فقط. لا يظهر سعر ولا زر حجز مباشر. يتواصل العميل مع العيادة للاتفاق على التفاصيل والسعر، ويمكن تحويل الطلب لاحقًا إلى حجز عند الحاجة.',
    'Contact request only. Do not show a price or direct booking action. The customer contacts the clinic to agree on details and price; the request may later be converted into a booking if needed.'
  ),
  (
    'frozen-semen-storage', 'استلام سيمن مجمد وتخزينه', 'Frozen Semen Receipt and Storage', 'flexible', 200, 'SAR', 'month', 'SAR 200/month', false,
    'استلام قصبات السيمن المجمد الواردة من داخل المملكة أو خارجها وحفظها في خزانات النيتروجين السائل بالعيادة، مع تزويد الخزانات بالنيتروجين دوريًا. تعتمد التكلفة على مدة التخزين.',
    'Receipt of frozen semen straws from within or outside Saudi Arabia and storage in the clinic’s liquid-nitrogen tanks, with regular nitrogen replenishment. The total cost depends on the storage period.'
  ),
  (
    'boarding-monitoring', 'إيواء ومتابعة', 'Boarding and Monitoring', 'flexible', NULL, NULL, NULL, 'SAR 1,800; period to confirm', false,
    'إقامة الفرس في بوكس بالعيادة مع التغذية والتنظيف اليومي والمتابعة البيطرية/التناسلية خلال الإقامة. المدة التي يغطيها السعر غير مؤكدة؛ ورد أنها غالبًا شهرية وتحتاج إلى تأكيد.',
    'Boarding a mare in a clinic stall with daily feeding and cleaning and veterinary/reproductive monitoring during the stay. The period covered by the price is unconfirmed; it was described as often monthly and needs confirmation.'
  ),
  (
    'mare-foal-boarding', 'إيواء فرس + مولودة', 'Mare and Foal Boarding', 'flexible', NULL, NULL, NULL, 'SAR 2,200; period to confirm', false,
    'إيواء الفرس مع مهرها أو مهرتها مع مساحة مناسبة وزيادة في العلف والرعاية. المدة التي يغطيها السعر غير مؤكدة.',
    'Boarding a mare with her foal, with suitable space and additional feed and care. The period covered by the price is unconfirmed.'
  )
ON CONFLICT (slug) DO NOTHING;
