import Badge from "../ui/Badge.jsx";

/** Traduit le statut d'un compteur en pastille colorée. */
export default function StatusBadge({ statut }) {
  const value = statut || "";
  let variant = "neutral";
  if (/^actif/i.test(value)) variant = "success";
  else if (/maintenance/i.test(value)) variant = "warning";
  return <Badge variant={variant}>{value || "—"}</Badge>;
}
