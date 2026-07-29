import { useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";
import Button from "../../../components/ui/Button.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { supprimerPoi } from "../../../data/poi.js";

/**
 * Confirmation de suppression (T5.2). La suppression est définitive côté base :
 * elle passe par une confirmation explicite plutôt que par un simple clic dans
 * le tableau, où un DELETE serait trop facile à déclencher par erreur.
 */
export default function PoiDeleteModal({ point, onClose, onSupprime }) {
  const { jeton } = useAuth();
  const [erreur, setErreur] = useState(null);
  const [enCours, setEnCours] = useState(false);

  async function supprimer() {
    setErreur(null);
    setEnCours(true);
    try {
      await supprimerPoi(jeton, point.id);
      onSupprime();
    } catch (echec) {
      setErreur(echec.message);
      setEnCours(false);
    }
  }

  return (
    <Modal open onClose={onClose} title="Supprimer ce point d'intérêt" className="max-w-md">
      <p className="text-sm text-foreground">
        « {point.nom} » ({point.type}) sera définitivement retiré de la base.
      </p>

      {erreur && (
        <p
          role="alert"
          className="mt-4 rounded-md border border-warning-bg bg-warning-bg p-3 text-sm text-warning-fg"
        >
          {erreur}
        </p>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <Button type="button" variant="subtle" onClick={onClose}>
          Annuler
        </Button>
        <Button type="button" onClick={supprimer} disabled={enCours}>
          {enCours ? "Suppression…" : "Supprimer"}
        </Button>
      </div>
    </Modal>
  );
}
