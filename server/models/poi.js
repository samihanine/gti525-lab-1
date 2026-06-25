import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsv } from "../../src/lib/csv.js";

/**
 * Modèle des points d'intérêt : poi.csv converti en JSON au démarrage (T4.3).
 * Les clés du CSV sont conservées telles quelles — l'API expose le jeu de
 * données ouvert sans réinterprétation ; c'est la frontale qui mappe vers son
 * modèle d'affichage.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CSV_PATH = path.resolve(__dirname, "..", "..", "public", "data", "poi.csv");

const pointsDinteret = parseCsv(readFileSync(CSV_PATH, "utf-8"));

export function lister() {
  return pointsDinteret;
}
