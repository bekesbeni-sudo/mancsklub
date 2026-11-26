"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon, type IconName } from "@/components/owner-icons";
import { CalendarLink, PetAvatar, monthDate } from "@/components/owner-ui";
import { t } from "@/messages";

export type HealthFilter = "all" | "visit" | "vaccine" | "lab" | "prescription";

type Event = (typeof t.portal.owner.demo.pets.dog.events)[number];

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

// The health folder with placeholder content for the owner's real pet: the filter and the sharing switch work, nothing is saved.
export function HealthView({ pet, today, initialFilter }: { pet: { id: string; name: string; species: "dog" | "cat" }; today: string; initialFilter: HealthFilter }) {
  const h = t.portal.owner.health;
  const data = t.portal.owner.demo.pets[pet.species];
  const [filter, setFilter] = useState<HealthFilter>(initialFilter);
  const [shared, setShared] = useState(false);
  const latest = data.events.find((e) => e.isNew);

  const shown = data.events.filter((e: Event) =>
    filter === "all" ? true : filter === "prescription" ? e.files.includes("Recept") : e.kind === filter,
  );
  // Grouped by year, newest first.
  const years = [...new Set(shown.map((e) => e.on.slice(0, 4)))];

  return (
    <div className="mk-o-cols mk-o-health">
      <div className="mk-o-col">
        <section className="mk-o-petcard mk-o-glass mk-o-glass--solid" aria-label={h.basics}>
          <div className="mk-o-petcard__top">
            <PetAvatar species={pet.species} size={64} />
            <div>
              <span className="mk-o-label">{h.basics}</span>
              <h2 className="mk-o-petcard__name">{pet.name}</h2>
            </div>
          </div>
          <dl className="mk-o-facts">
            <div className="mk-o-fact"><dt>{h.weight}</dt><dd>{data.weight}</dd></div>
            <div className="mk-o-fact"><dt>{h.chip}</dt><dd>{data.chip}</dd></div>
            <div className={`mk-o-fact${data.allergy ? " is-warn" : ""}`}>
              <dt>{h.allergy}</dt>
              <dd>{data.allergy ?? t.portal.owner.demo.noAllergy}</dd>
            </div>
          </dl>
        </section>

        {latest && (
          <Link href="/gazdi/egeszseg/korlap" className="mk-o-row mk-o-new mk-o-acc">
            <span className="mk-o-tile"><Icon name="folder" size={22} /></span>
            <span className="mk-o-row__text">
              <span className="mk-o-row__title">{h.newRecord}</span>
              <span className="mk-o-row__sub">{latest.type} · {monthDate(latest.on)} · {h.uploadedByClinic}</span>
            </span>
            <span className="mk-o-row__end" style={{ color: "#fff" }}>{h.open}<Icon name="chevron" size={18} strokeWidth={2} /></span>
          </Link>
        )}

        {data.upcoming.length > 0 && (
          <section className="mk-o-box mk-o-glass" aria-labelledby="mk-o-upcoming">
            <h2 className="mk-o-box__title" id="mk-o-upcoming">{h.upcoming}</h2>
            <ul className="mk-o-upcoming">
              {data.upcoming.map((u, i) => (
                <li key={u.on + u.title}>
                  <span className="mk-o-cal" aria-hidden="true">
                    <span>{h.months[Number(u.on.slice(5, 7)) - 1]}</span>
                    <b>{Number(u.on.slice(8, 10))}</b>
                  </span>
                  <span className="mk-o-row__text">
                    <span className="mk-o-row__title">{u.title}</span>
                    <span className="mk-o-row__sub">{u.sub}</span>
                  </span>
                  <span className="mk-o-upcoming__end">
                    <span className="mk-o-chip mk-o-chip--tan">{h.inDays(days(today, u.on))}</span>
                    <CalendarLink href={`/gazdi/naptar/minta/${i}?kedvenc=${encodeURIComponent(pet.id)}`} what={u.title} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className={`mk-o-box mk-o-glass mk-o-share${shared ? " is-on" : ""}`}>
          <div className="mk-o-share__row">
            <span className="mk-o-tile mk-o-tile--sm"><Icon name={shared ? "check" : "qr"} /></span>
            <span className="mk-o-row__text">
              <span className="mk-o-row__title">{h.share}</span>
              <span className="mk-o-row__sub">{shared ? h.shareOn : h.shareOff}</span>
            </span>
            <button type="button" className="mk-o-switch" role="switch" aria-checked={shared} aria-label={h.share} onClick={() => setShared(!shared)}>
              <span />
            </button>
          </div>
          <p className="mk-o-small">{h.shareHint}</p>
        </section>

        <div className="mk-o-row mk-o-glass mk-o-soon" aria-disabled="true">
          <span className="mk-o-tile mk-o-tile--sm"><Icon name="upload" /></span>
          <span className="mk-o-row__text">
            <span className="mk-o-row__title">{h.upload}</span>
            <span className="mk-o-row__sub">{h.uploadSub}</span>
          </span>
          <span className="mk-o-chip">{t.portal.owner.soon}</span>
        </div>
      </div>

      <div className="mk-o-col">
        <div className="mk-o-box__head">
          <h2 className="mk-o-h2" style={{ margin: 0 }}>{h.timeline}</h2>
          <span className="mk-o-small">{h.newestFirst}</span>
        </div>
        <div className="mk-o-filters" role="group" aria-label={h.filter}>
          {(Object.keys(h.filters) as HealthFilter[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === filter}
              onClick={() => setFilter(key)}
              className={`mk-o-btn ${key === filter ? "mk-o-btn--primary" : "mk-o-btn--glass"}`}
            >
              {h.filters[key]}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className="mk-o-empty mk-o-glass">{h.noEvents}</p>
        ) : (
          years.map((year) => (
            <section key={year} className="mk-o-year" aria-label={year}>
              <h3 className="mk-o-year__label">{year}</h3>
              <ol className="mk-o-timeline">
                {shown.filter((e) => e.on.startsWith(year)).map((e) => {
                  const inner = (
                    <>
                      <span className={`mk-o-dot mk-o-dot--${e.kind}`} aria-hidden="true"><Icon name={e.icon as IconName} size={18} /></span>
                      <span className="mk-o-event__body mk-o-glass">
                        <span className="mk-o-event__meta">
                          <span className={`mk-o-kind mk-o-kind--${e.kind}`}>{e.type}</span>
                          <span>{monthDate(e.on)}</span>
                          {e.isNew && <span className="mk-o-event__new">{h.newTag}</span>}
                        </span>
                        <span className="mk-o-event__title">{e.title}</span>
                        <span className="mk-o-small">{e.who}</span>
                        <span className="mk-o-files" aria-label={h.files}>
                          {e.files.map((file) => (
                            <span key={file}><Icon name={file === "Recept" ? "pill" : "folder"} size={14} />{file}</span>
                          ))}
                        </span>
                        {e.record && <Icon name="chevron" size={18} strokeWidth={2} />}
                      </span>
                    </>
                  );
                  return (
                    <li key={e.on + e.type} className="mk-o-event">
                      {e.record ? <Link href="/gazdi/egeszseg/korlap" className="mk-o-event__link">{inner}</Link> : <div className="mk-o-event__link">{inner}</div>}
                    </li>
                  );
                })}
              </ol>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
