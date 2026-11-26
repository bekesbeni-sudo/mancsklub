import { Suspense } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";
import { OwnerNav } from "./owner-nav";

// The two fonts of the glass design. Loaded here, so only the owner area downloads them.
const inter = Inter({ variable: "--nf-inter", subsets: ["latin", "latin-ext"] });
const mono = JetBrains_Mono({ variable: "--nf-mono", subsets: ["latin", "latin-ext"], weight: ["500", "600"] });
const fonts = `${inter.variable} ${mono.variable}`;

// The owner area as a phone app: one column, and a floating tab bar at the bottom.
// The .mk-o class switches everything inside it to the dark glass look (src/styles/owner.css).
export function OwnerShell({ banner, children }: { banner?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className={`mk-o ${fonts}`}>
      {banner}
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
    <div className={`mk-o mk-o-login ${fonts}`}>
      <div className="mk-o-login__card mk-o-glass">{children}</div>
    </div>
  );
}
