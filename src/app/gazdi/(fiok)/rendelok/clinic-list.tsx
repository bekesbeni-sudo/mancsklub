"use client";

import { useMemo, useRef, useState } from "react";
import { Icon } from "@/components/owner-icons";
import { mapTiles } from "@/config/map";
import { distanceKm, type LatLng } from "@/lib/geo";
import type { PartnerClinic } from "@/lib/owner";
import { t } from "@/messages";
import { ClinicMap, type MapClinic } from "./clinic-map";

// Search over name, town, district and address, without accents mattering ("ujpest" finds "Újpest").
const plain = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const km = (value: number) => (value < 10 ? value.toFixed(1) : Math.round(value).toString()).replace(".", ",");

type Locate = "idle" | "busy" | "done" | "failed";

export function ClinicList({ clinics }: { clinics: PartnerClinic[] }) {
  const c = t.portal.owner.clinics;
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [me, setMe] = useState<LatLng | null>(null);
  const [locate, setLocate] = useState<Locate>("idle");
  // On a phone the sheet starts short, so the map has room. The handle opens the full list.
  const [open, setOpen] = useState(false);
  const items = useRef(new Map<string, HTMLLIElement>());

  // Filtered by the search, nearest first once we know where the owner is.
  const shown = useMemo(() => {
    const words = plain(query).split(/\s+/).filter(Boolean);
    const list = clinics
      .filter((clinic) => {
        const text = plain([clinic.name, clinic.town, clinic.district, clinic.address].filter(Boolean).join(" "));
        return words.every((word) => text.includes(word));
      })
      .map((clinic) => ({
        ...clinic,
        km: me && clinic.latitude !== null && clinic.longitude !== null ? distanceKm(me, { lat: clinic.latitude, lng: clinic.longitude }) : null,
      }));
    if (me) list.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
    return list;
  }, [clinics, query, me]);

  const pins = useMemo<MapClinic[]>(
    () => shown.flatMap((clinic) => (clinic.latitude !== null && clinic.longitude !== null ? [{ id: clinic.id, name: clinic.name, town: clinic.town, lat: clinic.latitude, lng: clinic.longitude }] : [])),
    [shown],
  );

  // A pin was clicked: pick the clinic and bring it into view in the list.
  function pickFromMap(id: string) {
    setSelected(id);
    items.current.get(id)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // The position stays in the browser: it is only used to sort and to draw the blue dot.
  function findMe() {
    if (!("geolocation" in navigator)) return setLocate("failed");
    setLocate("busy");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setMe({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocate("done");
      },
      () => setLocate("failed"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }

  const status =
    clinics.length === 0 ? c.none : shown.length === 0 ? c.noMatch : locate === "done" ? `${c.count(shown.length)}. ${c.located}` : c.count(shown.length);

  return (
    <>
      <ClinicMap clinics={pins} selected={selected} me={me} fitKey={query.trim()} onSelect={pickFromMap} />

      <div className="mk-o-search">
        <label className="mk-o-glass">
          <Icon name="search" />
          <span className="sr-only">{c.search}</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={c.searchPlaceholder} enterKeyHint="search" />
        </label>
        <button type="button" className="mk-o-icon-btn mk-o-glass mk-o-locate" onClick={findMe} aria-label={locate === "busy" ? c.locating : c.locate} aria-pressed={locate === "done"} disabled={locate === "busy"}>
          <Icon name="locate" size={22} />
        </button>
      </div>

      <section className={`mk-o-sheet mk-o-glass${open ? " is-open" : ""}`} aria-label={c.title}>
        <button type="button" className="mk-o-sheet__handle" aria-expanded={open} aria-controls="mk-o-clinic-list" onClick={() => setOpen(!open)}>
          <span className="mk-o-sheet__grip" aria-hidden="true" />
          <span className="sr-only">{open ? c.listClose : c.listOpen}</span>
        </button>
        <p className="mk-o-small" aria-live="polite">{locate === "failed" ? c.locateFailed : status}</p>
        {shown.length > 0 && (
          <ul className="mk-o-clinics" id="mk-o-clinic-list">
            {shown.map((clinic) => {
              const place = [clinic.town, clinic.district, clinic.address].filter(Boolean).join(", ");
              const route = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([clinic.name, place].filter(Boolean).join(", "))}`;
              const onMap = clinic.latitude !== null;
              const on = clinic.id === selected;
              return (
                <li
                  key={clinic.id}
                  ref={(el) => {
                    if (el) items.current.set(clinic.id, el);
                    else items.current.delete(clinic.id);
                  }}
                  className={`mk-o-clinic${on ? " is-on" : ""}`}
                >
                  <div className="mk-o-clinic__top">
                    <span className="mk-o-clinic__ic" aria-hidden="true"><Icon name="paw" size={24} strokeWidth={1.8} /></span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h2 className="mk-o-clinic__name">{clinic.name}</h2>
                      {place && <p className="mk-o-small">{place}</p>}
                      {clinic.km !== null && <p className="mk-o-clinic__km">{c.distance(km(clinic.km))}</p>}
                    </div>
                  </div>
                  <div className="mk-o-chips">
                    <span className="mk-o-chip mk-o-chip--tan">{c.partner}</span>
                    {clinic.discount_percent && <span className="mk-o-chip">{c.discount(String(Number(clinic.discount_percent)))}</span>}
                    {!onMap && <span className="mk-o-chip">{c.notOnMap}</span>}
                  </div>
                  <div className="mk-o-clinic__actions">
                    <a href={route} target="_blank" rel="noopener noreferrer" className="mk-o-btn mk-o-btn--primary" aria-label={c.routeAria(clinic.name)}>
                      <Icon name="route" size={18} strokeWidth={2} />
                      {c.route}
                    </a>
                    {onMap && (
                      <button type="button" className="mk-o-btn mk-o-btn--glass" aria-pressed={on} onClick={() => setSelected(clinic.id)}>
                        <Icon name="pin" size={18} />
                        {c.showOnMap}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mk-o-credits">
          {c.credits}{" "}
          {mapTiles.credits.map((credit, i) => (
            <span key={credit.href}>
              {i > 0 && ", "}
              <a href={credit.href} target="_blank" rel="noopener noreferrer">© {credit.label}</a>
            </span>
          ))}
        </p>
      </section>
    </>
  );
}
