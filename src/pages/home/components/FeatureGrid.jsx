import { Link } from "react-router-dom";
import { Card, CardContent } from "../../../components/ui/Card.jsx";

const features = [
  {
    to: "/reseau-cyclable",
    title: "Réseau cyclable",
    description: "Longueur et nombre de pistes, filtrables par type et arrondissement.",
  },
  {
    to: "/statistiques",
    title: "Compteurs",
    description: "Tableau triable des compteurs de passages, avec recherche par nom.",
  },
  {
    to: "/points-interet",
    title: "Points d'intérêt",
    description: "Fontaines à boire et lieux utiles, filtrables par arrondissement.",
  },
  {
    to: "/assistant",
    title: "Assistant Vélobot",
    description: "Posez vos questions sur le réseau (démonstration de la fonction IA).",
  },
];

export default function FeatureGrid() {
  return (
    <section aria-labelledby="explorer-titre">
      <h2 id="explorer-titre" className="mb-4 text-xl font-semibold text-foreground">
        Explorer l'application
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {features.map((f) => (
          <Link
            key={f.to}
            to={f.to}
            className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Card className="h-full transition-colors group-hover:border-primary">
              <CardContent className="flex flex-col gap-1">
                <span className="font-semibold text-primary">{f.title}</span>
                <span className="text-sm text-muted">{f.description}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
