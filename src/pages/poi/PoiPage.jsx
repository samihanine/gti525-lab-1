import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/ui/Button.jsx";
import DataPageLayout from "../../components/layout/DataPageLayout.jsx";
import FilterPanel from "../../components/layout/FilterPanel.jsx";
import DataState from "../../components/common/DataState.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import MarkersMapModal from "../../components/common/MarkersMapModal.jsx";
import { usePoi, usePoiPourCarte } from "../../data/poi.js";
import { useTerritoires } from "../../data/territoires.js";
import { useValeurDifferee } from "../../hooks/useValeurDifferee.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import PoiTable from "./components/PoiTable.jsx";
import PoiFilters from "./components/PoiFilters.jsx";
import PoiFormModal from "./components/PoiFormModal.jsx";
import PoiDeleteModal from "./components/PoiDeleteModal.jsx";

export default function PoiPage() {
  const { data: territoires } = useTerritoires();
  const { connecte } = useAuth();

  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [arrondissement, setArrondissement] = useState("");
  const [page, setPage] = useState(1);
  const [poiCarte, setPoiCarte] = useState(null);
  // `formulaire` vaut null (fermé), "nouveau", ou le point à modifier.
  const [formulaire, setFormulaire] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);
  const [message, setMessage] = useState(null);

  // La recherche part une fois la frappe terminée : un appel par caractère
  // saturerait la limitation de débit de la dorsale.
  const recherche = useValeurDifferee(query);

  const filtres = { nom: recherche, type, arrondissement };
  const { donnees, chargement, erreur, recharger } = usePoi({ page, ...filtres });
  const carte = usePoiPourCarte({ actif: Boolean(poiCarte), ...filtres });

  // La suppression d'un point peut vider la dernière page : on recule d'une page
  // plutôt que d'afficher un tableau vide.
  useEffect(() => {
    if (donnees && page > donnees.pages) setPage(donnees.pages);
  }, [donnees, page]);

  function update(setter) {
    return (valeur) => {
      setter(valeur);
      setPage(1);
      setMessage(null);
    };
  }

  function reset() {
    setQuery("");
    setType("");
    setArrondissement("");
    setPage(1);
    setMessage(null);
  }

  /** Après une écriture : la liste est relue depuis la base, jamais devinée. */
  function apresEcriture(texte) {
    setFormulaire(null);
    setASupprimer(null);
    setMessage(texte);
    recharger();
  }

  return (
    <>
      <PageHeader
        title="Points d'intérêt"
        description="Fontaines à boire et lieux utiles aux cyclistes, par arrondissement."
      />
      <DataPageLayout
        filters={
          <FilterPanel>
            <PoiFilters
              query={query}
              onQuery={update(setQuery)}
              type={type}
              onType={update(setType)}
              types={donnees?.types ?? []}
              arrondissement={arrondissement}
              onArrondissement={update(setArrondissement)}
              territoires={territoires ?? []}
              onReset={reset}
            />
          </FilterPanel>
        }
      >
        <DataState loading={chargement && !donnees} error={erreur} label="points d'intérêt">
          {donnees && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted" role="status" aria-live="polite">
                  {donnees.total} point{donnees.total > 1 ? "s" : ""} d'intérêt
                </p>
                {connecte ? (
                  <Button size="sm" onClick={() => setFormulaire("nouveau")}>
                    Ajouter un point d'intérêt
                  </Button>
                ) : (
                  <p className="text-sm text-muted">
                    <Link to="/connexion" state={{ retour: "/points-interet" }} className="text-primary underline underline-offset-2">
                      Connectez-vous
                    </Link>{" "}
                    pour ajouter ou corriger un point.
                  </p>
                )}
              </div>

              {message && (
                <p
                  role="status"
                  className="rounded-md border border-success-bg bg-success-bg p-3 text-sm text-success-fg"
                >
                  {message}
                </p>
              )}

              {donnees.lignes.length > 0 ? (
                <>
                  <PoiTable
                    rows={donnees.lignes}
                    connecte={connecte}
                    onShowMap={setPoiCarte}
                    onEdit={setFormulaire}
                    onDelete={setASupprimer}
                  />
                  <Pagination page={page} pageCount={donnees.pages} onPage={setPage} />
                </>
              ) : (
                <p className="rounded-lg border border-border bg-surface p-6 text-muted">
                  Aucun point d'intérêt ne correspond aux filtres.
                </p>
              )}
            </div>
          )}
        </DataState>
      </DataPageLayout>

      {poiCarte && (
        <MarkersMapModal
          title="Carte des points d'intérêt"
          points={carte.donnees ?? []}
          highlightId={poiCarte.id}
          onClose={() => setPoiCarte(null)}
        />
      )}

      {formulaire && (
        <PoiFormModal
          point={formulaire === "nouveau" ? null : formulaire}
          typesAcceptes={donnees?.typesAcceptes ?? []}
          territoires={territoires ?? []}
          onClose={() => setFormulaire(null)}
          onEnregistre={() =>
            apresEcriture(
              formulaire === "nouveau"
                ? "Point d'intérêt ajouté."
                : "Point d'intérêt mis à jour.",
            )
          }
        />
      )}

      {aSupprimer && (
        <PoiDeleteModal
          point={aSupprimer}
          onClose={() => setASupprimer(null)}
          onSupprime={() => apresEcriture("Point d'intérêt supprimé.")}
        />
      )}
    </>
  );
}
