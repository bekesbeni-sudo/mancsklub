-- Owner features of 2026-11-30: family discount, invite-a-friend codes, reminder emails and owners
-- inviting their own clinic.

-- Business numbers that are not the price of one service, editable by an admin.
create table app_settings (
  key text primary key,
  value numeric not null check (value >= 0),
  updated_by text,
  updated_at timestamptz not null default now()
);

-- Second and further pets of an owner get this much off the monthly fee (Benjamin, 2026-11-30).
insert into app_settings (key, value) values ('family_discount_percent', 10);

-- Invite-a-friend: one code per owner, made the first time the owner opens the profile.
-- Only tracked for now: no reward is promised until the billing exists.
alter table owners add column referral_code text unique check (referral_code ~ '^[A-Z0-9]{6}$');
alter table owners add column referred_by_owner_id uuid references owners (id);
alter table waitlist_signups add column referred_by_owner_id uuid references owners (id);

-- Reminder emails. An owner can turn them off on the profile page.
alter table owners add column reminders_off_at timestamptz;

-- Which reminder went out for what, so nobody gets the same one twice.
-- ref names the occasion: the due date for a vaccine, the membership's end date for the others.
create table reminder_sends (
  kind text not null check (kind in ('vaccine', 'unused', 'ending')),
  membership_id uuid not null references memberships (id),
  ref text not null,
  sent_at timestamptz not null default now(),
  primary key (kind, membership_id, ref)
);

-- An owner asking us to sign up their own vet. Goes into the same list as the landing page's clinic box.
alter table clinic_suggestions add column owner_id uuid references owners (id);
alter table clinic_suggestions add column town text check (length(town) <= 80);
create index clinic_suggestions_owner on clinic_suggestions (owner_id, created_at) where owner_id is not null;

-- Private: RLS on, no policies and no grants. The app uses a server-side connection.
alter table app_settings enable row level security;
revoke all on app_settings from anon, authenticated;
alter table reminder_sends enable row level security;
revoke all on reminder_sends from anon, authenticated;
