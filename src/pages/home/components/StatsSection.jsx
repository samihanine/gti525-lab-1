import StatCard from "../../../components/common/StatCard.jsx";
import { useReseauGeo, computeGeoStats } from "../../../data/reseau.js";
import { useNombreDeCompteurs } from "../../../data/compteurs.js";
import { formatNumber, formatKm } from "../../../lib/format.js";

export default function StatsSection() {
  const reseau = useReseauGeo();
  const compteurs = useNombreDeCompteurs();

  const stats = reseau.donnees ? computeGeoStats(reseau.donnees.features) : null;
  const segments = stats ? formatNumber(stats.count) : "…";
  const longueur = stats ? formatKm(stats.lengthM) : "…";
  const nbCompteurs = compteurs.donnees != null ? formatNumber(compteurs.donnees) : "…";

  return (
    <section aria-label="Chiffres clés" className="grid gap-4 sm:grid-cols-3">
      <StatCard value={segments} label="Pistes cyclables" />
      <StatCard value={longueur} label="Longueur du réseau" />
      <StatCard value={nbCompteurs} label="Compteurs vélo" />
    </section>
  );
}
