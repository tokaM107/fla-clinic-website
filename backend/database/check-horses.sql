-- Disposable database after two seed runs. Roll back the simulated publication.
BEGIN;
DO $$
DECLARE
  customer bigint;
  publisher bigint;
  horse bigint;
BEGIN
  IF (SELECT count(*) FROM horses) <> 5
     OR (SELECT count(*) FROM horses WHERE horse_type = 'stallion') <> 3
     OR (SELECT count(*) FROM horses WHERE horse_type = 'mare') <> 2
     OR EXISTS (SELECT FROM horses WHERE ownership <> 'clinic' OR published
          OR published_by IS NOT NULL OR published_at IS NOT NULL OR owner_consent_at IS NOT NULL
          OR name_ar IS NULL OR name_en IS NULL) THEN
    RAISE EXCEPTION 'Expected five private bilingual demo horses';
  END IF;
  INSERT INTO users(auth_identity_id, display_name) VALUES ('demo-owner','Owner') RETURNING id INTO customer;
  INSERT INTO users(auth_identity_id, display_name) VALUES ('demo-staff','Publisher') RETURNING id INTO publisher;
  INSERT INTO user_roles VALUES (customer,'customer'), (publisher,'staff');
  INSERT INTO horses(ownership,owner_id,name_ar,horse_type) VALUES ('customer',customer,'اختبار','mare')
    RETURNING id INTO horse;
  UPDATE horses SET embryo_transfer_program = false, mare_availability = 'for_service'
    WHERE id = horse;
  BEGIN
    UPDATE horses SET embryo_transfer_role = 'donor' WHERE horse_type = 'stallion';
    RAISE EXCEPTION 'Mare fields allowed for a stallion';
  EXCEPTION WHEN check_violation THEN NULL; END;
  -- An unlisted value must remain visible and acquire translations without changing the horse.
  UPDATE horses SET color = 'Test color' WHERE id = horse;
  IF NOT EXISTS (SELECT FROM staff_horse_display WHERE id = horse
                 AND labels #>> '{ar,color}' = 'Test color'
                 AND labels #>> '{en,color}' = 'Test color') THEN
    RAISE EXCEPTION 'Missing fallback for a new color';
  END IF;
  INSERT INTO horse_display_labels (field, code, label_ar, label_en)
    VALUES ('color', 'Test color', 'لون تجريبي', 'Translated color');
  BEGIN
    INSERT INTO horse_display_labels (field, code, label_ar, label_en)
      VALUES ('breed', 'duplicate-en', 'سلالة مختلفة', ' arabian ');
    RAISE EXCEPTION 'Duplicate English breed name allowed';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    INSERT INTO horse_display_labels (field, code, label_ar, label_en)
      VALUES ('breed', 'duplicate-ar', ' عربي ', 'Different breed');
    RAISE EXCEPTION 'Duplicate Arabic breed name allowed';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    INSERT INTO horse_display_labels (field, code, label_ar, label_en)
      VALUES ('color', 'duplicate-en', 'لون مختلف', ' translated COLOR ');
    RAISE EXCEPTION 'Duplicate English color name allowed';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    INSERT INTO horse_display_labels (field, code, label_ar, label_en)
      VALUES ('color', 'duplicate-ar', ' لون تجريبي ', 'Different color');
    RAISE EXCEPTION 'Duplicate Arabic color name allowed';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  IF NOT EXISTS (SELECT FROM staff_horse_display WHERE id = horse
                 AND labels #>> '{ar,color}' = 'لون تجريبي'
                 AND labels #>> '{en,color}' = 'Translated color'
                 AND labels #>> '{ar,ownership}' = 'العميل'
                 AND labels #>> '{en,publication}' = 'Unpublished') THEN
    RAISE EXCEPTION 'Expected horse labels to reflect the current database values';
  END IF;
  BEGIN
    UPDATE horses SET published = true, published_by = publisher, published_at = now() WHERE id = horse;
    RAISE EXCEPTION 'Missing consent allowed';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    UPDATE horses SET published = true, owner_consent_at = now() WHERE ownership = 'clinic';
    RAISE EXCEPTION 'Missing publisher allowed';
  EXCEPTION WHEN check_violation THEN NULL; END;
  UPDATE horses SET owner_consent_at = now() WHERE id = horse;
  BEGIN
    UPDATE horses SET published = true, published_by = publisher WHERE id = horse;
    RAISE EXCEPTION 'Missing timestamp allowed';
  EXCEPTION WHEN check_violation THEN NULL; END;
  UPDATE horses SET published = true, published_by = publisher, published_at = now() WHERE id = horse;
  IF NOT EXISTS (SELECT FROM horses WHERE id = horse AND owner_id = customer
                 AND published_by = publisher AND published) THEN
    RAISE EXCEPTION 'Owner and publisher must remain independent';
  END IF;
END $$;
ROLLBACK;
