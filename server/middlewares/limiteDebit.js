import { journaliser } from "../services/journal.js";

/**
 * Limitation de débit par adresse IP (T6.5), et protection élémentaire contre
 * les essais de mots de passe en rafale sur `/auth`.
 *
 * Fenêtre glissante en mémoire : le serveur est mono-processus (comme la
 * connexion SQLite), une Map suffit — un magasin partagé (Redis) n'aurait de
 * sens qu'avec plusieurs instances. Les compteurs expirés sont purgés à chaque
 * appel, la Map ne grossit donc pas indéfiniment.
 *
 * L'adresse IP sert de clé en mémoire mais n'est jamais journalisée.
 */
export function limiterDebit({ maximum, fenetreMs, nom }) {
  const horodatagesParIp = new Map();

  return function middleware(req, res, next) {
    const maintenant = Date.now();
    const debutFenetre = maintenant - fenetreMs;
    const ip = req.ip ?? "inconnue";

    for (const [cle, horodatages] of horodatagesParIp) {
      const restants = horodatages.filter((t) => t > debutFenetre);
      if (restants.length === 0) horodatagesParIp.delete(cle);
      else horodatagesParIp.set(cle, restants);
    }

    const horodatages = horodatagesParIp.get(ip) ?? [];

    if (horodatages.length >= maximum) {
      const attenteS = Math.ceil((horodatages[0] + fenetreMs - maintenant) / 1000);
      journaliser("limite_debit_atteinte", { ressource: nom, attenteS });
      res.set("Retry-After", String(attenteS));
      return res.status(429).json({
        erreur: `Trop de requêtes. Réessayez dans ${attenteS} seconde(s).`,
      });
    }

    horodatagesParIp.set(ip, [...horodatages, maintenant]);
    next();
  };
}
