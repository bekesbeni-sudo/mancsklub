import "server-only";
import { site } from "@/config/site";
import { t } from "@/messages";
import { adminPasswordEmailHtml, brandedEmailHtml, confirmationEmailHtml, surveyEmailHtml } from "./email-template";
import type { Reminder } from "./reminders";

async function send(to: string, subject: string, text: string, html?: string): Promise<boolean> {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: `${site.name} <${site.contactEmail}>`, to, subject, text, html }),
    });
    if (!response.ok) console.error(`Email failed: ${response.status}`);
    return response.ok;
  } catch (error) {
    console.error("Email failed", error);
    return false;
  }
}

// A failed email must never lose a signup, so this logs instead of throwing.
export async function sendWaitlistConfirmation(to: string, url: string): Promise<void> {
  if (!process.env.RESEND_API_KEY) {
    // Local development has no email, so the link goes to the server log. Never in production.
    if (process.env.NODE_ENV === "production") console.error("RESEND_API_KEY is not set, confirmation not sent");
    else console.info(`Waitlist confirmation link: ${url}`);
    return;
  }
  const e = t.email;
  await send(to, e.subject, e.body(url), confirmationEmailHtml(url));
}

export async function sendLoginLink(to: string, url: string): Promise<void> {
  if (!process.env.RESEND_API_KEY) {
    // Local development has no email, so the link goes to the server log. Never in production.
    if (process.env.NODE_ENV === "production") console.error("RESEND_API_KEY is not set, login link not sent");
    else console.info(`Owner login link: ${url}`);
    return;
  }
  const e = t.portal.owner.email;
  await send(to, e.subject, e.body(url));
}

// The link an admin uses to set a password: an invitation from the team page, or a reset.
export async function sendAdminPasswordLink(to: string, url: string, kind: "invite" | "reset"): Promise<void> {
  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production") console.error("RESEND_API_KEY is not set, password link not sent");
    else console.info(`Admin password link (${kind}): ${url}`);
    return;
  }
  const a = t.portal.password.email[kind];
  await send(to, a.subject, a.body(url), adminPasswordEmailHtml(url, kind));
}

// The first letter to the people imported from the survey. Returns whether it went out.
export async function sendSurveyEmail(to: string, siteUrl: string, confirmUrl: string): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production") console.error("RESEND_API_KEY is not set, survey email not sent");
    else console.info(`Survey email to ${to}, confirmation link: ${confirmUrl}`);
    return process.env.NODE_ENV !== "production";
  }
  const s = t.surveyEmail;
  return send(to, s.subject, s.body(siteUrl, confirmUrl), surveyEmailHtml(confirmUrl));
}

// Up to 100 survey letters in one Resend batch call. Returns whether Resend accepted them.
export async function sendSurveyBatch(items: { to: string; confirmUrl: string }[], siteUrl: string): Promise<boolean> {
  if (items.length === 0) return true;
  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production") {
      console.error("RESEND_API_KEY is not set, survey batch not sent");
      return false;
    }
    for (const item of items) console.info(`Survey email to ${item.to}: ${item.confirmUrl}`);
    return true;
  }
  const s = t.surveyEmail;
  try {
    const response = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(
        items.map((item) => ({
          from: `${site.name} <${site.contactEmail}>`,
          to: item.to,
          subject: s.subject,
          text: s.body(siteUrl, item.confirmUrl),
          html: surveyEmailHtml(item.confirmUrl),
        })),
      ),
    });
    if (!response.ok) console.error(`Survey batch failed: ${response.status} ${await response.text()}`);
    return response.ok;
  } catch (error) {
    console.error("Survey batch failed", error);
    return false;
  }
}

// Reminder emails from the daily job. Returns whether it went out, so a failed one is tried again the next day.
export async function sendReminder(r: Reminder, accountUrl: string, date: string): Promise<boolean> {
  const e = t.portal.owner.reminderEmail;
  const items = r.items.join(", ");
  const content =
    r.kind === "vaccine"
      ? { subject: e.vaccine.subject(r.petName), title: e.vaccine.title(r.petName), body: e.vaccine.body(r.petName, items, date) }
      : r.kind === "unused"
        ? { subject: e.unused.subject(r.petName), title: e.unused.title, body: e.unused.body(r.petName, items, date) }
        : { subject: e.ending.subject(r.petName), title: e.ending.title(r.petName), body: e.ending.body(r.petName, date) };
  const paragraphs = [e.hello(r.ownerName), content.body];
  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production") {
      console.error("RESEND_API_KEY is not set, reminder not sent");
      return false;
    }
    console.info(`Reminder (${r.kind}) to ${r.email}: ${content.subject}`);
    return true;
  }
  const text = [...paragraphs, `${e.button}: ${accountUrl}`, e.note].join("\n\n");
  const html = brandedEmailHtml({
    subject: content.subject,
    preheader: content.body,
    title: content.title,
    paragraphs,
    button: e.button,
    url: accountUrl,
    note: e.note,
    reason: e.reason(site.name),
    pets: true,
  });
  return send(r.email, content.subject, text, html);
}
