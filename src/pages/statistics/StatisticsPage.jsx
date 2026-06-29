import { useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import DataState from "../../components/common/DataState.jsx";
import { useCompteurs } from "../../data/compteurs.js";
import { useTerritoires } from "../../data/territoires.js";
import MarkersMapModal from "../../components/common/MarkersMapModal.jsx";
import CountersTable from "./components/CountersTable.jsx";
import CountersFilters from "./components/CountersFilters.jsx";
import PassagesModal from "./components/PassagesModal.jsx";

export default function StatisticsPage() {
  const { data: compteurs, loading, error } = useCompteurs();
  const { data: territoires } = useTerritoires();

  const [query, setQuery] = useState("");
  const [arrondissement, setArrondissement] = useState("");
  const [compteurCarte, setCompteurCarte] = useState(null);
  const [compteurPassages, setCompteurPassages] = useState(null);

  const filtered = useMemo(() => {
    if (!compteurs) return [];
    const q = query.trim().toLowerCase();
    return compteurs.filter(
      (c) =>
        (!q || c.nom.toLowerCase().includes(q)) &&
        (!arrondissement || c.arrondissement === arrondissement),
    );
  }, [compteurs, query, arrondissement]);

  function reset() {
    setQuery("");
    setArrondissement("");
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
              onQuery={setQuery}
              arrondissement={arrondissement}
              onArrondissement={setArrondissement}
              territoires={territoires ?? []}
              onReset={reset}
            />
          </FilterPanel>
        }
      >
        <DataState loading={loading} error={error} label="compteurs">
          {compteurs && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted" role="status" aria-live="polite">
                {filtered.length} compteur{filtered.length > 1 ? "s" : ""}
                {filtered.length !== compteurs.length && ` sur ${compteurs.length}`}
              </p>
              {filtered.length > 0 ? (
                <CountersTable
                  rows={filtered}
                  onShowMap={setCompteurCarte}
                  onShowPassages={setCompteurPassages}
                />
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
          points={compteurs ?? []}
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
