import { useState } from "react";
import Modal from "../../../components/ui/Modal.jsx";
import Button from "../../../components/ui/Button.jsx";
import Field from "../../../components/ui/Field.jsx";
import Input from "../../../components/ui/Input.jsx";
import Select from "../../../components/ui/Select.jsx";
import ArrondissementSelect from "../../../components/common/ArrondissementSelect.jsx";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { creerPoi, modifierPoi } from "../../../data/poi.js";

/**
 * Ajout et modification d'un point d'intérêt (T5.2). Les champs s'adaptent au
 * type choisi : la dorsale valide chaque type par une union discriminée (une
 * fontaine sans état est refusée), le formulaire suit donc le même contrat.
 */
const ETATS_FONTAINE = ["Fonctionnelle", "Hors service"];

/** Champ propre à chaque type, aligné sur la validation de la dorsale. */
const CHAMP_DU_TYPE = {
  fontaine: { nom: "etat", label: "État", type: "choix", options: ETATS_FONTAINE },
  stationnement: { nom: "places", label: "Nombre de places", type: "nombre" },
  atelier: { nom: "horaire", label: "Horaire", type: "texte" },
  autre: null,
};

const VIDE = {
  type: "fontaine",
  nom: "",
  arrondissement: "",
  intersection: "",
  remarque: "",
  latitude: "",
  longitude: "",
  etat: ETATS_FONTAINE[0],
  places: "",
  horaire: "",
};

function valeursInitiales(point) {
  if (!point) return VIDE;
  // Les valeurs absentes sont affichées « — » dans le tableau : on ne les
  // recopie pas dans le formulaire, sinon un PUT enregistrerait le tiret.
  const texte = (valeur) => (valeur && valeur !== "—" ? valeur : "");
  return {
    ...VIDE,
    type: point.type,
    nom: texte(point.nom),
    arrondissement: texte(point.arrondissement),
    intersection: texte(point.intersection),
    remarque: texte(point.remarque),
    latitude: point.lat ?? "",
    longitude: point.lng ?? "",
    etat: point.etat ?? ETATS_FONTAINE[0],
    places: point.places ?? "",
    horaire: texte(point.horaire),
  };
}

/**
 * Ne transmet que les champs du type choisi : envoyer `places` avec une fontaine
 * ferait échouer la validation de l'union discriminée.
 */
function corpsARenvoyer(valeurs) {
  const specifique = CHAMP_DU_TYPE[valeurs.type];
  const corps = {
    type: valeurs.type,
    nom: valeurs.nom.trim(),
    latitude: valeurs.latitude,
    longitude: valeurs.longitude,
  };
  for (const champ of ["arrondissement", "intersection", "remarque"]) {
    if (valeurs[champ].trim()) corps[champ] = valeurs[champ].trim();
  }
  if (specifique) corps[specifique.nom] = valeurs[specifique.nom];
  return corps;
}

export default function PoiFormModal({ point, typesAcceptes, territoires, onClose, onEnregistre }) {
  const { jeton } = useAuth();
  const [valeurs, setValeurs] = useState(() => valeursInitiales(point));
  const [erreur, setErreur] = useState(null);
  const [enCours, setEnCours] = useState(false);

  const modification = Boolean(point);
  const specifique = CHAMP_DU_TYPE[valeurs.type];

  function changer(champ) {
    return (evenement) => setValeurs((v) => ({ ...v, [champ]: evenement.target.value }));
  }

  async function soumettre(evenement) {
    evenement.preventDefault();
    setErreur(null);
    setEnCours(true);
    try {
      const corps = corpsARenvoyer(valeurs);
      if (modification) await modifierPoi(jeton, point.id, corps);
      else await creerPoi(jeton, corps);
      onEnregistre();
    } catch (echec) {
      setErreur(echec.message);
    } finally {
      setEnCours(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={modification ? `Modifier « ${point.nom} »` : "Ajouter un point d'intérêt"}
    >
      <form onSubmit={soumettre} className="flex flex-col gap-4">
        <Field label="Type" htmlFor="poi-form-type">
          <Select id="poi-form-type" value={valeurs.type} onChange={changer("type")}>
            {typesAcceptes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Nom du lieu" htmlFor="poi-form-nom">
          <Input
            id="poi-form-nom"
            required
            minLength={2}
            maxLength={160}
            value={valeurs.nom}
            onChange={changer("nom")}
          />
        </Field>

        {specifique && (
          <Field label={specifique.label} htmlFor="poi-form-specifique">
            {specifique.type === "choix" ? (
              <Select
                id="poi-form-specifique"
                value={valeurs[specifique.nom]}
                onChange={changer(specifique.nom)}
              >
                {specifique.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                id="poi-form-specifique"
                required
                type={specifique.type === "nombre" ? "number" : "text"}
                min={specifique.type === "nombre" ? 1 : undefined}
                value={valeurs[specifique.nom]}
                onChange={changer(specifique.nom)}
              />
            )}
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Latitude" htmlFor="poi-form-lat">
            <Input
              id="poi-form-lat"
              required
              type="number"
              step="any"
              value={valeurs.latitude}
              onChange={changer("latitude")}
            />
          </Field>
          <Field label="Longitude" htmlFor="poi-form-lng">
            <Input
              id="poi-form-lng"
              required
              type="number"
              step="any"
              value={valeurs.longitude}
              onChange={changer("longitude")}
            />
          </Field>
        </div>
        <p className="-mt-2 text-xs text-muted">
          Coordonnées attendues dans la région de Montréal (latitude ≈ 45,5 ;
          longitude ≈ −73,6).
        </p>

        <Field label="Arrondissement (facultatif)" htmlFor="poi-form-arrondissement">
          <ArrondissementSelect
            id="poi-form-arrondissement"
            value={valeurs.arrondissement}
            onChange={(valeur) => setValeurs((v) => ({ ...v, arrondissement: valeur }))}
            territoires={territoires}
            placeholder="Non précisé"
          />
        </Field>

        <Field label="Intersection (facultatif)" htmlFor="poi-form-intersection">
          <Input
            id="poi-form-intersection"
            maxLength={200}
            value={valeurs.intersection}
            onChange={changer("intersection")}
          />
        </Field>

        <Field label="Remarque (facultatif)" htmlFor="poi-form-remarque">
          <Input
            id="poi-form-remarque"
            maxLength={500}
            value={valeurs.remarque}
            onChange={changer("remarque")}
          />
        </Field>

        {erreur && (
          <p
            role="alert"
            className="rounded-md border border-warning-bg bg-warning-bg p-3 text-sm text-warning-fg"
          >
            {erreur}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="subtle" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" disabled={enCours}>
            {enCours ? "Enregistrement…" : modification ? "Enregistrer" : "Ajouter"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
