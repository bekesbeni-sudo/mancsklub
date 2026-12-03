"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import type { ActionState } from "@/components/portal";
import { formsOpen, site } from "@/config/site";
import { endSession, getOwner, setViewAs, startSession } from "@/lib/auth";
import { isBot } from "@/lib/bot-check";
import { getDb } from "@/lib/db";
import { demoCheckoutOpen } from "@/lib/demo";
import { addOwnerClinicInvite, setReminders } from "@/lib/engagement";
import { createMembership } from "@/lib/ledger";
import { sendLoginLink } from "@/lib/email";
import { createLoginToken, loginWithPassword, ownerPets, setPasswordWithLink, signUpOwner } from "@/lib/owner";
import { hashPassword } from "@/lib/passwords";
import { t } from "@/messages";
import { fieldErrors, ownerSignupSchema } from "@/lib/validation";

// In production the address is fixed, so a forged Host header cannot end up in a login email.
async function baseUrl(): Promise<string> {
  if (process.env.NODE_ENV === "production") return `https://${site.domain}`;
  return `http://${(await headers()).get("host")}`;
}

// Email and password. The answer is the same for an unknown address and a wrong password.
export async function ownerLogin(_: ActionState, form: FormData): Promise<ActionState> {
  const l = t.portal.owner.login;
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password || password.length > 200) return { error: l.failed };
  if (await isBot()) return { error: t.forms.blocked };
  const result = await loginWithPassword(await getDb(), email, password);
  if (result === "locked") return { error: l.locked };
  if (!result) return { error: l.failed };
  await startSession({ role: "owner", ownerId: result });
  redirect("/gazdi");
}

// The link that sets the password, for the first login and for a forgotten one.
export async function requestPasswordLink(_: ActionState, form: FormData): Promise<ActionState> {
  const l = t.portal.owner.passwordLink;
  const email = z.email().safeParse(String(form.get("email") ?? "").trim().toLowerCase());
  if (!email.success) return { error: l.invalid };
  if (await isBot()) return { error: t.forms.blocked };
  const token = await createLoginToken(await getDb(), email.data);
  if (token) {
    const url = `${await baseUrl()}/gazdi/belepes/link?token=${token}`;
    // Sent after the response, so the answer takes as long for known and unknown addresses.
    after(() => sendLoginLink(email.data, url));
  }
  return { ok: l.sent };
}

const MIN_PASSWORD = 10;

// The page behind the emailed link: sets the password and signs the owner in.
export async function setOwnerPassword(_: ActionState, form: FormData): Promise<ActionState> {
  const s = t.portal.owner.setPassword;
  const password = String(form.get("password") ?? "");
  if (password.length < MIN_PASSWORD || password.length > 200) return { error: s.tooShort };
  if (password !== String(form.get("again") ?? "")) return { error: s.mismatch };
  const ownerId = await setPasswordWithLink(await getDb(), String(form.get("token") ?? ""), await hashPassword(password));
  if (!ownerId) return { error: s.failed };
  await startSession({ role: "owner", ownerId });
  redirect("/gazdi");
}

export type SignupResult = { ok: true } | { ok: false; message: string; field?: string };

// The app's signup questions. Logs the new owner in; the page then shows the loading screen and opens the app.
export async function signUp(input: Record<string, string>): Promise<SignupResult> {
  const s = t.portal.owner.signup;
  if (!formsOpen()) return { ok: false, message: t.forms.closed };
  if (await isBot()) return { ok: false, message: t.forms.blocked };
  const parsed = ownerSignupSchema.safeParse(input);
  if (!parsed.success) {
    const [field, message] = Object.entries(fieldErrors(parsed.error))[0] ?? [];
    return { ok: false, message: message ?? t.forms.failed, field };
  }
  const { email, fullName, password, petName, species } = parsed.data;
  try {
    const result = await signUpOwner(await getDb(), {
      email,
      fullName,
      passwordHash: await hashPassword(password),
      petName,
      species,
      privacyVersion: site.privacyVersion,
    });
    if (result === "taken") return { ok: false, message: s.taken, field: "email" };
    await startSession({ role: "owner", ownerId: result });
    return { ok: true };
  } catch (error) {
    console.error("Owner signup failed", error);
    return { ok: false, message: t.forms.failed };
  }
}

// One-click login on the developer's own computer. Refused everywhere else, so the live site never has it.
export async function devOwnerLogin(form: FormData) {
  if (process.env.NODE_ENV !== "development") throw new Error("Not available");
  const [owner] = await (await getDb()).query<{ id: string }>("select id from owners where id::text = $1", [String(form.get("owner") ?? "")]);
  if (!owner) redirect("/gazdi/belepes");
  await startSession({ role: "owner", ownerId: owner.id });
  redirect("/gazdi");
}

// An admin looking as an owner goes back to that owner's admin page, still logged in.
export async function ownerLogout() {
  const owner = await getOwner();
  if (owner?.viewedBy) {
    await setViewAs(null);
    redirect(`/admin/gazdik/${owner.id}`);
  }
  await endSession();
  redirect("/gazdi/udv");
}

// An owner asks us to sign up their own vet. Goes to the admin's list of requested clinics.
export async function inviteClinic(_: ActionState, form: FormData): Promise<ActionState> {
  const c = t.portal.owner.clinicInvite;
  const owner = await getOwner();
  if (!owner) redirect("/gazdi/belepes");
  if (owner.viewedBy) return { error: c.viewOnly };
  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
  const town = String(form.get("town") ?? "").trim().replace(/\s+/g, " ") || null;
  if (!name) return { error: c.required };
  if (name.length > 80 || (town && town.length > 80)) return { error: c.failed };
  try {
    if (!(await addOwnerClinicInvite(await getDb(), owner.id, name, town))) return { error: c.tooMany };
  } catch (error) {
    console.error("Clinic invite failed", error);
    return { error: c.failed };
  }
  revalidatePath("/gazdi/rendelok/ajanlas");
  return { ok: c.sent };
}

// Reminder emails on or off, from the profile page.
export async function toggleReminders(form: FormData) {
  const owner = await getOwner();
  if (!owner) redirect("/gazdi/belepes");
  if (owner.viewedBy) return;
  await setReminders(await getDb(), owner.id, form.get("on") === "1");
  revalidatePath("/gazdi/profil");
}

// The test checkout: starts the membership without payment, on preview links and locally only.
// The pet must be the owner's own and must not have an active membership (switching rules are not decided).
export async function demoCheckout(_: ActionState, form: FormData): Promise<ActionState> {
  const c = t.portal.owner.checkout;
  if (!demoCheckoutOpen()) return { error: c.closed };
  const owner = await getOwner();
  if (!owner) redirect("/gazdi/udv");
  if (owner.viewedBy) return { error: c.viewOnly };
  const db = await getDb();
  const pet = (await ownerPets(db, owner.id)).find((p) => p.pet_id === String(form.get("pet") ?? ""));
  if (!pet) return { error: c.failed };
  if (pet.state === "active") return { error: c.hasMembership };
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Budapest" }).format(new Date());
  try {
    await createMembership(db, { petId: pet.pet_id, packageCode: String(form.get("package") ?? ""), startedOn: today, actor: `owner-test-checkout:${owner.id}` });
  } catch (error) {
    console.error("Test checkout failed", error);
    return { error: c.failed };
  }
  revalidatePath("/gazdi", "layout");
  redirect(`/gazdi/csomagok/kesz?kedvenc=${encodeURIComponent(pet.pet_id)}`);
}
