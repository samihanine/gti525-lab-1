import { useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import DataState from "../../components/common/DataState.jsx";
import { useReseau, useReseauGeo, computeStats, computeGeoStats } from "../../data/reseau.js";
import { useTerritoires } from "../../data/territoires.js";
import NetworkStats from "./components/NetworkStats.jsx";
import NetworkFilters from "./components/NetworkFilters.jsx";
import NetworkMap from "./components/NetworkMap.jsx";
import NetworkLegend from "./components/NetworkLegend.jsx";
import NetworkSummary from "./components/NetworkSummary.jsx";

export default function NetworkPage() {
  const { data, loading, error } = useReseau();
  const geo = useReseauGeo();
  const { data: territoires } = useTerritoires();

  const allTypes = useMemo(() => (data ? data.types.map((_, i) => i) : []), [data]);
  const [selectedTypes, setSelectedTypes] = useState(null);
  const [saison, setSaison] = useState("");
  const [arrondissement, setArrondissement] = useState("");

  // Tous les types cochés par défaut une fois les données chargées.
  const selected = selectedTypes ?? new Set(allTypes);

  const filteredRows = useMemo(() => {
    if (!data) return [];
    return data.rows.filter(([arr, t, s]) => {
      if (!selected.has(t)) return false;
      if (saison === "4" && s !== 1) return false;
      if (saison === "3" && s !== 0) return false;
      if (arrondissement && arr !== arrondissement) return false;
      return true;
    });
  }, [data, selected, saison, arrondissement]);

  const stats = useMemo(
    () => (data ? computeStats(data, filteredRows) : null),
    [data, filteredRows],
  );

  const geoStats = useMemo(
    () => (geo.data ? computeGeoStats(geo.data) : null),
    [geo.data],
  );

  function toggleType(i) {
    setSelectedTypes((prev) => {
      const next = new Set(prev ?? allTypes);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  function reset() {
    setSelectedTypes(new Set(allTypes));
    setSaison("");
    setArrondissement("");
  }

  return (
    <>
      <PageHeader
        title="Réseau cyclable"
        description="Vue d'ensemble des pistes cyclables de Montréal, filtrable en préparation de la cartographie."
      />
      <DataPageLayout
        filters={
          <FilterPanel>
            {data && (
              <NetworkFilters
                types={data.types}
                selectedTypes={selected}
                onToggleType={toggleType}
                saison={saison}
                onSaison={setSaison}
                arrondissement={arrondissement}
                onArrondissement={setArrondissement}
                territoires={territoires ?? []}
                onReset={reset}
              />
            )}
          </FilterPanel>
        }
      >
        <DataState loading={loading} error={error} label="segments du réseau">
          {stats && (
            <div className="flex flex-col gap-6">
              <DataState loading={geo.loading} error={geo.error} label="pistes de la carte">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-foreground">
                      Carte du réseau
                    </h2>
                    <NetworkLegend />
                  </div>
                  <NetworkMap features={geo.data ?? []} />
                  {geoStats && <NetworkSummary stats={geoStats} />}
                </div>
              </DataState>
              <NetworkStats stats={stats} />
            </div>
          )}
        </DataState>
      </DataPageLayout>
    </>
  );
}
