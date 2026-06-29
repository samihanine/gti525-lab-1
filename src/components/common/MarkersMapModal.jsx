import { useEffect, useState } from "react";
import L from "leaflet";
import Modal from "../ui/Modal.jsx";
import LeafletMap from "./LeafletMap.jsx";

const COULEUR_POINT = "#15653f"; // primary
const COULEUR_SELECTION = "#d97706"; // orange contrasté sur les tuiles

/**
 * Modale générique « des points sur une carte » (T2.1, T2.3) : tous les
 * points reçus sont tracés en cercles ; le point sélectionné est mis en
 * évidence (plus grand, orange, popup ouvert, carte centrée dessus).
 * Les cercles (circleMarker) évitent les images d'icônes de L.marker,
 * cassées par le bundling Vite.
 */
export default function MarkersMapModal({ title, points, highlightId, onClose }) {
  const [map, setMap] = useState(null);

  useEffect(() => {
    if (!map) return undefined;
    const groupe = L.featureGroup();
    let selectionne = null;

    for (const p of points) {
      if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng)) continue;
      const estSelectionne = p.id === highlightId;
      const marqueur = L.circleMarker([p.lat, p.lng], {
        radius: estSelectionne ? 10 : 5,
        color: estSelectionne ? COULEUR_SELECTION : COULEUR_POINT,
        weight: estSelectionne ? 3 : 1.5,
        fillColor: estSelectionne ? COULEUR_SELECTION : COULEUR_POINT,
        fillOpacity: estSelectionne ? 0.55 : 0.35,
      });
      // textContent (et non une chaîne HTML) : les noms viennent des données
      // ouvertes, on ne les interprète jamais comme du balisage.
      const etiquette = document.createElement("strong");
      etiquette.textContent = p.nom;
      marqueur.bindPopup(etiquette);
      groupe.addLayer(marqueur);
      if (estSelectionne) selectionne = marqueur;
    }

    groupe.addTo(map);
    if (selectionne) {
      map.setView(selectionne.getLatLng(), 14);
      selectionne.openPopup();
    } else if (groupe.getLayers().length > 0) {
      map.fitBounds(groupe.getBounds(), { padding: [24, 24] });
    }
    return () => groupe.remove();
  }, [map, points, highlightId]);

  return (
    <Modal open onClose={onClose} title={title} className="max-w-3xl">
      <div className="flex flex-col gap-3">
        <div className="h-[420px] overflow-hidden rounded-lg border border-border">
          <LeafletMap onMap={setMap} label={title} />
        </div>
        {highlightId != null && (
          <p className="text-sm text-muted">
            Le point sélectionné est mis en évidence en orange ; cliquez un
            cercle pour afficher son nom.
          </p>
        )}
      </div>
    </Modal>
  );
}
