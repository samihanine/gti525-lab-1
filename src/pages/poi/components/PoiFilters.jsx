import Field from "../../../components/ui/Field.jsx";
import Input from "../../../components/ui/Input.jsx";
import Select from "../../../components/ui/Select.jsx";
import Button from "../../../components/ui/Button.jsx";
import ArrondissementSelect from "../../../components/common/ArrondissementSelect.jsx";
import ArrondissementMap from "../../../components/common/ArrondissementMap.jsx";

export default function PoiFilters({
  query,
  onQuery,
  type,
  onType,
  types,
  arrondissement,
  onArrondissement,
  territoires,
  onReset,
}) {
  return (
    <div className="flex flex-col gap-5">
      <Field label="Recherche par nom" htmlFor="poi-recherche">
        <Input
          id="poi-recherche"
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Ex. : Parc, Ahuntsic…"
        />
      </Field>

      <Field label="Type" htmlFor="poi-type">
        <Select id="poi-type" value={type} onChange={(e) => onType(e.target.value)}>
          <option value="">Tous les types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Arrondissement" htmlFor="poi-arrondissement">
        <div className="flex flex-col gap-2">
          <ArrondissementSelect
            id="poi-arrondissement"
            value={arrondissement}
            onChange={onArrondissement}
            territoires={territoires}
          />
          <ArrondissementMap value={arrondissement} onChange={onArrondissement} />
        </div>
      </Field>

      <Button variant="outline" size="sm" onClick={onReset}>
        Effacer les filtres
      </Button>
    </div>
  );
}
