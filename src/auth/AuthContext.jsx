import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { connecter, identite, inscrire } from "../data/auth.js";

/**
 * État de connexion partagé par toute l'interface (T5.1) : la barre de
 * navigation et les boutons d'écriture s'y abonnent.
 *
 * Le jeton est conservé dans `localStorage` pour survivre à un rechargement.
 * Compromis assumé : un cookie `HttpOnly` serait mieux protégé d'un script
 * injecté, mais l'énoncé demande un jeton porteur envoyé en en-tête
 * `Authorization`, que le navigateur n'ajoute pas seul. Au démarrage, le jeton
 * est revalidé par `/auth/moi` : un jeton expiré ou trafiqué est effacé plutôt
 * que d'afficher une session qui n'existe plus côté serveur.
 */
const CLE_STOCKAGE = "mtlvelo.jeton";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [jeton, setJeton] = useState(() => localStorage.getItem(CLE_STOCKAGE));
  const [utilisateur, setUtilisateur] = useState(null);
  const [verification, setVerification] = useState(Boolean(jeton));

  useEffect(() => {
    if (!jeton) {
      setUtilisateur(null);
      return;
    }
    let annule = false;
    setVerification(true);
    identite(jeton)
      .then((reponse) => {
        if (!annule) setUtilisateur(reponse.utilisateur);
      })
      .catch(() => {
        if (annule) return;
        localStorage.removeItem(CLE_STOCKAGE);
        setJeton(null);
        setUtilisateur(null);
      })
      .finally(() => {
        if (!annule) setVerification(false);
      });
    return () => {
      annule = true;
    };
  }, [jeton]);

  const ouvrirSession = useCallback((reponse) => {
    localStorage.setItem(CLE_STOCKAGE, reponse.jeton);
    setUtilisateur(reponse.utilisateur);
    setJeton(reponse.jeton);
  }, []);

  const seConnecter = useCallback(
    async (courriel, motDePasse) => ouvrirSession(await connecter(courriel, motDePasse)),
    [ouvrirSession],
  );

  const sInscrire = useCallback(
    async (courriel, motDePasse, nom) => ouvrirSession(await inscrire(courriel, motDePasse, nom)),
    [ouvrirSession],
  );

  const seDeconnecter = useCallback(() => {
    localStorage.removeItem(CLE_STOCKAGE);
    setJeton(null);
    setUtilisateur(null);
  }, []);

  const valeur = useMemo(
    () => ({
      jeton,
      utilisateur,
      connecte: Boolean(jeton && utilisateur),
      verification,
      seConnecter,
      sInscrire,
      seDeconnecter,
    }),
    [jeton, utilisateur, verification, seConnecter, sInscrire, seDeconnecter],
  );

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexte = useContext(AuthContext);
  if (!contexte) throw new Error("useAuth doit être utilisé dans un AuthProvider.");
  return contexte;
}
