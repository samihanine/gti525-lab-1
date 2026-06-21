import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsv } from "../../src/lib/csv.js";

/**
 * Modèle des compteurs (patron du cours 8) : la liste est chargée une fois au
 * démarrage depuis compteurs.csv — le fichier enrichi de la phase 1, avec sa
 * colonne Arrondissement — et indexée par id pour des recherches en O(1).
 * On réutilise le parseur CSV de la frontale : même module ESM, zéro
 * duplication. Aucune dépendance à Express ici.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CSV_PATH = path.resolve(__dirname, "..", "..", "public", "data", "compteurs.csv");

const parIdCompteur = new Map(
  parseCsv(readFileSync(CSV_PATH, "utf-8")).map((r) => [
    r.ID,
    {
      id: Number(r.ID),
      nom: r.Nom,
      statut: r.Statut,
      annee_implante: Number(r.Annee_implante) || null,
      arrondissement: r.Arrondissement || null,
      latitude: Number(r.Latitude),
      longitude: Number(r.Longitude),
    },
  ]),
);

export function lister() {
  return [...parIdCompteur.values()];
}

export function trouver(id) {
  return parIdCompteur.get(String(id));
}
