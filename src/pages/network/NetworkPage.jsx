import { useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import DataState from "../../components/common/DataState.jsx";
import { useReseauGeo, computeGeoStats } from "../../data/reseau.js";
import { useTerritoires } from "../../data/territoires.js";
import { CATEGORIE_IDS } from "../../lib/categories.js";
import { memeArrondissement } from "../../lib/arrondissements.js";
import NetworkFilters from "./components/NetworkFilters.jsx";
import NetworkMap from "./components/NetworkMap.jsx";
import NetworkLegend from "./components/NetworkLegend.jsx";
import NetworkSummary from "./components/NetworkSummary.jsx";

export default function NetworkPage() {
  const { data: features, loading, error } = useReseauGeo();
  const { data: territoires } = useTerritoires();

  const [selectedCategories, setSelectedCategories] = useState(null);
  const [saison, setSaison] = useState("");
  const [arrondissement, setArrondissement] = useState("");

  // Toutes les catégories cochées par défaut.
  const selected = selectedCategories ?? new Set(CATEGORIE_IDS);

  const filteredFeatures = useMemo(() => {
    if (!features) return [];
    return features.filter((f) => {
      if (!selected.has(f.categorie)) return false;
      if (saison === "4" && f.properties.SAISONS4 !== "Oui") return false;
      if (
        arrondissement &&
        !memeArrondissement(f.properties.NOM_ARR_VILLE_DESC, arrondissement)
      ) {
        return false;
      }
      return true;
    });
  }, [features, selected, saison, arrondissement]);

  const stats = useMemo(() => computeGeoStats(filteredFeatures), [filteredFeatures]);

  function toggleCategorie(id) {
    setSelectedCategories((prev) => {
      const next = new Set(prev ?? CATEGORIE_IDS);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function reset() {
    setSelectedCategories(new Set(CATEGORIE_IDS));
    setSaison("");
    setArrondissement("");
  }

  return (
    <>
      <PageHeader
        title="Réseau cyclable"
        description="Carte interactive des pistes cyclables de Montréal, colorées par catégorie et filtrables en direct."
      />
      <DataPageLayout
        filters={
          <FilterPanel>
            <NetworkFilters
              selectedCategories={selected}
              onToggleCategorie={toggleCategorie}
              saison={saison}
              onSaison={setSaison}
              arrondissement={arrondissement}
              onArrondissement={setArrondissement}
              territoires={territoires ?? []}
              onReset={reset}
            />
          </FilterPanel>
        }
      >
        <DataState loading={loading} error={error} label="pistes du réseau">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                Carte du réseau
              </h2>
              <NetworkLegend />
            </div>
            <NetworkMap features={filteredFeatures} />
            <NetworkSummary stats={stats} />
          </div>
        </DataState>
      </DataPageLayout>
    </>
  );
}
