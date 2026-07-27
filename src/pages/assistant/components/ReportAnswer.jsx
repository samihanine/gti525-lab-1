import { useState } from "react";
import Button from "../../../components/ui/Button.jsx";
import Input from "../../../components/ui/Input.jsx";
import { signalerReponse } from "../../../data/assistant.js";

/**
 * Signalement d'une réponse jugée fausse ou inappropriée (T6.6). Le motif est
 * facultatif : exiger une justification décourage le signalement, et
 * l'identifiant de la réponse suffit déjà à retrouver les données consultées
 * dans le journal du serveur.
 */
export default function ReportAnswer({ identifiant }) {
  const [etat, setEtat] = useState("ferme");
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState(null);

  if (etat === "envoye") {
    return (
      <p className="mt-2 text-xs text-muted" role="status">
        Signalement enregistré. Merci de nous aider à corriger l'assistant.
      </p>
    );
  }

  if (etat === "ferme") {
    return (
      <button
        type="button"
        onClick={() => setEtat("ouvert")}
        className="mt-2 text-xs text-muted underline underline-offset-2 hover:text-foreground"
      >
        Signaler cette réponse
      </button>
    );
  }

  async function envoyer(evenement) {
    evenement.preventDefault();
    setErreur(null);
    try {
      await signalerReponse(identifiant, motif.trim());
      setEtat("envoye");
    } catch (echec) {
      setErreur(echec.message);
    }
  }

  return (
    <form onSubmit={envoyer} className="mt-2 flex flex-col gap-2">
      <label htmlFor={`motif-${identifiant}`} className="text-xs text-muted">
        Qu'est-ce qui ne va pas dans cette réponse ? (facultatif)
      </label>
      <div className="flex gap-2">
        <Input
          id={`motif-${identifiant}`}
          value={motif}
          maxLength={500}
          onChange={(e) => setMotif(e.target.value)}
          className="h-8 text-xs"
        />
        <Button type="submit" size="sm" variant="outline">
          Envoyer
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setEtat("ferme")}>
          Annuler
        </Button>
      </div>
      {erreur && (
        <p className="text-xs text-warning-fg" role="alert">
          {erreur}
        </p>
      )}
    </form>
  );
}
