import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/ui/Button.jsx";
import Field from "../../components/ui/Field.jsx";
import Input from "../../components/ui/Input.jsx";
import { Card, CardContent } from "../../components/ui/Card.jsx";
import { useAuth } from "../../auth/AuthContext.jsx";

/**
 * Inscription et connexion (T5.1). Les deux formulaires partagent la même vue :
 * seuls le libellé, le champ « nom » et l'appel diffèrent — deux composants
 * quasi identiques auraient divergé à la première correction.
 */
const MOT_DE_PASSE_MIN = 8;

const TEXTES = {
  connexion: {
    titre: "Connexion",
    description: "Connectez-vous pour ajouter ou corriger des points d'intérêt.",
    bouton: "Se connecter",
    autre: { chemin: "/inscription", invite: "Pas encore de compte ?", lien: "Créer un compte" },
  },
  inscription: {
    titre: "Créer un compte",
    description: "Un courriel et un mot de passe suffisent.",
    bouton: "Créer le compte",
    autre: { chemin: "/connexion", invite: "Vous avez déjà un compte ?", lien: "Se connecter" },
  },
};

export default function AuthPage({ mode }) {
  const textes = TEXTES[mode];
  const { seConnecter, sInscrire } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [courriel, setCourriel] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [nom, setNom] = useState("");
  const [erreur, setErreur] = useState(null);
  const [enCours, setEnCours] = useState(false);

  async function soumettre(evenement) {
    evenement.preventDefault();
    setErreur(null);
    setEnCours(true);
    try {
      if (mode === "inscription") await sInscrire(courriel, motDePasse, nom);
      else await seConnecter(courriel, motDePasse);
      // Retour à la page d'où venait l'utilisateur, sinon l'accueil.
      navigate(location.state?.retour ?? "/", { replace: true });
    } catch (echec) {
      setErreur(echec.message);
    } finally {
      setEnCours(false);
    }
  }

  return (
    <>
      <PageHeader title={textes.titre} description={textes.description} />
      <Card className="mx-auto w-full max-w-md">
        <CardContent>
          <form onSubmit={soumettre} className="flex flex-col gap-4">
            <Field label="Courriel" htmlFor="courriel">
              <Input
                id="courriel"
                type="email"
                autoComplete="email"
                required
                value={courriel}
                onChange={(e) => setCourriel(e.target.value)}
              />
            </Field>

            {mode === "inscription" && (
              <Field label="Nom (facultatif)" htmlFor="nom">
                <Input
                  id="nom"
                  autoComplete="name"
                  maxLength={120}
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                />
              </Field>
            )}

            <Field label="Mot de passe" htmlFor="motDePasse">
              <Input
                id="motDePasse"
                type="password"
                autoComplete={mode === "inscription" ? "new-password" : "current-password"}
                required
                minLength={mode === "inscription" ? MOT_DE_PASSE_MIN : undefined}
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                aria-describedby={mode === "inscription" ? "aide-mot-de-passe" : undefined}
              />
              {mode === "inscription" && (
                <p id="aide-mot-de-passe" className="text-xs text-muted">
                  {MOT_DE_PASSE_MIN} caractères au minimum.
                </p>
              )}
            </Field>

            {erreur && (
              <p
                role="alert"
                className="rounded-md border border-warning-bg bg-warning-bg p-3 text-sm text-warning-fg"
              >
                {erreur}
              </p>
            )}

            <Button type="submit" disabled={enCours}>
              {enCours ? "Veuillez patienter…" : textes.bouton}
            </Button>
          </form>

          <p className="mt-4 text-sm text-muted">
            {textes.autre.invite}{" "}
            <Link
              to={textes.autre.chemin}
              state={location.state}
              className="text-primary underline underline-offset-2"
            >
              {textes.autre.lien}
            </Link>
          </p>
        </CardContent>
      </Card>
    </>
  );
}
