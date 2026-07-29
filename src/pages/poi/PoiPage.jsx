import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import DataState from "../../components/common/DataState.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import MarkersMapModal from "../../components/common/MarkersMapModal.jsx";
import { usePoi, usePoiPourCarte } from "../../data/poi.js";
import { useTerritoires } from "../../data/territoires.js";
import { useValeurDifferee } from "../../hooks/useValeurDifferee.js";
import PoiTable from "./components/PoiTable.jsx";
import PoiFilters from "./components/PoiFilters.jsx";

export default function PoiPage() {
  const { data: territoires } = useTerritoires();

  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [arrondissement, setArrondissement] = useState("");
  const [page, setPage] = useState(1);
  const [poiCarte, setPoiCarte] = useState(null);

  // La recherche part une fois la frappe terminée : un appel par caractère
  // saturerait la limitation de débit de la dorsale.
  const recherche = useValeurDifferee(query);

  const filtres = { nom: recherche, type, arrondissement };
  const { donnees, chargement, erreur } = usePoi({ page, ...filtres });
  const carte = usePoiPourCarte({ actif: Boolean(poiCarte), ...filtres });

  // La suppression d'un point peut vider la dernière page : on recule d'une page
  // plutôt que d'afficher un tableau vide.
  useEffect(() => {
    if (donnees && page > donnees.pages) setPage(donnees.pages);
  }, [donnees, page]);

  function update(setter) {
    return (valeur) => {
      setter(valeur);
      setPage(1);
    };
  }

  function reset() {
    setQuery("");
    setType("");
    setArrondissement("");
    setPage(1);
  }

  return (
    <>
      <PageHeader
        title="Points d'intérêt"
        description="Fontaines à boire et lieux utiles aux cyclistes, par arrondissement."
      />
      <DataPageLayout
        filters={
          <FilterPanel>
            <PoiFilters
              query={query}
              onQuery={update(setQuery)}
              type={type}
              onType={update(setType)}
              types={donnees?.types ?? []}
              arrondissement={arrondissement}
              onArrondissement={update(setArrondissement)}
              territoires={territoires ?? []}
              onReset={reset}
            />
          </FilterPanel>
        }
      >
        <DataState loading={chargement && !donnees} error={erreur} label="points d'intérêt">
          {donnees && (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-muted" role="status" aria-live="polite">
                {donnees.total} point{donnees.total > 1 ? "s" : ""} d'intérêt
              </p>
              {donnees.lignes.length > 0 ? (
                <>
                  <PoiTable rows={donnees.lignes} onShowMap={setPoiCarte} />
                  <Pagination page={page} pageCount={donnees.pages} onPage={setPage} />
                </>
              ) : (
                <p className="rounded-lg border border-border bg-surface p-6 text-muted">
                  Aucun point d'intérêt ne correspond aux filtres.
                </p>
              )}
            </div>
          )}
        </DataState>
      </DataPageLayout>

      {poiCarte && (
        <MarkersMapModal
          title="Carte des points d'intérêt"
          points={carte.donnees ?? []}
          highlightId={poiCarte.id}
          onClose={() => setPoiCarte(null)}
        />
      )}
    </>
  );
}
