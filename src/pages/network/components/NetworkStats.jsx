import StatCard from "../../../components/common/StatCard.jsx";
import { Table, THead, TBody, Tr, Th, Td } from "../../../components/ui/Table.jsx";
import { formatNumber, formatKm } from "../../../lib/format.js";

/** Statistiques du réseau (T2.6) : total de pistes, longueur cumulée et détail par type. */
export default function NetworkStats({ stats }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard value={formatNumber(stats.count)} label="Segments de pistes" />
        <StatCard value={formatKm(stats.lengthM)} label="Longueur cumulée" />
      </div>

      <section aria-labelledby="detail-type">
        <h2 id="detail-type" className="mb-3 text-lg font-semibold text-foreground">
          Détail par type de voie
        </h2>
        <Table>
          <THead>
            <Tr>
              <Th>Type de voie</Th>
              <Th className="text-right">Segments</Th>
              <Th className="text-right">Longueur</Th>
            </Tr>
          </THead>
          <TBody>
            {stats.byType.map((d) => (
              <Tr key={d.type}>
                <Td className="font-medium">{d.type}</Td>
                <Td className="text-right">{formatNumber(d.count)}</Td>
                <Td className="text-right">{formatKm(d.lengthM)}</Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </section>
    </div>
  );
}
