import Select from "../ui/Select.jsx";

/**
 * Menu déroulant des arrondissements (T2.3), alimenté par territoires.csv.
 * `placeholder` : libellé de l'option vide — « Tous… » quand le menu filtre une
 * liste, « Non précisé » quand il saisit la valeur d'un formulaire (T5.2).
 */
export default function ArrondissementSelect({
  id,
  value,
  onChange,
  territoires,
  placeholder = "Tous les arrondissements",
}) {
  return (
    <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {territoires.map((t) => (
        <option key={t.code} value={t.nom}>
          {t.nom}
        </option>
      ))}
    </Select>
  );
}
