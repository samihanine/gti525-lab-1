import Field from "../../../components/ui/Field.jsx";
import Checkbox from "../../../components/ui/Checkbox.jsx";
import Input from "../../../components/ui/Input.jsx";
import Button from "../../../components/ui/Button.jsx";
import ArrondissementSelect from "../../../components/common/ArrondissementSelect.jsx";
import ArrondissementMap from "../../../components/common/ArrondissementMap.jsx";
import { CATEGORIE_IDS, CATEGORIES } from "../../../lib/categories.js";

/**
 * Filtres du réseau (T1.5) : cases à cocher sur les 4 catégories de l'annexe
 * (les mêmes que la légende et les couleurs de la carte), boutons
 * d'accessibilité 4 saisons et arrondissement.
 */
export default function NetworkFilters({
  selectedCategories,
  onToggleCategorie,
  saison,
  onSaison,
  arrondissement,
  onArrondissement,
  territoires,
  debut,
  fin,
  onDebut,
  onFin,
  periodeIncomplete,
  onReset,
}) {
  return (
    <div className="flex flex-col gap-5">
      <Field label="Types de voie">
        <div className="flex flex-col gap-2">
          {CATEGORIE_IDS.map((id) => (
            <Checkbox
              key={id}
              id={`categorie-${id}`}
              label={
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: CATEGORIES[id].couleur }}
                  />
                  {CATEGORIES[id].label}
                </span>
              }
              checked={selectedCategories.has(id)}
              onChange={() => onToggleCategorie(id)}
            />
          ))}
        </div>
      </Field>

      <Field label="Accessibilité 4 saisons">
        <div
          role="group"
          aria-label="Accessibilité 4 saisons"
          className="grid grid-cols-2 gap-2"
        >
          <Button
            variant={saison === "" ? "primary" : "outline"}
            size="sm"
            aria-pressed={saison === ""}
            onClick={() => onSaison("")}
          >
            Toutes
          </Button>
          <Button
            variant={saison === "4" ? "primary" : "outline"}
            size="sm"
            aria-pressed={saison === "4"}
            onClick={() => onSaison("4")}
          >
            4 saisons
          </Button>
        </div>
      </Field>

      <Field label="Arrondissement" htmlFor="reseau-arrondissement">
        <div className="flex flex-col gap-2">
          <ArrondissementSelect
            id="reseau-arrondissement"
            value={arrondissement}
            onChange={onArrondissement}
            territoires={territoires}
          />
          <ArrondissementMap value={arrondissement} onChange={onArrondissement} />
        </div>
      </Field>

      {/* T5.4 : dès que les deux dates sont renseignées, la carte ne montre plus
          que les pistes des arrondissements les plus fréquentés sur la période. */}
      <Field label="Pistes populaires sur une période">
        <div className="flex flex-col gap-2">
          <label htmlFor="reseau-debut" className="text-sm text-muted">
            Du
          </label>
          <Input
            id="reseau-debut"
            type="date"
            value={debut}
            max={fin || undefined}
            onChange={(e) => onDebut(e.target.value)}
          />
          <label htmlFor="reseau-fin" className="text-sm text-muted">
            Au
          </label>
          <Input
            id="reseau-fin"
            type="date"
            value={fin}
            min={debut || undefined}
            onChange={(e) => onFin(e.target.value)}
          />
          <p className="text-xs text-muted">
            {periodeIncomplete
              ? "Renseignez les deux dates pour afficher les pistes populaires."
              : "Laissez vide pour afficher tout le réseau."}
          </p>
        </div>
      </Field>

      <Button variant="outline" size="sm" onClick={onReset}>
        Réinitialiser
      </Button>
    </div>
  );
}
