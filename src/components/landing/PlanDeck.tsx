"use client";
// The adult packages (2026-11-29). On a wide screen they sit as a stacked deck that fans out into a
// row when the mouse is over it (a click does the same). On a narrow screen they form a sideways
// carousel: one card in the middle, the neighbours peeking in at the edges, swipe or use the arrows,
// dots show where you are. Styles are the .lx-deck rules in landing-x.css.
import { useRef, useState, type ReactNode } from "react";

type Props = { cards: { key: string; label: string; node: ReactNode }[]; prevLabel: string; nextLabel: string };

const narrow = () => window.matchMedia("(max-width: 980px)").matches;

export function PlanDeck({ cards, prevLabel, nextLabel }: Props) {
  const n = cards.length;
  const [front, setFront] = useState(0);
  const [spread, setSpread] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  // The carousel: scroll the chosen card to the middle; the scroll handler then marks it current.
  const show = (i: number) => {
    const el = track.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  };
  const go = (step: number) => show(Math.min(n - 1, Math.max(0, front + step)));

  const onScroll = () => {
    const el = track.current;
    if (!el || !narrow()) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const card = c as HTMLElement;
      const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - mid);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setFront(best);
  };

  // Fingers scroll the carousel natively; a mouse can drag it too, then it settles on the nearest card.
  const onDown = (e: React.PointerEvent) => {
    const el = track.current;
    if (!el || e.pointerType !== "mouse" || !narrow()) return;
    drag.current = { x: e.clientX, left: el.scrollLeft, moved: false };
    el.classList.add("dragging");
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = track.current;
    if (!d || !el) return;
    if (Math.abs(e.clientX - d.x) > 4) d.moved = true;
    el.scrollLeft = d.left - (e.clientX - d.x);
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    track.current?.classList.remove("dragging");
    if (d?.moved) {
      dragged.current = true; // so the release does not also click a button on the card
      setTimeout(() => (dragged.current = false), 0);
      show(front);
    }
  };

  return (
    <div className="lx-deck-wrap">
      <div ref={track} className={`lx-deck${spread ? " spread" : ""}`} onClick={() => !narrow() && setSpread(true)} onMouseLeave={() => setSpread(false)} onScroll={onScroll} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp} onClickCapture={(e) => dragged.current && (e.stopPropagation(), e.preventDefault())}>
        {cards.map((c, i) => (
          <div key={c.key} className={`lx-deck-card${i === front ? " front" : ""}`} style={{ "--i": i, "--d": i }}>
            {c.node}
          </div>
        ))}
      </div>
      <div className="lx-deck-nav">
        <div className="lx-deck-dots">
          {cards.map((c, i) => (
            <button key={c.key} type="button" className={i === front ? "on" : undefined} onClick={() => show(i)} aria-label={c.label} aria-current={i === front ? "true" : undefined}>
              <i />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => go(-1)} aria-label={prevLabel} disabled={front === 0}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <button type="button" onClick={() => go(1)} aria-label={nextLabel} disabled={front === n - 1}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>
    </div>
  );
}
