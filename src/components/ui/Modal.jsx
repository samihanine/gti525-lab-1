import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../lib/cn.js";

/**
 * Fenêtre modale accessible du design system : `role="dialog"` + `aria-modal`,
 * fermeture par Échap, clic sur l'arrière-plan ou bouton dédié, focus déplacé
 * sur le panneau à l'ouverture puis rendu à l'élément déclencheur. Rendue via
 * un portail pour échapper aux contextes d'empilement (cartes Leaflet).
 */
export default function Modal({ open, onClose, title, children, className }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const declencheur = document.activeElement;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      declencheur?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cn(
          "flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-surface shadow-xl focus:outline-none",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-neutral-bg hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              ×
            </span>
          </button>
        </div>
        <div className="overflow-auto p-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
