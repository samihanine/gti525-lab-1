import { useEffect, useState } from "react";

/**
 * Charge un fichier (CSV ou JSON) depuis /public et le transforme.
 * Expose un état { data, loading, error } avec gestion d'erreur (C3).
 *
 * @param {string} path  chemin relatif sous public/ (ex. "data/compteurs.csv")
 * @param {(raw: string) => any} transform  parse + mappe le texte brut
 */
export function useDataset(path, transform) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ data: null, loading: true, error: null });

    fetch(`${import.meta.env.BASE_URL}${path}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Échec du chargement de ${path} (${res.status})`);
        return res.text();
      })
      .then((text) => {
        if (cancelled) return;
        setState({ data: transform(text), loading: false, error: null });
      })
      .catch((error) => {
        if (cancelled) return;
        setState({ data: null, loading: false, error });
      });

    return () => {
      cancelled = true;
    };
    // transform est stable (défini au niveau module) → on ne suit que le chemin
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  return state;
}
