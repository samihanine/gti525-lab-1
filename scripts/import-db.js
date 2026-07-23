import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import { parseCsv } from "../src/lib/csv.js";
import { categoriser } from "../src/lib/categories.js";
import { preparerTerritoires, territoiresTraverses } from "./spatial.js";

/**
 * Construction de la base SQLite de MTL Vélo.
 *
 * Phase 2 : import des passages horaires (comptage_velo_2022.csv à 2026),
 * réimplémentation Node du script `data/import_sqlite.py` fourni avec l'énoncé.
 * Phase 3 (T1.2) : la base devient la source unique de TOUTES les données —
 * compteurs, points d'intérêt et pistes cyclables y sont importés à leur tour,
 * afin que filtrage, pagination et agrégations soient délégués à SQL et non
 * calculés en mémoire sur des collections complètes.
 *
 * Le script reste idempotent (DROP/CREATE) et insère chaque table dans une
 * transaction unique. Le rattachement des pistes aux arrondissements est
 * calculé ici, une seule fois (voir scripts/spatial.js).
 *
 * Usage : bun run db:import  (ou : node scripts/import-db.js)
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "..", "data");
const PUBLIC_DATA_DIR = path.resolve(__dirname, "..", "public", "data");
const DB_PATH = path.join(DATA_DIR, "comptage_velo.db");

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

function lireCsv(fichier) {
  return parseCsv(readFileSync(path.join(DATA_DIR, fichier), "utf-8"));
}

function lireJson(repertoire, fichier) {
  return JSON.parse(readFileSync(path.join(repertoire, fichier), "utf-8"));
}

// --- Passages horaires -------------------------------------------------------

function importerPassages() {
  const fichiers = readdirSync(DATA_DIR)
    .filter((f) => /^comptage_velo_\d{4}\.csv$/.test(f))
    .sort();

  if (fichiers.length === 0) {
    console.error(`Aucun fichier comptage_velo_*.csv trouvé dans ${DATA_DIR}.`);
    process.exit(1);
  }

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
  return total;
}

// --- Compteurs ---------------------------------------------------------------

function importerCompteurs() {
  db.exec(`
    DROP TABLE IF EXISTS compteurs;
    CREATE TABLE compteurs (
      id              INTEGER PRIMARY KEY,
      nom             TEXT NOT NULL,
      statut          TEXT,
      annee_implante  INTEGER,
      arrondissement  TEXT,
      latitude        REAL,
      longitude       REAL
    );
  `);

  const insert = db.prepare(`
    INSERT INTO compteurs (id, nom, statut, annee_implante, arrondissement, latitude, longitude)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const lignes = lireCsv("compteurs.csv");
  db.transaction(() => {
    for (const r of lignes) {
      insert.run(
        Number(r.ID),
        r.Nom,
        r.Statut || null,
        Number(r.Annee_implante) || null,
        r.Arrondissement || null,
        Number(r.Latitude),
        Number(r.Longitude),
      );
    }
  })();

  db.exec(`
    CREATE INDEX idx_compteurs_arrondissement ON compteurs (arrondissement);
    CREATE INDEX idx_compteurs_nom ON compteurs (nom);
  `);
  return lignes.length;
}

// --- Points d'intérêt --------------------------------------------------------

// Le jeu de données ouvert ne contient que des fontaines à boire ; la colonne
// « type » permet à la frontale d'en créer d'autres (T5.2) sans migration.
function importerPointsDinteret() {
  db.exec(`
    DROP TABLE IF EXISTS points_interet;
    CREATE TABLE points_interet (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      type           TEXT NOT NULL DEFAULT 'fontaine',
      nom            TEXT NOT NULL,
      arrondissement TEXT,
      intersection   TEXT,
      etat           TEXT,
      places         INTEGER,
      horaire        TEXT,
      remarque       TEXT,
      latitude       REAL NOT NULL,
      longitude      REAL NOT NULL
    );
  `);

  const insert = db.prepare(`
    INSERT INTO points_interet
      (id, type, nom, arrondissement, intersection, etat, remarque, latitude, longitude)
    VALUES (?, 'fontaine', ?, ?, ?, ?, ?, ?, ?)
  `);

  const lignes = lireCsv("poi.csv");
  db.transaction(() => {
    for (const r of lignes) {
      insert.run(
        Number(r.ID),
        r.Nom_parc_lieu || "Fontaine sans nom",
        r.Arrondissement || null,
        r.Intersection || null,
        r.Etat || null,
        r.Remarque || null,
        Number(r.Latitude),
        Number(r.Longitude),
      );
    }
  })();

  db.exec(`
    CREATE INDEX idx_poi_arrondissement ON points_interet (arrondissement);
    CREATE INDEX idx_poi_type ON points_interet (type);
  `);
  return lignes.length;
}

// --- Pistes cyclables + rattachement spatial ---------------------------------

function importerPistes() {
  db.exec(`
    DROP TABLE IF EXISTS piste_arrondissement;
    DROP TABLE IF EXISTS pistes;
    CREATE TABLE pistes (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      id_cycl    INTEGER,
      categorie  TEXT NOT NULL,
      type_voie  TEXT,
      longueur   REAL,
      saisons4   INTEGER NOT NULL DEFAULT 0,
      geometrie  TEXT NOT NULL,
      proprietes TEXT NOT NULL
    );
    CREATE TABLE piste_arrondissement (
      piste_id       INTEGER NOT NULL REFERENCES pistes (id),
      arrondissement TEXT NOT NULL,
      PRIMARY KEY (piste_id, arrondissement)
    );
  `);

  const insertPiste = db.prepare(`
    INSERT INTO pistes (id_cycl, categorie, type_voie, longueur, saisons4, geometrie, proprietes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertLien = db.prepare(
    "INSERT OR IGNORE INTO piste_arrondissement (piste_id, arrondissement) VALUES (?, ?)",
  );

  const reseau = lireJson(DATA_DIR, "reseau_cyclable.geojson");
  const territoires = preparerTerritoires(
    lireJson(PUBLIC_DATA_DIR, "territoires.geojson"),
  );

  let liens = 0;
  const importe = db.transaction(() => {
    for (const f of reseau.features) {
      // Seuls les segments couverts par l'annexe 1 sont conservés : c'est déjà
      // le périmètre affiché par la carte et les statistiques depuis la phase 2.
      const categorie = categoriser(f.properties);
      if (!categorie) continue;

      const { lastInsertRowid } = insertPiste.run(
        f.properties.ID_CYCL ?? null,
        categorie,
        f.properties.TYPE_VOIE_DESC || null,
        f.properties.LONGUEUR ?? 0,
        f.properties.SAISONS4 === "Oui" ? 1 : 0,
        JSON.stringify(f.geometry),
        JSON.stringify(f.properties),
      );

      for (const nom of territoiresTraverses(f.geometry, territoires)) {
        insertLien.run(lastInsertRowid, nom);
        liens += 1;
      }
    }
  });
  importe();

  db.exec(`
    CREATE INDEX idx_pistes_categorie ON pistes (categorie);
    CREATE INDEX idx_piste_arr_nom ON piste_arrondissement (arrondissement);
  `);

  const { total } = db.prepare("SELECT COUNT(*) AS total FROM pistes").get();
  return { total, liens };
}

// --- Utilisateurs ------------------------------------------------------------

// Seule table qui ne vient d'aucun fichier source (T4.1) : elle n'est donc
// jamais supprimée par un réimport, sinon les comptes créés disparaîtraient.
// Le mot de passe n'est stocké que sous forme de hachage bcrypt.
function creerTableUtilisateurs() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS utilisateurs (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      courriel          TEXT NOT NULL UNIQUE,
      mot_de_passe_hash TEXT NOT NULL,
      nom               TEXT,
      cree_le           TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

// --- Orchestration -----------------------------------------------------------

const passages = importerPassages();
console.log(`compteurs.csv : ${importerCompteurs()} compteurs importés`);
console.log(`poi.csv : ${importerPointsDinteret()} points d'intérêt importés`);
const pistes = importerPistes();
console.log(
  `reseau_cyclable.geojson : ${pistes.total} pistes importées, ` +
    `${pistes.liens} rattachements à un arrondissement`,
);
creerTableUtilisateurs();

db.close();
console.log(`Terminé : ${passages} passages horaires dans ${DB_PATH}`);
