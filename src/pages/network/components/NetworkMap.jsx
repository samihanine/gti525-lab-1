import { useEffect, useState } from "react";
import L from "leaflet";
import LeafletMap from "../../../components/common/LeafletMap.jsx";
import { CATEGORIES } from "../../../lib/categories.js";

/**
 * Carte du réseau cyclable (T1.1-T1.2) : trace les segments GeoJSON reçus,
 * colorés selon leur catégorie (annexe 1). La couche est reconstruite quand
 * la liste filtrée change — c'est le même flux « données → rendu » que les
 * tableaux de la phase 1.
 */
export default function NetworkMap({ features }) {
  const [map, setMap] = useState(null);

  useEffect(() => {
    if (!map) return;
    const layer = L.geoJSON(
      { type: "FeatureCollection", features },
      {
        style: (feature) => ({
          color: CATEGORIES[feature.categorie].couleur,
          weight: 2,
          opacity: 0.85,
        }),
      },
    ).addTo(map);
    return () => layer.remove();
  }, [map, features]);

  return (
    <div className="h-[480px] overflow-hidden rounded-xl border border-border">
      <LeafletMap onMap={setMap} label="Carte du réseau cyclable de Montréal" />
    </div>
  );
}
