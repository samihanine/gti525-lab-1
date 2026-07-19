/**
 * Petits utilitaires partagés par les modèles pour composer des requêtes
 * filtrées sans jamais concaténer de valeur utilisateur (pénalité P8) : seuls
 * des fragments SQL constants — écrits dans le code — sont assemblés, les
 * valeurs passent exclusivement par des paramètres nommés.
 */

/** `WHERE a AND b` à partir de fragments constants, ou chaîne vide. */
export function clauseWhere(conditions) {
  return conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
}

/**
 * Motif de recherche « contient » pour LIKE. Les caractères spéciaux de LIKE
 * (`%`, `_`) et l'échappement lui-même sont neutralisés : une recherche sur
 * « 100 % » ne doit pas se transformer en joker.
 * À utiliser avec la clause `LIKE :motif ESCAPE '\'`.
 */
export function motifLike(valeur) {
  const echappe = valeur.replace(/[\\%_]/g, (c) => `\\${c}`);
  return `%${echappe}%`;
}
