"use client";

import Link from "next/link";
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
  // "Kedvezménnyel": only clinics with a discount on unplanned care.
  const [onlyDiscount, setOnlyDiscount] = useState(false);
  const items = useRef(new Map<string, HTMLLIElement>());
  const mapBox = useRef<HTMLDivElement>(null);

  // Filtered by the search, nearest first once we know where the owner is.
  const shown = useMemo(() => {
    const words = plain(query).split(/\s+/).filter(Boolean);
    const list = clinics
      .filter((clinic) => {
        const text = plain([clinic.name, clinic.town, clinic.district, clinic.address].filter(Boolean).join(" "));
        return words.every((word) => text.includes(word)) && (!onlyDiscount || Boolean(clinic.discount_percent));
      })
      .map((clinic) => ({
        ...clinic,
        km: me && clinic.latitude !== null && clinic.longitude !== null ? distanceKm(me, { lat: clinic.latitude, lng: clinic.longitude }) : null,
      }));
    if (me) list.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
    return list;
  }, [clinics, query, me, onlyDiscount]);
  const withDiscount = clinics.filter((clinic) => clinic.discount_percent).length;

  const pins = useMemo<MapClinic[]>(
    () => shown.flatMap((clinic) => (clinic.latitude !== null && clinic.longitude !== null ? [{ id: clinic.id, name: clinic.name, town: clinic.town, lat: clinic.latitude, lng: clinic.longitude }] : [])),
    [shown],
  );

  // "Térképen" on a card: pick the clinic and bring the map into view.
  function showOnMap(id: string) {
    setSelected(id);
    mapBox.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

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
      <h1 className="mk-o-h1">{c.title}</h1>

      <div className="mk-o-search">
        <label className="mk-o-glass">
          <Icon name="search" />
          <span className="sr-only">{c.search}</span>
          <input id="mk-clinic-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={c.searchPlaceholder} enterKeyHint="search" />
        </label>
        <button type="button" className="mk-o-icon-btn mk-o-glass mk-o-locate" onClick={findMe} aria-label={locate === "busy" ? c.locating : c.locate} aria-pressed={locate === "done"} disabled={locate === "busy"}>
          <Icon name="locate" size={22} />
        </button>
      </div>

      {/* Plain text until chosen, then a soft pill, as on the health and perks pages */}
      <div className="mk-o-chipseg" role="group" aria-label={c.filters}>
        <button type="button" className="mk-o-chipseg__btn" aria-pressed={!onlyDiscount} onClick={() => setOnlyDiscount(false)}>
          {c.filterAll}<span className="mk-o-chipseg__n">{clinics.length}</span>
        </button>
        <button type="button" className="mk-o-chipseg__btn" aria-pressed={locate === "done"} onClick={findMe} disabled={locate === "busy"}>
          <Icon name="locate" size={16} strokeWidth={2} />{c.filterNear}
        </button>
        {withDiscount > 0 && (
          <button type="button" className="mk-o-chipseg__btn" aria-pressed={onlyDiscount} onClick={() => setOnlyDiscount(true)}>
            {c.filterDiscount}<span className="mk-o-chipseg__n">{withDiscount}</span>
          </button>
        )}
      </div>

      <div className="mk-o-mapbox mk-o-glass" ref={mapBox}>
        <ClinicMap clinics={pins} selected={selected} me={me} fitKey={query.trim()} onSelect={pickFromMap} />
      </div>

      <p className="mk-o-small" aria-live="polite">{locate === "failed" ? c.locateFailed : status}</p>

      {shown.length > 0 && (
        <ul className="mk-o-ccards">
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
                className={`mk-o-ccard mk-o-glass${on ? " is-on" : ""}`}
              >
                <div className="mk-o-ccard__top">
                  <span className="mk-o-clinic__ic" aria-hidden="true"><Icon name="paw" size={22} strokeWidth={1.8} /></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h2 className="mk-o-clinic__name">{clinic.name}</h2>
                    {place && <p className="mk-o-small">{place}</p>}
                  </div>
                </div>
                {/* The two numbers that matter, large, like prices on a watchlist card */}
                <dl className="mk-o-ccard__stats">
                  {clinic.discount_percent && (
                    <div><dt>{c.discountLabel}</dt><dd className="is-ok">{Number(clinic.discount_percent)}%</dd></div>
                  )}
                  {/* The distance once we know where the owner is; until then, where the clinic is. */}
                  {clinic.km !== null ? (
                    <div><dt>{c.distanceLabel}</dt><dd>{c.distance(km(clinic.km))}</dd></div>
                  ) : (
                    <div><dt>{c.placeLabel}</dt><dd className="is-text">{clinic.district ?? clinic.town ?? c.notOnMap}</dd></div>
                  )}
                </dl>
                <div className="mk-o-ccard__actions">
                  <a href={route} target="_blank" rel="noopener noreferrer" className="mk-o-btn mk-o-btn--primary" aria-label={c.routeAria(clinic.name)}>
                    <Icon name="route" size={18} strokeWidth={2} />
                    {c.route}
                  </a>
                  {onMap && (
                    <button type="button" className="mk-o-btn mk-o-btn--glass" aria-pressed={on} onClick={() => showOnMap(clinic.id)}>
                      <Icon name="pin" size={18} />
                      {c.onMapShort}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Link href="/gazdi/rendelok/ajanlas" className="mk-o-invite-clinic">
        <Icon name="plus" size={18} strokeWidth={2.2} />
        <span>
          <b>{t.portal.owner.profile.clinic.title}</b> {t.portal.owner.profile.clinic.sub}
        </span>
      </Link>
      <p className="mk-o-credits">
        {c.credits}{" "}
        {mapTiles.credits.map((credit, i) => (
          <span key={credit.href}>
            {i > 0 && ", "}
            <a href={credit.href} target="_blank" rel="noopener noreferrer">© {credit.label}</a>
          </span>
        ))}
      </p>
    </>
  );
}
