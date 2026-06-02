import Select from "../ui/Select.jsx";

/** Menu déroulant des arrondissements (T2.3), alimenté par territoires.csv. */
export default function ArrondissementSelect({ id, value, onChange, territoires }) {
  return (
    <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Tous les arrondissements</option>
      {territoires.map((t) => (
        <option key={t.code} value={t.nom}>
          {t.nom}
        </option>
      ))}
    </Select>
  );
}
