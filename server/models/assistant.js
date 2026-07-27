import db from "./db.js";
import { motifLike } from "./sql.js";
import { normaliserArrondissement } from "../../src/lib/arrondissements.js";

/**
 * Accès aux données pour le Vélobot (T6.2). Chaque fonction exportée ici est
 * l'unique moyen pour l'assistant d'obtenir un chiffre : le modèle de langage ne
 * voit jamais la base, il ne reçoit que les résultats de ces requêtes SQL
 * paramétrées. C'est le mécanisme d'ancrage — un nombre absent d'ici ne peut pas
 * apparaître dans une réponse correcte.
 *
 * Les fonctions renvoient soit un résultat, soit `{ erreur }` : un « je ne
 * trouve pas ce compteur » explicite valant infiniment mieux qu'un résultat vide
 * que le modèle pourrait interpréter comme un zéro.
 */

const bornes = db
  .prepare(
    `SELECT MIN(date(date_heure)) AS debut, MAX(date(date_heure)) AS fin
       FROM comptage_velo`,
  )
  .get();

/** Période réellement couverte par les données de comptage. */
export function periodeCouverte() {
  return bornes;
}

// --- Résolution des entités nommées par l'utilisateur ------------------------

const stmtArrondissements = db.prepare(`
  SELECT arrondissement AS nom FROM compteurs WHERE arrondissement IS NOT NULL
  UNION
  SELECT arrondissement AS nom FROM piste_arrondissement
  ORDER BY nom
`);

const stmtCompteursParNom = db.prepare(
  "SELECT id, nom, arrondissement FROM compteurs WHERE nom LIKE ? ESCAPE '\\' ORDER BY nom",
);

/**
 * « Plateau », « le plateau mont-royal » → « Plateau-Mont-Royal ». En cas
 * d'ambiguïté, la liste des candidats est renvoyée pour que l'assistant demande
 * une précision au lieu de choisir au hasard.
 */
export function resoudreArrondissement(saisie) {
  const noms = stmtArrondissements.all().map((r) => r.nom);
  const cible = normaliserArrondissement(saisie);

  const exact = noms.find((nom) => normaliserArrondissement(nom) === cible);
  if (exact) return { nom: exact };

  const partiels = noms.filter((nom) => normaliserArrondissement(nom).includes(cible));
  if (partiels.length === 1) return { nom: partiels[0] };
  if (partiels.length > 1) return { candidats: partiels };

  return { erreur: `Aucun arrondissement ne correspond à « ${saisie} ».` };
}

/** Même principe pour les compteurs, dont les noms sont des intersections. */
export function resoudreCompteur(saisie) {
  const trouves = stmtCompteursParNom.all(motifLike(saisie));
  if (trouves.length === 1) return { compteur: trouves[0] };
  if (trouves.length > 1) return { candidats: trouves.map((c) => c.nom) };
  return { erreur: `Aucun compteur ne correspond à « ${saisie} ».` };
}

// --- Statistiques de passages ------------------------------------------------

const stmtPassagesGlobal = db.prepare(`
  SELECT SUM(v.nb_passages)              AS passages,
         COUNT(DISTINCT date(date_heure)) AS jours,
         COUNT(DISTINCT v.id_compteur)    AS compteurs
    FROM comptage_velo v
   WHERE v.date_heure >= :debut AND v.date_heure <= :fin
`);

const stmtPassagesCompteur = db.prepare(`
  SELECT SUM(v.nb_passages)              AS passages,
         COUNT(DISTINCT date(date_heure)) AS jours,
         1                                AS compteurs
    FROM comptage_velo v
   WHERE v.id_compteur = :idCompteur
     AND v.date_heure >= :debut AND v.date_heure <= :fin
`);

const stmtPassagesArrondissement = db.prepare(`
  SELECT SUM(v.nb_passages)              AS passages,
         COUNT(DISTINCT date(date_heure)) AS jours,
         COUNT(DISTINCT v.id_compteur)    AS compteurs
    FROM comptage_velo v
    JOIN compteurs c ON c.id = v.id_compteur
   WHERE c.arrondissement = :arrondissement
     AND v.date_heure >= :debut AND v.date_heure <= :fin
`);

function fenetre(debut, fin) {
  return { debut: `${debut} 00:00:00`, fin: `${fin} 23:59:59` };
}

/**
 * Total des passages sur une période, éventuellement restreint à un compteur ou
 * à un arrondissement. `portee` décrit ce qui a réellement été mesuré : c'est
 * cette information que l'assistant doit reprendre dans sa réponse.
 */
export function statistiquesPassages({ debut, fin, compteur, arrondissement }) {
  const periode = fenetre(debut, fin);

  let ligne;
  let portee;

  if (compteur) {
    const resolu = resoudreCompteur(compteur);
    if (!resolu.compteur) return resolu;
    ligne = stmtPassagesCompteur.get({ ...periode, idCompteur: resolu.compteur.id });
    portee = { type: "compteur", nom: resolu.compteur.nom };
  } else if (arrondissement) {
    const resolu = resoudreArrondissement(arrondissement);
    if (!resolu.nom) return resolu;
    ligne = stmtPassagesArrondissement.get({ ...periode, arrondissement: resolu.nom });
    portee = { type: "arrondissement", nom: resolu.nom };
  } else {
    ligne = stmtPassagesGlobal.get(periode);
    portee = { type: "reseau", nom: "ensemble des compteurs de Montréal" };
  }

  if (!ligne.passages) {
    return {
      erreur:
        `Aucun passage enregistré pour cette période (${debut} au ${fin}). ` +
        `Les données couvrent du ${bornes.debut} au ${bornes.fin}.`,
    };
  }

  return {
    portee,
    periode: { debut, fin },
    passages: ligne.passages,
    joursAvecDonnees: ligne.jours,
    compteursConcernes: ligne.compteurs,
    moyenneParJour: Math.round(ligne.passages / ligne.jours),
  };
}

/** Comparaison de deux périodes sur la même portée (T6.3). */
export function comparerPeriodes({ periode1, periode2, compteur, arrondissement }) {
  const a = statistiquesPassages({ ...periode1, compteur, arrondissement });
  if (a.erreur || a.candidats) return a;
  const b = statistiquesPassages({ ...periode2, compteur, arrondissement });
  if (b.erreur || b.candidats) return b;

  return {
    portee: a.portee,
    periodes: [a, b],
    // Variation de la moyenne journalière : comparer des totaux sur des périodes
    // de longueurs différentes n'aurait aucun sens.
    variationMoyenneJournaliereEnPourcent:
      Math.round(((b.moyenneParJour - a.moyenneParJour) / a.moyenneParJour) * 1000) / 10,
  };
}

// --- Compteurs les plus achalandés ------------------------------------------

const stmtClassementCompteurs = db.prepare(`
  SELECT c.nom                AS nom,
         c.arrondissement     AS arrondissement,
         SUM(v.nb_passages)   AS passages
    FROM comptage_velo v
    JOIN compteurs c ON c.id = v.id_compteur
   WHERE v.date_heure >= :debut AND v.date_heure <= :fin
     AND (:arrondissement IS NULL OR c.arrondissement = :arrondissement)
   GROUP BY c.id
   ORDER BY passages DESC
   LIMIT :limite
`);

/**
 * Compteurs les plus fréquentés sur une période. Le réseau n'est pas instrumenté
 * piste par piste : la réponse doit parler de compteurs, jamais « de la piste la
 * plus achalandée » — cette nuance est rappelée à l'assistant dans son prompt.
 */
export function compteursLesPlusAchalandes({ debut, fin, arrondissement, limite = 3 }) {
  let nomArrondissement = null;
  if (arrondissement) {
    const resolu = resoudreArrondissement(arrondissement);
    if (!resolu.nom) return resolu;
    nomArrondissement = resolu.nom;
  }

  const classement = stmtClassementCompteurs.all({
    ...fenetre(debut, fin),
    arrondissement: nomArrondissement,
    limite: Math.min(Math.max(limite, 1), 10),
  });

  if (classement.length === 0) {
    return {
      erreur:
        `Aucun passage enregistré du ${debut} au ${fin}` +
        `${nomArrondissement ? ` dans ${nomArrondissement}` : ""}.`,
    };
  }

  return { periode: { debut, fin }, arrondissement: nomArrondissement, classement };
}

// --- Réseau cyclable d'un arrondissement ------------------------------------

const stmtReseauParCategorie = db.prepare(`
  SELECT p.categorie          AS categorie,
         COUNT(*)             AS segments,
         SUM(p.longueur)      AS longueurM
    FROM pistes p
    JOIN piste_arrondissement a ON a.piste_id = p.id
   WHERE a.arrondissement = ?
   GROUP BY p.categorie
   ORDER BY longueurM DESC
`);

const LIBELLES_CATEGORIES = {
  rev: "REV (Réseau express vélo)",
  partagee: "voie partagée",
  protegee: "voie protégée",
  sentier: "sentier polyvalent",
};

/** Longueur et nombre de segments cyclables d'un arrondissement, par catégorie. */
export function reseauDeLArrondissement({ arrondissement }) {
  const resolu = resoudreArrondissement(arrondissement);
  if (!resolu.nom) return resolu;

  const lignes = stmtReseauParCategorie.all(resolu.nom);
  if (lignes.length === 0) {
    return { erreur: `Aucune piste cyclable répertoriée dans ${resolu.nom}.` };
  }

  const total = lignes.reduce(
    (cumul, l) => ({
      segments: cumul.segments + l.segments,
      longueurKm: cumul.longueurKm + l.longueurM / 1000,
    }),
    { segments: 0, longueurKm: 0 },
  );

  return {
    arrondissement: resolu.nom,
    segments: total.segments,
    longueurKm: Math.round(total.longueurKm * 10) / 10,
    parCategorie: lignes.map((l) => ({
      categorie: LIBELLES_CATEGORIES[l.categorie] ?? l.categorie,
      segments: l.segments,
      longueurKm: Math.round((l.longueurM / 1000) * 10) / 10,
    })),
  };
}

// --- Points d'intérêt par proximité ------------------------------------------

// Distance orthodromique (formule de haversine) calculée par SQLite : les
// fonctions mathématiques sont compilées dans SQLite ≥ 3.35, inutile de trier en
// JavaScript après avoir chargé les 848 points.
const stmtPoiProches = db.prepare(`
  SELECT nom, type, arrondissement, intersection, etat, latitude, longitude,
         6371000 * 2 * asin(sqrt(
           power(sin(radians(latitude - :lat) / 2), 2) +
           cos(radians(:lat)) * cos(radians(latitude)) *
           power(sin(radians(longitude - :lng) / 2), 2)
         )) AS distanceM
    FROM points_interet
   WHERE (:type IS NULL OR type = :type)
   ORDER BY distanceM
   LIMIT :limite
`);

const stmtPoiParArrondissement = db.prepare(`
  SELECT nom, type, arrondissement, intersection, etat
    FROM points_interet
   WHERE arrondissement = :arrondissement
     AND (:type IS NULL OR type = :type)
   ORDER BY nom
   LIMIT :limite
`);

/** Cherche un point de référence : un compteur ou un point d'intérêt nommé. */
function resoudreLieu(lieu) {
  const compteur = stmtCompteursParNom.all(motifLike(lieu));
  if (compteur.length > 0) {
    const { id } = compteur[0];
    const coord = db
      .prepare("SELECT nom, latitude, longitude FROM compteurs WHERE id = ?")
      .get(id);
    return { reference: { ...coord, source: "compteur" } };
  }

  const point = db
    .prepare(
      `SELECT nom, latitude, longitude FROM points_interet
        WHERE nom LIKE ? ESCAPE '\\' ORDER BY nom LIMIT 1`,
    )
    .get(motifLike(lieu));
  if (point) return { reference: { ...point, source: "point d'intérêt" } };

  return {
    erreur:
      `Le lieu « ${lieu} » n'est pas repérable dans les données : ` +
      "seuls les compteurs et les points d'intérêt nommés servent de référence.",
  };
}

/**
 * Points d'intérêt les plus proches d'un lieu nommé, ou liste de ceux d'un
 * arrondissement. La distance est calculée sur les coordonnées réelles, jamais
 * estimée.
 */
export function pointsInteretProches({ lieu, arrondissement, type, limite = 5 }) {
  const plafond = Math.min(Math.max(limite, 1), 10);

  if (lieu) {
    const resolu = resoudreLieu(lieu);
    if (!resolu.reference) return resolu;
    const { latitude, longitude } = resolu.reference;
    const proches = stmtPoiProches.all({
      lat: latitude,
      lng: longitude,
      type: type ?? null,
      limite: plafond,
    });
    return {
      reference: resolu.reference,
      pointsInteret: proches.map((p) => ({
        ...p,
        distanceM: Math.round(p.distanceM),
      })),
    };
  }

  if (arrondissement) {
    const resolu = resoudreArrondissement(arrondissement);
    if (!resolu.nom) return resolu;
    const points = stmtPoiParArrondissement.all({
      arrondissement: resolu.nom,
      type: type ?? null,
      limite: plafond,
    });
    if (points.length === 0) {
      return { erreur: `Aucun point d'intérêt répertorié dans ${resolu.nom}.` };
    }
    return { arrondissement: resolu.nom, pointsInteret: points };
  }

  return { erreur: "Précisez un lieu de référence ou un arrondissement." };
}
