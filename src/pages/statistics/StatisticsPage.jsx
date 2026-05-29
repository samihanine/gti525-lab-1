import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import { Card, CardContent } from "../../components/ui/Card.jsx";

export default function StatisticsPage() {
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
        <Card>
          <CardContent className="text-muted">Tableau des compteurs à venir.</CardContent>
        </Card>
      </DataPageLayout>
    </>
  );
}
