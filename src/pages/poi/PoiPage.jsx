import { useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import DataState from "../../components/common/DataState.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import MarkersMapModal from "../../components/common/MarkersMapModal.jsx";
import { usePoi } from "../../data/poi.js";
import { useTerritoires } from "../../data/territoires.js";
import PoiTable from "./components/PoiTable.jsx";
import PoiFilters from "./components/PoiFilters.jsx";

const PAGE_SIZE = 20;

export default function PoiPage() {
  const { data: poi, loading, error } = usePoi();
  const { data: territoires } = useTerritoires();

  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [arrondissement, setArrondissement] = useState("");
  const [page, setPage] = useState(1);
  const [poiCarte, setPoiCarte] = useState(null);

  const types = useMemo(
    () => (poi ? [...new Set(poi.map((p) => p.type))].sort() : []),
    [poi],
  );

  const filtered = useMemo(() => {
    if (!poi) return [];
    const q = query.trim().toLowerCase();
    return poi.filter(
      (p) =>
        (!q || p.nom.toLowerCase().includes(q)) &&
        (!type || p.type === type) &&
        (!arrondissement || p.arrondissement === arrondissement),
    );
  }, [poi, query, type, arrondissement]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const pageRows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  function update(setter) {
    return (value) => {
      setter(value);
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
              types={types}
              arrondissement={arrondissement}
              onArrondissement={update(setArrondissement)}
              territoires={territoires ?? []}
              onReset={reset}
            />
          </FilterPanel>
        }
      >
        <DataState loading={loading} error={error} label="points d'intérêt">
          {poi && (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-muted" role="status" aria-live="polite">
                {filtered.length} point{filtered.length > 1 ? "s" : ""} d'intérêt
                {filtered.length !== poi.length && ` sur ${poi.length}`}
              </p>
              {pageRows.length > 0 ? (
                <>
                  <PoiTable rows={pageRows} onShowMap={setPoiCarte} />
                  <Pagination page={current} pageCount={pageCount} onPage={setPage} />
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
          points={filtered}
          highlightId={poiCarte.id}
          onClose={() => setPoiCarte(null)}
        />
      )}
    </>
  );
}
