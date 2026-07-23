import db from "./db.js";

/**
 * Modèle des utilisateurs (T4.1). Le mot de passe n'existe en base que sous
 * forme de hachage bcrypt : aucune requête ne renvoie `mot_de_passe_hash` en
 * dehors de la vérification de connexion, et le champ ne quitte jamais le
 * serveur.
 *
 * Le courriel est normalisé en minuscules avant écriture ET avant recherche :
 * la contrainte UNIQUE de SQLite est sensible à la casse, deux comptes
 * « Alice@ets.ca » et « alice@ets.ca » seraient sinon acceptés.
 */
const stmtCreer = db.prepare(`
  INSERT INTO utilisateurs (courriel, mot_de_passe_hash, nom)
  VALUES (?, ?, ?)
`);

const stmtParCourriel = db.prepare(
  "SELECT id, courriel, nom, mot_de_passe_hash FROM utilisateurs WHERE courriel = ?",
);

const stmtParId = db.prepare(
  "SELECT id, courriel, nom, cree_le FROM utilisateurs WHERE id = ?",
);

export function normaliserCourriel(courriel) {
  return courriel.trim().toLowerCase();
}

/** Crée un compte et renvoie sa version publique (sans le hachage). */
export function creer({ courriel, motDePasseHash, nom }) {
  const { lastInsertRowid } = stmtCreer.run(
    normaliserCourriel(courriel),
    motDePasseHash,
    nom ?? null,
  );
  return stmtParId.get(lastInsertRowid);
}

/** Ligne complète, hachage inclus : réservé à la vérification de connexion. */
export function trouverParCourriel(courriel) {
  return stmtParCourriel.get(normaliserCourriel(courriel));
}

export function existe(courriel) {
  return Boolean(trouverParCourriel(courriel));
}
