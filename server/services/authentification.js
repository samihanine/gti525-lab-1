import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { config } from "../config.js";

/**
 * Service d'authentification (T4.2, T4.3) : hachage des mots de passe et
 * émission / vérification des jetons. Isolé des contrôleurs pour que la partie
 * sensible du code tienne dans un seul fichier relisible.
 *
 * - bcrypt avec sel automatique, coût configurable (12 par défaut, l'énoncé
 *   exige au moins 10). Aucun mot de passe en clair n'est stocké ni journalisé.
 * - JWT signé en HS256 avec le secret d'environnement, durée de vie limitée.
 *   La vérification contrôle la SIGNATURE et l'expiration (`jwt.verify`), pas
 *   un simple décodage du contenu.
 */
const { secretJwt, dureeJetonHeures, coutBcrypt } = config.authentification;

export function hacherMotDePasse(motDePasse) {
  return bcrypt.hash(motDePasse, coutBcrypt);
}

export function verifierMotDePasse(motDePasse, hash) {
  return bcrypt.compare(motDePasse, hash);
}

/** Jeton porteur de l'identité de l'utilisateur, valable `dureeJetonHeures`. */
export function emettreJeton(utilisateur) {
  return jwt.sign({ sub: utilisateur.id, courriel: utilisateur.courriel }, secretJwt, {
    algorithm: "HS256",
    expiresIn: `${dureeJetonHeures}h`,
  });
}

/**
 * Vérifie un jeton et renvoie l'identité qu'il porte, ou `null` si la signature
 * est invalide, l'algorithme inattendu ou le jeton expiré. L'algorithme est
 * imposé explicitement : accepter celui annoncé dans l'en-tête du jeton
 * permettrait l'attaque « alg: none ».
 */
export function verifierJeton(jeton) {
  try {
    const charge = jwt.verify(jeton, secretJwt, { algorithms: ["HS256"] });
    return { id: charge.sub, courriel: charge.courriel };
  } catch {
    return null;
  }
}

/** Durée de vie annoncée à la frontale, en secondes. */
export const dureeJetonSecondes = dureeJetonHeures * 3600;
