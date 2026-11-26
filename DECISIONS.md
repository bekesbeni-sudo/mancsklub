# Decisions

## 2026-11-06

- **Domain:** mancsklub.hu is owned by Benjamin, registered 2026-11-05 at Domdom.
- **Stack:** Next.js on Vercel Pro and Supabase Pro, both in Frankfurt, in new accounts separate from Sleeve. About $45 a month, paid only from launch.
- **Launch gate:** build now, but go live only after the trademark lawyer's opinion.
- **Data controller:** wait for the company. The forms cannot open in production until `site.controller` is filled in.
- **Landing page packages:** show all four, including Prémium Max, all marked as planned.
- **Repeat waitlist emails:** ignored, with the same success message. Without email verification, anyone could otherwise change someone else's answers or consent, or find out who has signed up.
- **Database access:** the app connects from the server only, so the public Supabase API has no access to signups.
- **Payments (proposed, confirm before Phase 1):** Stripe Billing for the pilot, with a Barion quote once volume grows.
- **Focus change:** Benjamin already has a landing page and design, and wants to build the system next (clinics, credits, payouts). The landing page built here may be replaced. The final design is still to come from Benjamin.
- **Credits:** per pet, per year. Counted services (for example 1 exam) plus forint allowances where a package has one. The system supports both. No points system.
- **Packages:** landing v12 (2026-11-06) is the source for package fees and contents, including forint allowances (parasite, dental) and the different cat vaccines. This replaces section 3 of the brief.
- **Clinic prices:** partner offer v03 (2026-11-03), gross, chosen by Benjamin after comparing it with the brief's prices. This replaces section 4 of the brief. The offer has no X-ray price, and no package includes X-ray, so that seeded price stays unused.
- **Minimum term:** 12-month commitment.
- **Build order:** admin, owner account, clinic portal, monthly settlement, then payment and invoicing, which wait for the company.
- **Corrections:** a redemption is never edited. A reversing entry is added, and if the original is already settled, the reversal lands in the next settlement.
- **Assumed from the brief and the partner offer, confirm:** entitlements expire at the end of the membership year. Payable lines stay payable after a member cancels. Clinic overrides beat the general price.
- **Design:** the design language in `03 Brand/4 Brand guidelines` (2026-11-06) is the source for all screens. Tokens and components are copied to `src/styles`.
- **Staff logins:** own simple login for now, so the portals work without outside accounts. One admin (username `admin`, password from `ADMIN_PASSWORD`) and clinic users created by the admin. Owners get their login with the owner account work.
- **Owner login:** email link, no password (the brief allows either). A link lasts 15 minutes, works once, and needs a button press, because mail scanners open links on their own. One request a minute and five an hour per owner. A login lasts 30 days.
- **Owner accounts for now:** the admin creates members, and owners only log in and look. Self-signup, choosing a package, adding a pet and changing plan come with card payment, so they wait for the company.
- **What owners see:** their pets, remaining entitlements, visits, membership card, and active partner clinics. They do not see what a clinic is paid, or corrected entries.
- **QR code:** holds only the member code, so a scanner works like typing it in at the clinic lookup.
- **Landing page:** landing v12 is now the real home page, ported to `src/components/landing` and `src/styles/landing.css` (scoped to `.pw`). Fees and allowances come from the database, text from `hu.ts`. The clinic and privacy pages use the same header and footer.
- **Waitlist form:** follows landing v12: species, pet name, package, email. It no longer asks for location, current clinic, pet count, or marketing consent, and the privacy checkbox became a link to the policy. The brief wanted location and clinic for recruitment, so Benjamin should confirm this.
- **Clinic visibility:** a clinic sees a member's remaining entitlements, but only its own visits and statements.
- **Staff login link:** the landing footer's last link is now "Staff login" to `/belepes`, the only landing change Benjamin asked for. Owners reach their own login through the link on `/belepes`.
- **Backend connections:** a waitlist signup becomes a member from `/admin/varolista`, and the signup keeps a link to that membership. A clinic enquiry becomes a prospect clinic from `/admin/rendelok`, and keeps a link to that clinic. Owners and pets are edited at `/admin/gazdik`.
- **Pet species:** cannot be changed after a pet is created, because a membership's entitlements depend on it. A wrong species means adding the pet again.
- **Waitlist CSV:** a logged-in admin can download it directly. The export password still works too.

## 2026-11-13

- **Landing page:** replaced with the mancsklub-web package (2026-11-12). The markup is generated from its `index.html` into `src/components/landing/LandingView.tsx`, the page logic is in `Landing.tsx`, and all texts are in `hu.ts`. Side by side with the original it matches on desktop and phone.
- **Brand spelling and logo:** the design writes the name in lowercase, so `site.name` is now "mancsklub", and the design's logo image is used (`site.logo`). Contact address is info@mancsklub.hu. Both still live only in `src/config/site.ts`, so a rename after the trademark opinion stays cheap.
- **Six packages, no prices:** the landing shows Kölyök, Alap, Plusz, Prémium, Prémium Max and Senior with "Ár hamarosan!". Their contents are landing copy in `hu.ts`. The database catalogue still has the four landing v12 packages with their fees and entitlements, so it no longer matches the landing. Signups may now name any of the six.
- **Signup form:** four steps (email, species, pet name, package), saved to the waitlist. The clinic box at the bottom saves to `clinic_suggestions`, linked to the signup when the visitor has just signed up, and shows up under "Legtöbbször kért rendelők" in the admin.
- **Footer:** the design's footer plus "Staff login". The "Rendelőknek" link was dropped to keep the design's single row, so the clinic page is reachable only by its address for now.
- **Fix to the design:** with reduced motion turned on, the headline stayed invisible in the original. It now shows.
- **Still placeholders:** the Facebook and TikTok links, as in the design package.
- **Go live now:** Benjamin decided to launch the landing page without waiting for the trademark opinion, accepting the risk of a later rename. This replaces the launch gate from 2026-11-06.
- **Vercel:** the project goes into Benjamin's existing "Bekes" Pro team, next to Sleeve, to avoid a second Pro plan. Sleeve's project is not touched. This replaces "new accounts" for Vercel; Supabase stays in its own organisation.
- **Sleeve paused (2026-11-13):** at Benjamin's request the `sleeveclub` Vercel project is paused (site returns 503, nothing deleted, can be resumed in the Vercel dashboard). Its Supabase project was already inactive.
- **Vercel settings (2026-11-13):** framework preset Next.js; Vercel Authentication protects preview deployments only, so production is public. Live at mancsklub.vercel.app until the domain is connected. Forms stay closed in production until `site.controller` is filled.
- **Admin accounts (2026-11-13):** each admin logs in with an own email and password (`admin_users`). Admins are added on `/admin/csapat`; the new admin gets an emailed link (valid a week, one use) to set a password of at least 10 characters, so nobody sees another person's password. "Elfelejtett jelszó" on the login page sends a reset link (valid an hour). A disabled admin is locked out on the next request. The audit log records the admin's email as the actor. The shared `admin` login from `ADMIN_PASSWORD` stays as a fallback.
- **Partner page (2026-11-13):** `/rendeloknek` became `/partnereknek` (the old address redirects): one plain form for clinics, brands and service providers, with a partner type picker and no promises or value proposition, at Benjamin's request. Entries go to `clinic_interest` with a new `partner_type` column and show in the admin under Rendelők as "Partner jelentkezők". Only clinic entries can be turned into a clinic. Linked from the footer.
- **Database connection fix (2026-11-13):** live admin pages hung until Vercel's 300 s timeout and once got an empty result. Cause: postgres.js pipelined parallel queries on one connection through Supabase's transaction pooler. `src/lib/db.ts` now opens up to 4 connections, lets only one query per connection run at a time, and closes idle connections after 20 s.
- **Waitlist badge (2026-11-13):** the admin menu shows how many people wait on the waitlist (not yet members). It updates on page reload.
- **Portal design and suggested clinics (2026-11-13):** the admin, clinic and owner portals now use the landing logo image (`site.logo`), the landing fonts (Inter Tight titles, Instrument Sans text, through the next/font variables) and a highlighted current menu item. Every portal has an "Élő oldal" button back to the public site. New page `/admin/javaslatok` lists every clinic name typed in on the landing page (the clinic box and the older signup field), grouped and one by one, with a CSV export.
- **Branded email (2026-11-13):** the confirmation email uses `src/lib/email-template.ts`: table layout with inline styles, the logo and the two mascots as PNG from `public/email/` (Outlook and older Gmail cannot show WebP), images loaded from the live domain. Texts are in `t.email`. Replace `public/email/logo.png` with the logo if the brand changes.
- **Social links (2026-11-13):** Facebook is `site.facebook`, linked from the footer and the signup success panel. The Facebook link in `LandingView.tsx` was edited by hand, so repeat it if the view is regenerated from the design. TikTok is still a placeholder.
- **Tab icon (2026-11-13):** the browser tab icon is the paw badge cut from `public/landing/logo.webp`, stored as `src/app/favicon.ico`, `icon.png` and `apple-icon.png`. These are brand files too: replace them together with the logo if the name or logo changes.
- **Email confirmation (2026-11-13):** a signup stays on the waitlist right away and gets an email with a "Megerősítem" link to `/megerosites`. The confirmation happens on the page's button, not on opening the link. `waitlist_signups.confirmed_at` records it; the admin waitlist and the CSV show it. A repeat signup that is still unconfirmed gets the email again, at most once an hour. At launch only confirmed addresses get the newsletter. Needs `RESEND_API_KEY` and the sending domain; held back from production until those exist.
- **Controller wording (2026-11-13):** at Benjamin's request the privacy page names the controller as "Mancsklub Kft. (1124 Budapest, Fürj u. 2.)" in a full sentence with the contact email, without "bejegyzés alatt" and without a registration number. The entry below is superseded on those two points. Lawyer to confirm, since a company under registration normally carries the "b.a." suffix.
- **Controller details (2026-11-13):** the company is under registration, with the articles signed and filed (Benjamin's confirmation). `site.controller` is "Mancsklub Kft. bejegyzés alatt", 1124 Budapest, Fürj utca 2., with the registration number shown as "bejegyzés alatt". This opens the forms in production. To do: replace with the real number when issued, and have the lawyer check the privacy text.
- **Data controller:** Mancsklub Kft. Its address and registration number go in `site.controller` before the forms open.

## Still open

- **Package margins:** at partner offer prices, a dog using everything in a year costs 33 400 Ft in Alap (fees 41 880), 82 600 Ft in Plusz (83 880), 127 400 Ft in Prémium (119 880) and 200 800 Ft in Prémium Max (179 880), allowances counted in full. Prémium and Prémium Max lose money at full use, so check them against expected usage.
- Owner account, not built yet: naming a home clinic or a clinic to recruit (waits for the home clinic rule), a map of clinics, editing pet details, discount visits in the visit history.
- Landing placeholders to fill in: Facebook and TikTok links. The cost estimates (300 to 600 and 180 to 400 thousand Ft, with their sources) and the "egész Magyarországon" and "országszerte" claims need a check before launch, as no clinic has signed yet.
- Privacy policy: needs legal review, including the retention period. The new signup form no longer links to it next to the email field (only the footer does), so ask the lawyer whether that is enough.
- Brief section 7: home clinic only or any partner (the code currently allows any active partner), waiting period, age limits, pet death or rehoming, legal entity. Also what an early cancellation costs under the 12-month commitment.
- Invoicing provider: ask the accountant.
- Survey hot leads: import only those who consented to contact.

## 2026-11-13: Google Forms survey addresses on the waitlist

- The 197 distinct addresses left in the earlier market research survey ("Szeretnél értesülni az indulásról?") are imported into the waitlist with `source = 'form'`.
- No email is sent at import: the owner wants to write to them separately first, so they understand where the message comes from. They are not marked confirmed and have no marketing consent.
- Species, pet count and the survey timestamp are carried over. Privacy version is `google-form-2026-10`. Existing site signups with the same address are left as they are.
- The import file holds personal data, so it is not in the repository.

## 2026-11-13: Vercel Web Analytics

- Vercel Web Analytics is on, loaded from the root layout (`src/components/site-analytics.tsx`). It sets no cookies, so the "no tracking cookies" line on the privacy page stays true.
- Private areas (`/admin`, `/rendelo`, `/belepes`, `/gazdi`, `/elszamolas`) are not counted, and query strings are dropped because some links carry one-time tokens (`src/lib/analytics.ts`).
- Whether the privacy page should mention the anonymous visit statistics goes to the lawyer with the other privacy questions.

## 2026-11-13: First letter to the survey people

- The letter text is the owner's, in `t.surveyEmail`, designed in the shared email frame (`surveyEmailHtml`). It adds "elég válaszolni erre a levélre" so people know how to name their clinic.
- A new admin page, `/admin/levelek`, shows the preview and sends a test only to the logged-in admin's own address. Sending to the whole list is not built yet, on purpose.
- Open before the real send: confirming in this letter means agreeing to weekly updates, which is marketing, so the confirm step may need to record marketing consent. To check with the owner and the lawyer.

## 2026-11-13: Sending the survey letter

- `/admin/levelek` has a "Kiküldés" button for the survey letter. One click sends at most 90 letters (Resend batch API), because the free plan allows 100 emails a day and signup confirmations need the rest. `survey_email_sent_at` makes sure nobody gets it twice; a failed batch is put back.
- Only people from the survey who have not confirmed get it. The button needs a ticked "I understand this sends real emails" box, and every batch is in the audit log.
- The letter says that confirming means weekly updates, so confirming after getting it also records marketing consent. Site signups who confirm do not get marketing consent from that click. To be checked by the lawyer with the other privacy questions.

## 2026-11-26: Weekly newsletter and unsubscribe

- The newsletter text lives in `t.newsletter`, and its `key` marks who got that issue (`newsletter_sends`). For a new letter, change the texts and the key.
- It goes only to people who confirmed their address and have marketing consent (the survey people who confirmed after the survey letter). Site signups were told "Csak az indulásról írunk", so they do not get it. To widen this, ask the lawyer first.
- `/admin/levelek` has a test send (own address only, not recorded) and a send button, at most 90 per click, like the survey letter.
- Every newsletter has an unsubscribe link (`/leiratkozas`, signed token, works on the button, not on opening) and a `List-Unsubscribe` header. Unsubscribing sets `unsubscribed_at` and withdraws the marketing consent.
- First issue: the insurance survey (Google Form), owner's text, lightly edited.

## 2026-11-26: Newsletters go out as Resend broadcasts

- The owner wanted the whole waitlist (407) at once, so the first newsletter went out as a Resend broadcast instead of the admin page's 90-a-day batches. The owner chose to include people who had not asked for weekly updates, after being told about the risk.
- The newsletter section of `/admin/levelek`, its sending code and the `/leiratkozas` page are removed. Resend handles unsubscribes for broadcasts (`{{{RESEND_UNSUBSCRIBE_URL}}}`), so our database does not know who unsubscribed there.
- `newsletterEmailHtml` and `newsletterEmailText` stay, to make the broadcast's HTML from `t.newsletter`. The `unsubscribed_at` column and `newsletter_sends` table from the migration stay in the database, unused.

