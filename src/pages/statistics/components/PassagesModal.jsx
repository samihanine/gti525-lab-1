import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import Modal from "../../../components/ui/Modal.jsx";
import Field from "../../../components/ui/Field.jsx";
import Input from "../../../components/ui/Input.jsx";
import { formatNumber } from "../../../lib/format.js";

// Chart.js v4 est modulaire : sans cet enregistrement explicite, le graphique
// lève « "category" is not a registered scale » à l'exécution.
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

// Période préremplie (données disponibles pour la plupart des compteurs),
// librement modifiable ; bornes du jeu de données 2022-2026.
const DEBUT_DEFAUT = "2024-06-01";
const FIN_DEFAUT = "2024-06-30";
const DATE_MIN = "2022-01-01";
const DATE_MAX = "2026-12-31";

/**
 * Modale « Passages » (T2.2) : choix d'une période puis graphique du nombre
 * de passages à l'échelle journalière, alimenté par l'API
 * GET /gti525/v1/compteurs/:id/passages?debut=YYYY-MM-DD&fin=YYYY-MM-DD.
 */
export default function PassagesModal({ compteur, onClose }) {
  const [debut, setDebut] = useState(DEBUT_DEFAUT);
  const [fin, setFin] = useState(FIN_DEFAUT);
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const periodeValide = debut && fin && debut <= fin;

  useEffect(() => {
    if (!periodeValide) return undefined;
    let cancelled = false;
    setState({ data: null, loading: true, error: null });

    // L'API attend le format YYYY-MM-DD de l'énoncé, celui des champs date.
    fetch(`/gti525/v1/compteurs/${compteur.id}/passages?debut=${debut}&fin=${fin}`)
      .then(async (res) => {
        const corps = await res.json();
        if (!res.ok) throw new Error(corps.erreur || `Erreur ${res.status}`);
        return corps;
      })
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ data: null, loading: false, error });
      });

    return () => {
      cancelled = true;
    };
  }, [compteur.id, debut, fin, periodeValide]);

  const total = state.data?.reduce((somme, d) => somme + d.nb_passages, 0) ?? 0;

  return (
    <Modal
      open
      onClose={onClose}
      title={`Passages — ${compteur.nom}`}
      className="max-w-3xl"
    >
      <div className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Date de début" htmlFor="passages-debut">
            <Input
              id="passages-debut"
              type="date"
              value={debut}
              min={DATE_MIN}
              max={DATE_MAX}
              onChange={(e) => setDebut(e.target.value)}
            />
          </Field>
          <Field label="Date de fin" htmlFor="passages-fin">
            <Input
              id="passages-fin"
              type="date"
              value={fin}
              min={DATE_MIN}
              max={DATE_MAX}
              onChange={(e) => setFin(e.target.value)}
            />
          </Field>
        </div>

        {!periodeValide && (
          <p className="rounded-lg border border-warning-bg bg-warning-bg p-4 text-sm text-warning-fg">
            Choisissez une période valide (la date de début doit précéder la
            date de fin).
          </p>
        )}

        {periodeValide && state.loading && (
          <p role="status" aria-live="polite" className="rounded-lg border border-border bg-background p-4 text-sm text-muted">
            Chargement des passages…
          </p>
        )}

        {periodeValide && state.error && (
          <p role="alert" className="rounded-lg border border-warning-bg bg-warning-bg p-4 text-sm text-warning-fg">
            Impossible de charger les passages : {state.error.message}
          </p>
        )}

        {periodeValide && state.data && state.data.length === 0 && (
          <p className="rounded-lg border border-border bg-background p-4 text-sm text-muted">
            Aucun passage enregistré pour ce compteur sur la période choisie.
          </p>
        )}

        {periodeValide && state.data && state.data.length > 0 && (
          <>
            <p className="text-sm text-muted" role="status" aria-live="polite">
              <strong className="text-foreground">{formatNumber(total)}</strong>{" "}
              passages sur {state.data.length} jour{state.data.length > 1 ? "s" : ""}
            </p>
            <Bar
              aria-label={`Passages quotidiens du compteur ${compteur.nom}`}
              data={{
                labels: state.data.map((d) => d.date),
                datasets: [
                  {
                    label: "Passages par jour",
                    data: state.data.map((d) => d.nb_passages),
                    backgroundColor: "#15653f",
                  },
                ],
              }}
              options={{
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                  y: { beginAtZero: true, ticks: { precision: 0 } },
                  x: { ticks: { maxTicksLimit: 15 } },
                },
              }}
            />
          </>
        )}
      </div>
    </Modal>
  );
}
