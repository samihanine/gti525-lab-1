import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import DataState from "../../components/common/DataState.jsx";
import { useCompteurs } from "../../data/compteurs.js";
import CountersTable from "./components/CountersTable.jsx";

export default function StatisticsPage() {
  const { data: compteurs, loading, error } = useCompteurs();

  return (
    <>
      <PageHeader
        title="Compteurs vélo"
        description="Tableau des compteurs de passages cyclistes installés à Montréal."
      />
      <DataPageLayout
        filters={
          <FilterPanel>
            <p className="text-sm text-muted">Filtres ajoutés ultérieurement.</p>
          </FilterPanel>
        }
      >
        <DataState loading={loading} error={error} isEmpty={compteurs?.length === 0} label="compteurs">
          {compteurs && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted">{compteurs.length} compteurs</p>
              <CountersTable rows={compteurs} />
            </div>
          )}
        </DataState>
      </DataPageLayout>
    </>
  );
}
