-- Weekly newsletters to the waitlist. Every letter has a link to unsubscribe, and
-- newsletter_sends records who got which letter, so nobody gets the same one twice.
alter table waitlist_signups add column unsubscribed_at timestamptz;

create table newsletter_sends (
  newsletter text not null,
  signup_id uuid not null references waitlist_signups (id) on delete cascade,
  sent_at timestamptz not null default now(),
  primary key (newsletter, signup_id)
);

-- Private: RLS on, no policies and no grants. The app uses a server-side connection.
alter table newsletter_sends enable row level security;
revoke all on newsletter_sends from anon, authenticated;
