import { appelerApi } from "../lib/api.js";

/** Routes d'authentification de la dorsale (T4.1, T4.2, T4.3). */
export function inscrire(courriel, motDePasse, nom) {
  return appelerApi("auth/inscription", {
    methode: "POST",
    corps: { courriel, motDePasse, nom: nom || undefined },
  });
}

export function connecter(courriel, motDePasse) {
  return appelerApi("auth/connexion", {
    methode: "POST",
    corps: { courriel, motDePasse },
  });
}

/** Valide un jeton conservé localement et renvoie l'identité qu'il porte. */
export function identite(jeton) {
  return appelerApi("auth/moi", { jeton });
}
