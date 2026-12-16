import { benchmark, safeCell } from "./src/analytics";
const rows = benchmark(42);
const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
console.log(
  [keys, ...rows.map((r) => keys.map((k) => r[k]))]
    .map((row) => row.map(safeCell).join(","))
    .join("\n"),
);
