import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

/**
 * Import des passages horaires (comptage_velo_2022.csv à 2026) dans SQLite.
 * Réimplémentation Node du script `data/import_sqlite.py` fourni avec
 * l'énoncé (l'énoncé autorise la réécriture dans le langage de la dorsale) :
 * même table `comptage_velo`, mêmes colonnes. Ajouts par rapport au script
 * d'origine : import idempotent (DROP/CREATE), insertion en transaction
 * unique (~2 M de lignes) et index (id_compteur, date_heure) pour les
 * requêtes de la route « passages ».
 *
 * Usage : bun run db:import  (ou : node scripts/import-db.js)
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "..", "data");
const DB_PATH = path.join(DATA_DIR, "comptage_velo.db");

const fichiers = readdirSync(DATA_DIR)
  .filter((f) => /^comptage_velo_\d{4}\.csv$/.test(f))
  .sort();

if (fichiers.length === 0) {
  console.error(`Aucun fichier comptage_velo_*.csv trouvé dans ${DATA_DIR}.`);
  process.exit(1);
}

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

db.exec(`
  DROP TABLE IF EXISTS comptage_velo;
  CREATE TABLE comptage_velo (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date_heure TEXT,
    id_compteur INTEGER,
    nb_passages INTEGER
  );
`);

const insert = db.prepare(
  "INSERT INTO comptage_velo (date_heure, id_compteur, nb_passages) VALUES (?, ?, ?)",
);

// Le CSV est simple (3 colonnes, aucune valeur entre guillemets) : un
// découpage par ligne/virgule suffit, pas besoin du parseur complet.
const importerFichier = db.transaction((lignes) => {
  for (const ligne of lignes) {
    const [dateHeure, idCompteur, nbPassages] = ligne.split(",");
    insert.run(dateHeure, Number(idCompteur), Number(nbPassages));
  }
});

let total = 0;
for (const fichier of fichiers) {
  const texte = readFileSync(path.join(DATA_DIR, fichier), "utf-8");
  const lignes = texte.trim().split(/\r?\n/).slice(1); // saute l'en-tête
  importerFichier(lignes);
  total += lignes.length;
  console.log(`${fichier} : ${lignes.length} lignes importées`);
}

db.exec(
  "CREATE INDEX idx_comptage_compteur_date ON comptage_velo (id_compteur, date_heure);",
);
db.close();

console.log(`Terminé : ${total} lignes dans ${DB_PATH}`);
