/**
 * Client de l'API dorsale. Un seul endroit sait construire l'URL de base,
 * transporter le jeton et interpréter le format d'erreur `{ erreur }` du
 * serveur : les modules de `src/data` n'ont plus qu'à décrire leur ressource.
 */
const BASE = `${import.meta.env.BASE_URL}gti525/v1/`;

/**
 * Construit une query string en écartant les paramètres vides : un filtre non
 * renseigné ne doit pas partir sous la forme `?nom=`, que la validation Zod de
 * la dorsale refuserait (chaîne vide).
 */
export function chaineRequete(parametres) {
  const utiles = Object.entries(parametres).filter(
    ([, valeur]) => valeur !== undefined && valeur !== null && valeur !== "",
  );
  return new URLSearchParams(utiles).toString();
}

/** Erreur portant le statut HTTP, pour que l'appelant distingue 401, 404, 429… */
export class ErreurApi extends Error {
  constructor(message, statut) {
    super(message);
    this.name = "ErreurApi";
    this.statut = statut;
  }
}

/**
 * @param {string} ressource  chemin sous /gti525/v1 (ex. "pointsdinteret/12")
 * @param {{methode?: string, corps?: unknown, jeton?: string|null}} options
 */
export async function appelerApi(ressource, { methode = "GET", corps, jeton } = {}) {
  const entetes = {};
  if (corps !== undefined) entetes["Content-Type"] = "application/json";
  if (jeton) entetes.Authorization = `Bearer ${jeton}`;

  let reponse;
  try {
    reponse = await fetch(`${BASE}${ressource}`, {
      method: methode,
      headers: entetes,
      body: corps === undefined ? undefined : JSON.stringify(corps),
    });
  } catch {
    // Panne réseau : `fetch` ne rejette pas pour un statut d'erreur, seulement
    // quand la requête n'a pas abouti — le message doit donc être différent.
    throw new ErreurApi("Serveur injoignable. Vérifiez votre connexion.", 0);
  }

  // 204 (suppression réussie) : pas de corps à lire.
  if (reponse.status === 204) return null;

  const corpsRecu = await reponse.json().catch(() => null);
  if (!reponse.ok) {
    throw new ErreurApi(
      corpsRecu?.erreur ?? `La requête a échoué (${reponse.status}).`,
      reponse.status,
    );
  }
  return corpsRecu;
}
