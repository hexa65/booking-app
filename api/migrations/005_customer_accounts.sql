-- Customers now have accounts. Name, phone and email are fixed at sign-up so a person
-- cannot book again under a different name. The database enforces it, not only the app.
CREATE TABLE customer_accounts (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL CHECK (length(trim(name)) >= 2),
  phone         TEXT NOT NULL UNIQUE CHECK (phone ~ '^\+[0-9]{8,15}$'),
  email         TEXT NOT NULL UNIQUE CHECK (email = lower(email) AND position('@' in email) > 1),
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE FUNCTION customer_accounts_lock_identity() RETURNS trigger AS $$
BEGIN
  IF NEW.name IS DISTINCT FROM OLD.name OR NEW.phone IS DISTINCT FROM OLD.phone OR NEW.email IS DISTINCT FROM OLD.email THEN
    RAISE EXCEPTION 'The name, phone and email of a customer account cannot be changed';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER customer_accounts_lock_identity
  BEFORE UPDATE ON customer_accounts FOR EACH ROW EXECUTE FUNCTION customer_accounts_lock_identity();

-- Online bookings and queue entries remember which account made them (manual and walk-in ones have none).
ALTER TABLE bookings      ADD COLUMN account_id INTEGER REFERENCES customer_accounts(id) ON DELETE SET NULL;
ALTER TABLE queue_entries ADD COLUMN account_id INTEGER REFERENCES customer_accounts(id) ON DELETE SET NULL;
CREATE INDEX bookings_account_idx ON bookings (account_id, business_id, starts_at);
CREATE INDEX queue_account_idx    ON queue_entries (account_id, business_id, status);

-- How many upcoming confirmed bookings one account may hold at one shop.
ALTER TABLE businesses ADD COLUMN max_active_bookings INTEGER NOT NULL DEFAULT 2 CHECK (max_active_bookings BETWEEN 1 AND 20);
