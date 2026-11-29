"use client";
// Soft colour light behind the landing page that changes with the section in the middle of the
// screen (2026-11-29). Sections name their mood with data-mood; styles are .lx-mood in landing-x.css.
import { useEffect, useRef } from "react";

export function MoodBackdrop() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      let mood = "none";
      // The last match wins, so a mood set inside a section (the story's chapters) beats its parent's.
      document.querySelectorAll<HTMLElement>("[data-mood]").forEach((el) => {
        const box = el.getBoundingClientRect();
        if (box.top <= mid && box.bottom >= mid) mood = el.dataset.mood ?? mood;
      });
      if (layer.current && layer.current.dataset.mood !== mood) layer.current.dataset.mood = mood;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    // The story section changes its own mood when its chapter changes, without any scrolling event.
    const watch = new MutationObserver(onScroll);
    watch.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-mood"] });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={layer} className="lx-mood" data-mood="none" aria-hidden="true">
      <i className="a" />
      <i className="b" />
    </div>
  );
}
