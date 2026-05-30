import { Table, THead, TBody, Tr, Th, Td } from "../../../components/ui/Table.jsx";
import StatusBadge from "../../../components/common/StatusBadge.jsx";

export default function CountersTable({ rows }) {
  return (
    <Table>
      <caption className="sr-only">Compteurs de passages cyclistes de Montréal</caption>
      <THead>
        <Tr>
          <Th>ID</Th>
          <Th>Nom</Th>
          <Th>Statut</Th>
          <Th>Année</Th>
          <Th>Arrondissement</Th>
        </Tr>
      </THead>
      <TBody>
        {rows.map((c) => (
          <Tr key={c.id}>
            <Td className="font-mono text-xs text-muted">{c.id}</Td>
            <Td className="font-medium">{c.nom}</Td>
            <Td>
              <StatusBadge statut={c.statut} />
            </Td>
            <Td>{c.annee ?? "—"}</Td>
            <Td>{c.arrondissement}</Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
