/* eslint-disable @next/next/no-img-element -- illustrations are animated and sized by CSS */
// Landing page markup. The video hero is LandingHero.tsx; everything below it continues the hero's
// dark glass look (redesign 2026-11-29). Styles are the .lx-* rules in landing-x.css, texts live in
// t.landing.page, state and handlers in Landing.tsx.
import { useState } from "react";
import { site } from "@/config/site";
import { t } from "@/messages";
import { SiteFooter } from "./chrome";
import "@/styles/landing-x.css";
import { LandingHero } from "./LandingHero";
import { ScrollStory } from "./ScrollStory";
import { PlanDeck } from "./PlanDeck";
import { MoodBackdrop } from "./MoodBackdrop";
import type { LandingModel } from "./Landing";

const m = t.landing.page;
const CONFETTI_PETS = ["nozi-sit", "makos-sit", "nozi-lie", "makos-lie", "nozi-run-small"];

const Check = ({ size = 12, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5L20 7" />
  </svg>
);
const Arrow = ({ size = 17 }: { size?: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const Brand = () => (
  <span className="brand">
    {site.wordmark[0]}
    <b>{site.wordmark[1]}</b>
  </span>
);

function Confetti({ v }: { v: LandingModel }) {
  return (
    <>
      {v.particles.map((p, i) => {
        const pet = [p.i0, p.i1, p.i2, p.i3, p.i4].findIndex(Boolean);
        return (
          <div key={i} className="confetti" style={{ left: p.x, top: p.y, "--dx": p.dx, "--dy": p.dy, "--rot": p.rot, animationDelay: p.delay }}>
            {p.isPaw && (
              <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill={p.color}>
                <ellipse cx="5.6" cy="10.2" rx="2.1" ry="2.7" />
                <ellipse cx="9.8" cy="5.6" rx="2.1" ry="2.8" />
                <ellipse cx="14.4" cy="5.6" rx="2.1" ry="2.8" />
                <ellipse cx="18.6" cy="10.2" rx="2.1" ry="2.7" />
                <path d="M12.1 11.4c-3 0-6.1 3.7-6.1 6.3 0 1.8 1.4 2.8 3 2.8 1.2 0 2.1-.6 3.1-.6s1.9.6 3.1.6c1.6 0 3-1 3-2.8 0-2.6-3.1-6.3-6.1-6.3z" />
              </svg>
            )}
            {p.isHeart && (
              <svg width={p.size} height={p.size} viewBox="0 0 24 24">
                <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill={p.color} />
              </svg>
            )}
            {pet >= 0 && <img src={`/landing/${CONFETTI_PETS[pet]}.webp`} alt="" style={{ width: "50px", height: "auto", display: "block" }} />}
          </div>
        );
      })}
    </>
  );
}

function Fetch() {
  return (
    <div className="fx" aria-hidden="true">
      <span className="fx-ball">
        <span className="fx-spin">
          <svg viewBox="0 0 40 40" width="100%" height="100%">
            <defs>
              <radialGradient id="tbg" cx="35%" cy="30%" r="75%">
                <stop offset="0" stopColor="#F1FA8C" />
                <stop offset=".6" stopColor="#D4E33A" />
                <stop offset="1" stopColor="#A9B820" />
              </radialGradient>
            </defs>
            <circle cx="20" cy="20" r="18" fill="url(#tbg)" stroke="#1A130F" strokeWidth="2.4" />
            <path d="M6 9c6 5 6 17 0 22M34 9c-6 5-6 17 0 22" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </span>
      </span>
      <span className="fx-dog">
        <span className="fx-hop">
          <img className="f1" src="/landing/nozi-run.webp" alt="" />
          <img className="f2" src="/landing/nozi-run-small.webp" alt="" />
        </span>
      </span>
    </div>
  );
}

const SocialLinks = () => (
  <div className="soc-row soc-row--ok">
    <a className="soc" href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label={m.join.mancsklubAzInstagramon}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    </a>
    <a className="soc" href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label={m.join.mancsklubAFacebookon}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1z" />
      </svg>
    </a>
    <a className="soc" href="#" aria-label={m.join.mancsklubATiktokon}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.6 3c.3 2.1 1.6 3.6 3.6 3.8v3c-1.3 0-2.5-.4-3.6-1.1v6.1c0 3.2-2.4 5.6-5.6 5.6S5.4 18 5.4 14.9s2.5-5.5 5.6-5.5c.3 0 .6 0 .9.1v3.1c-.3-.1-.6-.2-.9-.2-1.3 0-2.5 1.1-2.5 2.5s1.1 2.5 2.5 2.5 2.5-1.1 2.5-2.6V3h3.1z" />
      </svg>
    </a>
  </div>
);

const STEPS = [
  { title: m.how.valasszCsomagot, text: m.how.hatCsomagKozulKutyanak },
  { title: m.how.menjAPartnerrendelobe, text: m.how.azOrszagTobbVarosaban },
  { title: m.how.mutasdFelATagkartyad, text: m.how.aDigitalisKartyaA },
];

// Line icons for "Mi is ez?", drawn in the page's cream colour.
const Icon = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);
const WHAT_ICONS = [
  // Regular care: the year planned ahead
  <Icon key="cal"><rect x="8" y="11" width="32" height="29" rx="5" /><path d="M8 19h32M16 7v8M32 7v8" /><path d="M17 29l5 5 9-9" /></Icon>,
  // Discounted package price
  <Icon key="tag"><path d="M26 7h13a2 2 0 0 1 2 2v13L22 41a3 3 0 0 1-4.2 0L7 30.2a3 3 0 0 1 0-4.2z" /><circle cx="33" cy="15" r="3" /><path d="M17 26l8 8M20 23l8 8" /></Icon>,
  // Found early
  <Icon key="search"><circle cx="21" cy="21" r="12" /><path d="M30 30l10 10" /><path d="M14 21h4l2-4 3 8 2-4h3" /></Icon>,
  // A healthier pet
  <Icon key="heart"><path d="M24 40s-15-8.6-15-19.5C9 14.6 13.2 10 18.6 10c2.6 0 4.4 1.2 5.4 3 1-1.8 2.8-3 5.4-3C34.8 10 39 14.6 39 20.5 39 31.4 24 40 24 40z" /><path d="M15 24h5l2-4 4 8 2-4h5" /></Icon>,
];

// A small paw print that pops up beside each "Mi is ez?" icon.
const Paw = () => (
  <svg className="lx-paw" viewBox="0 0 32 32" aria-hidden="true">
    <ellipse cx="16" cy="21" rx="7" ry="6" />
    <ellipse cx="7.5" cy="13" rx="3" ry="3.8" />
    <ellipse cx="13" cy="8" rx="3" ry="3.8" />
    <ellipse cx="19" cy="8" rx="3" ry="3.8" />
    <ellipse cx="24.5" cy="13" rx="3" ry="3.8" />
  </svg>
);

// The three phone screens of "Hogyan működik?".
const PLAN_NAMES = [m.how.kolyok, m.how.alap, m.how.plusz, m.how.premium, m.how.premiumMax, m.how.senior];
const SCREENS = [
  <div key="plans" className="lx-scr">
    <p className="lx-scr-t">{m.how.valasszCsomagot}</p>
    <ul className="lx-scr-list">
      {PLAN_NAMES.map((n) => (
        <li key={n} className={n === m.how.plusz ? "on" : undefined}>
          {n}
          {n === m.how.plusz && <Check size={12} />}
        </li>
      ))}
    </ul>
  </div>,
  <div key="map" className="lx-scr lx-scr-map">
    <svg className="lx-map" viewBox="0 0 200 320" preserveAspectRatio="xMidYMid slice">
      <path d="M-10 90C50 80 80 120 120 110S190 60 220 70" />
      <path d="M-10 230C40 210 90 250 130 220S190 180 220 190" />
      <path d="M70 -10C80 60 60 140 90 200S110 290 100 340" />
      <path d="M160 -10C150 80 170 160 150 240" className="thin" />
    </svg>
    <span className="lx-pin">
      <i />
      <svg viewBox="0 0 24 28" width="34" height="40">
        <path d="M12 27s-9-8-9-15a9 9 0 0 1 18 0c0 7-9 15-9 15z" />
        <circle cx="12" cy="12" r="3.4" />
      </svg>
    </span>
    <p className="lx-scr-chip">{m.how.partnerrendeloAKozeledben}</p>
  </div>,
  <div key="card" className="lx-scr lx-scr-card">
    <div className="lx-mcard">
      <div className="lx-mcard-top">
        <img src={site.logoWhite} alt="" />
        <span>{m.how.tagkartya}</span>
      </div>
      <div className="lx-mcard-who">
        <span className="lx-mcard-av">
          <img src="/landing/nozi-sit.webp" alt="" />
        </span>
        <div>
          <p className="lx-mcard-name">{m.cta.nozi}</p>
          <p className="lx-mcard-plan">{m.hero.pluszCsomag}</p>
        </div>
      </div>
      <p className="lx-mcard-ok"><i />{m.how.tagsagAktiv}</p>
    </div>
    <svg className="lx-qr" viewBox="0 0 8 8" shapeRendering="crispEdges">
      <path d="M0 0h3v3H0zM5 0h3v3H5zM0 5h3v3H0zM4 4h1v1H4zM6 5h1v1H6zM5 7h1v1H5zM7 7h1v1H7zM4 1h1v1H4zM1 4h1v1H1zM4 6h1v1H4zM6 3h1v1H6z" />
    </svg>
    <p className="lx-scr-chip">{m.how.nincsFizetesAPultnal}</p>
  </div>,
];
const TEAM = [
  { img: "team-benjamin", name: m.team.bekesBenjamin, alt: m.team.bekesBenjamin },
  { img: "team-david", name: m.team.bihariDavid, alt: m.team.bihariDavid },
  { img: "team-abel", name: m.team.ilkovitsAbel, alt: m.team.ilkovitsAbelEsNozi },
];

function PlanCard({ plan, tone = "", pet }: { plan: LandingModel["plans"][number]; tone?: string; pet?: string }) {
  const [open, setOpen] = useState(false);
  const listId = `plan-${plan.num}`;
  return (
    <article className={`lx-plan ${tone}`}>
      {pet && <img className={`lx-plan-pet ${pet}`} src={`/landing/${pet}.webp`} alt="" aria-hidden="true" />}
      <p className="lx-plan-age">{plan.sub}</p>
      <h3>{plan.name}</h3>
      <p className="lx-plan-desc">{plan.desc}</p>
      <ul className="lx-plan-hl">
        {plan.hl.map((h) => (
          <li key={h.t}>{h.t}</li>
        ))}
      </ul>
      <button type="button" className="lx-plan-more" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(!open)}>
        {open ? m.pricing.bezar : m.pricing.teljesLista}
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <div id={listId} className="acc-body" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
        <div style={{ overflow: "hidden" }}>
          <ul className="lx-plan-items">
            {plan.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="lx-plan-foot">
        <span>{m.pricing.arHamarosan}</span>
        <a href="#feliratkozas" onClick={plan.pick}>
          {m.pricing.ezErdekel} <Arrow size={15} />
        </a>
      </div>
    </article>
  );
}

export function LandingView({ v }: { v: LandingModel }) {
  return (
    <div className={`pw lp lx ${v.rootCls}`} onPointerMove={v.onMove} style={{ "--hf": v.hf.family, "--hw": v.hf.weight, "--hls": v.hf.ls }}>
      <div aria-hidden="true" style={{ position: "fixed", inset: "0", pointerEvents: "none", zIndex: "90", overflow: "hidden" }}>
        {v.burstA && <Confetti v={v} />}
        {v.burstB && <Confetti v={v} />}
      </div>
      <MoodBackdrop />
      <main>
        <LandingHero />

        {/* "Mi is ez?" flows into "Hogyan működik?" in one pinned section: the round stage morphs into a phone. */}
        <ScrollStory
          id="mi-ez"
          stepLabel={t.landing.step}
          chapters={[
            { key: "what", mood: "what", eyebrow: m.what.eyebrow, title: m.what.title },
            { key: "how", mood: "how", eyebrow: m.how.hogyanMukodik, title: m.how.haromEgyszeruLepes, anchor: "hogyan" },
          ]}
          steps={[
            ...m.what.items.map((it, i) => ({
              key: it.t,
              chapter: 0,
              visual: (
                <span className={`lx-stage-ic t${i}`}>
                  {WHAT_ICONS[i]}
                  <Paw />
                </span>
              ),
              body: (
                <>
                  <h3 className="lx-story-h">{it.t}</h3>
                  <p className="lx-story-p">{it.d}</p>
                </>
              ),
            })),
            ...STEPS.map((st, i) => ({
              key: st.title,
              chapter: 1,
              visual: SCREENS[i],
              body: (
                <>
                  <h3 className="lx-story-h">{st.title}</h3>
                  <p className="lx-story-p">{st.text}</p>
                </>
              ),
            })),
          ]}
        />

        {/* Pricing: six equal cards, the full list of each opens on request. */}
        <section id="arazas" className="lx-sec" data-mood="price">
          <div className="lx-wrap">
            <div className="lx-head lx-head-row">
              <div>
                <p className="lx-eye">{m.pricing.arazas}</p>
                <h2 className="lx-h2">{m.pricing.tervezettCsomagok}</h2>
                <p className="lx-lead">{m.pricing.evesTagsagKedvencenkentHavi}</p>
              </div>
              <div role="group" aria-label={m.pricing.kedvenc} className="lx-toggle">
                <button type="button" onClick={v.priceDog} aria-pressed={v.pIsDog}>{m.pricing.kutya}</button>
                <button type="button" onClick={v.priceCat} aria-pressed={v.pIsCat}>{m.pricing.macska}</button>
              </div>
            </div>
            {/* The four adult packages are one deck; Kölyök and Senior sit apart below, each in its own colour. */}
            <div className="lx-pgroup">
              <h3 className="lx-pgroup-t">{m.pricing.felnottKedvenceknek}</h3>
              <p className="lx-pgroup-p">
                {m.pricing.felnottLead} <span className="lx-tip-mouse">{m.pricing.pakliTippEger}</span>
                <span className="lx-tip-touch">{m.pricing.pakliTippUjj}</span>
              </p>
            </div>
            <div data-rv="price" className={`rv ${v.rv.price} lx-deck-rv`}>
              {/* Nózi sits on top of the deck and perks up when it fans out. */}
              <img className="lx-deck-pet" src="/landing/nozi-sit.webp" alt="" aria-hidden="true" />
              <PlanDeck
                prevLabel={m.pricing.elozoCsomag}
                nextLabel={m.pricing.kovetkezoCsomag}
                cards={v.plans
                  .filter((p) => p.id !== "KOLYOK" && p.id !== "SENIOR")
                  .map((p) => ({ key: p.id, label: p.name, node: <PlanCard plan={p} /> }))}
              />
            </div>
            <div className="lx-pgroup lx-pgroup-2">
              <h3 className="lx-pgroup-t">{m.pricing.eletszakaszra}</h3>
              <p className="lx-pgroup-p">{m.pricing.eletszakaszLead}</p>
            </div>
            <div className="lx-special">
              {v.plans
                .filter((p) => p.id === "KOLYOK" || p.id === "SENIOR")
                .map((p) => (
                  <PlanCard key={p.id} plan={p} tone={p.id === "KOLYOK" ? "lx-plan-young" : "lx-plan-old"} pet={p.id === "KOLYOK" ? "nozi-run-small" : "makos-lie"} />
                ))}
            </div>
            <p className="lx-fine lx-pnote">{v.priceNote}</p>
          </div>
        </section>

        {/* Waitlist: one short form on dark glass, Nózi and Mákos sitting on its top edge. */}
        <section className="lx-sec lx-sec-tight" data-mood="join" style={{ position: "relative" }}>
          <span id="feliratkozas" aria-hidden="true" className="lx-anchor" />
          <div className="lx-wrap">
            <div data-rv="join" className={`rv ${v.rv.join} lx-join`}>
              <div className="lx-join-head">
                <h2 className="lx-h2">
                  {m.join.csatlakozzA} <Brand />
                  {m.join.hoz}
                </h2>
                <p className="lx-lead">{m.join.addMegParAdatod}</p>
              </div>

              <div className="lx-join-box">
                <div aria-hidden="true" className="lx-join-pets">
                  <div className="pose" style={{ width: "92px" }}>
                    <img className="sit" src="/landing/nozi-sit.webp" alt="" />
                    <img className="lie" src="/landing/nozi-lie.webp" alt="" />
                  </div>
                  <div className="pose p2" style={{ width: "64px" }}>
                    <img className="sit" src="/landing/makos-sit.webp" alt="" />
                    <img className="lie" src="/landing/makos-lie.webp" alt="" />
                  </div>
                </div>

                {v.notSent && (
                  <form className="lx-form" aria-label={m.join.feliratkozasAVarolistara} onSubmit={v.submit} noValidate>
                    <div className="lx-form-row">
                      <div className="lx-field">
                        <p className="lx-label" id="pet-label">{m.join.kinekKereselCsomagot}</p>
                        <div role="group" aria-labelledby="pet-label" className="lx-chips">
                          {v.pets.map((o) => (
                            <button key={o.label} type="button" className="lx-chip" onClick={o.pick} aria-pressed={o.on}>
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="lx-field">
                        <label className="lx-label" htmlFor="pet-name">
                          {m.join.kedvencedNeve} <span>{m.join.nemKotelezo}</span>
                        </label>
                        <input id="pet-name" className="lx-input" type="text" maxLength={20} placeholder={m.join.plBodza} value={v.petName} onChange={v.onName} onKeyDown={v.enterSends} enterKeyHint="next" />
                      </div>
                    </div>

                    <div className="lx-field">
                      <p className="lx-label" id="plan-label">
                        {m.join.melyikCsomagErdekel} <span>{m.join.nemKotelezo}</span>
                      </p>
                      <div role="group" aria-labelledby="plan-label" className="lx-chips">
                        {v.interestOpts.map((c) => (
                          <button key={c.label} type="button" className="lx-chip" onClick={c.pick} aria-pressed={c.on}>
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="lx-field lx-field-mail">
                      <label className="lx-label" htmlFor="email">{m.join.eMailCimed}</label>
                      <div className="lx-mailrow">
                        <input id="email" className="lx-input" type="email" autoComplete="email" placeholder={m.join.nevPeldaHu} value={v.email} onChange={v.onEmail} onKeyDown={v.enterSends} aria-invalid={v.err} enterKeyHint="send" />
                        <button type="submit" className="lx-btn lx-btn-light">
                          {m.join.feliratkozom} <Arrow />
                        </button>
                      </div>
                      {v.err && (
                        <p role="alert" className="pop lx-err">{v.errText}</p>
                      )}
                      <p className="lx-fine lx-form-note">{m.join.csakAzIndulasrolIrunk}</p>
                    </div>
                  </form>
                )}

                {v.sent && (
                  <div className="wiggle-in lx-ok">
                    <span className="lx-ok-ic">
                      <Check size={22} color="#1A130F" />
                    </span>
                    <p className="lx-ok-t">{v.successTitle}</p>
                    <p className="lx-ok-p">
                      {m.join.felirtunkAVarolistaraAmint}
                      {v.successPlan}
                    </p>
                    <div role="status" className="lx-ok-mail">
                      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="M3 7l9 6 9-6" />
                      </svg>
                      <div>
                        <p className="lx-ok-mail-t">{v.confirmTitle}</p>
                        <p>{v.confirmText}</p>
                        <p className="lx-fine">{v.confirmSpam}</p>
                      </div>
                    </div>
                    <p className="lx-ok-follow">{m.join.addigIsKovesdNozi}</p>
                    <SocialLinks />
                    <button type="button" className="lx-textbtn lx-ok-party" onClick={v.celebrate}>
                      {m.join.megEgyKisUnneples}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* About: the founders as large photos with the name laid over them. */}
        <section className="lx-sec" data-mood="team" style={{ position: "relative" }}>
          <span id="rolunk" aria-hidden="true" className="lx-anchor" />
          <div className="lx-wrap">
            <div className="lx-head lx-head-row">
              <div>
                <p className="lx-eye">{m.misc.rolunk}</p>
                <h2 className="lx-h2">
                  {m.misc.kikAllnakA} <Brand /> {m.misc.mogott}
                </h2>
              </div>
              <p className="lx-lead lx-head-aside">{m.misc.harmanAlapitottukAMancsklubot}</p>
            </div>
            <div data-rv="team" className={`rv ${v.rv.team} lx-team`}>
              {TEAM.map((p) => (
                <figure key={p.img} className="lx-person">
                  <img src={`/landing/${p.img}.webp`} alt={p.alt} />
                  <figcaption>
                    <b>{p.name}</b>
                    <span>{m.team.coFounderEsCegvezeto}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ: heading on the left, a plain divided list on the right. */}
        <section id="gyik" className="lx-sec" data-mood="faq">
          <div className="lx-wrap lx-faq">
            <div className="lx-faq-side">
              <p className="lx-eye">{m.faq.gyik}</p>
              <h2 className="lx-h2">{m.faq.kerdesedVan}</h2>
              <p className="lx-lead">
                {m.faq.nemTalalodAValaszt}{" "}
                <a href={`mailto:${site.contactEmail}`} className="lx-mail">{site.contactEmail}</a> {m.faq.cimreIgyekszunkMindenLevelre}
              </p>
              <img className="lx-bobe" src="/landing/makos-lie.webp" alt={m.cta.makos} />
            </div>
            <div data-rv="faq" className={`rv ${v.rv.faq} lx-faq-list`}>
              {v.faqs.map((f) => (
                <div key={f.q} className={`lx-qa${f.open ? " open" : ""}`}>
                  <h3>
                    <button type="button" onClick={f.toggle} aria-expanded={f.open}>
                      {f.q}
                      <span className="lx-plus" aria-hidden="true">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </span>
                    </button>
                  </h3>
                  <div className="acc-body" style={{ gridTemplateRows: f.rows }}>
                    <div style={{ overflow: "hidden" }}>
                      <p>{f.a}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing call to action over a still from the hero video, so the page ends where it began. */}
        <section className="lx-sec lx-sec-end" data-mood="end">
          <div className="lx-wrap">
            <div data-rv="cta" className={`rv ${v.rv.cta} lx-end`}>
              <div className="lx-end-in">
                <img className="lx-end-nozi" src="/landing/nozi-sit.webp" alt={m.cta.nozi} />
                <div>
                  <h2 className="lx-h2">
                    {v.ctaTitle}
                    {v.ctaTitle2 && (
                      <>
                        {" "}
                        <em>{v.ctaTitle2}</em>
                      </>
                    )}
                  </h2>
                  <p className="lx-lead">{v.ctaText}</p>
                  <a href="#feliratkozas" className="lh-glass-btn lh-btn-lg lx-end-btn">{v.ctaBtn}</a>
                </div>
              </div>
              <div className="lx-clinic">
                <label htmlFor="clinic">
                  {m.cta.szivesenLatnadASajat} <span>{m.cta.nemKotelezo}</span>
                </label>
                {v.clinicOpen && (
                  <div className="lx-clinic-fld">
                    <input id="clinic" type="text" maxLength={80} placeholder={m.cta.rendeloNeveVaros} value={v.clinic} onChange={v.onClinic} onKeyDown={v.clinicKey} enterKeyHint="send" />
                    <button type="button" onClick={v.sendClinic}>
                      {m.cta.elkuldom} <Arrow />
                    </button>
                  </div>
                )}
                {v.clinicSent && (
                  <p role="status" className="pop lx-clinic-ok">
                    {m.cta.koszonjukFeljegyeztuk} <b>{v.clinicName}</b>
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      {v.fetchA && <Fetch />}
      {v.fetchB && <Fetch />}
      <SiteFooter />
    </div>
  );
}
