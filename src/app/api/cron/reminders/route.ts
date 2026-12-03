import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { site } from "@/config/site";
import { getDb } from "@/lib/db";
import { sendReminder } from "@/lib/email";
import { formatDateText } from "@/lib/format";
import { claimReminder, dueReminders, releaseReminder } from "@/lib/reminders";

// The daily reminder emails. Vercel Cron calls this every morning (vercel.json) with the CRON_SECRET
// environment variable as a bearer token. Without that secret set, nothing runs.
function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization") ?? "";
  if (!secret) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

const budapestToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Budapest" }).format(new Date());

export async function GET(request: NextRequest) {
  if (!authorized(request)) return new Response("Unauthorized", { status: 401 });
  const db = await getDb();
  const due = await dueReminders(db, budapestToday());
  const accountUrl = `https://${site.domain}/gazdi`;
  let sent = 0;
  let failed = 0;
  for (const reminder of due) {
    if (!(await claimReminder(db, reminder))) continue;
    if (await sendReminder(reminder, accountUrl, formatDateText(reminder.date))) {
      sent++;
    } else {
      failed++;
      await releaseReminder(db, reminder);
    }
  }
  console.info(`Reminders: ${sent} sent, ${failed} failed, ${due.length} due`);
  return Response.json({ due: due.length, sent, failed });
}
