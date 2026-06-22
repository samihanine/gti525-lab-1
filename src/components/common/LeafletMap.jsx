import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { cn } from "../../lib/cn.js";

/** Centre par défaut : Montréal. */
export const CENTRE_MTL = [45.5445, -73.6525];

/**
 * Enveloppe React minimaliste autour de Leaflet « brut » : la carte est créée
 * au montage et détruite au démontage ; le parent reçoit l'instance via
 * `onMap` et gère ses propres couches dans ses effets. Parti pris phase 1
 * conservé : pas de librairie d'intégration (react-leaflet), une primitive
 * maison suffit et reste entièrement sous notre contrôle.
 */
export default function LeafletMap({
  center = CENTRE_MTL,
  zoom = 11,
  className,
  label = "Carte interactive",
  onMap,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const map = L.map(containerRef.current).setView(center, zoom);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; les contributeurs d\'<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);
    onMap?.(map);
    return () => {
      onMap?.(null);
      map.remove();
    };
    // Initialisation unique : le centre/zoom ultérieurs se pilotent via l'instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn("z-0 h-full w-full", className)}
      role="application"
      aria-label={label}
    />
  );
}
