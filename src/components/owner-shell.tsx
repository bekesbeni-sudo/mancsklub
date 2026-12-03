import { Suspense } from "react";
import { Figtree } from "next/font/google";
import "@/styles/owner-app.css";
import "@/styles/owner-light.css";
import "@/styles/owner-start.css";
import "@/styles/owner-checkout.css";
import { OwnerBackdrop } from "./owner-backdrop";
import { OwnerLoader } from "./owner-loader";
import { OwnerNav, OwnerTopBar } from "./owner-nav";

// The owner app's one typeface (2026-12-01): Figtree, a free stand-in for Lassie's Eina01, which is a
// paid typeface. Loaded here, so only the owner area downloads it. Swap it here if Eina01 is licensed.
const figtree = Figtree({ variable: "--nf-figtree", subsets: ["latin", "latin-ext"] });
const fonts = figtree.variable;

// The owner app's look (2026-12-02, the only one left): data-look="vilagos" switches on the banking-app
// shapes in owner-app.css and the light colours in owner-light.css, over the base in owner.css.
const LOOK = "vilagos";

// The owner area as a phone app: one column, and a floating tab bar at the bottom.
export function OwnerShell({ banner, children }: { banner?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className={`mk-o ${fonts}`} data-look={LOOK}>
      {banner}
      <OwnerBackdrop />
      {/* The top bar sits above the page, so on the home page it stays on the background video while
          the page itself is the white sheet below it (owner-light.css). */}
      <Suspense fallback={null}>
        <OwnerTopBar />
      </Suspense>
      <main className="mk-o-main">{children}</main>
      {/* The tab bar reads the chosen pet from the address, which needs a Suspense boundary. */}
      <Suspense fallback={null}>
        <OwnerNav />
      </Suspense>
    </div>
  );
}

// The login pages of the owner area, in the same look.
export function OwnerLoginFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className={`mk-o mk-o-login ${fonts}`} data-look={LOOK}>
      <div className="mk-o-login__card mk-o-glass">{children}</div>
    </div>
  );
}

// The screens before login: the welcome slides and the signup questions, full screen, no tab bar.
export function OwnerStartFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className={`mk-o mk-o-start ${fonts}`} data-look={LOOK}>
      {children}
    </div>
  );
}

// Shown while an owner page loads.
export function OwnerLoadingScreen() {
  return (
    <OwnerStartFrame>
      <OwnerLoader />
    </OwnerStartFrame>
  );
}
