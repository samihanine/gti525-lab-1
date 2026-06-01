import { useMemo, useState } from "react";

function compare(a, b) {
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "fr", { numeric: true, sensitivity: "base" });
}

/** Tri générique d'une liste par clé, avec bascule asc/desc au clic (T3.1). */
export function useSortableData(items, initial = { key: null, dir: "asc" }) {
  const [sort, setSort] = useState(initial);

  const sorted = useMemo(() => {
    if (!sort.key) return items;
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...items].sort((a, b) => compare(a[sort.key], b[sort.key]) * factor);
  }, [items, sort]);

  function requestSort(key) {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );
  }

  return { sorted, sortKey: sort.key, sortDir: sort.dir, requestSort };
}
