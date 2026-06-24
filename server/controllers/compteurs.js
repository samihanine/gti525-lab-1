import * as compteurs from "../models/compteurs.js";

/**
 * Contrôleurs des compteurs. Format d'erreur imposé par l'énoncé (T4.4) :
 * statut HTTP approprié + objet { erreur: "…" }, jamais de stack trace.
 */
export function listerCompteurs(req, res) {
  res.json(compteurs.lister());
}
