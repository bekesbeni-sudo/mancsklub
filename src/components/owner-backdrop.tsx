"use client";
// The owner app's moving background (2026-12-02): a soft blue and green blur. It shows behind the home
// page's white sheet and behind the open tile menu (owner-light.css decides where it is visible).
// People who turn motion off get the still picture instead.
import { useEffect, useState } from "react";

export function OwnerBackdrop() {
  const [still, setStill] = useState(false);
  useEffect(() => setStill(matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  return still ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="mk-o-bgvideo" src="/owner/background-poster.jpg" alt="" aria-hidden="true" />
  ) : (
    <video className="mk-o-bgvideo" src="/owner/background.mp4" poster="/owner/background-poster.jpg" autoPlay muted loop playsInline aria-hidden="true" />
  );
}
