import { beforeEach, describe, expect, it } from "vitest";
import { claimNewsletterBatch, newsletterAudience, releaseNewsletterBatch } from "@/lib/admin-queries";
import { newsletterEmailHtml, newsletterEmailText } from "@/lib/email-template";
import { openLocalDb } from "@/lib/local-db";
import { type Db, unsubscribeSignup } from "@/lib/queries";
import { t } from "@/messages";

let db: Db;
const KEY = "teszt-level";

// A subscriber: confirmed address and marketing consent, like a survey person who confirmed.
async function add(email: string, o: { confirmed?: boolean; consent?: boolean } = {}) {
  const { confirmed = true, consent = true } = o;
  const [row] = await db.query<{ id: string }>(
    `insert into waitlist_signups (email, privacy_version, confirmed_at, marketing_consent, marketing_consent_at)
     values ($1, 'v1', ${confirmed ? "now()" : "null"}, $2, ${consent ? "now()" : "null"}) returning id`,
    [email, consent],
  );
  return row.id;
}

describe("newsletter batches", () => {
  beforeEach(async () => {
    db = await openLocalDb();
    for (let i = 0; i < 4; i++) await add(`sub${i}@example.com`);
    await add("noconsent@example.com", { consent: false });
    await add("unconfirmed@example.com", { confirmed: false, consent: false });
  });

  it("goes only to confirmed people who asked for the weekly updates, each once", async () => {
    const first = await claimNewsletterBatch(db, KEY, 3, "admin");
    const second = await claimNewsletterBatch(db, KEY, 3, "admin");
    const third = await claimNewsletterBatch(db, KEY, 3, "admin");
    expect([first.length, second.length, third.length]).toEqual([3, 1, 0]);
    const all = [...first, ...second].map((r) => r.email).sort();
    expect(all).toEqual(["sub0@example.com", "sub1@example.com", "sub2@example.com", "sub3@example.com"]);
    expect(await newsletterAudience(db, KEY)).toEqual({ total: 4, sent: 4, left: 0, unsubscribed: 0, invalid: [] });
  });

  it("starts again from zero for a new letter", async () => {
    await claimNewsletterBatch(db, KEY, 10, "admin");
    expect(await claimNewsletterBatch(db, "masik-level", 10, "admin")).toHaveLength(4);
  });

  it("puts a failed batch back", async () => {
    const batch = await claimNewsletterBatch(db, KEY, 2, "admin");
    await releaseNewsletterBatch(db, KEY, batch.map((r) => r.id));
    expect((await newsletterAudience(db, KEY)).left).toBe(4);
  });

  it("stops sending after unsubscribing, and withdraws the consent", async () => {
    const [row] = await db.query<{ id: string }>("select id from waitlist_signups where email = 'sub0@example.com'");
    expect(await unsubscribeSignup(db, row.id)).toBe(true);
    const batch = await claimNewsletterBatch(db, KEY, 10, "admin");
    expect(batch.map((r) => r.email)).not.toContain("sub0@example.com");
    const [after] = await db.query<{ marketing_consent: boolean }>(
      "select marketing_consent from waitlist_signups where email = 'sub0@example.com'",
    );
    expect(after.marketing_consent).toBe(false);
    expect((await newsletterAudience(db, KEY)).unsubscribed).toBe(1);
  });

  it("does not unsubscribe an unknown id", async () => {
    expect(await unsubscribeSignup(db, "00000000-0000-0000-0000-000000000000")).toBe(false);
  });
});

describe("newsletter email", () => {
  const url = "https://mancsklub.hu/leiratkozas?token=abc.def";

  it("has the survey button and the unsubscribe link, in HTML and plain text", () => {
    const html = newsletterEmailHtml(url);
    expect(html).toContain(`href="${t.newsletter.buttonUrl}"`);
    expect(html).toContain('href="https://mancsklub.hu/leiratkozas?token=abc.def"');
    const text = newsletterEmailText(url);
    expect(text).toContain(t.newsletter.buttonUrl);
    expect(text).toContain(url);
  });

  it("uses no em dashes in the text", () => {
    expect(newsletterEmailHtml(url)).not.toContain("—");
    expect(newsletterEmailText(url)).not.toContain("—");
  });
});
