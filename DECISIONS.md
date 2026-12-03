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
- **Design v2 in the owner area (2026-11-17):** at Benjamin's request the owner pages (`/gazdi`, its login pages) use design language v2 (2026-11-16 package): Figtree, one ink colour, pine as the only action colour, flat tinted cards, pill buttons, no gradients. Built for phones first: a top bar and a tab bar at the bottom of the screen, which becomes a tab switch in the top bar from 820px. The styles are in `src/styles/owner.css`, scoped to `.mk-o`, so the admin, clinic portal and landing keep v1 until they move over. The membership card is the one dark (pine-deep) block, and the pet cards take the four tints in turn.
- **Web first (2026-11-17):** for now only the website is built, as a mobile-friendly web app. No home-screen install (PWA) and no App Store or Google Play app yet; those can wrap the same site later (brief Phase 2). New work is built and shown on the local dev server first and goes live only when Benjamin asks.
- **Admin looks as an owner (2026-11-17):** each owner's admin page (`/admin/gazdik/[id]`) has a "Megnézem gazdiként" button. It opens `/gazdi` as that owner with no email link, while the admin stays logged in (the owner is kept in the signed admin session as `viewAs`, the admin login's end time does not change). A yellow bar shows the admin view, and "Vissza az adminba" (or the logout link) returns to the owner's admin page. Each use is logged in `audit_log` as `owner.view_as`. The owner area has no actions that change data today; any future one must refuse when `getOwner().viewedBy` is set.
- **Owner discount visits (2026-11-17):** the owner's membership page has a "Kedvezményes ellátások" section listing the discounted unplanned-care visits a clinic recorded: date, clinic, full price, discount and what the owner paid, with the total saved. It does not show who recorded the entry. These entries cannot be corrected, so there is nothing to hide (`ownerDiscountVisits` in `src/lib/owner.ts`).
- **Tab icon (2026-11-13):** the browser tab icon is the paw badge cut from `public/landing/logo.webp`, stored as `src/app/favicon.ico`, `icon.png` and `apple-icon.png`. These are brand files too: replace them together with the logo if the name or logo changes.
- **Email confirmation (2026-11-13):** a signup stays on the waitlist right away and gets an email with a "Megerősítem" link to `/megerosites`. The confirmation happens on the page's button, not on opening the link. `waitlist_signups.confirmed_at` records it; the admin waitlist and the CSV show it. A repeat signup that is still unconfirmed gets the email again, at most once an hour. At launch only confirmed addresses get the newsletter. Needs `RESEND_API_KEY` and the sending domain; held back from production until those exist.
- **Controller wording (2026-11-13):** at Benjamin's request the privacy page names the controller as "Mancsklub Kft. (1124 Budapest, Fürj u. 2.)" in a full sentence with the contact email, without "bejegyzés alatt" and without a registration number. The entry below is superseded on those two points. Lawyer to confirm, since a company under registration normally carries the "b.a." suffix.
- **Controller details (2026-11-13):** the company is under registration, with the articles signed and filed (Benjamin's confirmation). `site.controller` is "Mancsklub Kft. bejegyzés alatt", 1124 Budapest, Fürj utca 2., with the registration number shown as "bejegyzés alatt". This opens the forms in production. To do: replace with the real number when issued, and have the lawyer check the privacy text.
- **Data controller:** Mancsklub Kft. Its address and registration number go in `site.controller` before the forms open.

## Still open

- **Package margins:** at partner offer prices, a dog using everything in a year costs 33 400 Ft in Alap (fees 41 880), 82 600 Ft in Plusz (83 880), 127 400 Ft in Prémium (119 880) and 200 800 Ft in Prémium Max (179 880), allowances counted in full. Prémium and Prémium Max lose money at full use, so check them against expected usage.
- Owner account, not built yet: naming a home clinic or a clinic to recruit (waits for the home clinic rule), a map of clinics, editing pet details.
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

## 2026-11-23: Owner area as a dark glass phone app

- The owner area (`/gazdi`) follows the glass design canvas: five tabs (Főoldal, Rendelők, Egészség, Kedvezmények, Profil) in a floating bar, plus the full-screen membership card, a medical record page and the package picker. It replaces design v2 in the owner area, at Benjamin's choice.
- Built on real data: home (pet, package, this year's allowance), membership card with QR, profile and membership, partner clinics with search and a route link, and the package list with prices from the database.
- Placeholder content, with a visible "Előnézet" notice: health folder, medical record and perks. Nothing there is stored, and the buttons that would act (upload, download, codes) are switched off.
- Package switching is shown but switched off, because the rules for changing packages mid-commitment are not decided (brief section 7). The clinic's contact phone is not shown to owners, as it may be a person's own number.
- The pet choice travels in the address as `?kedvenc=<pet id>`, matched only against the logged-in owner's pets.
- On the live site (production build) the placeholder screens show a "hamarosan" message instead of the sample content, at Benjamin's choice. The tabs stay. In development they show the samples (`showSamples` in `src/components/owner-ui.tsx`).
- Computer view (no design for it in the canvas, so made in the same look): from 960px wide the tab bar becomes a glass sidebar with the wordmark, and the screens split into two columns. On the clinics page the list sits on the left over the map. On a phone nothing changes, except that in the health folder the sharing switch now comes before the timeline.

## 2026-11-23: Real map on the clinics page

- The owner app's clinics page shows a real map (Leaflet) instead of the drawn picture. Pins in the app's style; clicking a pin picks the clinic in the list, and "Mutasd a térképen" flies the map to it. The search narrows both the list and the map. The map opens on the town with the most partner clinics.
- "Saját helyem" asks the browser for the owner's position and sorts the list by distance. The position stays in the browser and is never sent to us.
- Clinics have a map location (`latitude`, `longitude`, migration `20261123000000_clinic_location.sql`). The admin pastes it on the clinic's page from Google Maps. A clinic without one stays in the list with "Még nincs a térképen". The route button still opens Google Maps.
- Map tiles: OpenStreetMap's own tiles, made dark with a CSS filter, no key needed. CARTO's dark map now asks for a key. To decide before launch: OpenStreetMap's tile servers are only for light use, so pick a provider (for example MapTiler or Stadia Maps, both need an account and a key). The setting is in `src/config/map.ts`.
- Before launch: every active partner clinic needs its location entered in the admin.
- On a phone the clinic list starts short at the bottom so the map has room; a handle opens the full list. The map's first view is set again whenever the layout settles (fonts, the admin banner, the list arriving), until the owner moves the map, searches or picks a clinic. Before this, a refresh could leave pins under the list or the search bar.

## 2026-11-23: Owner app home page redone

- The home page is now a set of cards from real data: a time-of-day greeting, the pet card with validity and monthly fee, the membership card with its QR code (tap to open it full screen), the year's allowance as tiles with an icon each (what is left first), a still map of the partner clinics that leads to the real map, and the last three visits.
- In development only, two teasers lead to the health folder and the perks, marked "minta". On the live site they are left out.
- Not added: an "already saved" figure. It would need a decision on which prices count as the saving, so it waits for that.

## 2026-11-23: Health folder made clearer

- The health folder now uses the owner's real pets (name, species) with sample content matched to the species, so it no longer shows other pets' names.
- New parts: a "Közelgő" card with upcoming vaccines and check-ups and how many days are left, filters on the timeline (Mind, Vizsgálatok, Oltások, Labor, Receptek), and the timeline grouped by year with a colour per kind of event. The old "Oltások" and "Receptek" tiles, which looked clickable but did nothing, are gone; the filters do that job. `?szures=oltas` opens the timeline on vaccines, and the profile's "Oltások" link uses it.
- Upload is shown as a "Hamarosan" row instead of a disabled button. On a phone, sharing and upload come after the timeline.
- Still sample content in development only; the live site shows "hamarosan".

## 2026-11-23: Perks page made clearer, with room for partner logos

- Each offer is a card: the partner's logo, name, category and where it works (online, in store), the discount in large type, how long it is valid, and a "Kód megjelenítése" button that shows the coupon code with a copy button.
- Logos: until a partner's logo file is in place, the card shows the partner's initials on a colour. A logo goes in `public/partners` and is named in the perk's `logo` field. When perks move into the database, the logo moves with them.
- Above the offers: a three-step "how it works" strip and category filters with counts. The clinic dental discount stays the featured card; inviting a friend is its own row at the bottom.
- Still sample content in development only; the live site shows "hamarosan".

## 2026-11-23: Pet photo spot on the home page

- The home hero shows a photo frame for the owner's own pet instead of the brand mascot (the mascot wears its own name on its collar, which looked wrong on someone else's pet). For now the frame is empty, with a paw, "Ide jön [név] fotója" and a camera button marked "hamarosan".
- The frame is the `PetPhoto` part in `src/components/owner-ui.tsx`; it already shows a picture when given one. Later: owners upload a photo, and maybe we make a sticker from it with AI. Both need decisions first (where photos are stored, consent, moderation).
- The same goes for the pet's picture everywhere in the owner app (pet switch, profile, health folder, record, membership card, home): `PetAvatar`, a paw on a soft colour until there is a photo. The brand mascots stay only as decoration (login, "coming soon", empty states, the perks feature card).

## 2026-11-23: Owners log in with email and password

- Owners now log in at `/gazdi/belepes` with email and password. The emailed link no longer logs anyone in: it only sets a password (first login) or a new one (forgotten password), then logs the owner in. Benjamin chose this: first password at the first link, then password only.
- The link is asked for at `/gazdi/belepes/jelszo`, lives 1 hour (was 15 minutes) and works once. The same limits as before: one request a minute, five an hour, and the same answer for known and unknown addresses.
- Passwords: at least 10 characters, stored only as a scrypt hash (the same as admin passwords). After 5 wrong passwords in a row the account waits 15 minutes; setting a new password through the link lifts it.
- Migration `20261123000100_owner_password.sql` adds `password_hash`, `password_set_at`, `failed_logins`, `locked_until` and `last_login_at` to `owners`.
- Not done yet: changing the password from inside the app (today it goes through the link), and logging out other devices when the password changes.

## 2026-11-23: "Naptárba" buttons

- A calendar button downloads a small calendar file (.ics), which phones and computers offer to add to their own calendar. Nothing is stored or sent to a calendar service, and no account is needed.
- Real data: the membership's last day, with a reminder a week before at 9:00. The button is next to the validity date on the home page and on the membership page (`/gazdi/naptar/tagsag/[id]`, only for the owner's own membership).
- Sample data, development only: each upcoming vaccine or check-up in the health folder, with a reminder the day before (`/gazdi/naptar/minta/[index]`).
- One-off entries: if a date changes later, the calendar does not update. A calendar the owner subscribes to (updates on its own) needs a private, revocable link per owner and real health records first, so it waits. Wallet cards wait for the Apple and Google accounts in the company's name.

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


## 2026-11-26: One-click developer login

- On the developer's own computer (`npm run dev`) the owner login page shows "Fejlesztői belépés": one button per owner, no password. Both the buttons and the action refuse to work unless `NODE_ENV` is `development`, so the live site never has them.

## 2026-11-29: Landing page continues the hero's dark glass look

- The owner liked the video hero and the glass design but not the beige sections below it. Everything below the hero is now dark (warm near-black), with glass panels, large type and real content (cost figures, team photos, breed illustrations) instead of mock widgets. The hero itself is unchanged.
- All texts, the waitlist form and its steps, the pricing tabs and the FAQ are kept. The sign-up form sits on a light sheet inside the dark panel, so its existing styles still apply.
- The header stays in its white-on-glass look all the way down. The footer has a `dark` variant used only on the landing page.
- New styles are in `src/styles/landing-x.css` (scoped to `.pw.lx`). Old landing.css rules that targeted the previous markup by section id or `data-rv` and clashed were removed; the even-spacing rule now skips the landing page. Other leftover rules for the old markup are unused but harmless.
- Same day, owner feedback: the "Miért csináljuk" part (cost figures) is no longer on the site, and only the two mascots (Nózi and Mákos) are used, not the breed stickers. Both removed: pricing, FAQ and the confetti now show Nózi or Mákos.
- "Mi változik" and "Hogyan működik" are now pinned scroll sections (`ScrollStory.tsx`): the section stays on screen while scrolling, and the step text, a line icon, a small chip and the mascot fade over to the next step. A ring around the icon shows progress; the dots under the text jump to a step. With reduced motion turned on, steps only fade.
- Pricing redone after owner feedback ("not clear, not clean"): six equal cards (age group, name, one-line summary, three key items, "Ár hamarosan!", "Ez érdekel"). The full list opens per card with "Mi van benne pontosan?". The plan selector, mascot, coverage bars and "Következő" button are gone. On phones the cards scroll sideways. The 01/02 step and plan numbers were also removed as too generic.

## 2026-11-29: Landing package contents follow the partner fee table

- The owner asked to update the package contents on the landing page from the "Rendelői díjtábla" PDF (2026). Fees in the PDF are for clinics only and are not shown.
- Removed from all packages: parasite allowance and dental allowance (the table has neither). The FAQ question about them is gone and the price note no longer mentions allowances.
- The table does not split dogs and cats. Cats get the same list except the kennel cough vaccine (a dog disease). Cats get rabies vaccination in their packages too, the same as dogs (owner confirmed 2026-11-29).
- The three key items on each card now come from `t.landing.plans.*.hl`.
- The database (`package_items`, from the 2026-11-06 migration) still has the older contents, including the allowances. Not changed yet.

## 2026-11-29: Simpler waitlist form

- Owner asked to rethink the sign-up block. It is now one centred dark glass panel with Nózi and Mákos sitting on its top edge. The light sheet, numbered steps (01 to 04), radio circles and the six boxes repeating "Ár hamarosan!" are gone: pet type and package are rows of pill buttons, the name field sits next to the pet choice, and the email field with the "Feliratkozom" button closes the form.
- The phone version no longer goes step by step: the form is short enough to show in full. Enter in any field, or the button, sends it. Validation, the saved fields and the confirmation email are unchanged.

## 2026-11-29: Landing, second feedback round on the scroll part

- "Mi is ez?" and "Hogyan működik?" are one pinned section (`ScrollStory` with chapters). The glass circle of "Mi is ez?" stretches into a phone when "Hogyan működik?" starts, so the two parts no longer reuse the same circle.
- "Mi is ez?" no longer compares before and after with strikethroughs. It lists four things the membership gives: regular care, discounted package price, problems found early, a healthier pet. Cream line icons only, no mascot stickers.
- "Hogyan működik?" shows three phone screens (choosing a plan, the partner clinic map, the member card). "Tényleg ennyi!" removed. The owner will decide later what replaces the stickers here.
- The "Várólista nyitva" pill is gone from the waitlist.
- More motion: plan cards and FAQ items come in one after another, team photos open like a curtain, headings rise as they scroll in (where the browser supports scroll-driven animation). Reduced-motion users get none of it.
- The background is a little lighter (#1D1712 instead of #120D0A) with a soft warm lift in the middle of the page, so it reads as dark brown rather than black.
- Fix: reveal animations were switched off for everyone when no animated section was on screen at load (now always the case, because the hero comes first).

## 2026-11-29: Landing, third feedback round

- Scroll story: the step title is now smaller and in the warm accent colour under a short line, so it no longer competes with the big white chapter title.
- Packages: the four adult packages (Alap, Plusz, Prémium, Prémium Max) are a deck of cards (`PlanDeck.tsx`). On desktop the deck is stacked and fans out into a row under the mouse; on phones it stays stacked and you swipe the top card away (or use the arrows and dots). Kölyök and Senior sit apart below under "Életszakaszra szabva", Kölyök in sage, Senior in caramel.
- Background: back to the earlier darker brown (#120D0A), the owner liked it better. Instead of fixed glows per section, a soft brand-colour light behind the page (`MoodBackdrop.tsx`) drifts and changes colour as you scroll: caramel for "Mi is ez?", sage for "Hogyan működik?", peach and caramel for pricing, cocoa for the team, deep sage for the FAQ.

## 2026-11-29: Landing made light and more pet-friendly

- Feedback from the team: the dark page did not feel pet-friendly and could put owners off. Below the video the page is now the brand's warm cream (#FBF7F2) with dark cocoa text, white frosted glass cards and pastel colour moods (peach, sage, caramel). The video stays and fades into cream; the header turns light below the video again.
- The closing photo card keeps the dark look, since it sits on a photo.
- Nózi and Mákos appear in more places, never in the scroll story's step visuals: Nózi peeks from behind the package deck, Nózi on the Kölyök card, Mákos on the Senior card, Nózi's photo on the member card in the phone screen.
- "Mi is ez?" icons sit in soft colour bubbles with a small paw print that pops up.
- The dark version is in git history (commit f671f37) if it is ever wanted back.

## 2026-11-29: Landing, feedback on the light version

- No fade from the video into the page any more; the video ends on a clean edge.
- "Mi is ez?" icons are back to plain line icons in the glass circle (no colour bubbles, no paw print). Step titles are a paler beige.
- Background moods: no peach or pink tones. Sand and honey beiges with sage instead; the Senior card is beige too.
- Nózi and Mákos removed again from the package deck, the Kölyök and Senior cards and the member card.
- The "Rólunk" section is removed, with its links in the header and footer. The owner will look for stock photos, which will also be used for the packages.

## 2026-11-29: Stock photos on the package cards

- Each package card has a dog photo on top (owner's stock photos, resized to 1100px JPEG in `public/landing/plans`): Kölyök golden retriever puppy, Alap black and white terrier, Plusz smiling red and white dog, Prémium Australian shepherd, Prémium Max border collie, Senior an old dog lying down. Mapping is `DOG_PHOTOS` in `LandingView.tsx`, alt texts are `dogAlt` in `t.landing.plans`.
- Cat photos come later from the owner; until then the cat cards show no photo.

## 2026-11-29: Video in the waitlist section

The "Csatlakozz a mancsklubhoz" section opens with a wide, rounded video banner (the owner's stock clip of two dogs and a cat on a sofa), with the heading on top of it and the form overlapping its lower edge. The 52 MB 4K original was re-encoded to 1280x720 (about 2.3 MB mp4, 1.2 MB webm) in `public/landing/join`. It plays muted on loop and stays on its still frame for visitors who prefer reduced motion.

## 2026-11-29: Waitlist video beside the form, cat photos on the packages

- The waitlist now shows the video and the form side by side: the video sits on the left, reaches under the glass form and fades out there. On phones the form comes first and the video slides out from under it. Nózi and Mákos are no longer on the form's edge.
- The video is now the owner's second clip (a dog getting a belly rub), cropped square and encoded at 1080x1080 (about 5.9 MB mp4, 3.6 MB webm), because the first 720p version looked blurry.
- The cat price cards now have the owner's stock cat photos (`public/landing/plans/cat-*.jpg`), one per package. The long-haired cat sent twice is used once; the ginger cat on a green background is left unused.

## 2026-11-29: Photo in the FAQ instead of Mákos

The Mákos figure under the FAQ heading is replaced by the owner's stock photo of two dogs and a grey cat on a striped bed (`public/landing/faq-pets.jpg`, cropped so the cut-out background corners don't show). On phones it now shows too, as a wide photo above the questions.

## 2026-11-29: The real Nózi in the closing section

The drawn Nózi figure in the closing "Nózi már feliratkozott" box is replaced by a photo of the real Nózi (`public/landing/nozi-photo.jpg`), framed as a slightly tilted rounded photo. The drawn mascots now remain only in the sign-up confetti and the portals.

## 2026-11-29: Package carousel on phones

On narrow screens (980px and below) the adult packages are no longer a stacked deck you toss: they form a sideways carousel, like the owner's example from another pet site. One card sits in the middle, the neighbours peek in at the screen edges, it snaps card by card, and below it the dots sit on the left (the current one as a longer bar) with the arrows on the right. The wide-screen deck that fans out on hover is unchanged.

## 2026-11-29: Phone layout, smaller Kölyök and Senior, one accent colour

- Phones: less space between "Felnőtt kedvenceknek" and the package carousel; the carousel can also be dragged with a mouse in a narrow window.
- Kölyök and Senior are smaller and on the same white as the other packages (the green and beige backgrounds are gone; only the small age label is coloured). On wide screens they are side by side, photo left, text right; on phones a small square photo sits beside the name.
- Sign-up form on phones: the pet choice is one row of three equal buttons, the packages one sideways-swipe row, the e-mail and button full width. The video stays below the form.
- The story step titles, the short line, the progress ring and the dots all use the same brown (`--lx-tan`); before, the titles were a paler beige.
- "klub" in headings now uses the logo's colour (#B08E6A) instead of a darker brown.

## 2026-11-29: Finger swipe on the phone package carousel

The phone carousel did not move under a finger: the old stacked deck's `touch-action: pan-y` was still on it and told the browser to allow only vertical finger movement there. On narrow screens it is now `pan-x pan-y`, so the cards swipe sideways while the page still scrolls up and down.

## 2026-11-29: New phone hero video

The phone hero video (`public/landing/hero/hero-phone.mp4`) is now the owner's clip of a dachshund held on someone's lap. The landscape original was cropped to an upright 608x1080 strip that slowly follows the dog, about 1.3 MB. The desktop hero video is unchanged.

## 2026-11-29: Stronger footer social icons

The Instagram, Facebook and TikTok icons in the landing footer looked faint (thin dark outlines on white tiles). They are now dark brown tiles with white icons, slightly larger, turning brown on hover.

## 2026-11-29: Tighter page, packages on one screen

- Menu links land exactly on their section: the landing page no longer keeps a 72px gap above a section it jumps to (the floating header does not need it), so "Mi ez?" no longer shows a strip of the hero video.
- FAQ: the question list starts level with the "Kérdésed van?" heading instead of the small "GYIK" label above it.
- Less empty space across the page: smaller section paddings and gaps under headings, on wide screens and phones.
- Packages: the heading, the description, the dog/cat toggle and the four adult cards with their photos fit one laptop screen (checked at 1440x820), both stacked and fanned out. The cards have flatter photos (2:1) and tighter text spacing. Kölyök and Senior follow right below.

## 2026-11-29: Taller package photos

The adult package card photos were cropped too tight (ears cut off), so they are now 3:2 instead of 2:1. The crop positions of the Alap dog and the Alap, Plusz, Prémium Max and Senior cats moved up so the ears show. The four cards still fit on one screen at 1440x900.

## 2026-11-29: Alap dog photo widened

The Alap dog's head is too tall for the 3:2 card frame (either the ears or the tongue got cut). The photo got 200px of its own grey background added on the left (edge copied and blurred), so the whole head fits with the crop at 50% 45%.

## 2026-11-30: Cat package photos recentred

All cat crops now centre on the whole head. The Plusz cat got 90px of its own dark background on each side, and the Senior cat 400px of its blurred background on top, so their heads fit the card frames (same method as the Alap dog).

## 2026-11-30: Owner app in the landing's light look

The owner app (`/gazdi`) moved from dark glass to the landing's light cream look, so the brand looks the same from the landing page to the app. Same cream ground (#FBF7F2), white frosted glass cards, dark brown text, tan and sage accents, pastel colour moods in the background, Instrument Sans body and Inter Tight headings. The main button is now dark brown with cream text. The member card, the "new record" banner and the featured perk stay dark brown on purpose, as the one strong accent, like the landing's closing card. The map tiles are only warmed slightly instead of turned dark. Small labels are no longer monospace capitals, and the cards on the home page no longer fade in one by one. Only colours and type changed: layouts and features are the same. All of it is in `src/styles/owner.css`.

## 2026-11-30: Reminders, clinic invites, savings, family discount, invite codes

Benjamin chose these after the backend check. Card payment waits for the company.

- **Reminder emails:** a daily job (`/api/cron/reminders`, Vercel Cron at 07:00 UTC, protected by `CRON_SECRET`) sends three kinds, each once (`reminder_sends`): a vaccine is due (from 14 days before a year has passed since the last vaccination a partner clinic recorded, on the pet's current membership), included services still unused (from 30 days before the membership ends) and the membership ending (from 14 days before). Only active memberships. Owners can turn them off on the profile page (`owners.reminders_off_at`). They are service emails about the membership, not marketing. A failed email is tried again the next day. Logic in `src/lib/reminders.ts`.
- **Owners invite their clinic:** "Hívd meg a rendelőd" (`/gazdi/rendelok/ajanlas`, linked from the clinic list and the profile) saves the clinic name and town into `clinic_suggestions` with the owner, at most five a day. It shows in `/admin/javaslatok` as "Gazdi meghívta (app)" and in its CSV. Nobody emails the clinic automatically: Benjamin contacts them.
- **Savings on the home page:** the discount on unplanned care that clinics recorded this calendar year, over all of the owner's pets, linking to the membership page. With none yet, it says the partner clinics give a discount (with their range).
- **Family discount:** 10% off the monthly fee for the second and further pets, kept in `app_settings` and editable at `/admin/arak` (0 to 50). A pet counts as extra when the same owner has another pet with an active membership when the new membership starts; the fee is then fixed for the year and the audit log records the percent and the list fee. Existing memberships never change. The packages page shows the discounted fee when it applies.
- **Invite-a-friend codes:** each owner gets a 6-character code on the profile page with a link `mancsklub.hu/?ajanlo=CODE`. A waitlist signup through it records the inviter, and when the admin turns that signup into a member the owner record keeps it. Only tracked, no reward is promised until billing exists (Benjamin). The admin owner page shows the code, who invited them and how many they invited.

## 2026-11-30: Owner app tab bar as sliding glass

On a phone the bottom tab bar is a clear frosted-glass pill. A glass "lens" sits over the current tab: it slides with a small spring to a tapped tab, and it can be dragged along the bar with a finger, then opens the tab it is let go over (like the iOS and Instagram tab bars). While held it lifts and turns clearer. The computer sidebar is unchanged. Reduced-motion settings turn the animation off. Code: `src/components/owner-nav.tsx`, styles at the end of `src/styles/owner.css`.

## 2026-11-30: Vercel BotID on the public forms

There was no bot protection on the public forms, so Vercel BotID (Basic, free) now checks the waitlist signup and clinic suggestion on `/`, the clinic enquiry on `/partnereknek`, the logins on `/belepes` and `/gazdi/belepes`, and the two password-email forms (`/belepes/elfelejtett`, `/gazdi/belepes/jelszo`). Real visitors see nothing; a bot gets "Ezt a kérést nem tudtuk ellenőrizni" (`t.forms.blocked`). If the check itself fails, the visitor is let through. The pages are listed in `src/config/bot-protection.ts` (loaded by `src/instrumentation-client.ts`), and each of their actions calls `isBot()` from `src/lib/bot-check.ts`. It does nothing locally and only really works on Vercel. In the Vercel firewall, Bot Protection and the AI bot blocks stay off: they could catch the daily reminder job, and AI search assistants should be able to find the site. Deep Analysis (paid) is not needed yet.

## 2026-11-30: Flat look on trial in the owner app

After looking at the Lassie app, which does not read as AI-made, the owner app got a second, flat look to compare with the frosted-glass one: a plain cream ground, white cards with no blur, rim or shadow, a few solid pastel cards (sand, sage), a solid caramel band behind the greeting on the home screen with the pet card overlapping it, and the dark brown cards as flat solid brown. The health folder page turns green in this look, so it reads as health at a glance: a mint ground, a bright friendly green header band (the first muted sage felt too dull), green tiles, buttons and active tab. The phone tab bar stays glass. It is development only: a "Lapos / Üveg" switch at the top of every `/gazdi` screen picks the look and remembers it in the browser (a link can pick it too: `/gazdi?stilus=uveg`). The live site still shows the glass look. Code: `src/styles/owner-flat.css` and `src/components/owner-look-switcher.tsx`. When one look is chosen, either fold the flat rules into `owner.css` or delete both files.

## 2026-12-01: Owner home screen cleanup after a design review

A design review of `/gazdi` found what made it look generic or unfinished, and these were fixed (in both looks):
- The top line no longer says "Szép napot, [name]". It shows today's date and where the chosen pet's membership stands, for example "Még mind a 10 ellátás jár idén", or "Még nincs tagság" or the membership state when something is wrong.
- The logo shows in the top band only when there is no member card, because the card right below carries it.
- The pet card is compact: a round picture, the name and the breed on top, and the membership facts below. The big empty photo frame and its camera button went: the button did nothing yet, and the mascot drawings cannot stand in for the photo because their collars carry their own names. The "Plusz · aktív" chip shows only when something is wrong, since the member card already names the package.
- "Idei kereted" shows the first 4 items as simple rows with a "Mind a 10 ellátás" link to the membership page, instead of 10 identical tiles. The progress bar and the "X felhasználva" count appear only once something is used.
- Contrast and tap areas: the date line in the caramel band is now readable (4.9:1), and the calendar button and the "Mind a 10 ellátás" link have full-size tap areas (44 px).

## 2026-12-01: Page-specific owner app styles only follow the visible page

The app keeps visited pages hidden in the background, so a rule like "the health page is open" also matched on the home screen: home turned green and lost its tab bar. Page-specific rules now only look at the page that is visible. The home allowance shows a segmented meter again (one segment per included service, green while still available), and a forint allowance with money left is listed first so its bar shows.

## 2026-12-01: Owner app redesign, "quiet and premium" with motion (phase 1)

The owner chose a quiet, premium direction with a moderate amount of motion, over a colour-per-section and a playful direction. It is a third option in the development style switch ("Csendes", now the default), in `src/styles/owner-premium.css`. White ground, the brand's Fraunces serif for names and big numbers, hairlines instead of boxes, the dark member card as the one bold element, green only for "still available". Motion: every page fades into the next (React view transitions, `src/app/gazdi/(fiok)/template.tsx`), the home screen opens with one sequence (card rises, a light sweeps across it, the allowance number counts up and the meter fills), and presses shrink things slightly. No tilting card, as the brand guide rules it out. Everything stops when the phone asks for reduced motion. The home screen now shows the pet's name as the title. Phase 1 covers the frame, tab bar, page transitions and home; the other screens only took on the new colours and type so far.

## 2026-12-01: Owner app in a dark, banking-app style (Capital.com), with the Packhorse MVP's motion

The owner showed the Capital.com app as the target, the same day the quiet premium look was built. New default look in the development style switch: "Sötét" (`src/styles/owner-dark.css`, `data-look="sotet"`). Black ground with a smoky caramel glow at the top, flat dark tiles, Inter Tight for big figures, caramel for actions, sage only for "still available". Structure, shared by all looks: four tabs (Főoldal, Rendelők, Egészség, Kedvezmények) plus a round menu button that opens a tile menu (Tagkártya, Rendelő keresése, Egészségmappa, Profil, Segítség); the profile is reached from a top bar (search line and profile button) on the main phone pages, the menu, and the computer sidebar. `/gazdi/kartya` opens the chosen pet's member card. The home screen is a banking-style overview: the pet, one big figure (services left this year, total dimmed) that counts up, the segmented meter, fact rows, the member card, then section titles with a chevron. Motion is taken from the Packhorse MVP: page parts rise in one after another, the tile menu pops up tile by tile on a blurred overlay, presses shrink slightly, and a light sweeps over the main button on hover. The view-transition page fade from earlier the same day was removed in favour of it. All motion stops with reduced motion.

## 2026-12-01: Profile, health and perks in the banking-app layout

Second step of the dark redesign, approved by the owner. Profile is an account screen: a square picture with the owner's initials, the name in large type, two tiles (member card, help), then plain menu rows under quiet labels (Tagság, Egészségmappa, Beállítások és információ); the member card itself lives on the home screen and its own page. Health: the pet's facts as plain rows, the new record as a banner card, upcoming dates in one card, the timeline filter as pill chips with counts, each year's entries in one card, sharing and upload as menu rows. Perks: the same pill chips with counts, flat offer cards, and the "how it works" steps moved below the offers. Shared pieces: `MenuRow` (profile page), `.mk-o-menurow`, `.mk-o-chipseg`, `.mk-o-banner`, `.mk-o-sectitle` in `owner.css`.

## 2026-12-01: Clinics page as a scrolling page in the banking-app layout

The owner clinics page (`/gazdi/rendelok`) is no longer a full-screen map with a pull-up sheet. It is now a normal scrolling page: title, search with the locate button, filter chips (all, near me, with discount, each with a count), the map in a rounded card, then one card per clinic with the discount and the place (or the distance once the location is known) as large figures, plus "Útvonal" and "Térképen" buttons. "Térképen" selects the clinic and scrolls back to the map. Mouse wheel zoom on the map is off so the wheel scrolls the page; zoom still works with the buttons and pinch.

## 2026-12-01: Light version of the banking-app look, now the default in the style trial

The owner worried that a black app may put pet owners off, so the banking-app look also comes in light ("Világos", `data-look="vilagos"`), first in the development style switch. It shares every shape, font, layout and motion rule with the dark look (`owner-dark.css` applies to both); `owner-light.css` only swaps the colours: warm white ground with the same orange glow at the top, white cards with a soft warm shadow, light tan inner boxes, dark brown text. The feature cards (member card, new record banner, featured perk) stay dark brown with an orange light, as the few dark objects on the screen. On the clinic cards the discount box is soft green, the place or distance box tan. The map is shown normally, slightly warmed, not inverted.

## 2026-12-01: Light look as a white sheet on a moving colour, one typeface, photo in the top bar

After the first light version, the owner asked for it to work like the Capital.com app:
- A slowly moving orange and red colour field fills the background. On top of it lies a white sheet with round top corners that holds the whole page. Only the strip above the sheet shows the colour; the search bar and the profile photo sit there. The cards on the sheet are flat light grey with white boxes inside them. The colour stops moving for people who turn motion off.
- The top bar (clinic search and profile photo) now shows on the four tab pages and the profile page. On the clinics page it puts the cursor into the page's own search box.
- The round menu button is grey in the light look. The tile menu opens as the dark tiles on the same moving colour. The "Rendelő keresése" tile is blue and the "Egészségmappa" tile green, in both looks.
- One typeface for all text in the banking-app look (light and dark), set by `--o-face` in `owner-dark.css`. Inter Tight is a stand-in: the owner will choose a new typeface.
- Profile photo: uploading one is not built yet. In development a sample photo (the golden retriever illustration) shows in the top bar and on the profile page; the live site shows the person icon and the initials. Real uploads need file storage and a database column, which is a later step.
- Perks page tidied: smaller partner logos, the discount on the partner line, no dashed box, smaller filter chips (on every page), the "how it works" steps as a plain numbered list, and the invite as one tappable row.

## 2026-12-01: Video background in the light look

The owner supplied a stock video of orange ink in water to use as the moving background, like the Capital.com app. It runs behind the white sheet and behind the open tile menu, softened (blur) and slightly darkened so the white search text reads. It is a 16-second loop cut from the 4K original and made smaller for phones (640 wide, about 4 MB) in `public/owner/background.mp4`, with a still picture (`background-poster.jpg`) that shows while it loads and for people who turn motion off. For now the video is rendered by the development style switch, because the light look only exists there; when the light look goes live it moves into `OwnerShell`. Before launch, check the video's licence (the file name suggests Pexels, which allows free use).

## 2026-12-01: Figtree as the owner app's typeface, standing in for Lassie's Eina01

The owner asked for the fonts of the Lassie website. Earlier we had only read the font's name from their site, not saved any files: Lassie sets all text in "Eina01" (with Roboto Mono for code). Eina01 is a paid typeface, so its files cannot be taken from their site; using it needs our own licence. Until then the banking-app look (light and dark) uses Figtree, a free Google font with full Hungarian accents and a similar round, friendly feel; it was already picked as the Lassie-like face in the earlier design work. It loads only in the owner area (`owner-shell.tsx`) and is set in one place, `--o-face` in `owner-dark.css`. If Eina01 is licensed, add its files and change that one line.

## 2026-12-02: Light look: new background video, sheet on home only, white tile menu, calmer home top

Owner feedback on the light look:
- The background video is now a soft blue and green blur the owner supplied (replaces the orange ink; `public/owner/background.mp4`, 15 seconds, about 0.85 MB, plus `background-poster.jpg`). No blur or darkening is needed on it.
- The white sheet over the video is on the home page only. The other pages are plain white; their top bar has dark text and a grey photo button. On computers the sidebar is light grey so it stands apart from the white pages.
- The tile menu opens on the same video on every page, as white tiles: the member card tile warm, the clinic search tile blue and the health folder tile green, each as a soft tint with a coloured icon. The orange "flame" colour field is gone.
- Home top: no pet row (name and round pet picture) above the figure any more; a quiet label "<pet> idei kerete" names the pet instead. The membership facts (valid until, monthly fee, discount or savings) are one grouped card with thin lines between the rows instead of three separate cards, in both banking looks.

## 2026-12-02: One owner app look; the style switch and the other looks deleted

The owner settled on the light banking-app look and asked to remove the trial switch and the looks no longer chosen. Deleted: the style switch (`owner-look-switcher.tsx` and its texts), the quiet premium look (`owner-premium.css`), the flat look (`owner-flat.css`), the dark look's colours and its glow, and the glass look as a choice. `OwnerShell` and the login frame now always set `data-look="vilagos"`, so the look is the same in development and on the live site. The shared shapes moved from `owner-dark.css` to `owner-app.css`; the colours, the home page's sheet and the video stay in `owner-light.css`; the video component is `owner-backdrop.tsx`. The owner area now loads only Figtree (Inter and JetBrains Mono are no longer downloaded there). Some colour values in `owner-app.css` are leftovers from the dark look that `owner-light.css` overrides; they can be folded together later.

## 2026-12-02: Owner app on iPhone Safari

- Checked in the iOS Simulator (iPhone 18 Pro, Safari). The owner pages, login included, use `viewportFit: "cover"` (in `src/app/gazdi/layout.tsx`) and the top bar pads for the notch with `env(safe-area-inset-top)`.
- On the home page the page colour is a green from the video, so Safari's strip behind the clock is not a white band.
- The white fade under the tab bar is shorter and softer, so less of the page washes out above it.

## 2026-12-02: The owner area becomes a phone app (Capacitor)

Benjamin decided that owners will use a real app from the App Store and Google Play, not only the website. This replaces the "Web first" decision of 2026-11-17. Of the two ways (wrap the existing owner pages, or rebuild the app natively) he chose the wrap, with Capacitor 8 (`@capacitor/core`, `@capacitor/ios`, `@capacitor/cli` 8.3.7; 9.0 was only two days old).

- The app opens the owner pages from the server (`server.url` in `capacitor.config.ts`), so every website change shows in the app too. `MK_APP_URL` picks the server: `npm run app:ios:dev` uses the local dev server on port 3001, `npm run app:ios` the live site. The only page inside the app is "Nincs internetkapcsolat" (`mobile/www/offline.html`, texts in `t.app`, kept in step by `tests/app-shell.test.ts`).
- The Xcode project is in `ios/`. iOS 27 only starts apps that use scenes, which Capacitor 8's template does not, so `ios/App/App/AppDelegate.swift` has a `SceneDelegate` and `Info.plist` a scene manifest. Build output goes to `.ios-build/` (ignored).
- The page reaches behind the clock and the home bar (`contentInset: "never"`); a frosted strip sits behind the clock (`owner-light.css`).
- The app id `hu.mancsklub.app` and the app name (from `site.name`) are placeholders until the trademark opinion: the id cannot change once the app is in the stores.
- Apple rejects apps that are only a website in a frame, so before review the app needs real phone features. Planned: push notifications (the reminders that are emails today), Face ID login, the member card in Apple Wallet. Not built yet.
- Android comes later: it needs Android Studio, which is not installed.

## 2026-12-02: Home leads with the pet, search bar on home only, lower tab bar

- The home page now opens with the pet: photo, name, package and kind (the photo is the golden retriever sample in development for dogs, a paw otherwise). With more than one pet in the account, the pet switch sits right under it. The big "10/10" moved into one grey "Idei kereted" card with the meter.
- The "Rendelő keresése" bar and the profile photo are on the home page only; the other pages start with their title.
- No frosted strip behind the clock on the home page: the video runs straight up. Other pages keep the light strip.
- The tab bar and menu button sit closer to the bottom edge (`--o-nav-bottom` in `owner.css`), just clear of the iPhone's home bar, and the white fade behind them is as tall as the bar.
- Same day, after feedback: no profile button at the top of the home page (the profile is in the tile menu), so the search line has the bar to itself. The pet header is centred, with a large round photo. The development sample photos are real photos (`public/owner/demo-dog.jpg`, `demo-cat.jpg`, cut from the landing's package pictures, `t.portal.owner.demo.petPhotos`), not the stickers.
- The pet switch is an arrow by the pet's name (only with more than one pet). It opens a sheet from the bottom listing the pets with their photo and a round mark on the current one; tapping a pet switches the whole home page to it at once, with no extra save step. Code: `src/components/owner-pet-switch.tsx`; the old row of pet pills (`PetPicker`) was removed.

## 2026-12-02: Owners sign up in the app, welcome slides, loading animation

- Benjamin's choice: owners can now make their own account in the app, before card payment exists. This replaces "the admin creates members" (2026-11-06) for new owners. They get an account and a pet profile; the membership starts later, once payment is ready. Until then the home page shows "Még nincs tagság" and "Csomag választása".
- Someone who is not logged in lands on `/gazdi/udv`: three swipeable slides (photo, title, one sentence each, texts in `t.portal.owner.welcome`), with "Regisztrálok" and "Már van fiókom" always visible. Logging out also lands there. The login page links to signup.
- Signup (`/gazdi/regisztracio`) asks one question per screen, with a back button and three progress bars: dog or cat (two photo tiles), the pet's name, then the owner's name, email, password (at least 10 characters) and the privacy consent. Benjamin chose only the pet's name and kind as questions; more pets, birth date, breed and the home clinic come later in the profile.
- An email that already has an account gets "Ezzel az e-mail-címmel már van fiók" and a login link. The email is not confirmed yet at signup; to decide before launch (it matters once reminders and payment emails go to these addresses).
- Signup follows the forms switch (`FORMS_OPEN`, and the data controller in `site.ts` on the live site) and Vercel BotID, like the other public forms.
- Migration `20261202000000_owner_signup.sql`: `owners.signup_source` ('admin' or 'app'), `privacy_version` and `privacy_accepted_at`.
- The loading animation: the paw logo (`site.mark`, cut from the logo) breathes, and paw prints walk under it. It shows while owner pages load, and after signup as "Készül [név] profilja" for under two seconds before the app opens. Still for people who turn motion off. Code: `src/components/owner-loader.tsx`, styles in `src/styles/owner-start.css`.
- On the iPhone the keyboard does not open by itself on the name question (iOS allows that only after a tap); the owner taps the field.

## 2026-12-03: A test database for preview links

- Preview deployments (for example the `landing-redesign` branch, https://mancsklub-git-landing-redesign-bekes.vercel.app/gazdi) now have their own settings in Vercel, for the Preview environment only: `DATABASE_URL` to a separate Supabase project `mancsklub-teszt`, a separate `SESSION_SECRET`, and `FORMS_OPEN=true`. The live site's settings and database are unchanged.
- Signups on a preview link go to the test database only. It has the tables and packages from the migrations, but no partner clinics, so the map is empty there.
- Migrations were applied to it with a one-off script that records them in `preview_migrations` (RLS on, no grants). New migrations must be applied there too before a preview that needs them.
- Previews stay behind Vercel's login; partners get a shareable link from the Vercel toolbar's Share button.

## 2026-12-03: Test checkout and pet photo preview

- Benjamin's choice: on preview links and the developer's computer, a pet without a membership can go all the way: package, summary (fee with any family discount, 12 months, what the year includes), a test payment with no card and no money, then "[név] tagsága elindult" with the member id and the card. The test payment starts a real membership in that database (`createMembership`, audit actor `owner-test-checkout:<owner id>`).
- The switch is `demoCheckoutOpen()` in `src/lib/demo.ts`: open when `NODE_ENV` is development or `VERCEL_ENV` is preview, so never on the live site, where the button stays "hamarosan". Switching an active membership stays closed, as its rules are not decided.
- The pet photo is set on the profile page (camera button and "Fotó feltöltése", Benjamin did not want the camera on the home page); the home page only shows it. The picked photo is shrunk and kept only in that phone's browser, to show the feature; storing photos on the server still needs decisions (storage, consent, moderation).
- The page loading state inside the app is now the paw animation too.
- The iPhone app now has the two texts iOS shows when it asks for the camera and the photo library (`NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription` in `ios/App/App/Info.plist`). Without the camera text the app closed when "Take Photo" was picked, and the App Store requires both. They are in Hungarian; they live in Info.plist, not in `hu.ts`, because iOS reads them before the web page loads.
