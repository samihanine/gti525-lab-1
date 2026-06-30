import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { useDataset } from "../../hooks/useDataset.js";
import { memeArrondissement } from "../../lib/arrondissements.js";
import LeafletMap from "./LeafletMap.jsx";

function parseTerritoiresGeo(text) {
  return JSON.parse(text);
}

/** Polygones des arrondissements et villes liées (territoires.geojson, statique). */
function useTerritoiresGeo() {
  return useDataset("data/territoires.geojson", parseTerritoiresGeo);
}

const STYLE_BASE = {
  color: "#51625b",
  weight: 1,
  fillColor: "#51625b",
  fillOpacity: 0.08,
};
const STYLE_SELECTION = {
  color: "#15653f",
  weight: 2.5,
  fillColor: "#15653f",
  fillOpacity: 0.35,
};

/**
 * Carte des territoires cliquable (T3.1) : composant contrôlé, exactement la
 * même interface `value`/`onChange` que `ArrondissementSelect` — les deux
 * moyens de sélection restent donc naturellement synchronisés par l'état de
 * la page. Le polygone sélectionné est mis en surbrillance ; cliquer le
 * polygone déjà sélectionné efface le filtre.
 */
export default function ArrondissementMap({ value, onChange }) {
  const { data: geo } = useTerritoiresGeo();
  const [map, setMap] = useState(null);
  const cadre = useRef(false);

  useEffect(() => {
    if (!map || !geo) return undefined;
    const layer = L.geoJSON(geo, {
      style: (feature) =>
        memeArrondissement(feature.properties.NOM, value)
          ? STYLE_SELECTION
          : STYLE_BASE,
      onEachFeature: (feature, couche) => {
        couche.bindTooltip(feature.properties.NOM, { sticky: true });
        couche.on("click", () => {
          const nom = feature.properties.NOM;
          onChange(memeArrondissement(nom, value) ? "" : nom);
        });
      },
    }).addTo(map);

    if (!cadre.current) {
      map.fitBounds(layer.getBounds(), { padding: [4, 4] });
      cadre.current = true;
    }
    return () => layer.remove();
  }, [map, geo, value, onChange]);

  return (
    <div className="h-56 overflow-hidden rounded-lg border border-border">
      <LeafletMap
        onMap={setMap}
        zoom={9}
        label="Carte des arrondissements — cliquer un territoire pour filtrer"
      />
    </div>
  );
}
