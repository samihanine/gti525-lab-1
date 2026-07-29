import { useEffect, useState } from "react";

/**
 * Renvoie la valeur après un temps de calme. Utilisé pour les champs de
 * recherche : depuis que le filtrage passe par l'API (T5.3), taper « Berri »
 * enverrait cinq requêtes — une seule part une fois la frappe terminée.
 */
export function useValeurDifferee(valeur, delaiMs = 300) {
  const [differee, setDifferee] = useState(valeur);

  useEffect(() => {
    const minuteur = setTimeout(() => setDifferee(valeur), delaiMs);
    return () => clearTimeout(minuteur);
  }, [valeur, delaiMs]);

  return differee;
}
