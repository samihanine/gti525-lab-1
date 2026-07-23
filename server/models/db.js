import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

/**
 * Connexion SQLite partagée, ouverte une seule fois au démarrage (l'équivalent
 * du pool du cours 9, inutile ici : better-sqlite3 est synchrone et
 * mono-processus).
 *
 * Depuis la phase 3 la connexion est ouverte en écriture : l'API crée des
 * comptes (T4.1) et modifie les points d'intérêt (T2.5). Les données de
 * référence (passages, compteurs, pistes) restent, elles, produites uniquement
 * par `bun run db:import` — aucune requête d'écriture ne les touche.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, "..", "..", "data", "comptage_velo.db");

let db;
try {
  db = new Database(DB_PATH, { fileMustExist: true });
} catch {
  throw new Error(
    `Base SQLite introuvable (${DB_PATH}). Exécutez d'abord « bun run db:import ».`,
  );
}

export default db;
