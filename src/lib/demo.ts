// The test checkout starts a membership without payment, so people can try the whole flow. It is open on
// the developer's computer and on Vercel preview links only, never on the live site (VERCEL_ENV=production).
export function demoCheckoutOpen(): boolean {
  return process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview";
}
