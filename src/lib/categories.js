/**
 * Catégories de pistes cyclables — mappage de l'annexe 1 de l'énoncé
 * (attributs GeoJSON → catégorie, couleurs suggérées reprises telles quelles).
 * Les segments qui n'entrent dans aucune catégorie (voies projetées, autres
 * types) ne sont pas affichés : la légende reste exhaustive.
 */
export const CATEGORIE_IDS = ["rev", "partagee", "protegee", "sentier"];

export const CATEGORIES = {
  rev: {
    label: "REV (Réseau express vélo)",
    couleur: "#2AC7DD",
    description:
      "Axes du Réseau express vélo, en service ou en travaux (REV_AVANCEMENT_CODE ∈ EV, PE, TR).",
  },
  partagee: {
    label: "Voie partagée",
    couleur: "#84CA4B",
    description:
      "Chaussées partagées avec les véhicules : bandes cyclables, chaussées désignées, vélorues.",
  },
  protegee: {
    label: "Voie protégée",
    couleur: "#025D29",
    description:
      "Pistes séparées de la circulation (sur rue, en site propre ou au niveau du trottoir).",
  },
  sentier: {
    label: "Sentier polyvalent",
    couleur: "#B958D9",
    description: "Sentiers partagés piétons-vélos, souvent dans les parcs.",
  },
};

const REV_CODES = new Set(["EV", "PE", "TR"]);
const TYPES_PARTAGEE = new Set([1, 3, 8, 9]);
const TYPES_PROTEGEE = new Set([4, 5, 6]);

/**
 * Catégorise un segment à partir de ses propriétés GeoJSON (annexe 1).
 * Renvoie l'identifiant de catégorie, ou null si le segment est hors annexe.
 */
export function categoriser(props) {
  if (REV_CODES.has(props.REV_AVANCEMENT_CODE)) return "rev";
  if (props.AVANCEMENT_CODE !== "E") return null;
  const type = Number(props.TYPE_VOIE_CODE);
  if (TYPES_PARTAGEE.has(type)) return "partagee";
  if (TYPES_PROTEGEE.has(type)) return "protegee";
  if (type === 7) return "sentier";
  return null;
}
