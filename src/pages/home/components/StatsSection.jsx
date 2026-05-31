import StatCard from "../../../components/common/StatCard.jsx";
import { useReseau } from "../../../data/reseau.js";
import { useCompteurs } from "../../../data/compteurs.js";
import { formatNumber, formatKm } from "../../../lib/format.js";

export default function StatsSection() {
  const reseau = useReseau();
  const compteurs = useCompteurs();

  const segments = reseau.data ? formatNumber(reseau.data.rows.length) : "…";
  const longueur = reseau.data
    ? formatKm(reseau.data.rows.reduce((sum, r) => sum + r[4], 0))
    : "…";
  const nbCompteurs = compteurs.data ? formatNumber(compteurs.data.length) : "…";

  return (
    <section aria-label="Chiffres clés" className="grid gap-4 sm:grid-cols-3">
      <StatCard value={segments} label="Segments de pistes" />
      <StatCard value={longueur} label="Longueur du réseau" />
      <StatCard value={nbCompteurs} label="Compteurs vélo" />
    </section>
  );
}
