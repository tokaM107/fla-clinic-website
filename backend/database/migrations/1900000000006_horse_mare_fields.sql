-- Up Migration
ALTER TABLE horses
  ADD COLUMN embryo_transfer_program boolean,
  ADD COLUMN embryo_transfer_role text CHECK (embryo_transfer_role IN ('donor', 'recipient')),
  ADD COLUMN mare_availability text CHECK (mare_availability IN ('for_sale', 'for_service', 'display_only')),
  ADD COLUMN production_record text,
  ADD CONSTRAINT horses_mare_fields_only CHECK (
    horse_type = 'mare' OR (
      embryo_transfer_program IS NULL AND embryo_transfer_role IS NULL
      AND mare_availability IS NULL AND production_record IS NULL
    )
  );

-- Down Migration
ALTER TABLE horses
  DROP CONSTRAINT horses_mare_fields_only,
  DROP COLUMN production_record,
  DROP COLUMN mare_availability,
  DROP COLUMN embryo_transfer_role,
  DROP COLUMN embryo_transfer_program;
