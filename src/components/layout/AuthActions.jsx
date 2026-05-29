import Button from "../ui/Button.jsx";

/**
 * Boutons d'authentification (maquette). L'authentification réelle (JWT) arrive
 * en phase 3 : ils sont donc inactifs et annoncés comme tels aux lecteurs d'écran.
 */
export default function AuthActions({ className }) {
  return (
    <div className={className}>
      <Button variant="outline" size="sm" aria-disabled="true" title="Disponible en phase 3">
        Connexion
      </Button>
      <Button variant="primary" size="sm" aria-disabled="true" title="Disponible en phase 3">
        Inscription
      </Button>
    </div>
  );
}
