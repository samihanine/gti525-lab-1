import { useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import DataState from "../../components/common/DataState.jsx";
import { useReseauGeo, computeGeoStats } from "../../data/reseau.js";
import { useTerritoires } from "../../data/territoires.js";
import { CATEGORIE_IDS } from "../../lib/categories.js";
import NetworkFilters from "./components/NetworkFilters.jsx";
import NetworkMap from "./components/NetworkMap.jsx";
import NetworkLegend from "./components/NetworkLegend.jsx";
import NetworkSummary from "./components/NetworkSummary.jsx";
import PopularSummary from "./components/PopularSummary.jsx";

export default function NetworkPage() {
  const { data: territoires } = useTerritoires();

  const [selectedCategories, setSelectedCategories] = useState(null);
  const [saison, setSaison] = useState("");
  const [arrondissement, setArrondissement] = useState("");
  const [debut, setDebut] = useState("");
  const [fin, setFin] = useState("");

  // Les deux bornes sont exigées ensemble par l'API : une seule date renseignée
  // ne déclenche donc aucune requête, mais l'interface l'explique (T5.4).
  const periodeComplete = Boolean(debut && fin);

  const { donnees, chargement, erreur } = useReseauGeo({
    arrondissement,
    populaireDebut: periodeComplete ? debut : undefined,
    populaireFin: periodeComplete ? fin : undefined,
  });

  // Toutes les catégories cochées par défaut.
  const selected = selectedCategories ?? new Set(CATEGORIE_IDS);

  // Ne restent côté frontale que les filtres qui portent sur des propriétés du
  // GeoJSON d'origine ; l'arrondissement et la période sont traités par SQL.
  const filteredFeatures = useMemo(() => {
    if (!donnees) return [];
    return donnees.features.filter((f) => {
      if (!selected.has(f.categorie)) return false;
      if (saison === "4" && f.properties.SAISONS4 !== "Oui") return false;
      return true;
    });
  }, [donnees, selected, saison]);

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
    setDebut("");
    setFin("");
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
              debut={debut}
              fin={fin}
              onDebut={setDebut}
              onFin={setFin}
              periodeIncomplete={Boolean(debut) !== Boolean(fin)}
              onReset={reset}
            />
          </FilterPanel>
        }
      >
        <DataState
          loading={chargement && !donnees}
          error={erreur}
          label="pistes du réseau"
        >
          {donnees && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">Carte du réseau</h2>
                <NetworkLegend />
              </div>
              {donnees.periode && (
                <PopularSummary
                  periode={donnees.periode}
                  classement={donnees.arrondissementsPopulaires}
                />
              )}
              <NetworkMap features={filteredFeatures} />
              <NetworkSummary stats={stats} />
            </div>
          )}
        </DataState>
      </DataPageLayout>
    </>
  );
}
