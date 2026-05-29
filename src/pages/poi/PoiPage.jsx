import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import { Card, CardContent } from "../../components/ui/Card.jsx";

export default function PoiPage() {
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
        <Card>
          <CardContent className="text-muted">Liste des points d'intérêt à venir.</CardContent>
        </Card>
      </DataPageLayout>
    </>
  );
}
