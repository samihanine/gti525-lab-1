import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import DataState from "../../components/common/DataState.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import { useCompteurs, useCompteursPourCarte } from "../../data/compteurs.js";
import { useTerritoires } from "../../data/territoires.js";
import { useValeurDifferee } from "../../hooks/useValeurDifferee.js";
import MarkersMapModal from "../../components/common/MarkersMapModal.jsx";
import CountersTable from "./components/CountersTable.jsx";
import CountersFilters from "./components/CountersFilters.jsx";
import PassagesModal from "./components/PassagesModal.jsx";

export default function StatisticsPage() {
  const { data: territoires } = useTerritoires();

  const [query, setQuery] = useState("");
  const [arrondissement, setArrondissement] = useState("");
  const [page, setPage] = useState(1);
  const [tri, setTri] = useState("nom");
  const [ordre, setOrdre] = useState("asc");
  const [compteurCarte, setCompteurCarte] = useState(null);
  const [compteurPassages, setCompteurPassages] = useState(null);

  const recherche = useValeurDifferee(query);

  const filtres = { nom: recherche, arrondissement };
  const { donnees, chargement, erreur } = useCompteurs({ page, tri, ordre, ...filtres });
  const carte = useCompteursPourCarte({ actif: Boolean(compteurCarte), ...filtres });

  useEffect(() => {
    if (donnees && page > donnees.pages) setPage(donnees.pages);
  }, [donnees, page]);

  function update(setter) {
    return (valeur) => {
      setter(valeur);
      setPage(1);
    };
  }

  /** Clic sur un en-tête : même colonne → on inverse le sens, sinon tri croissant. */
  function trierPar(colonne) {
    setOrdre(tri === colonne && ordre === "asc" ? "desc" : "asc");
    setTri(colonne);
    setPage(1);
  }

  function reset() {
    setQuery("");
    setArrondissement("");
    setPage(1);
  }

  return (
    <>
      <PageHeader
        title="Compteurs vélo"
        description="Tableau triable des compteurs de passages cyclistes installés à Montréal."
      />
      <DataPageLayout
        filters={
          <FilterPanel>
            <CountersFilters
              query={query}
              onQuery={update(setQuery)}
              arrondissement={arrondissement}
              onArrondissement={update(setArrondissement)}
              territoires={territoires ?? []}
              onReset={reset}
            />
          </FilterPanel>
        }
      >
        <DataState loading={chargement && !donnees} error={erreur} label="compteurs">
          {donnees && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted" role="status" aria-live="polite">
                {donnees.total} compteur{donnees.total > 1 ? "s" : ""}
              </p>
              {donnees.lignes.length > 0 ? (
                <>
                  <CountersTable
                    rows={donnees.lignes}
                    tri={tri}
                    ordre={ordre}
                    onTri={trierPar}
                    onShowMap={setCompteurCarte}
                    onShowPassages={setCompteurPassages}
                  />
                  <Pagination page={page} pageCount={donnees.pages} onPage={setPage} />
                </>
              ) : (
                <p className="rounded-lg border border-border bg-surface p-6 text-muted">
                  Aucun compteur ne correspond aux filtres.
                </p>
              )}
            </div>
          )}
        </DataState>
      </DataPageLayout>

      {compteurCarte && (
        <MarkersMapModal
          title="Carte des compteurs"
          points={carte.donnees ?? []}
          highlightId={compteurCarte.id}
          onClose={() => setCompteurCarte(null)}
        />
      )}

      {compteurPassages && (
        <PassagesModal
          compteur={compteurPassages}
          onClose={() => setCompteurPassages(null)}
        />
      )}
    </>
  );
}
