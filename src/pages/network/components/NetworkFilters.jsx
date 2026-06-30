import Field from "../../../components/ui/Field.jsx";
import Checkbox from "../../../components/ui/Checkbox.jsx";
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

      <Button variant="outline" size="sm" onClick={onReset}>
        Réinitialiser
      </Button>
    </div>
  );
}
