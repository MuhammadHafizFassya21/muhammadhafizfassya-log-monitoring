"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap } from "leaflet";

export type MapPoint = { latitude: number; longitude: number; accuracy?: number | null };

// Vanilla Leaflet in an effect (client-only) so there is no SSR window access and
// no dynamic-import wrapper needed. CircleMarker avoids the broken default-icon
// asset problem in bundlers. Renders one or many points.
export function LocationMap({ points }: { points: MapPoint[] }) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    if (points.length === 0) return;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !elRef.current || mapRef.current) return;
      const map = L.map(elRef.current);
      mapRef.current = map;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      for (const p of points) {
        L.circleMarker([p.latitude, p.longitude], {
          radius: 8,
          color: "#00D69A",
          fillColor: "#00D69A",
          fillOpacity: 0.5,
        }).addTo(map);
        if (p.accuracy && p.accuracy > 0) {
          L.circle([p.latitude, p.longitude], { radius: p.accuracy, color: "#00B8D9", weight: 1, fillOpacity: 0.08 }).addTo(map);
        }
      }

      if (points.length === 1) {
        map.setView([points[0].latitude, points[0].longitude], 14);
      } else {
        map.fitBounds(points.map((p) => [p.latitude, p.longitude] as [number, number]), { padding: [30, 30] });
      }
    })();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [points]);

  return <div ref={elRef} className="h-80 w-full overflow-hidden rounded-lg border border-line" />;
}
