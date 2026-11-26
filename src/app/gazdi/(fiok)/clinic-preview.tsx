"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { mapHome, mapTiles } from "@/config/map";
import { firstView, paw, type MapClinic } from "./rendelok/clinic-map";

// A still picture of the map for the home page: no dragging or zooming, the whole card is a link to the real map.
export function ClinicPreview({ clinics }: { clinics: MapClinic[] }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let remove = () => {};
    import("leaflet").then((L) => {
      if (cancelled || !box.current) return;
      const m = L.map(box.current, {
        zoomControl: false,
        attributionControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        touchZoom: false,
        boxZoom: false,
        keyboard: false,
      }).setView([mapHome.lat, mapHome.lng], mapHome.zoom);
      L.tileLayer(mapTiles.url, { maxZoom: mapTiles.maxZoom }).addTo(m);
      for (const clinic of clinics) {
        L.marker([clinic.lat, clinic.lng], {
          icon: L.divIcon({ className: "", html: `<span class="mk-o-pin mk-o-pin--sm"><span>${paw}</span></span>`, iconSize: [30, 30], iconAnchor: [15, 15] }),
          interactive: false,
          keyboard: false,
        }).addTo(m);
      }
      const fit = () => {
        m.invalidateSize({ pan: false });
        if (clinics.length) m.fitBounds(firstView(clinics), { paddingTopLeft: [36, 36], paddingBottomRight: [36, 84], maxZoom: 13, animate: false });
      };
      fit();
      const watch = new ResizeObserver(fit);
      watch.observe(box.current);
      remove = () => {
        watch.disconnect();
        m.remove();
      };
    });
    return () => {
      cancelled = true;
      remove();
    };
  }, [clinics]);

  return <div ref={box} className="mk-o-minimap" aria-hidden="true" />;
}
