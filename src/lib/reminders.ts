import type { Db } from "./queries";

// Reminder emails, worked out once a day (see /api/cron/reminders). Only for active memberships of owners who
// have not turned reminders off. reminder_sends makes sure each one goes out once.
//   vaccine: from 14 days before a year has passed since the last vaccination recorded at a partner clinic
//   unused:  from 30 days before the membership ends, while some included services are still unused
//   ending:  from 14 days before the membership ends

export const VACCINE_DAYS = 14;
export const UNUSED_DAYS = 30;
export const ENDING_DAYS = 14;

export type Reminder = {
  kind: "vaccine" | "unused" | "ending";
  membershipId: string;
  ref: string;
  email: string;
  ownerName: string;
  petName: string;
  // The vaccination's due date, or the membership's last day.
  date: string;
  // Vaccine names, or the services still unused.
  items: string[];
};

const active = `m.status = 'active' and m.started_on <= $1::date and m.ends_on > $1::date and o.reminders_off_at is null`;

export async function dueReminders(db: Db, today: string): Promise<Reminder[]> {
  const vaccines = await db.query<{ membership_id: string; email: string; full_name: string; pet_name: string; due: string; names: string[] }>(
    `with last_shot as (
       select p.id as pet_id, e.service_code, s.name_hu, max(r.service_date) as last_on
       from redemptions r
       join entitlements e on e.id = r.entitlement_id
       join services s on s.code = e.service_code
       join memberships pm on pm.id = e.membership_id
       join pets p on p.id = pm.pet_id
       where e.service_code like 'VAX%' and r.quantity = 1
         and not exists (select 1 from redemptions x where x.reverses_id = r.id)
       group by p.id, e.service_code, s.name_hu
     )
     select m.id as membership_id, o.email, o.full_name, p.name as pet_name,
            ((l.last_on + interval '1 year')::date)::text as due, array_agg(l.name_hu order by l.name_hu) as names
     from last_shot l
     join pets p on p.id = l.pet_id
     join owners o on o.id = p.owner_id
     join memberships m on m.pet_id = p.id
     where ${active}
       and (l.last_on + interval '1 year')::date between $1::date and $1::date + ${VACCINE_DAYS}
     group by m.id, o.email, o.full_name, p.name, l.last_on`,
    [today],
  );

  const ending = await db.query<{ membership_id: string; email: string; full_name: string; pet_name: string; last_day: string; days_left: number; unused: string[] }>(
    `select m.id as membership_id, o.email, o.full_name, p.name as pet_name, (m.ends_on - 1)::text as last_day,
            (m.ends_on - $1::date)::int as days_left,
            coalesce(array(
              select s.name_hu from entitlements e
              join services s on s.code = e.service_code
              left join lateral (
                select coalesce(sum(r.quantity), 0) as used, coalesce(sum(r.amount_used_ft), 0) as used_ft
                from redemptions r where r.entitlement_id = e.id
              ) u on true
              where e.membership_id = m.id
                and ((e.quantity is not null and e.quantity - u.used > 0) or (e.allowance_ft is not null and e.allowance_ft - u.used_ft > 0))
              order by s.sort_order
            ), '{}') as unused
     from memberships m
     join pets p on p.id = m.pet_id
     join owners o on o.id = p.owner_id
     where ${active} and m.ends_on - $1::date <= ${UNUSED_DAYS}`,
    [today],
  );

  const out: Reminder[] = vaccines.map((v) => ({
    kind: "vaccine",
    membershipId: v.membership_id,
    ref: v.due,
    email: v.email,
    ownerName: v.full_name,
    petName: v.pet_name,
    date: v.due,
    items: v.names,
  }));
  for (const m of ending) {
    const base = { membershipId: m.membership_id, ref: m.last_day, email: m.email, ownerName: m.full_name, petName: m.pet_name, date: m.last_day };
    if (m.unused.length > 0) out.push({ ...base, kind: "unused", items: m.unused });
    if (m.days_left <= ENDING_DAYS) out.push({ ...base, kind: "ending", items: [] });
  }
  // Leave out what already went out.
  const sent = await db.query<{ kind: string; membership_id: string; ref: string }>(
    "select kind, membership_id, ref from reminder_sends where membership_id = any($1::uuid[])",
    [[...new Set(out.map((r) => r.membershipId))]],
  );
  const done = new Set(sent.map((s) => `${s.kind}|${s.membership_id}|${s.ref}`));
  return out.filter((r) => !done.has(`${r.kind}|${r.membershipId}|${r.ref}`));
}

// Claims a reminder before sending, so two runs at once cannot both send it. False if it was already claimed.
export async function claimReminder(db: Db, r: Pick<Reminder, "kind" | "membershipId" | "ref">): Promise<boolean> {
  const rows = await db.query(
    "insert into reminder_sends (kind, membership_id, ref) values ($1, $2, $3) on conflict do nothing returning kind",
    [r.kind, r.membershipId, r.ref],
  );
  return rows.length > 0;
}

// A failed email gives the claim back, so the next day's run tries again.
export async function releaseReminder(db: Db, r: Pick<Reminder, "kind" | "membershipId" | "ref">): Promise<void> {
  await db.query("delete from reminder_sends where kind = $1 and membership_id = $2 and ref = $3", [r.kind, r.membershipId, r.ref]);
}
