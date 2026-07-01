import Field from "../../../components/ui/Field.jsx";
import Input from "../../../components/ui/Input.jsx";
import Button from "../../../components/ui/Button.jsx";
import ArrondissementSelect from "../../../components/common/ArrondissementSelect.jsx";
import ArrondissementMap from "../../../components/common/ArrondissementMap.jsx";

export default function CountersFilters({
  query,
  onQuery,
  arrondissement,
  onArrondissement,
  territoires,
  onReset,
}) {
  return (
    <div className="flex flex-col gap-5">
      <Field label="Recherche par nom" htmlFor="compteur-recherche">
        <Input
          id="compteur-recherche"
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Ex. : Berri, Rachel…"
        />
      </Field>

      <Field label="Arrondissement" htmlFor="compteur-arrondissement">
        <div className="flex flex-col gap-2">
          <ArrondissementSelect
            id="compteur-arrondissement"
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
