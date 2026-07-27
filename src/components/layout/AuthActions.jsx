import { Link, useLocation, useNavigate } from "react-router-dom";
import Button, { buttonVariants } from "../ui/Button.jsx";
import { useAuth } from "../../auth/AuthContext.jsx";

/**
 * Boutons d'authentification de l'en-tête (T5.1) : l'interface s'adapte à l'état
 * de connexion — deux liens quand la session est fermée, l'identité et la
 * déconnexion quand elle est ouverte.
 */
export default function AuthActions({ className }) {
  const { connecte, utilisateur, verification, seDeconnecter } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Pendant la revalidation du jeton conservé, on n'affiche ni « Connexion » ni
  // l'identité : afficher « Connexion » puis basculer produit un clignotement.
  if (verification) {
    return (
      <div className={className}>
        <span className="text-sm text-muted">Vérification de la session…</span>
      </div>
    );
  }

  if (connecte) {
    return (
      <div className={className}>
        <span className="text-sm text-muted">
          Connecté&nbsp;: <strong className="font-medium text-foreground">{utilisateur.nom || utilisateur.courriel}</strong>
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            seDeconnecter();
            navigate("/");
          }}
        >
          Déconnexion
        </Button>
      </div>
    );
  }

  // Le chemin courant est mémorisé : après connexion, l'utilisateur revient là
  // où il était plutôt que sur l'accueil.
  const etat = { retour: location.pathname };

  return (
    <div className={className}>
      <Link
        to="/connexion"
        state={etat}
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        Connexion
      </Link>
      <Link
        to="/inscription"
        state={etat}
        className={buttonVariants({ variant: "primary", size: "sm" })}
      >
        Inscription
      </Link>
    </div>
  );
}
