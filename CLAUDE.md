@AGENTS.md

# Mancsklub project notes

- Brief: `docs/BRIEF.md`. Decisions: `DECISIONS.md`, add to it with the date. Launch steps: `docs/LAUNCH.md`.
- Owner is not a developer: explain in plain language, give exact steps for anything they must do.
- Work in the brief's phases and stop for approval between them. Ask about the open business rules in brief section 7, don't invent them.
- Hungarian UI, English code and docs. All user-facing text lives in `src/messages/hu.ts`. No em dashes in user-facing text or docs.
- The brand name and logo live only in `src/config/site.ts`, because the trademark opinion is pending.
- Nothing price-related is hardcoded: packages and services live in the database. Database changes go in `supabase/migrations`.
- Private tables get RLS with no public grants. New tables need explicit grants and RLS in the same migration.
- Never print `.env.local` values.
- With no `DATABASE_URL`, development uses a local Postgres in `.local-data`, built from the same migrations. Delete that folder to reset it.
- Run `npm test` for the tests. While the dev server is running, check builds with `npm run build:check`, never `npm run build`.
- Design source: `/Users/bekesbeni/Desktop/Projects/PetHelp/03 Brand/4 Brand guidelines (deliverable)/2026-11-06_MancsKlub-design-language`. Portal styles are in `src/styles`.
- Owner app look (2026-12-02, the only look): banking-app shapes in `src/styles/owner-app.css` and the light colours, the home page's white sheet and the background video in `src/styles/owner-light.css`, both switched on by `data-look="vilagos"` set in `OwnerShell`; base styles stay in `owner.css`. One typeface, Figtree (`--o-face`). Four tabs plus a round menu button with a tile menu, motion from the Packhorse MVP in `owner.css`. The style switch and the dark, quiet, flat and glass looks were deleted on 2026-12-02.
- Owner app (`/gazdi`): phone-app layout from the canvas "Mancsklub app, glass UI mockup" (2026-11-23), recoloured on 2026-11-30 to the landing's light cream glass look (white frosted cards, brown text, tan and sage accents; the member card and featured perk stay dark brown). Styles in `src/styles/owner.css` scoped to `.mk-o`; shell, tab bar and shared parts in `src/components/owner-*.tsx`. Health folder, record and perks show placeholder content from `t.portal.owner.demo` with a notice, in development only; the live site shows "hamarosan" there. The clinics page uses a Leaflet map; tile settings in `src/config/map.ts`. Design v2 (`/Users/bekesbeni/Desktop/Projects/PetHelp/03 Brand/4 Brand guidelines (deliverable)/2026-11-16_MancsKlub-design-language-v2`) is no longer used anywhere.
- Portals: `/admin` and `/rendelo`, login at `/belepes`. Owner app: `/gazdi`, login with email and password at `/gazdi/belepes`; the emailed link (`/gazdi/belepes/jelszo`) only sets or resets the password. Every private page and server action must call `requireAdmin`, `requireClinic` or `requireOwner`. A clinic's or owner's id always comes from the login, never from a form, and owner queries in `src/lib/owner.ts` must filter by owner.
- Landing: video hero in `LandingHero.tsx`; below it a light cream glass design (2026-11-29, first dark, made light after feedback) in `LandingView.tsx`, logic in `Landing.tsx`, texts in `t.landing`. The scroll story is `ScrollStory.tsx`, the package deck `PlanDeck.tsx`, the scroll colour moods `MoodBackdrop.tsx` (sections tag themselves with `data-mood`). Page styles are in `src/styles/landing-x.css` (scoped to `.pw.lx`); the hero, header, form and shared styles are in `src/styles/landing.css` (scoped to `.pw`). Both sit in Tailwind's components layer.
- Admin queries for the waitlist, enquiries, owners and pets are in `src/lib/admin-queries.ts`. Private pages set `export const instant = false` and call `await connection()`.
- Without `RESEND_API_KEY`, the owner password link is printed in the dev server log ("Owner login link").
- Local test login: username `admin`, password in `.env.local`.
- Before login the owner app shows welcome slides (`/gazdi/udv`) and self-signup (`/gazdi/regisztracio`, account and first pet, no payment yet); styles in `src/styles/owner-start.css`, loading animation `src/components/owner-loader.tsx`.
- Owner app locally: "Fejlesztői belépés" on `/gazdi/belepes` logs in as any owner with one click (development only, `src/app/gazdi/belepes/dev-login.tsx`).
- Reminder emails: daily Vercel Cron job `/api/cron/reminders` (`vercel.json`), needs `CRON_SECRET`; logic in `src/lib/reminders.ts`. Family discount, invite codes, clinic invites and savings are in `src/lib/engagement.ts`. Business numbers like the family discount live in `app_settings`.
- Admins have own accounts in `admin_users`, managed on `/admin/csapat` (`src/lib/admin-users.ts`). The shared `admin` login is the fallback. Password links are printed in the dev server log when there is no `RESEND_API_KEY`.
- Public forms are checked by Vercel BotID: a new public form needs its page in `src/config/bot-protection.ts` and `isBot()` (`src/lib/bot-check.ts`) in its action. Locally it always says human.
- Phone app (2026-12-02): Capacitor 8 frame around `/gazdi`, config in `capacitor.config.ts`, Xcode project in `ios/` (has a `SceneDelegate` for iOS 27). `npm run app:ios:dev` points it at the local dev server and opens Xcode; build output in `.ios-build/`. Owner pages must keep text clear of the notch with `env(safe-area-inset-*)`.
