import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Modèle des pistes : le GeoJSON complet du réseau cyclable (~11 Mo) est lu
 * et analysé UNE SEULE FOIS au démarrage, puis servi tel quel (T4.3). Le
 * fichier est immuable pendant la vie du serveur : le garder en mémoire évite
 * une lecture disque + un parse à chaque requête.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GEOJSON_PATH = path.resolve(
  __dirname,
  "..",
  "..",
  "public",
  "data",
  "reseau_cyclable.geojson",
);

const reseau = JSON.parse(readFileSync(GEOJSON_PATH, "utf-8"));

export function lister() {
  return reseau;
}
