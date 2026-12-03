"use client";
// Colour trial switcher (2026-11-30). Development only: it renders nothing on the live site. It sets
// data-pal on the landing root so the overrides in landing-palettes.css apply, and remembers the
// choice in this browser. A link can pick one too: /?paletta=korall
import { useEffect, useState } from "react";
import { t } from "@/messages";
import "@/styles/landing-palettes.css";

const PALETTES = [
  { id: "", swatch: ["#FBF7F2", "#A0703F", "#2E1F16"] },
  { id: "zsalya", swatch: ["#F2F6F1", "#2F6E50", "#D9773F"] },
  { id: "korall", swatch: ["#FFFFFF", "#E4573B", "#14806F"] },
  { id: "ejkek", swatch: ["#F4F6FB", "#162038", "#D46A43"] },
] as const;

const KEY = "mk-paletta";

export function PaletteSwitcher() {
  const [pal, setPal] = useState("");

  useEffect(() => {
    const fromUrl = new URLSearchParams(location.search).get("paletta");
    let saved = "";
    try {
      saved = localStorage.getItem(KEY) ?? "";
    } catch {}
    setPal(fromUrl ?? saved);
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".pw.lx");
    if (!root) return;
    if (pal) root.dataset.pal = pal;
    else delete root.dataset.pal;
    try {
      localStorage.setItem(KEY, pal);
    } catch {}
  }, [pal]);

  if (process.env.NODE_ENV !== "development") return null;
  const m = t.landing.paletta;
  return (
    <div className="pal-sw">
      <p>{m.cim}</p>
      <div>
        {PALETTES.map((p) => (
          <button key={p.id || "now"} type="button" aria-pressed={pal === p.id} onClick={() => setPal(p.id)}>
            <i aria-hidden="true">
              {p.swatch.map((c) => (
                <b key={c} style={{ background: c }} />
              ))}
            </i>
            {m.nevek[p.id || "jelenlegi"]}
          </button>
        ))}
      </div>
    </div>
  );
}
