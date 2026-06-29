import { Table, THead, TBody, Tr, Th, Td } from "../../../components/ui/Table.jsx";
import SortableTh from "../../../components/common/SortableTh.jsx";
import StatusBadge from "../../../components/common/StatusBadge.jsx";
import Button from "../../../components/ui/Button.jsx";
import { useSortableData } from "../../../hooks/useSortableData.js";

const columns = [
  { key: "id", label: "ID" },
  { key: "nom", label: "Nom" },
  { key: "statut", label: "Statut" },
  { key: "annee", label: "Année" },
  { key: "arrondissement", label: "Arrondissement" },
];

export default function CountersTable({ rows, onShowMap, onShowPassages }) {
  const { sorted, sortKey, sortDir, requestSort } = useSortableData(rows, {
    key: "nom",
    dir: "asc",
  });

  return (
    <Table>
      <caption className="sr-only">
        Compteurs de passages cyclistes de Montréal (colonnes triables)
      </caption>
      <THead>
        <Tr>
          {columns.map((c) => (
            <SortableTh
              key={c.key}
              label={c.label}
              sortKey={c.key}
              activeKey={sortKey}
              dir={sortDir}
              onSort={requestSort}
            />
          ))}
          <Th>Actions</Th>
        </Tr>
      </THead>
      <TBody>
        {sorted.map((c) => (
          <Tr key={c.id}>
            <Td className="font-mono text-xs text-muted">{c.id}</Td>
            <Td className="font-medium">{c.nom}</Td>
            <Td>
              <StatusBadge statut={c.statut} />
            </Td>
            <Td>{c.annee ?? "—"}</Td>
            <Td>{c.arrondissement}</Td>
            <Td>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onShowMap(c)}
                  aria-label={`Voir le compteur ${c.nom} sur la carte`}
                >
                  Carte
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onShowPassages(c)}
                  aria-label={`Voir les passages du compteur ${c.nom}`}
                >
                  Passages
                </Button>
              </div>
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
