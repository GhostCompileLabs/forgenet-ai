import { it, expect } from "vitest";
import {
  generate,
  data,
  members,
  utilization,
  risks,
  people,
  mentors,
  skills,
  load,
  recommend,
  active,
  graph,
  path,
  health,
} from "./model";
it("reproduces the complete cohort", () => {
  expect(data).toMatchObject(generate(42));
  expect(generate(42)).toEqual(generate(42));
  expect([
    people.length,
    mentors.length,
    health.length,
    graph.size,
    skills.length,
    data.sessions.length,
    data.assignments.length,
    data.initiatives.length,
    data.recognitions.length,
  ]).toEqual([200, 50, 5, 400, 40, 60, 80, 20, 30]);
  expect(new Set(people.map((p) => p.name)).size).toBe(200);
  expect(skills.every((_, i) => people.some((p) => p.ability[i]))).toBe(true);
});
it("derives the status rail", () =>
  expect([members, utilization, risks.length]).toEqual([142, 78, 6]));
it("excludes full, self and already assigned mentors", () => {
  for (const p of people) {
    const matches = recommend(p);
    expect(matches.length).toBe(5);
    expect(
      matches.every(
        ({ m, score }) =>
          m.id !== p.id &&
          m.cap > load(m.id) &&
          !active.some((a) => a.mentor === m.id && a.student === p.id) &&
          score <= 100,
      ),
    ).toBe(true);
  }
});
it("uses real collaboration links for paths", () => {
  const route = path(0, 197);
  expect(route.length).toBeGreaterThan(1);
  expect(route.slice(1).every((n, i) => graph.hasEdge(route[i], n))).toBe(true);
});
