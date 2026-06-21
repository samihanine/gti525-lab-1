import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

/**
 * Connexion SQLite partagée, ouverte une seule fois au démarrage (l'équivalent
 * du pool du cours 9, inutile ici : better-sqlite3 est synchrone et
 * mono-processus). Lecture seule : la dorsale ne modifie jamais les passages.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, "..", "..", "data", "comptage_velo.db");

let db;
try {
  db = new Database(DB_PATH, { readonly: true, fileMustExist: true });
} catch {
  throw new Error(
    `Base SQLite introuvable (${DB_PATH}). Exécutez d'abord « bun run db:import ».`,
  );
}

export default db;
