import { Table, THead, TBody, Tr, Th, Td } from "../../../components/ui/Table.jsx";
import Badge from "../../../components/ui/Badge.jsx";
import MapLink from "../../../components/common/MapLink.jsx";

export default function PoiTable({ rows }) {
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
              <MapLink lat={p.lat} lng={p.lng} />
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
