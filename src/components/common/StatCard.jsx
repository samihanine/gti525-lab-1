import { Card, CardContent } from "../ui/Card.jsx";

/** Carte statistique : grande valeur + libellé (page d'accueil, réseau). */
export default function StatCard({ value, label }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-1 text-center">
        <p className="text-3xl font-bold text-primary sm:text-4xl">{value}</p>
        <p className="text-sm text-muted">{label}</p>
      </CardContent>
    </Card>
  );
}
