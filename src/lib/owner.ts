import { createHash, randomBytes } from "node:crypto";
import { verifyPassword } from "./passwords";
import type { Db } from "./queries";

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// Returns null for an unknown email or too many requests. The caller shows the same message either way.
export async function createLoginToken(db: Db, email: string): Promise<string | null> {
  const [owner] = await db.query<{ id: string; last_minute: number; last_hour: number }>(
    `select o.id,
            count(*) filter (where t.created_at > now() - interval '1 minute')::int as last_minute,
            count(*) filter (where t.created_at > now() - interval '1 hour')::int as last_hour
     from owners o
     left join owner_login_tokens t on t.owner_id = o.id
     where o.email = $1
     group by o.id`,
    [email],
  );
  if (!owner || owner.last_minute >= 1 || owner.last_hour >= 5) return null;
  await db.query("delete from owner_login_tokens where owner_id = $1 and created_at < now() - interval '1 day'", [owner.id]);
  const token = randomBytes(32).toString("base64url");
  await db.query(
    `insert into owner_login_tokens (owner_id, token_hash, expires_at)
     values ($1, $2, now() + interval '1 hour')`,
    [owner.id, hashToken(token)],
  );
  return token;
}

// A link works once. It sets the password, cancels the owner's other open links and clears any lockout.
export function setPasswordWithLink(db: Db, token: string, passwordHash: string): Promise<string | null> {
  return db.transaction(async (tx) => {
    const [row] = await tx.query<{ owner_id: string }>(
      `update owner_login_tokens set used_at = now()
       where token_hash = $1 and used_at is null and expires_at > now()
       returning owner_id`,
      [hashToken(token)],
    );
    if (!row) return null;
    await tx.query("update owner_login_tokens set used_at = now() where owner_id = $1 and used_at is null", [row.owner_id]);
    await tx.query(
      `update owners set password_hash = $2, password_set_at = now(), failed_logins = 0, locked_until = null, last_login_at = now()
       where id = $1`,
      [row.owner_id, passwordHash],
    );
    return row.owner_id;
  });
}

const MAX_TRIES = 5;

// Keeps a failed login as slow as a real password check.
const DUMMY_HASH = `${"0".repeat(32)}:${"0".repeat(64)}`;

// Email and password. "locked" after 5 wrong passwords in a row, for 15 minutes.
// An owner without a password yet cannot sign in this way: they set one with an emailed link first.
export async function loginWithPassword(db: Db, email: string, password: string): Promise<string | "locked" | null> {
  const [owner] = await db.query<{ id: string; password_hash: string | null; locked: boolean }>(
    "select id, password_hash, coalesce(locked_until > now(), false) as locked from owners where email = $1",
    [email],
  );
  const valid = await verifyPassword(password, owner?.password_hash ?? DUMMY_HASH);
  if (!owner) return null;
  if (owner.locked) return "locked";
  if (!valid || !owner.password_hash) {
    await db.query(
      // A lockout that has run out starts the count again.
      `update owners
       set failed_logins = case when locked_until <= now() then 1 else failed_logins + 1 end,
           locked_until = case when locked_until <= now() then null
                               when failed_logins + 1 >= $2 then now() + interval '15 minutes'
                               else locked_until end
       where id = $1`,
      [owner.id, MAX_TRIES],
    );
    return null;
  }
  await db.query("update owners set failed_logins = 0, locked_until = null, last_login_at = now() where id = $1", [owner.id]);
  return owner.id;
}

export type OwnerPet = {
  pet_id: string;
  name: string;
  species: "dog" | "cat";
  breed: string | null;
  birth_date: string | null;
  membership_id: string | null;
  member_code: string | null;
  package_code: string | null;
  package_name: string | null;
  monthly_fee_ft: number | null;
  last_day: string | null;
  state: "active" | "expired" | "cancelled" | null;
};

// The app's own signup: the owner and their first pet in one go, already with a password.
// "taken" when the email already has an account; the owner then logs in instead.
export function signUpOwner(
  db: Db,
  input: { email: string; fullName: string; passwordHash: string; petName: string; species: "dog" | "cat"; privacyVersion: string },
): Promise<string | "taken"> {
  return db.transaction(async (tx) => {
    const [owner] = await tx.query<{ id: string }>(
      `insert into owners (email, full_name, password_hash, password_set_at, last_login_at, signup_source, privacy_version, privacy_accepted_at)
       values ($1, $2, $3, now(), now(), 'app', $4, now())
       on conflict (email) do nothing
       returning id`,
      [input.email, input.fullName, input.passwordHash, input.privacyVersion],
    );
    if (!owner) return "taken";
    await tx.query("insert into pets (owner_id, name, species) values ($1, $2, $3)", [owner.id, input.petName, input.species]);
    return owner.id;
  });
}

const today = "(now() at time zone 'Europe/Budapest')::date";

// Each pet once, with its current membership if it has one. ends_on is the first day after the membership.
export function ownerPets(db: Db, ownerId: string): Promise<OwnerPet[]> {
  return db.query<OwnerPet>(
    `select * from (
       select distinct on (p.id)
              p.id as pet_id, p.name, p.species, p.breed, p.birth_date::text,
              m.id as membership_id, m.member_code, m.package_code, k.name_hu as package_name, m.monthly_fee_ft,
              (m.ends_on - 1)::text as last_day,
              case when m.id is null then null
                   when m.status = 'cancelled' then 'cancelled'
                   when ${today} >= m.ends_on then 'expired'
                   else 'active' end as state
       from pets p
       left join memberships m on m.pet_id = p.id
       left join packages k on k.code = m.package_code
       where p.owner_id = $1
       order by p.id, (m.status = 'active') desc nulls last, m.started_on desc nulls last
     ) pets
     order by name`,
    [ownerId],
  );
}

export type OwnerMembership = {
  id: string;
  member_code: string;
  pet_name: string;
  package_name: string;
  monthly_fee_ft: number;
  last_day: string;
};

// The owner check is part of the query, so another owner's id finds nothing.
export async function ownerMembership(db: Db, ownerId: string, membershipId: string): Promise<OwnerMembership | null> {
  const [row] = await db.query<OwnerMembership>(
    `select m.id, m.member_code, p.name as pet_name, k.name_hu as package_name, m.monthly_fee_ft,
            (m.ends_on - 1)::text as last_day
     from memberships m
     join pets p on p.id = m.pet_id
     join packages k on k.code = m.package_code
     where m.id::text = $1 and p.owner_id = $2`,
    [membershipId, ownerId],
  );
  return row ?? null;
}

export type OwnerVisit = {
  id: string;
  service_date: string;
  service_name: string;
  clinic_name: string;
  allowance_used_ft: number;
};

// Corrected entries are left out, and so is what the clinic is paid: that is between us and the clinic.
export function ownerVisits(db: Db, membershipId: string): Promise<OwnerVisit[]> {
  return db.query<OwnerVisit>(
    `select r.id, r.service_date::text, s.name_hu as service_name, c.name as clinic_name,
            r.amount_used_ft as allowance_used_ft
     from redemptions r
     join entitlements e on e.id = r.entitlement_id
     join services s on s.code = e.service_code
     join clinics c on c.id = r.clinic_id
     where e.membership_id = $1 and r.quantity = 1
       and not exists (select 1 from redemptions x where x.reverses_id = r.id)
     order by r.service_date desc, r.created_at desc`,
    [membershipId],
  );
}

export type OwnerDiscountVisit = {
  id: string;
  visit_date: string;
  clinic_name: string;
  amount_ft: number;
  discount_ft: number;
};

// Unplanned care outside the package, paid by the owner to the clinic. These rows cannot be changed once recorded.
export function ownerDiscountVisits(db: Db, membershipId: string): Promise<OwnerDiscountVisit[]> {
  return db.query<OwnerDiscountVisit>(
    `select d.id, d.visit_date::text, c.name as clinic_name, d.amount_ft, d.discount_ft
     from discount_visits d
     join clinics c on c.id = d.clinic_id
     where d.membership_id = $1
     order by d.visit_date desc, d.created_at desc`,
    [membershipId],
  );
}

export type PartnerClinic = {
  id: string;
  name: string;
  address: string | null;
  town: string | null;
  district: string | null;
  discount_percent: string | null;
  latitude: number | null;
  longitude: number | null;
};

export function partnerClinics(db: Db): Promise<PartnerClinic[]> {
  return db.query<PartnerClinic>(
    `select id, name, address, town, district, discount_percent::text, latitude, longitude
     from clinics where contract_status = 'active' order by town nulls last, district nulls last, name`,
  );
}
