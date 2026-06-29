import { Table, THead, TBody, Tr, Th, Td } from "../../../components/ui/Table.jsx";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";

export default function PoiTable({ rows, onShowMap }) {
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
              <Button
                variant="outline"
                size="sm"
                onClick={() => onShowMap(p)}
                aria-label={`Voir ${p.nom} sur la carte`}
              >
                Carte
              </Button>
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
