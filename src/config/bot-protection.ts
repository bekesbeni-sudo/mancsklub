// Pages whose form posts are checked by Vercel BotID. A server action posts to the page it runs
// on, so these are page paths. Each one's actions must also call `isBot()` from `src/lib/bot-check.ts`.
export const botProtectedPages = [
  "/", // waitlist signup and clinic suggestion
  "/partnereknek", // clinic enquiry
  "/belepes", // admin and clinic login
  "/belepes/elfelejtett", // admin password reset email
  "/gazdi/belepes", // owner login
  "/gazdi/belepes/jelszo", // owner password link email
  "/gazdi/regisztracio", // owner signup
];
