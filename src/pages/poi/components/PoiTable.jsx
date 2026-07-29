import { Table, THead, TBody, Tr, Th, Td } from "../../../components/ui/Table.jsx";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";

/**
 * Tableau des points d'intérêt. Les actions d'écriture n'apparaissent que pour
 * une session ouverte (T5.1) : la dorsale les refuserait de toute façon (401),
 * mais afficher un bouton qui échoue serait une mauvaise interface.
 */
export default function PoiTable({ rows, connecte, onShowMap, onEdit, onDelete }) {
  return (
    <Table>
      <caption className="sr-only">Points d'intérêt pour cyclistes à Montréal</caption>
      <THead>
        <Tr>
          <Th>Type</Th>
          <Th>Nom du lieu</Th>
          <Th>Arrondissement</Th>
          <Th>Intersection</Th>
          <Th>Actions</Th>
        </Tr>
      </THead>
      <TBody>
        {rows.map((p) => (
          <Tr key={p.id}>
            <Td>
              <Badge variant="outline">{p.type}</Badge>
            </Td>
            <Td className="font-medium">{p.nom}</Td>
            <Td>{p.arrondissement}</Td>
            <Td className="text-muted">{p.intersection}</Td>
            <Td>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onShowMap(p)}
                  aria-label={`Voir ${p.nom} sur la carte`}
                >
                  Carte
                </Button>
                {connecte && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(p)}
                      aria-label={`Modifier ${p.nom}`}
                    >
                      Modifier
                    </Button>
                    <Button
                      variant="subtle"
                      size="sm"
                      onClick={() => onDelete(p)}
                      aria-label={`Supprimer ${p.nom}`}
                    >
                      Supprimer
                    </Button>
                  </>
                )}
              </div>
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
