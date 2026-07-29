import { useCallback, useEffect, useState } from "react";
import { appelerApi } from "../lib/api.js";

/**
 * Lecture d'une ressource de l'API, avec l'état { donnees, chargement, erreur }
 * attendu par `DataState`. Remplace `useDataset` pour tout ce qui passe par
 * l'API : la ressource inclut sa query string, un changement de filtre ou de
 * page déclenche donc une nouvelle requête (T5.3).
 *
 * @param {string|null} ressource  chemin + query string, ou null pour ne rien charger
 * @param {(reponse: unknown) => unknown} transformer  facultatif
 */
export function useApi(ressource, transformer) {
  const [etat, setEtat] = useState({ donnees: null, chargement: Boolean(ressource), erreur: null });
  const [rechargements, setRechargements] = useState(0);

  /** À appeler après une écriture pour que la liste affichée reflète la base. */
  const recharger = useCallback(() => setRechargements((n) => n + 1), []);

  useEffect(() => {
    if (!ressource) {
      setEtat({ donnees: null, chargement: false, erreur: null });
      return;
    }
    let annule = false;
    // `chargement` sans effacer `donnees` : la liste précédente reste affichée
    // pendant le chargement de la page suivante, ce qui évite un saut de mise en
    // page à chaque changement de filtre.
    setEtat((precedent) => ({ ...precedent, chargement: true, erreur: null }));

    appelerApi(ressource)
      .then((reponse) => {
        if (annule) return;
        setEtat({
          donnees: transformer ? transformer(reponse) : reponse,
          chargement: false,
          erreur: null,
        });
      })
      .catch((erreur) => {
        if (annule) return;
        setEtat({ donnees: null, chargement: false, erreur });
      });

    return () => {
      annule = true;
    };
    // `transformer` est défini au niveau module dans tous les appels : seule la
    // ressource (donc les filtres) et la demande de rechargement comptent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ressource, rechargements]);

  return { ...etat, recharger };
}
