import { verifierJeton } from "../services/authentification.js";

/**
 * Middleware de protection des routes d'écriture (T4.3). Exige un en-tête
 * `Authorization: Bearer <jeton>` et vérifie la SIGNATURE du jeton — pas
 * seulement son contenu décodé, qui est simplement du base64url et donc
 * falsifiable par n'importe qui.
 *
 * Toute requête sans jeton, avec un schéma d'autorisation inattendu, un jeton
 * mal signé ou expiré reçoit 401 avec l'en-tête `WWW-Authenticate` (le code de
 * statut correct pour « non authentifié », 403 signifiant « authentifié mais
 * non autorisé »).
 */
function refuser(res, message) {
  // Le domaine reste en ASCII : les en-têtes HTTP ne transportent pas d'accents.
  res.set("WWW-Authenticate", 'Bearer realm="MTL Velo"');
  res.status(401).json({ erreur: message });
}

export function exigerJeton(req, res, next) {
  const [schema, jeton] = (req.get("authorization") ?? "").split(" ");

  if (!jeton || schema?.toLowerCase() !== "bearer") {
    return refuser(res, "Jeton requis : en-tête Authorization: Bearer <jeton>.");
  }

  const utilisateur = verifierJeton(jeton);
  if (!utilisateur) {
    return refuser(res, "Jeton invalide ou expiré.");
  }

  // L'identité vérifiée est mise à disposition des contrôleurs en aval.
  req.utilisateur = utilisateur;
  next();
}
