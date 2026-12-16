import { it, expect } from "vitest";
import { form, defaults, evaluate, benchmark, safeCell } from "./analytics";
import { people, recommend } from "./model";
it("retains locks and covers the default challenge", () => {
  const a = form(defaults, [2], [1]);
  expect(a).toContain(2);
  expect(a).not.toContain(1);
  expect(new Set(a).size).toBe(5);
  expect(evaluate(a, defaults).coverage).toBe(1);
  expect(() => form({ ...defaults, hours: 22 })).toThrow();
});
it("repeats measurements apart from timings", () => {
  const measure = () => benchmark().map(({ ms, ...r }) => r);
  expect(measure()).toEqual(measure());
});
it("neutralizes formulas and quotes", () => {
  expect(safeCell(" =1+1")).toBe('"\' =1+1"');
  expect(safeCell('a"b')).toBe('"a""b"');
});
it("respects user weights", () => {
  const a = recommend(people[128], [0, 100, 0, 0, 0]);
  expect(
    a.every((r) => r.score === (r.m.ability[people[128].goal] || 0) * 20),
  ).toBe(true);
});
