-- Up Migration
ALTER TABLE horses
  ADD COLUMN height_cm numeric(6,2) CHECK (height_cm > 0),
  ADD COLUMN mare_status text CHECK (mare_status IN ('available_for_sale', 'available_for_service', 'display_only')),
  ADD COLUMN embryo_program_role text CHECK (embryo_program_role IN ('donor', 'recipient'));

CREATE TABLE horse_achievements (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  horse_id bigint NOT NULL REFERENCES horses ON DELETE CASCADE,
  award_year integer NOT NULL CHECK (award_year BETWEEN 1900 AND 2200),
  title_ar text,
  title_en text,
  organizer_ar text,
  organizer_en text,
  CHECK (coalesce(nullif(trim(title_ar), ''), nullif(trim(title_en), '')) IS NOT NULL)
);
CREATE INDEX horse_achievements_horse ON horse_achievements(horse_id, award_year DESC);

-- Down Migration
DROP TABLE horse_achievements;
ALTER TABLE horses
  DROP COLUMN embryo_program_role,
  DROP COLUMN mare_status,
  DROP COLUMN height_cm;
