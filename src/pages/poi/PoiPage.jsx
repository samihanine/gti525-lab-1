import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import DataState from "../../components/common/DataState.jsx";
import { usePoi } from "../../data/poi.js";
import PoiTable from "./components/PoiTable.jsx";

export default function PoiPage() {
  const { data: poi, loading, error } = usePoi();

  return (
    <>
      <PageHeader
        title="Points d'intérêt"
        description="Fontaines à boire et lieux utiles aux cyclistes, par arrondissement."
      />
      <DataPageLayout
        filters={
          <FilterPanel>
            <p className="text-sm text-muted">Filtres ajoutés ultérieurement.</p>
          </FilterPanel>
        }
      >
        <DataState loading={loading} error={error} isEmpty={poi?.length === 0} label="points d'intérêt">
          {poi && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted">{poi.length} points d'intérêt</p>
              <PoiTable rows={poi} />
            </div>
          )}
        </DataState>
      </DataPageLayout>
    </>
  );
}
