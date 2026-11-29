"use client";
// The adult packages as a deck of cards (2026-11-29). On a wide screen the deck sits stacked and
// fans out into a row when the mouse is over it (a tap does the same on touch screens). On a narrow
// screen it stays stacked: swipe the top card away, or use the arrows, to bring the next one up.
// Styles are the .lx-deck rules in landing-x.css.
import { useRef, useState, type ReactNode } from "react";

type Props = { cards: { key: string; label: string; node: ReactNode }[]; prevLabel: string; nextLabel: string };

export function PlanDeck({ cards, prevLabel, nextLabel }: Props) {
  const n = cards.length;
  const [front, setFront] = useState(0);
  const [spread, setSpread] = useState(false);
  const [dx, setDx] = useState(0);
  const [toss, setToss] = useState<{ i: number; dir: number; from: number; id: number } | null>(null);
  const start = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);

  const go = (step: number, from = 0) => {
    const dir = step > 0 ? -1 : 1;
    // The card leaving the top flies off to the side and slides in at the back.
    if (step > 0) setToss({ i: front, dir, from, id: Date.now() });
    setFront((f) => (f + step + n) % n);
    setDx(0);
  };

  const narrow = () => window.matchMedia("(max-width: 980px)").matches;

  const onDown = (e: React.PointerEvent) => {
    if (!narrow() || e.pointerType === "mouse") return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    const x = e.clientX - s.x;
    if (!s.moved && Math.abs(e.clientY - s.y) > Math.abs(x)) {
      start.current = null; // the finger is scrolling the page
      return;
    }
    s.moved = true;
    setDx(x);
  };
  const onUp = () => {
    const s = start.current;
    start.current = null;
    if (!s || !s.moved) return;
    if (Math.abs(dx) > 60) go(1, dx);
    else setDx(0);
  };

  return (
    <div className="lx-deck-wrap">
      <div
        className={`lx-deck${spread ? " spread" : ""}${dx ? " drag" : ""}`}
        style={{ "--dx": `${dx}px`, "--rot": `${dx / 25}deg` }}
        onClick={() => !narrow() && setSpread(true)}
        onMouseLeave={() => setSpread(false)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {cards.map((c, i) => {
          const d = (i - front + n) % n;
          const tossing = toss && toss.i === i;
          return (
            <div
              key={tossing ? `${c.key}-${toss.id}` : c.key}
              className={`lx-deck-card${d === 0 ? " front" : ""}${tossing ? " toss" : ""}`}
              style={{ "--i": i, "--d": d, "--dir": tossing ? toss.dir : 0, "--from": `${tossing ? toss.from : 0}px` }}
              onAnimationEnd={() => tossing && setToss(null)}
            >
              {c.node}
            </div>
          );
        })}
      </div>
      <div className="lx-deck-nav">
        <button type="button" onClick={() => go(-1)} aria-label={prevLabel}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <div className="lx-deck-dots">
          {cards.map((c, i) => (
            <button key={c.key} type="button" className={i === front ? "on" : undefined} onClick={() => setFront(i)} aria-label={c.label} aria-current={i === front ? "true" : undefined}>
              <i />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => go(1)} aria-label={nextLabel}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>
    </div>
  );
}
