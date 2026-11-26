-- Owners sign in with email and password. The emailed link is only for setting or resetting the password.
-- After 5 wrong passwords in a row the account waits 15 minutes before the next try.
alter table owners
  add column password_hash text,
  add column password_set_at timestamptz,
  add column failed_logins int not null default 0,
  add column locked_until timestamptz,
  add column last_login_at timestamptz;

-- The links now set a password, so they live for an hour instead of 15 minutes (set in the app).
comment on table owner_login_tokens is 'Single-use links that let an owner set or reset their password.';
