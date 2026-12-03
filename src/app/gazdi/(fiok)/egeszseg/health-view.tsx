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

  const countOf = (key: HealthFilter) =>
    data.events.filter((e: Event) => (key === "all" ? true : key === "prescription" ? e.files.includes("Recept") : e.kind === key)).length;

  return (
    <div className="mk-o-cols mk-o-health">
      <div className="mk-o-col">
        {/* The pet and its basic facts as plain rows, like the balance rows on the home screen */}
        <section className="mk-o-healthtop" aria-label={h.basics}>
          <div className="mk-o-bal__top">
            <h2 className="mk-o-bal__label">{pet.name}</h2>
            <PetAvatar species={pet.species} size={44} />
          </div>
          <div className="mk-o-statrow">
            <div><span>{h.weight}</span><span className="mk-o-statrow__v">{data.weight}</span></div>
            <div><span>{h.chip}</span><span className="mk-o-statrow__v">{data.chip}</span></div>
            <div>
              <span>{h.allergy}</span>
              <span className={`mk-o-statrow__v${data.allergy ? " is-warn" : ""}`}>{data.allergy ?? t.portal.owner.demo.noAllergy}</span>
            </div>
          </div>
        </section>

        {latest && (
          <Link href="/gazdi/egeszseg/korlap" className="mk-o-banner mk-o-acc">
            <span className="mk-o-banner__ic"><Icon name="folder" size={24} /></span>
            <span className="mk-o-row__text">
              <span className="mk-o-banner__title">{h.newRecord}</span>
              <span className="mk-o-banner__sub">{latest.type}, {monthDate(latest.on)}</span>
              <span className="mk-o-banner__sub">{h.uploadedByClinic}</span>
            </span>
            <Icon name="chevron" size={22} strokeWidth={2} />
          </Link>
        )}

        {data.upcoming.length > 0 && (
          <section aria-labelledby="mk-o-upcoming">
            <h2 className="mk-o-sectitle" id="mk-o-upcoming">{h.upcoming}</h2>
            <ul className="mk-o-upcoming mk-o-box mk-o-glass">
              {data.upcoming.map((u, i) => (
                <li key={u.on + u.title}>
                  <span className="mk-o-cal" aria-hidden="true">
                    <span>{h.months[Number(u.on.slice(5, 7)) - 1]}</span>
                    <b>{Number(u.on.slice(8, 10))}</b>
                  </span>
                  <span className="mk-o-row__text">
                    <span className="mk-o-row__title">{u.title}</span>
                    <span className="mk-o-row__sub">{h.inDays(days(today, u.on))}, {u.sub.charAt(0).toLowerCase() + u.sub.slice(1)}</span>
                  </span>
                  <CalendarLink href={`/gazdi/naptar/minta/${i}?kedvenc=${encodeURIComponent(pet.id)}`} what={u.title} compact />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mk-o-health__settings" aria-labelledby="mk-o-health-settings">
          <h2 className="mk-o-menulabel" id="mk-o-health-settings">{h.settings}</h2>
          <div className="mk-o-menu">
            <div className="mk-o-menurow">
              <Icon name={shared ? "check" : "qr"} size={22} />
              <span className="mk-o-menurow__text">
                <span className="mk-o-menurow__title">{h.share}</span>
                <span className={`mk-o-menurow__sub${shared ? " is-ok" : ""}`}>{shared ? h.shareOn : h.shareOff}</span>
              </span>
              <button type="button" className="mk-o-switch" role="switch" aria-checked={shared} aria-label={h.share} onClick={() => setShared(!shared)}>
                <span />
              </button>
            </div>
            <div className="mk-o-menurow" aria-disabled="true">
              <Icon name="upload" size={22} />
              <span className="mk-o-menurow__text">
                <span className="mk-o-menurow__title">{h.upload}</span>
                <span className="mk-o-menurow__sub">{h.uploadSub}</span>
              </span>
              <span className="mk-o-chip">{t.portal.owner.soon}</span>
            </div>
          </div>
          <p className="mk-o-small">{h.shareHint}</p>
        </section>
      </div>

      <div className="mk-o-col">
        <h2 className="mk-o-sectitle">{h.timeline}</h2>
        {/* Plain text until chosen, then a soft pill; the number says how many entries each holds */}
        <div className="mk-o-chipseg" role="group" aria-label={h.filter}>
          {(Object.keys(h.filters) as HealthFilter[]).map((key) => (
            <button key={key} type="button" aria-pressed={key === filter} onClick={() => setFilter(key)} className="mk-o-chipseg__btn">
              {h.filters[key]}
              <span className="mk-o-chipseg__n">{countOf(key)}</span>
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className="mk-o-empty mk-o-glass">{h.noEvents}</p>
        ) : (
          years.map((year) => (
            <section key={year} className="mk-o-year mk-o-box mk-o-glass" aria-label={year}>
              <h3 className="mk-o-year__label">{year}</h3>
              <ol className="mk-o-timeline">
                {shown.filter((e) => e.on.startsWith(year)).map((e) => {
                  const inner = (
                    <>
                      <span className={`mk-o-dot mk-o-dot--${e.kind}`} aria-hidden="true"><Icon name={e.icon as IconName} size={18} /></span>
                      <span className="mk-o-event__body">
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
