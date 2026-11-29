"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import type { ActionState } from "@/components/portal";
import { site } from "@/config/site";
import { endSession, getOwner, setViewAs, startSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { sendLoginLink } from "@/lib/email";
import { createLoginToken, loginWithPassword, setPasswordWithLink } from "@/lib/owner";
import { hashPassword } from "@/lib/passwords";
import { t } from "@/messages";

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
  redirect("/gazdi/belepes");
}
