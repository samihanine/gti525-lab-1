import { useMemo } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import DataState from "../../components/common/DataState.jsx";
import { useReseau, computeStats } from "../../data/reseau.js";
import NetworkStats from "./components/NetworkStats.jsx";
import MapPlaceholder from "./components/MapPlaceholder.jsx";

export default function NetworkPage() {
  const { data, loading, error } = useReseau();

  const stats = useMemo(
    () => (data ? computeStats(data, data.rows) : null),
    [data],
  );

  return (
    <>
      <PageHeader
        title="Réseau cyclable"
        description="Vue d'ensemble des pistes cyclables de Montréal, en préparation de la cartographie."
      />
      <DataPageLayout
        filters={
          <FilterPanel>
            <p className="text-sm text-muted">Filtres ajoutés ultérieurement.</p>
          </FilterPanel>
        }
      >
        <DataState loading={loading} error={error} label="segments du réseau">
          {stats && (
            <div className="flex flex-col gap-6">
              <NetworkStats stats={stats} />
              <MapPlaceholder />
            </div>
          )}
        </DataState>
      </DataPageLayout>
    </>
  );
}
