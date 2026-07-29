import PageHeader from "../../components/common/PageHeader.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card.jsx";

const team = [
  { nom: "Maissane T.", role: "Base de données, API paginée et requête géospatiale" },
  { nom: "Max Chmt", role: "Authentification, secrets, routes protégées et tests" },
  { nom: "Sami Hanine", role: "Frontale, états de connexion et assistant Vélobot" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="À propos de MTL Vélo"
        description="Sources des données, technologies et contexte du projet."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Source des données</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted">
              Les données proviennent des{" "}
              <span className="font-medium text-foreground">
                Données ouvertes de la Ville de Montréal
              </span>{" "}
              :
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
              <li>Compteurs de vélos (emplacements et passages)</li>
              <li>Réseau cyclable (~9 100 segments de pistes)</li>
              <li>Fontaines à boire (points d'intérêt)</li>
              <li>Délimitations des arrondissements</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Technologies</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1 text-muted">
              <li>
                <span className="font-medium text-foreground">Interface :</span> React 19,
                Vite, React Router
              </li>
              <li>
                <span className="font-medium text-foreground">Styles :</span> Tailwind CSS v4 +
                design system maison (cva)
              </li>
              <li>
                <span className="font-medium text-foreground">Cartes et graphiques :</span>{" "}
                Leaflet, Chart.js
              </li>
              <li>
                <span className="font-medium text-foreground">Dorsale :</span> Node.js,
                Express, SQLite, validation Zod
              </li>
              <li>
                <span className="font-medium text-foreground">Sécurité :</span> mots de
                passe hachés (bcrypt), jetons JWT signés
              </li>
              <li>
                <span className="font-medium text-foreground">Vélobot :</span> modèle de
                langage appelé côté serveur, réponses ancrées sur la base
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contexte pédagogique</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted">
              Projet réalisé dans le cadre du cours{" "}
              <span className="font-medium text-foreground">
                GTI525 — Technologies de développement Internet
              </span>{" "}
              (ÉTS), en trois phases : conception de la frontale, puis
              cartographie et API dorsale, et enfin sécurité — comptes, jetons,
              routes protégées — avec l'assistant conversationnel Vélobot.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Équipe</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {team.map((m) => (
                <li key={m.nom} className="flex flex-col">
                  <span className="font-medium text-foreground">{m.nom}</span>
                  <span className="text-sm text-muted">{m.role}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
