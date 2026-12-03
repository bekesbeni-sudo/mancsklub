import { beforeEach, describe, expect, it } from "vitest";
import { markSignupConverted } from "@/lib/admin-queries";
import {
  addOwnerClinicInvite,
  ensureReferralCode,
  familyDiscountPercent,
  ownerSavingsThisYear,
  referralCount,
  setFamilyDiscountPercent,
  setReminders,
} from "@/lib/engagement";
import { cancelMembership, createMembership, redeem, voidRedemption } from "@/lib/ledger";
import { openLocalDb } from "@/lib/local-db";
import { enrollMember, listSuggestions, recordDiscountVisit } from "@/lib/portal-queries";
import { addWaitlistSignup, type Db } from "@/lib/queries";
import { claimReminder, dueReminders } from "@/lib/reminders";
import { waitlistSchema } from "@/lib/validation";

const actor = "teszt";
let db: Db;
let clinicId: string;

const pet = (email: string, petName: string, species = "dog") =>
  enrollMember(db, { email, fullName: "Teszt Gazdi", phone: null, petName, species, birthDate: null, microchip: null });
const ownerOf = async (email: string) => (await db.query<{ id: string }>("select id from owners where email = $1", [email]))[0].id;
const fee = async (id: string) => (await db.query<{ monthly_fee_ft: number }>("select monthly_fee_ft from memberships where id = $1", [id]))[0].monthly_fee_ft;

beforeEach(async () => {
  db = await openLocalDb();
  await db.query("update service_prices set valid_from = '2024-01-01'");
  [{ id: clinicId }] = await db.query<{ id: string }>("insert into clinics (name, contract_status) values ('Partner', 'active') returning id");
});

describe("family discount", () => {
  it("lowers the fee of the second pet only, by the setting", async () => {
    expect(await familyDiscountPercent(db)).toBe(10);
    const first = await createMembership(db, { petId: await pet("csalad@example.hu", "Morzsi"), packageCode: "PLUSZ", startedOn: "2026-01-10", actor });
    const second = await createMembership(db, { petId: await pet("csalad@example.hu", "Cirmi", "cat"), packageCode: "PLUSZ", startedOn: "2026-02-01", actor });
    expect(await fee(first.id)).toBe(6990);
    expect(await fee(second.id)).toBe(Math.round(6990 * 0.9));
  });

  it("does not count another owner's pet, a cancelled membership, or a changed setting afterwards", async () => {
    const stranger = await createMembership(db, { petId: await pet("masik@example.hu", "Bodri"), packageCode: "PLUSZ", startedOn: "2026-01-10", actor });
    const mine = await createMembership(db, { petId: await pet("egy@example.hu", "Morzsi"), packageCode: "PLUSZ", startedOn: "2026-01-10", actor });
    expect(await fee(mine.id)).toBe(6990);
    await cancelMembership(db, { membershipId: mine.id, cancelledOn: "2026-02-01", actor });
    const next = await createMembership(db, { petId: await pet("egy@example.hu", "Cirmi", "cat"), packageCode: "PLUSZ", startedOn: "2026-03-01", actor });
    expect(await fee(next.id)).toBe(6990);
    expect(await fee(stranger.id)).toBe(6990);

    await setFamilyDiscountPercent(db, 0, actor);
    const third = await createMembership(db, { petId: await pet("egy@example.hu", "Bolha"), packageCode: "PLUSZ", startedOn: "2026-03-01", actor });
    expect(await fee(third.id)).toBe(6990);
  });

  it("refuses a nonsense percent", async () => {
    await expect(setFamilyDiscountPercent(db, 80, actor)).rejects.toThrow();
    await expect(setFamilyDiscountPercent(db, -1, actor)).rejects.toThrow();
  });
});

describe("invite-a-friend codes", () => {
  it("gives each owner one stable code", async () => {
    await pet("a@example.hu", "Morzsi");
    await pet("b@example.hu", "Cirmi", "cat");
    const a = await ensureReferralCode(db, await ownerOf("a@example.hu"));
    expect(a).toMatch(/^[A-Z0-9]{6}$/);
    expect(await ensureReferralCode(db, await ownerOf("a@example.hu"))).toBe(a);
    expect(await ensureReferralCode(db, await ownerOf("b@example.hu"))).not.toBe(a);
  });

  it("links a signup to the inviter, and the new member's owner after conversion", async () => {
    await pet("hivo@example.hu", "Morzsi");
    const inviter = await ownerOf("hivo@example.hu");
    const code = await ensureReferralCode(db, inviter);
    const signup = waitlistSchema.parse({ email: "uj@example.hu", species: "cat", petName: "Bodza", packageCode: "PLUSZ", referralCode: code.toLowerCase() });
    const { id } = await addWaitlistSignup(db, signup, "v1");
    expect(await referralCount(db, inviter)).toEqual({ signups: 1, members: 0 });

    const membership = await createMembership(db, { petId: await pet("uj@example.hu", "Bodza", "cat"), packageCode: "PLUSZ", startedOn: "2026-02-01", actor });
    await markSignupConverted(db, id!, membership.id);
    expect(await referralCount(db, inviter)).toEqual({ signups: 1, members: 1 });
  });

  it("ignores a malformed code, an unknown code and inviting yourself", async () => {
    expect(waitlistSchema.parse({ email: "x@example.hu", species: "dog", petName: "", referralCode: "<script>" }).referralCode).toBeNull();
    await pet("en@example.hu", "Morzsi");
    const me = await ownerOf("en@example.hu");
    const code = await ensureReferralCode(db, me);
    await addWaitlistSignup(db, waitlistSchema.parse({ email: "en@example.hu", species: "dog", petName: "", referralCode: code }), "v1");
    await addWaitlistSignup(db, waitlistSchema.parse({ email: "mas@example.hu", species: "dog", petName: "", referralCode: "ZZZZZZ" }), "v1");
    expect(await referralCount(db, me)).toEqual({ signups: 0, members: 0 });
  });
});

describe("owners inviting their clinic", () => {
  it("lands in the requested clinics list, at most five a day", async () => {
    await pet("gazdi@example.hu", "Morzsi");
    const owner = await ownerOf("gazdi@example.hu");
    for (let i = 0; i < 5; i++) expect(await addOwnerClinicInvite(db, owner, `Rendelő ${i}`, "Budapest")).toBe(true);
    expect(await addOwnerClinicInvite(db, owner, "Hatodik", null)).toBe(false);
    const rows = await listSuggestions(db, "Rendelő 0");
    expect(rows).toEqual([expect.objectContaining({ clinic: "Rendelő 0", town: "Budapest", source: "owner", owner_id: owner, email: "gazdi@example.hu" })]);
  });
});

describe("savings", () => {
  it("adds up this year's discounts of the owner's own pets only", async () => {
    const mine = await createMembership(db, { petId: await pet("gazdi@example.hu", "Morzsi"), packageCode: "PLUSZ", startedOn: "2026-01-10", actor });
    const other = await createMembership(db, { petId: await pet("masik@example.hu", "Bodri"), packageCode: "PLUSZ", startedOn: "2026-01-10", actor });
    const year = new Date().getFullYear();
    await recordDiscountVisit(db, { membershipId: mine.id, clinicId, visitDate: `${year}-01-20`, amountFt: 20000, discountFt: 2000, actor });
    await recordDiscountVisit(db, { membershipId: mine.id, clinicId, visitDate: `${year - 1}-12-20`, amountFt: 20000, discountFt: 9000, actor });
    await recordDiscountVisit(db, { membershipId: other.id, clinicId, visitDate: `${year}-01-20`, amountFt: 20000, discountFt: 5000, actor });
    expect(await ownerSavingsThisYear(db, await ownerOf("gazdi@example.hu"))).toEqual({ savedFt: 2000, visits: 1 });
  });
});

describe("reminders", () => {
  const kinds = (list: { kind: string }[]) => list.map((r) => r.kind).sort();

  it("reminds about unused services from 30 days and about the end from 14 days before", async () => {
    const m = await createMembership(db, { petId: await pet("gazdi@example.hu", "Morzsi"), packageCode: "PLUSZ", startedOn: "2026-01-10", actor });
    expect(await dueReminders(db, "2026-11-01")).toEqual([]);
    expect(kinds(await dueReminders(db, "2026-12-15"))).toEqual(["unused"]);
    const late = await dueReminders(db, "2026-12-30");
    expect(kinds(late)).toEqual(["ending", "unused"]);
    expect(late.find((r) => r.kind === "unused")).toMatchObject({ membershipId: m.id, petName: "Morzsi", date: "2027-01-09", email: "gazdi@example.hu" });
    expect(await dueReminders(db, "2027-01-10")).toEqual([]);
  });

  it("reminds about a vaccine a year after the last one, on the renewed membership", async () => {
    const petId = await pet("gazdi@example.hu", "Morzsi");
    const first = await createMembership(db, { petId, packageCode: "PLUSZ", startedOn: "2025-03-01", actor });
    await redeem(db, { membershipId: first.id, clinicId, serviceCode: "VAX_RABIES", serviceDate: "2025-03-20", actor });
    await cancelMembership(db, { membershipId: first.id, cancelledOn: "2026-03-01", actor });
    const second = await createMembership(db, { petId, packageCode: "PLUSZ", startedOn: "2026-03-01", actor });
    expect((await dueReminders(db, "2026-03-01")).filter((r) => r.kind === "vaccine")).toEqual([]);
    const due = (await dueReminders(db, "2026-03-10")).filter((r) => r.kind === "vaccine");
    expect(due).toEqual([expect.objectContaining({ membershipId: second.id, date: "2026-03-20", items: [expect.stringContaining("Veszettség")] })]);
  });

  it("forgets a vaccine that was corrected away", async () => {
    const m = await createMembership(db, { petId: await pet("gazdi@example.hu", "Morzsi"), packageCode: "PLUSZ", startedOn: "2026-01-10", actor });
    const shot = await redeem(db, { membershipId: m.id, clinicId, serviceCode: "VAX_RABIES", serviceDate: "2026-01-12", actor });
    await voidRedemption(db, { redemptionId: shot.id, reason: "hiba", actor });
    expect((await dueReminders(db, "2027-01-05")).filter((r) => r.kind === "vaccine")).toEqual([]);
  });

  it("sends each one once, and nothing to an owner who turned them off", async () => {
    await createMembership(db, { petId: await pet("gazdi@example.hu", "Morzsi"), packageCode: "PLUSZ", startedOn: "2026-01-10", actor });
    const [first] = await dueReminders(db, "2026-12-15");
    expect(await claimReminder(db, first)).toBe(true);
    expect(await claimReminder(db, first)).toBe(false);
    expect(await dueReminders(db, "2026-12-16")).toEqual([]);

    await setReminders(db, await ownerOf("gazdi@example.hu"), false);
    expect(await dueReminders(db, "2026-12-30")).toEqual([]);
  });
});
