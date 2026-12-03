import type { Viewport } from "next";

// The whole owner area, login included, reaches behind the iPhone's clock and home bar (in Safari and
// in the phone app), so the home page's background video runs up to the top edge. The pages keep their
// text clear of them with env(safe-area-inset-top) and env(safe-area-inset-bottom).
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function OwnerAreaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
