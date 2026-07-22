import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Configuration de la dorsale (T4.4). Tous les secrets — clé de signature des
 * jetons, clé d'API du fournisseur de LLM — proviennent de variables
 * d'environnement, jamais du code ni du dépôt. `.env` est exclu de Git ;
 * `.env.example` documente les variables attendues sans aucune valeur sensible.
 *
 * Le fichier est lu par `process.loadEnvFile` (Node ≥ 20.12) : le paquet
 * `dotenv` n'a plus de raison d'être.
 */
const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FICHIER_ENV = path.join(RACINE, ".env");

if (existsSync(FICHIER_ENV)) process.loadEnvFile(FICHIER_ENV);

/**
 * Secret indispensable au démarrage : mieux vaut un refus explicite qu'un
 * serveur qui signerait ses jetons avec une valeur par défaut connue.
 */
function secretRequis(nom) {
  const valeur = process.env[nom];
  if (!valeur) {
    throw new Error(
      `Variable d'environnement ${nom} absente. Copiez .env.example vers .env ` +
        "et renseignez-la (voir README).",
    );
  }
  return valeur;
}

function entier(nom, defaut) {
  const valeur = Number(process.env[nom]);
  return Number.isInteger(valeur) && valeur > 0 ? valeur : defaut;
}

export const config = {
  port: entier("PORT", 8080),

  authentification: {
    secretJwt: secretRequis("JWT_SECRET"),
    // 24 h, comme le suggère T4.1.
    dureeJetonHeures: entier("JWT_DUREE_HEURES", 24),
    // bcrypt : 10 rounds au minimum d'après l'énoncé, 12 par défaut ici.
    coutBcrypt: entier("BCRYPT_ROUNDS", 12),
  },

  assistant: {
    // Facultative au démarrage : sans elle, l'application entière fonctionne et
    // seule la route de l'assistant répond « service indisponible ».
    cleOpenai: process.env.OPENAI_API_KEY || null,
    modele: process.env.OPENAI_MODELE || "gpt-4.1-mini",
  },
};
