import { z } from "zod";

/**
 * Validation des dates de l'API. L'énoncé de la phase 3 fixe le format
 * YYYY-MM-DD (la phase 2 utilisait YYYYMMDD) : c'est aussi celui des champs
 * `<input type="date">` de la frontale, donc plus aucune conversion de part et
 * d'autre.
 */

/** 2024-02-31 doit être refusée : `Date` la convertirait silencieusement. */
function estUneDate(iso) {
  const date = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === iso;
}

/** Schéma d'un paramètre de date, avec des messages nommant le paramètre. */
export function champDate(nom) {
  return z
    .string({ error: `Le paramètre ${nom} est requis.` })
    .regex(/^\d{4}-\d{2}-\d{2}$/, `${nom} doit être au format YYYY-MM-DD.`)
    .refine(estUneDate, `${nom} n'est pas une date valide.`);
}

/** Vérifie l'ordre de deux bornes déjà validées séparément. */
export function bornesOrdonnees(debut, fin) {
  return !debut || !fin || debut <= fin;
}
