/**
 * Rattachement spatial hors ligne : pour chaque polyligne du réseau cyclable,
 * déterminer les arrondissements qu'elle traverse à partir des polygones de
 * `public/data/territoires.geojson`.
 *
 * SQLite n'offre pas de type géospatial : la jointure est donc calculée UNE
 * FOIS à l'import (comme l'enrichissement des compteurs de la phase 1) et
 * matérialisée dans la table `piste_arrondissement`. La requête « pistes
 * populaires » (T3.2) redevient alors du SQL paramétré ordinaire.
 *
 * Algorithme : point dans polygone par lancer de rayon (règle pair-impair),
 * avec deux accélérations — boîte englobante par territoire, et mémorisation du
 * dernier territoire trouvé (les sommets consécutifs d'un segment sont
 * quasiment toujours dans le même arrondissement).
 */

/** Boîte englobante [minLng, minLat, maxLng, maxLat] d'un anneau de coordonnées. */
function boiteEnglobante(anneaux) {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  for (const anneau of anneaux) {
    for (const [lng, lat] of anneau) {
      if (lng < minLng) minLng = lng;
      if (lat < minLat) minLat = lat;
      if (lng > maxLng) maxLng = lng;
      if (lat > maxLat) maxLat = lat;
    }
  }
  return [minLng, minLat, maxLng, maxLat];
}

/**
 * Prépare les territoires pour l'interrogation : un objet par arrondissement
 * ou ville liée, avec ses polygones (anneau extérieur + trous) et sa boîte.
 */
export function preparerTerritoires(geojson) {
  return geojson.features.map((f) => {
    // Un MultiPolygon est une liste de polygones, chacun étant une liste
    // d'anneaux dont le premier est l'extérieur et les suivants des trous.
    const polygones =
      f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates];
    return {
      nom: f.properties.NOM,
      polygones,
      boite: boiteEnglobante(polygones.flat()),
    };
  });
}

/** Le point est-il dans la boîte englobante du territoire ? (pré-filtre). */
function dansLaBoite([lng, lat], [minLng, minLat, maxLng, maxLat]) {
  return lng >= minLng && lng <= maxLng && lat >= minLat && lat <= maxLat;
}

/** Lancer de rayon horizontal : nombre impair d'intersections = intérieur. */
function dansAnneau([lng, lat], anneau) {
  let dedans = false;
  for (let i = 0, j = anneau.length - 1; i < anneau.length; j = i++) {
    const [xi, yi] = anneau[i];
    const [xj, yj] = anneau[j];
    const traverse = yi > lat !== yj > lat;
    if (traverse && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) dedans = !dedans;
  }
  return dedans;
}

/** Dans l'anneau extérieur d'un des polygones, et dans aucun de ses trous. */
function dansTerritoire(point, territoire) {
  if (!dansLaBoite(point, territoire.boite)) return false;
  for (const polygone of territoire.polygones) {
    const [exterieur, ...trous] = polygone;
    if (!dansAnneau(point, exterieur)) continue;
    if (trous.some((trou) => dansAnneau(point, trou))) continue;
    return true;
  }
  return false;
}

/** Aplatit une géométrie LineString / MultiLineString en une liste de sommets. */
function sommets(geometrie) {
  return geometrie.type === "MultiLineString"
    ? geometrie.coordinates.flat()
    : geometrie.coordinates;
}

/**
 * Noms des territoires traversés par une géométrie linéaire. Un segment qui
 * longe une limite d'arrondissement en renvoie donc plusieurs — c'est bien le
 * sens de « pistes traversant ces arrondissements » (T3.2).
 */
export function territoiresTraverses(geometrie, territoires) {
  const trouves = new Set();
  let dernier = null;
  for (const point of sommets(geometrie)) {
    if (dernier && dansTerritoire(point, dernier)) continue;
    dernier = territoires.find((t) => dansTerritoire(point, t)) ?? null;
    if (dernier) trouves.add(dernier.nom);
  }
  return [...trouves];
}
