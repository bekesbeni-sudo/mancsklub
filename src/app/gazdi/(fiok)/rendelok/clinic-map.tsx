"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import "leaflet/dist/leaflet.css";
import { mapHome, mapTiles } from "@/config/map";
import type { LatLng } from "@/lib/geo";
import { t } from "@/messages";

export type MapClinic = { id: string; name: string; town: string | null; lat: number; lng: number };

export const paw =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6.5" cy="9.5" r="1.8"/><circle cx="10" cy="5.5" r="1.8"/><circle cx="14" cy="5.5" r="1.8"/><circle cx="17.5" cy="9.5" r="1.8"/><path d="M12 11c-2.6 0-5 3.2-5 5.6 0 1.6 1.2 2.4 2.6 2.4 1 0 1.6-.5 2.4-.5s1.4.5 2.4.5c1.4 0 2.6-.8 2.6-2.4C17 14.2 14.6 11 12 11z"/></svg>';

// Keeps pins out from under the search bar and the list (when the list is a sheet over the map): on a phone the list is a sheet at the bottom,
// on a computer a panel on the left.
function viewPadding(): { paddingTopLeft: [number, number]; paddingBottomRight: [number, number] } {
  const sheet = document.querySelector(".mk-o-sheet")?.getBoundingClientRect();
  const search = document.querySelector(".mk-o-search")?.getBoundingClientRect();
  const { innerWidth: w, innerHeight: h } = window;
  if (!sheet) return { paddingTopLeft: [40, 40], paddingBottomRight: [40, 40] };
  if (sheet.width < w * 0.6) {
    // Leave at least 240px of map to the right of the panel.
    return { paddingTopLeft: [Math.min(sheet.right + 48, w - 240), 48], paddingBottomRight: [48, 48] };
  }
  // The 36px margins leave room for the pin itself, which is drawn around its point.
  const top = (search?.bottom ?? 0) + 36;
  const bottom = Math.max(h - sheet.top + 36, 36);
  return { paddingTopLeft: [32, top], paddingBottomRight: [32, bottom] };
}

// Where to look first: the town with the most clinics, so one far-away clinic does not zoom out to the whole country.
export function firstView(clinics: MapClinic[]): [number, number][] {
  const towns = new Map<string, MapClinic[]>();
  for (const clinic of clinics) towns.set(clinic.town ?? "", [...(towns.get(clinic.town ?? "") ?? []), clinic]);
  const biggest = [...towns.values()].sort((a, b) => b.length - a.length)[0] ?? [];
  return biggest.map((c) => [c.lat, c.lng]);
}

// The real map. Leaflet needs the browser, so it is loaded inside the effect.
// Pins are buttons: clicking one picks that clinic in the list.
export function ClinicMap({
  clinics,
  selected,
  me,
  fitKey,
  onSelect,
}: {
  clinics: MapClinic[];
  selected: string | null;
  me: LatLng | null;
  /** Changes when the search changes: the map then shows all the clinics found. */
  fitKey: string;
  onSelect: (id: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const pins = useRef<LayerGroup | null>(null);
  const leaflet = useRef<typeof import("leaflet") | null>(null);
  // True until the owner moves the map, picks a clinic or searches. Until then the first view is redone
  // whenever the layout settles (fonts, the admin banner or the list arriving can move the sheet).
  const auto = useRef(true);
  const homeView = useRef<() => void>(() => {});
  const select = useRef(onSelect);
  useEffect(() => {
    select.current = onSelect;
  });

  // Make the map once.
  useEffect(() => {
    let cancelled = false;
    let sizeWatch: ResizeObserver | null = null;
    import("leaflet").then((L) => {
      if (cancelled || !box.current || map.current) return;
      leaflet.current = L;
      // The map sits in a card on a scrolling page (2026-12-01), so the mouse wheel scrolls the page;
      // zoom with the buttons, a pinch or a double click.
      const m = L.map(box.current, { zoomControl: false, attributionControl: false, scrollWheelZoom: false }).setView([mapHome.lat, mapHome.lng], mapHome.zoom);
      L.tileLayer(mapTiles.url, { maxZoom: mapTiles.maxZoom }).addTo(m);
      if (window.matchMedia("(min-width: 960px)").matches) L.control.zoom({ position: "bottomright" }).addTo(m);
      pins.current = L.layerGroup().addTo(m);
      map.current = m;
      // The owner took over: stop resetting the view.
      const takeOver = () => { auto.current = false; };
      m.on("dragstart", takeOver);
      box.current.addEventListener("wheel", takeOver, { passive: true });
      box.current.addEventListener("touchstart", (e) => { if (e.touches.length > 1) takeOver(); }, { passive: true });
      // Leaflet measures the box once. Measure again whenever the map or the list changes size,
      // and redo the first view while it is still automatic.
      sizeWatch = new ResizeObserver(() => {
        m.invalidateSize({ pan: false });
        homeView.current();
      });
      sizeWatch.observe(box.current);
      const sheet = document.querySelector(".mk-o-sheet");
      const search = document.querySelector(".mk-o-search");
      if (sheet) sizeWatch.observe(sheet);
      if (search) sizeWatch.observe(search);
      // Draw the pins now that the map exists.
      box.current.dispatchEvent(new Event("mk-map-ready"));
    });
    return () => {
      cancelled = true;
      sizeWatch?.disconnect();
      map.current?.remove();
      map.current = null;
      auto.current = true;
    };
  }, []);

  // Draw the pins whenever the list, the choice or the owner's position changes.
  useEffect(() => {
    const draw = () => {
      const L = leaflet.current;
      const m = map.current;
      const group = pins.current;
      if (!L || !m || !group) return;
      group.clearLayers();
      for (const clinic of clinics) {
        const on = clinic.id === selected;
        const icon = L.divIcon({
          className: "",
          html: `<span class="mk-o-pin${on ? " is-on" : ""}"><span>${paw}</span></span>`,
          iconSize: on ? [52, 52] : [38, 38],
          iconAnchor: on ? [26, 60] : [19, 19],
        });
        L.marker([clinic.lat, clinic.lng], { icon, title: t.portal.owner.clinics.pin(clinic.name), keyboard: true, zIndexOffset: on ? 1000 : 0 })
          .on("click", () => select.current(clinic.id))
          .addTo(group);
      }
      if (me) {
        L.marker([me.lat, me.lng], {
          icon: L.divIcon({ className: "", html: '<span class="mk-o-me"></span>', iconSize: [18, 18], iconAnchor: [9, 9] }),
          interactive: false,
        }).addTo(group);
      }
      homeView.current = () => {
        if (!auto.current || clinics.length === 0 || !map.current) return;
        map.current.fitBounds(firstView(clinics), { ...viewPadding(), maxZoom: 14, animate: false });
      };
      homeView.current();
    };
    draw();
    const el = box.current;
    el?.addEventListener("mk-map-ready", draw);
    return () => el?.removeEventListener("mk-map-ready", draw);
  }, [clinics, selected, me]);

  // Fly to the chosen clinic.
  useEffect(() => {
    const clinic = clinics.find((c) => c.id === selected);
    if (clinic && map.current) {
      auto.current = false;
      const zoom = Math.max(map.current.getZoom(), 15);
      map.current.flyToBounds([[clinic.lat, clinic.lng], [clinic.lat, clinic.lng]], { ...viewPadding(), maxZoom: zoom, duration: 0.6 });
    }
    // Only when the choice changes, not when the search narrows the list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  // Show what the search found.
  useEffect(() => {
    if (!fitKey || !map.current || clinics.length === 0) return;
    auto.current = false;
    const timer = setTimeout(() => {
      map.current?.fitBounds(clinics.map((c): [number, number] => [c.lat, c.lng]), { ...viewPadding(), maxZoom: 15 });
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey]);

  // Show the owner and the nearest clinics together.
  useEffect(() => {
    if (!me || !map.current) return;
    auto.current = false;
    const near = clinics.slice(0, 3).map((c): [number, number] => [c.lat, c.lng]);
    map.current.fitBounds([[me.lat, me.lng], ...near], { ...viewPadding(), maxZoom: 15 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me]);

  return <div ref={box} className="mk-o-map" role="region" aria-label={t.portal.owner.clinics.map} />;
}
