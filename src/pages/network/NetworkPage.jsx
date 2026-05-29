import PageHeader from "../../components/common/PageHeader.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import { Card, CardContent } from "../../components/ui/Card.jsx";

export default function NetworkPage() {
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
        <Card>
          <CardContent className="text-muted">Statistiques du réseau à venir.</CardContent>
        </Card>
      </DataPageLayout>
    </>
  );
}
