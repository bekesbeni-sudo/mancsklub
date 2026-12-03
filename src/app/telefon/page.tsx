import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const instant = false;

export const metadata: Metadata = { title: "Telefon nézet", robots: { index: false } };

// Development only: the site inside a phone-sized frame, for working on the phone layout in any browser.
// The frame is the same site, so the login and live reload work inside it. /telefon?ut=/gazdi/profil&meret=se
const sizes = {
  iphone: { label: "iPhone 15", w: 393, h: 852 },
  se: { label: "iPhone SE", w: 375, h: 667 },
  android: { label: "Android", w: 412, h: 915 },
} as const;

const pages = [
  ["/gazdi", "Főoldal"],
  ["/gazdi/rendelok", "Rendelők"],
  ["/gazdi/egeszseg", "Egészség"],
  ["/gazdi/kedvezmenyek", "Kedvezmények"],
  ["/gazdi/profil", "Profil"],
  ["/gazdi/belepes", "Belépés"],
  ["/", "Landing"],
] as const;

export default async function PhonePreviewPage({ searchParams }: PageProps<"/telefon">) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { ut, meret } = await searchParams;
  // Only paths on this site, never another address.
  const path = typeof ut === "string" && ut.startsWith("/") && !ut.startsWith("//") ? ut : "/gazdi";
  const key = typeof meret === "string" && meret in sizes ? (meret as keyof typeof sizes) : "iphone";
  const size = sizes[key];
  const link = (p: string, m: string) => `/telefon?ut=${encodeURIComponent(p)}&meret=${m}`;
  const chip = (on: boolean) => ({
    padding: "6px 12px",
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 600,
    textDecoration: "none",
    background: on ? "#2E1F16" : "#fff",
    color: on ? "#FFF8F0" : "#2E1F16",
    border: "1px solid rgba(46,31,22,.15)",
  });

  return (
    <main style={{ minHeight: "100dvh", background: "#E9E3DB", display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "20px 16px 32px", fontFamily: "system-ui, sans-serif" }}>
      <nav style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6 }}>
        {pages.map(([p, label]) => (
          <a key={p} href={link(p, key)} style={chip(p === path)}>{label}</a>
        ))}
      </nav>
      <nav style={{ display: "flex", gap: 6 }}>
        {Object.entries(sizes).map(([k, s]) => (
          <a key={k} href={link(path, k)} style={chip(k === key)}>{s.label} ({s.w}×{s.h})</a>
        ))}
      </nav>
      <div style={{ padding: 12, borderRadius: 56, background: "#1b1411", boxShadow: "0 40px 80px -30px rgba(46,31,22,.6)" }}>
        <iframe
          key={`${path}-${key}`}
          src={path}
          title="Telefon nézet"
          width={size.w}
          height={size.h}
          style={{ display: "block", border: 0, borderRadius: 44, background: "#FBF7F2" }}
        />
      </div>
      <p style={{ margin: 0, fontSize: 12, color: "rgba(46,31,22,.6)" }}>Csak fejlesztéshez, az élő oldalon nem létezik.</p>
    </main>
  );
}
