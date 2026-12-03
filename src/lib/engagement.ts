import { randomInt } from "node:crypto";
import type { Db } from "./queries";

// ---- Settings an admin can change ----

export async function familyDiscountPercent(db: Db): Promise<number> {
  const [row] = await db.query<{ value: string }>("select value::text from app_settings where key = 'family_discount_percent'");
  return row ? Number(row.value) : 0;
}

export async function setFamilyDiscountPercent(db: Db, percent: number, actor: string): Promise<void> {
  if (!Number.isFinite(percent) || percent < 0 || percent > 50) throw new Error("Invalid percent");
  await db.transaction(async (tx) => {
    await tx.query(
      `insert into app_settings (key, value, updated_by, updated_at) values ('family_discount_percent', $1, $2, now())
       on conflict (key) do update set value = excluded.value, updated_by = excluded.updated_by, updated_at = now()`,
      [percent, actor],
    );
    await tx.query(
      "insert into audit_log (actor, action, entity, entity_id, details) values ($1, 'setting.update', 'app_setting', 'family_discount_percent', $2::jsonb)",
      [actor, JSON.stringify({ value: percent })],
    );
  });
}

// ---- Invite-a-friend codes ----

// No 0/O or 1/I, so a code read out loud or copied by hand still works.
const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 6 }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join("");

export const isReferralCode = (value: string) => /^[A-Z0-9]{6}$/.test(value);

// The owner's code, made on first use.
export async function ensureReferralCode(db: Db, ownerId: string): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const [row] = await db.query<{ referral_code: string }>(
      `update owners set referral_code = coalesce(referral_code, $2) where id = $1
       and not exists (select 1 from owners where referral_code = $2 and id <> $1)
       returning referral_code`,
      [ownerId, newCode()],
    );
    if (row) return row.referral_code;
  }
  throw new Error("Could not make a referral code");
}

export async function referralCount(db: Db, ownerId: string): Promise<{ signups: number; members: number }> {
  const [row] = await db.query<{ signups: number; members: number }>(
    `select (select count(*)::int from waitlist_signups where referred_by_owner_id = $1) as signups,
            (select count(*)::int from owners where referred_by_owner_id = $1) as members`,
    [ownerId],
  );
  return row ?? { signups: 0, members: 0 };
}

// ---- An owner inviting their own clinic ----

const INVITES_PER_DAY = 5;

// False when the owner has already sent five today, so the list cannot be flooded.
export async function addOwnerClinicInvite(db: Db, ownerId: string, clinicName: string, town: string | null): Promise<boolean> {
  const rows = await db.query(
    `insert into clinic_suggestions (clinic_name, town, owner_id)
     select $2, $3, $1
     where (select count(*) from clinic_suggestions where owner_id = $1 and created_at > now() - interval '1 day') < $4
     returning id`,
    [ownerId, clinicName, town, INVITES_PER_DAY],
  );
  return rows.length > 0;
}

export function ownerClinicInvites(db: Db, ownerId: string) {
  return db.query<{ clinic_name: string; town: string | null; created_at: Date }>(
    "select clinic_name, town, created_at from clinic_suggestions where owner_id = $1 order by created_at desc limit 10",
    [ownerId],
  );
}

// ---- What the discount on unplanned care saved ----

// This calendar year in Budapest, over all of the owner's pets. The owner check is part of the query.
export async function ownerSavingsThisYear(db: Db, ownerId: string): Promise<{ savedFt: number; visits: number }> {
  const [row] = await db.query<{ saved_ft: number; visits: number }>(
    `select coalesce(sum(d.discount_ft), 0)::int as saved_ft, count(*)::int as visits
     from discount_visits d
     join memberships m on m.id = d.membership_id
     join pets p on p.id = m.pet_id
     where p.owner_id = $1
       and d.visit_date >= date_trunc('year', (now() at time zone 'Europe/Budapest'))::date`,
    [ownerId],
  );
  return { savedFt: row?.saved_ft ?? 0, visits: row?.visits ?? 0 };
}

// ---- Reminder emails on or off ----

export async function remindersOn(db: Db, ownerId: string): Promise<boolean> {
  const [row] = await db.query<{ off: boolean }>("select reminders_off_at is not null as off from owners where id = $1", [ownerId]);
  return !row?.off;
}

export async function setReminders(db: Db, ownerId: string, on: boolean): Promise<void> {
  await db.query(
    "update owners set reminders_off_at = case when $2 then null else coalesce(reminders_off_at, now()) end where id = $1",
    [ownerId, on],
  );
}

// ---- For the admin's owner page ----

export async function adminOwnerReferrals(db: Db, ownerId: string) {
  const [row] = await db.query<{
    code: string | null;
    referred_by_id: string | null;
    referred_by_name: string | null;
    signups: number;
    members: number;
    reminders_off: boolean;
  }>(
    `select o.referral_code as code, r.id as referred_by_id, r.full_name as referred_by_name,
            (select count(*)::int from waitlist_signups w where w.referred_by_owner_id = o.id) as signups,
            (select count(*)::int from owners x where x.referred_by_owner_id = o.id) as members,
            o.reminders_off_at is not null as reminders_off
     from owners o left join owners r on r.id = o.referred_by_owner_id
     where o.id::text = $1`,
    [ownerId],
  );
  return row ?? null;
}
