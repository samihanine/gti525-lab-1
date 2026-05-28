const nf = new Intl.NumberFormat("fr-CA");

/** Formate un entier avec séparateurs de milliers (espace insécable fine fr-CA). */
export function formatNumber(value) {
  return nf.format(value ?? 0);
}

/** Formate une longueur en mètres vers des kilomètres (1 décimale). */
export function formatKm(meters) {
  return `${nf.format(Math.round((meters / 1000) * 10) / 10)} km`;
}
