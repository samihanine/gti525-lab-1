import { z } from "zod";
import * as utilisateurs from "../models/utilisateurs.js";
import { journaliser } from "../services/journal.js";
import {
  dureeJetonSecondes,
  emettreJeton,
  hacherMotDePasse,
  verifierMotDePasse,
} from "../services/authentification.js";

/**
 * Contrôleurs d'authentification locale (T4.1). Les réponses ne contiennent
 * jamais le mot de passe ni son hachage, et les messages d'erreur ne révèlent
 * pas si un courriel existe déjà en base lors d'une connexion.
 */
const MOT_DE_PASSE_MIN = 8;

const inscriptionSchema = z.object({
  courriel: z
    .string({ error: "Le courriel est requis." })
    .trim()
    .email("Le courriel n'est pas valide."),
  motDePasse: z
    .string({ error: "Le mot de passe est requis." })
    .min(MOT_DE_PASSE_MIN, `Le mot de passe doit contenir au moins ${MOT_DE_PASSE_MIN} caractères.`)
    .max(200, "Le mot de passe est trop long."),
  nom: z.string().trim().min(1).max(120).optional(),
});

const connexionSchema = z.object({
  courriel: z.string({ error: "Le courriel est requis." }).trim().min(1),
  motDePasse: z.string({ error: "Le mot de passe est requis." }).min(1),
});

/** Valide le corps de la requête ou répond 400 { erreur }. */
function validerCorps(schema, req, res) {
  const resultat = schema.safeParse(req.body ?? {});
  if (resultat.success) return resultat.data;
  res.status(400).json({ erreur: resultat.error.issues.map((i) => i.message).join(" ") });
  return null;
}

function reponseSession(utilisateur, jeton) {
  return {
    jeton,
    expireDansSecondes: dureeJetonSecondes,
    utilisateur: { id: utilisateur.id, courriel: utilisateur.courriel, nom: utilisateur.nom },
  };
}

export async function inscription(req, res) {
  const donnees = validerCorps(inscriptionSchema, req, res);
  if (!donnees) return;

  if (utilisateurs.existe(donnees.courriel)) {
    journaliser("inscription", { succes: false, raison: "courriel_existant" });
    return res.status(409).json({ erreur: "Ce courriel est déjà utilisé." });
  }

  const utilisateur = utilisateurs.creer({
    courriel: donnees.courriel,
    motDePasseHash: await hacherMotDePasse(donnees.motDePasse),
    nom: donnees.nom,
  });

  // Le journal ne retient que l'issue et l'identifiant technique du compte :
  // ni courriel, ni mot de passe, ni jeton.
  journaliser("inscription", { succes: true, utilisateurId: utilisateur.id });
  res.status(201).json(reponseSession(utilisateur, emettreJeton(utilisateur)));
}

export async function connexion(req, res) {
  const donnees = validerCorps(connexionSchema, req, res);
  if (!donnees) return;

  const utilisateur = utilisateurs.trouverParCourriel(donnees.courriel);

  // Un seul message pour « courriel inconnu » et « mot de passe erroné » : la
  // distinction permettrait d'énumérer les comptes existants.
  const valide =
    utilisateur !== undefined &&
    (await verifierMotDePasse(donnees.motDePasse, utilisateur.mot_de_passe_hash));

  if (!valide) {
    journaliser("connexion", { succes: false });
    return res.status(401).json({ erreur: "Courriel ou mot de passe incorrect." });
  }

  journaliser("connexion", { succes: true, utilisateurId: utilisateur.id });
  res.json(reponseSession(utilisateur, emettreJeton(utilisateur)));
}

/**
 * GET /auth/moi — route protégée qui renvoie l'identité portée par le jeton.
 * Elle permet à la frontale de valider au démarrage un jeton conservé du
 * précédent passage, plutôt que de faire confiance à son contenu décodé.
 */
export function moi(req, res) {
  res.json({ utilisateur: req.utilisateur });
}
