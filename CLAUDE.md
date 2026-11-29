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
- Owner app (`/gazdi`): dark glass phone-app design from the canvas "Mancsklub app, glass UI mockup" (2026-11-23), replacing design v2 there. Styles in `src/styles/owner.css` scoped to `.mk-o`; shell, tab bar and shared parts in `src/components/owner-*.tsx`. Health folder, record and perks show placeholder content from `t.portal.owner.demo` with a notice, in development only; the live site shows "hamarosan" there. The clinics page uses a Leaflet map; tile settings in `src/config/map.ts`. Design v2 (`/Users/bekesbeni/Desktop/Projects/PetHelp/03 Brand/4 Brand guidelines (deliverable)/2026-11-16_MancsKlub-design-language-v2`) is no longer used anywhere.
- Portals: `/admin` and `/rendelo`, login at `/belepes`. Owner app: `/gazdi`, login with email and password at `/gazdi/belepes`; the emailed link (`/gazdi/belepes/jelszo`) only sets or resets the password. Every private page and server action must call `requireAdmin`, `requireClinic` or `requireOwner`. A clinic's or owner's id always comes from the login, never from a form, and owner queries in `src/lib/owner.ts` must filter by owner.
- Landing: video hero in `LandingHero.tsx`; below it a light cream glass design (2026-11-29, first dark, made light after feedback) in `LandingView.tsx`, logic in `Landing.tsx`, texts in `t.landing`. The scroll story is `ScrollStory.tsx`, the package deck `PlanDeck.tsx`, the scroll colour moods `MoodBackdrop.tsx` (sections tag themselves with `data-mood`). Page styles are in `src/styles/landing-x.css` (scoped to `.pw.lx`); the hero, header, form and shared styles are in `src/styles/landing.css` (scoped to `.pw`). Both sit in Tailwind's components layer.
- Admin queries for the waitlist, enquiries, owners and pets are in `src/lib/admin-queries.ts`. Private pages set `export const instant = false` and call `await connection()`.
- Without `RESEND_API_KEY`, the owner password link is printed in the dev server log ("Owner login link").
- Local test login: username `admin`, password in `.env.local`.
- Owner app locally: "Fejlesztői belépés" on `/gazdi/belepes` logs in as any owner with one click (development only, `src/app/gazdi/belepes/dev-login.tsx`).
- Admins have own accounts in `admin_users`, managed on `/admin/csapat` (`src/lib/admin-users.ts`). The shared `admin` login is the fallback. Password links are printed in the dev server log when there is no `RESEND_API_KEY`.
