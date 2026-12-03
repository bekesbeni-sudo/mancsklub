import type { CapacitorConfig } from "@capacitor/cli";
import { site } from "./src/config/site";

// The phone app (2026-12-02): a Capacitor frame around the owner area. The app opens the owner pages
// from the server, so every change to the website shows in the app too. MK_APP_URL picks the server:
// the local dev server while developing (npm run app:ios:dev), the live site otherwise.
const url = process.env.MK_APP_URL ?? "https://mancsklub.vercel.app/gazdi";
const local = url.startsWith("http://");

const config: CapacitorConfig = {
  // The bundle id is permanent once the app is in the stores. Placeholder until the name is final.
  appId: "hu.mancsklub.app",
  appName: site.name,
  // Only the "no connection" page lives in the app itself.
  webDir: "mobile/www",
  server: {
    url,
    errorPath: "offline.html",
    // Plain http is only for the local dev server.
    cleartext: local,
  },
  // White behind the pages while they load, like the owner app's sheet.
  backgroundColor: "#ffffff",
  ios: {
    // The page reaches behind the clock and the home bar; the CSS keeps text clear with
    // env(safe-area-inset-*).
    contentInset: "never",
  },
};

export default config;
