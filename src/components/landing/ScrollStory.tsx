"use client";
// A section that stays pinned to the screen while you scroll through it (2026-11-29).
// It holds chapters ("Mi is ez?", then "Hogyan működik?"). Scrolling swaps the step: the text and
// the picture fade over, and when the chapter changes the heading changes too and the round stage
// morphs into a phone. Styles are the .lx-story and .lx-stage rules in landing-x.css.
import { useEffect, useRef, useState, type ReactNode } from "react";

export type StoryChapter = { key: string; eyebrow: ReactNode; title: ReactNode; anchor?: string; mood?: string };
export type StoryStep = { key: string; chapter: number; body: ReactNode; visual: ReactNode };

type Props = {
  id?: string;
  chapters: StoryChapter[];
  steps: StoryStep[];
  stepLabel: (n: number) => string;
};

const stateOf = (i: number, active: number) => (i === active ? "on" : i < active ? "past" : "next");

export function ScrollStory({ id, chapters, steps, stepLabel }: Props) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const count = steps.length;
  const chapterOf = steps.map((s) => s.chapter);
  const chapterKey = chapterOf.join(",");
  const chapter = chapterOf[active] ?? 0;
  const firstOf = (c: number) => chapterOf.indexOf(c);

  useEffect(() => {
    const map = chapterKey.split(",").map(Number);
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = root.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const run = box.height - window.innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -box.top / run)) : 0;
      const index = Math.min(map.length - 1, Math.floor(p * map.length));
      // --cp is the progress inside the current chapter; it fills the ring without re-rendering.
      const c = map[index];
      const first = map.indexOf(c);
      const size = map.filter((x) => x === c).length;
      const local = Math.min(1, Math.max(0, (p * map.length - first) / size));
      el.style.setProperty("--cp", local.toFixed(4));
      setActive(index);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapterKey]);

  // The dots jump to the middle of that step's stretch of scrolling.
  const goTo = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: top + run * ((i + 0.5) / count), behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <section id={id} ref={root} className="lx-story" data-mood={chapters[chapter]?.mood} style={{ "--n": count }}>
      {chapters.map((c, ci) =>
        c.anchor && ci > 0 ? (
          // Lets the menu link land where this chapter starts.
          <span key={c.key} id={c.anchor} aria-hidden="true" className="lx-story-anchor" style={{ top: `calc((100% - 100svh) * ${firstOf(ci) / count} + 8px)` }} />
        ) : null,
      )}
      <div className="lx-story-pin">
        <div className={`lx-wrap lx-story-grid ch-${chapter}`}>
          <div className="lx-story-copy">
            <div className="lx-story-heads">
              {chapters.map((c, ci) => (
                <div key={c.key} className={`lx-story-head ${stateOf(ci, chapter)}`} aria-hidden={ci !== chapter}>
                  <p className="lx-eye">{c.eyebrow}</p>
                  <h2 className="lx-h2 lx-story-title">{c.title}</h2>
                </div>
              ))}
            </div>
            <div className="lx-story-texts">
              {steps.map((s, i) => (
                <div key={s.key} className={`lx-story-t ${stateOf(i, active)}`} aria-hidden={i !== active}>
                  {s.body}
                </div>
              ))}
            </div>
            <div className="lx-story-dots">
              {steps.map((s, i) =>
                s.chapter === chapter ? (
                  <button key={s.key} type="button" className={stateOf(i, active)} onClick={() => goTo(i)} aria-label={stepLabel(i - firstOf(chapter) + 1)} aria-current={i === active ? "step" : undefined}>
                    <i />
                  </button>
                ) : null,
              )}
            </div>
          </div>

          <div className="lx-story-vis" aria-hidden="true">
            <div className={`lx-stage ch-${chapter}`}>
              <svg className="lx-stage-ring" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="49" pathLength="1" />
                <circle className="fill" cx="50" cy="50" r="49" pathLength="1" />
              </svg>
              {steps.map((s, i) => (
                <div key={s.key} className={`lx-stage-layer c${s.chapter} ${stateOf(i, active)}`}>
                  {s.visual}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
