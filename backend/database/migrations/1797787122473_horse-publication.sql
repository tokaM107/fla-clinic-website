-- Up Migration
-- Approval alone cannot establish who actually published a legacy listing.
LOCK TABLE horses IN ACCESS EXCLUSIVE MODE;
DO $$
BEGIN
  IF EXISTS (SELECT FROM horses WHERE approved_by IS NOT NULL OR published) THEN
    RAISE EXCEPTION 'Review legacy horse approvals and publication times before migrating';
  END IF;
END $$;

ALTER TABLE horses RENAME COLUMN approved_by TO published_by;
ALTER TABLE horses RENAME CONSTRAINT horses_approved_by_fkey TO horses_published_by_fkey;
ALTER TABLE horses
  ADD COLUMN published_at timestamptz,
  ADD CONSTRAINT horses_publication_record CHECK (
    (published_by IS NULL) = (published_at IS NULL)
    AND (NOT published OR (owner_consent_at IS NOT NULL AND published_by IS NOT NULL))
  );

-- Down Migration
LOCK TABLE horses IN ACCESS EXCLUSIVE MODE;
DO $$
BEGIN
  IF EXISTS (SELECT FROM horses WHERE published_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Rollback would discard horse publication history';
  END IF;
END $$;
ALTER TABLE horses DROP CONSTRAINT horses_publication_record, DROP COLUMN published_at;
ALTER TABLE horses RENAME CONSTRAINT horses_published_by_fkey TO horses_approved_by_fkey;
ALTER TABLE horses RENAME COLUMN published_by TO approved_by;
