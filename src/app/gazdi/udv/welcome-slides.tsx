"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { site } from "@/config/site";
import { t } from "@/messages";

// Swipeable slides (scroll snapping, so the phone's own swipe works), dots that follow, and the two ways in.
export function WelcomeSlides() {
  const w = t.portal.owner.welcome;
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  const go = (index: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div className="mk-o-welcome">
      <h1 className="sr-only">{w.title}</h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mk-o-welcome__logo" src={site.logoWhite} alt={site.name} width={150} height={22} />
      <div
        ref={track}
        className="mk-o-welcome__track"
        onScroll={(event) => {
          const el = event.currentTarget;
          setCurrent(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {w.slides.map((slide, index) => (
          <section key={slide.title} className="mk-o-welcome__slide" aria-roledescription="slide" aria-label={w.slideLabel(index + 1, w.slides.length)}>
            <div className="mk-o-welcome__photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={slide.image} alt="" loading={index === 0 ? "eager" : "lazy"} />
            </div>
            <div className="mk-o-welcome__copy">
              <h2 className="mk-o-welcome__title">{slide.title}</h2>
              <p className="mk-o-welcome__text">{slide.text}</p>
            </div>
          </section>
        ))}
      </div>
      <div className="mk-o-welcome__foot">
        <div className="mk-o-welcome__dots">
          {w.slides.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              className={index === current ? "is-on" : undefined}
              aria-label={w.slideLabel(index + 1, w.slides.length)}
              aria-current={index === current ? "true" : undefined}
              onClick={() => go(index)}
            />
          ))}
        </div>
        <Link href="/gazdi/regisztracio" className="mk-o-btn mk-o-btn--primary mk-o-btn--lg mk-o-btn--block">
          {w.signup}
        </Link>
        <Link href="/gazdi/belepes" className="mk-o-btn mk-o-btn--glass mk-o-btn--lg mk-o-btn--block">
          {w.login}
        </Link>
      </div>
    </div>
  );
}
