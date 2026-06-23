import { useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";
import { CATEGORIE_IDS, CATEGORIES } from "../../../lib/categories.js";

/** Icône d'aide ouvrant la légende des catégories de pistes (T1.4). */
export default function NetworkLegend() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Afficher la légende des catégories de pistes"
        title="Légende des catégories"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-primary font-semibold text-primary hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span aria-hidden="true">?</span>
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Légende — catégories de pistes"
      >
        <ul className="flex flex-col gap-4">
          {CATEGORIE_IDS.map((id) => (
            <li key={id} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-2 inline-block h-1.5 w-8 shrink-0 rounded-full"
                style={{ backgroundColor: CATEGORIES[id].couleur }}
              />
              <div>
                <p className="text-sm font-medium text-foreground">
                  {CATEGORIES[id].label}
                </p>
                <p className="text-sm text-muted">{CATEGORIES[id].description}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 border-t border-border pt-3 text-xs text-muted">
          Les segments hors de ces quatre catégories (voies projetées, autres
          types) ne sont pas affichés sur la carte.
        </p>
      </Modal>
    </>
  );
}
