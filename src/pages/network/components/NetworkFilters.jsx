import Field from "../../../components/ui/Field.jsx";
import Checkbox from "../../../components/ui/Checkbox.jsx";
import Radio from "../../../components/ui/Radio.jsx";
import Button from "../../../components/ui/Button.jsx";
import ArrondissementSelect from "../../../components/common/ArrondissementSelect.jsx";

export default function NetworkFilters({
  types,
  selectedTypes,
  onToggleType,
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
          {types.map((type, i) => (
            <Checkbox
              key={type}
              id={`type-${i}`}
              label={type}
              checked={selectedTypes.has(i)}
              onChange={() => onToggleType(i)}
            />
          ))}
        </div>
      </Field>

      <Field label="Saison">
        <div className="flex flex-col gap-2">
          <Radio
            id="saison-toutes"
            name="saison"
            label="Toutes les pistes"
            checked={saison === ""}
            onChange={() => onSaison("")}
          />
          <Radio
            id="saison-4"
            name="saison"
            label="4 saisons"
            checked={saison === "4"}
            onChange={() => onSaison("4")}
          />
          <Radio
            id="saison-3"
            name="saison"
            label="3 saisons"
            checked={saison === "3"}
            onChange={() => onSaison("3")}
          />
        </div>
      </Field>

      <Field label="Arrondissement" htmlFor="reseau-arrondissement">
        <ArrondissementSelect
          id="reseau-arrondissement"
          value={arrondissement}
          onChange={onArrondissement}
          territoires={territoires}
        />
      </Field>

      <Button variant="outline" size="sm" onClick={onReset}>
        Réinitialiser
      </Button>
    </div>
  );
}
