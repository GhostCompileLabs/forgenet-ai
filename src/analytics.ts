import { connectedComponents } from "graphology-components";
import {
  graph,
  people,
  seq,
  skills,
  initiatives,
  experts,
  recommend,
  load,
  active,
  Person,
} from "./model";
export const defaults = {
  size: 5,
  level: 4,
  required: [12, 26, 0, 30, 9, 22],
  hours: 8,
  roles: [] as string[],
  cross: true,
  overlap: true,
};
type Options = typeof defaults;
export function evaluate(ids: number[], o: Options) {
  const team = ids.map((i) => people[i]);
  const groups = new Set(team.map((p) => p.dept)).size;
  const missing = o.required.filter(
    (i) => !team.some((p) => p.ability[i] >= o.level),
  );
  const coverage = 1 - missing.length / o.required.length;
  const complementary =
    o.required.reduce(
      (n, i) => n + Math.max(0, ...team.map((p) => p.ability[i] || 0)) / 5,
      0,
    ) / o.required.length;
  const hours = team.reduce((s, p) => s + p.hours, 0);
  const zones = team.map((p) => [-8, -5, 0, 8][p.zone]);
  const overlap = Math.max(0, 8 - (Math.max(...zones) - Math.min(...zones)));
  const years = team.map((p) => p.years);
  const balance = Math.min(1, (Math.max(...years) - Math.min(...years)) / 10);
  const score =
    40 * coverage +
    20 * complementary +
    (15 * hours) / (20 * team.length) +
    10 * (o.cross ? groups / o.size : 1) +
    10 * balance +
    5 * (o.overlap ? overlap / 8 : 1);
  return {
    score,
    coverage,
    missing,
    hours,
    groups,
    overlap,
    violations: team.filter((p) => p.hours < o.hours).length,
  };
}
export function form(
  o: Options,
  locked: number[] = [],
  omit: number[] = [],
  method = "Hybrid",
  seed = 42,
) {
  const pool = people
    .filter((p) => p.hours >= o.hours && !omit.includes(p.id))
    .map((p) => p.id);
  const ids = [...new Set(locked)];
  if (
    !o.required.length ||
    o.size < 1 ||
    pool.length < o.size ||
    ids.length > o.size ||
    ids.some((i) => !pool.includes(i))
  )
    throw Error(
      "Check the workload, locked members, skill list and team size.",
    );
  const value = (group: number[]) => {
    const m = evaluate(group, o);
    return (
      (method === "Skills" ? m.coverage * 100 : m.score) +
      o.roles.filter((r) => group.some((i) => people[i].role === r)).length *
        110
    );
  };
  while (ids.length < o.size) {
    let best = -Infinity,
      next = -1;
    for (const i of pool)
      if (!ids.includes(i)) {
        const score =
          method === "Random"
            ? (seed = (seed * 16807) % 2147483647)
            : value([...ids, i]);
        if (score > best) {
          best = score;
          next = i;
        }
      }
    ids.push(next);
  }
  if (method === "Hybrid") {
    let best = value(ids);
    for (let j = 0; j < ids.length; j++)
      if (!locked.includes(ids[j])) {
        for (const i of pool)
          if (!ids.includes(i)) {
            const trial = ids.slice();
            trial[j] = i;
            const v = value(trial);
            if (v > best) {
              ids[j] = i;
              best = v;
            }
          }
      }
  }
  if (o.roles.some((r) => !ids.some((i) => people[i].role === r)))
    throw Error("The available seats cannot cover all required roles.");
  return ids;
}
const avg = (a: number[]) =>
  a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
const round = (v: number) => Math.round(v * 10000) / 10000;
const sd = (a: number[]) => Math.sqrt(avg(a.map((n) => (n - avg(a)) ** 2)));
export function benchmark(seed = 42) {
  const rows: Record<string, string | number>[] = [];
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const method of ["Random", "Skills", "Hybrid"]) {
    for (const split of ["Development", "Held out"]) {
      const trials = seq(method === "Random" ? 5 : 1).map((run) => {
        const start = performance.now();
        const cases = people
          .slice(
            split === "Development" ? 100 : 150,
            split === "Development" ? 150 : 200,
          )
          .map((p) => {
            const all = recommend(p, [35, 25, 15, 15, 10], people.length);
            const labels = all
              .filter(
                ({ m }) => m.ability[p.goal] >= 4 && m.years >= p.years + 2,
              )
              .map((x) => x.m.id);
            const ranked = all
              .map((a) => ({
                a,
                v:
                  method === "Random"
                    ? random()
                    : method === "Skills"
                      ? a.shared.reduce((n, s) => n + a.m.ability[s], 0)
                      : a.score,
              }))
              .sort((a, b) => b.v - a.v)
              .slice(0, 5);
            const hits = ranked.map(({ a }) => Number(labels.includes(a.m.id)));
            const dcg = (v: number[]) =>
              v.reduce((s, x, i) => s + x / Math.log2(i + 2), 0);
            return {
              precision: avg(hits),
              recall:
                hits.reduce<number>((a, b) => a + b, 0) / (labels.length || 1),
              mrr: hits.includes(1) ? 1 / (hits.indexOf(1) + 1) : 0,
              ndcg:
                dcg(hits) /
                (dcg(seq(Math.min(5, labels.length)).map(() => 1)) || 1),
              coverage: Number(ranked.length > 0),
              unmatched: Number(!labels.length),
              violations: ranked.filter(
                ({ a }) =>
                  load(a.m.id) >= a.m.cap ||
                  active.some((e) => e.mentor === a.m.id && e.student === p.id),
              ).length,
            };
          });
        return {
          ...Object.fromEntries(
            Object.keys(cases[0]).map((k) => [
              k,
              avg(cases.map((c) => c[k as keyof typeof c])),
            ]),
          ),
          ms: performance.now() - start,
        } as Record<string, number>;
      });
      rows.push({
        experiment: "Mentors",
        method,
        split,
        runs: trials.length,
        ...Object.fromEntries(
          Object.keys(trials[0]).map((k) => [
            k,
            round(avg(trials.map((t) => t[k]))),
          ]),
        ),
        precisionSD: round(sd(trials.map((t) => t.precision))),
      });
    }
    const start = performance.now();
    const teams = initiatives.flatMap((_, i) =>
      seq(method === "Random" ? 5 : 1).map((r) => {
        const o = {
          ...defaults,
          required: defaults.required.map((s) => (s + i) % skills.length),
        };
        return evaluate(
          form(o, [], [], method, Math.floor(random() * 100000) + 1),
          o,
        );
      }),
    );
    rows.push({
      experiment: "Teams",
      method,
      runs: teams.length,
      coverage: round(avg(teams.map((t) => t.coverage))),
      missing: avg(teams.map((t) => t.missing.length)),
      violations: teams.reduce((n, t) => n + t.violations, 0),
      departments: round(avg(teams.map((t) => t.groups))),
      hours: round(avg(teams.map((t) => t.hours))),
      feasible: round(avg(teams.map((t) => Number(!t.missing.length)))),
      coverageSD: round(sd(teams.map((t) => t.coverage))),
      ms: round(performance.now() - start),
    });
  }
  const holders = skills.map((_, i) => experts(i));
  const priority = (p: Person) =>
    holders.reduce((n, h) => n + (h.includes(p) ? 1 / h.length : 0), 0);
  const sorted = [...people].sort((a, b) => priority(b) - priority(a));
  for (const count of [1, 5, 10])
    for (const method of ["Targeted", "Random"]) {
      const start = performance.now();
      const outcomes = seq(method === "Random" ? 20 : 1).map(() => {
        const removed = (
          method === "Targeted"
            ? sorted
            : people
                .map((p) => ({ p, r: random() }))
                .sort((a, b) => a.r - b.r)
                .map((o) => o.p)
        ).slice(0, count);
        const remaining = people.filter((p) => !removed.includes(p));
        const available = remaining.filter(
          (p) =>
            p.cap >
            active.filter(
              (a) => a.mentor === p.id && !removed.includes(people[a.student]),
            ).length,
        );
        const network = graph.copy();
        removed.forEach((p) => network.dropNode(String(p.id)));
        const gaps = skills.filter(
          (s, i) =>
            holders[i].length && holders[i].every((p) => removed.includes(p)),
        );
        return {
          lost: gaps.length,
          gaps: gaps.join(", "),
          available: available.length,
          unmatched: remaining.filter(
            (p) => !available.some((m) => m !== p && m.ability[p.goal] >= 4),
          ).length,
          components: connectedComponents(network).length,
        };
      });
      const losses = outcomes.map((x) => x.lost);
      rows.push({
        experiment: "Knowledge",
        method,
        removed: count,
        gaps: method === "Targeted" ? outcomes[0].gaps : "Trial average",
        available: avg(outcomes.map((x) => x.available)),
        unmatched: avg(outcomes.map((x) => x.unmatched)),
        components: avg(outcomes.map((x) => x.components)),
        runs: losses.length,
        lost: avg(losses),
        lossSD: round(sd(losses)),
        ms: round(performance.now() - start),
      });
    }
  return rows;
}
export const safeCell = (value: unknown) => {
  const text = String(value ?? "");
  return (
    '"' +
    (/^[\s\u0000]*[=+@-]|^[\t\r\n]/.test(text) ? "'" : "") +
    text.replaceAll('"', '""') +
    '"'
  );
};
export function csv(name: string, rows: object[]) {
  const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const body = [keys, ...rows.map((r) => keys.map((k) => Reflect.get(r, k)))]
    .map((r) => r.map(safeCell).join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", body], { type: "text/csv;charset=utf-8" }),
  );
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
