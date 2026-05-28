import { cn } from "../../lib/cn.js";

/** Bloc « libellé + contrôle » réutilisable pour les panneaux de filtres. */
export default function Field({ label, htmlFor, className, children }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-xs font-semibold uppercase tracking-wide text-muted"
        >
          {label}
        </label>
      )}
      {children}
    </div>
  );
}
