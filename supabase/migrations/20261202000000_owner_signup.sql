-- Owners can now sign up in the app themselves (2026-12-02). Until card payment is ready they get an
-- account and a pet profile, and the membership starts later. Accounts made by an admin stay 'admin'.
alter table owners
  add column signup_source text not null default 'admin' check (signup_source in ('admin', 'app')),
  -- Which privacy notice the owner accepted at signup, and when. Empty for accounts made by an admin.
  add column privacy_version text,
  add column privacy_accepted_at timestamptz;
