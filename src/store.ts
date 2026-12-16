import Dexie from "dexie";
import type { generate } from "./model";
type Seed = ReturnType<typeof generate>;
export type Snapshot = Seed & {
  communities: {
    name: string;
    lead: number;
    objective: string;
    action: string;
  }[];
  awards: {
    person: number;
    category: string;
    reason: string;
    evidence: string;
    status: string;
  }[];
  teams: { name: string; members: number[]; score: number; coverage: number }[];
  history: { date: string; event: string }[];
  results: Record<string, string | number>[];
};
const keys = [
  "people",
  "assignments",
  "sessions",
  "pairs",
  "initiatives",
  "recognitions",
  "communities",
  "awards",
  "teams",
  "history",
  "results",
] as const;
const db = new Dexie("forgenet-program");
db.version(1).stores(
  Object.fromEntries([...keys, "state"].map((k) => [k, ""])),
);
export let saved: Snapshot | undefined;
let version = 0;
export async function init() {
  await db.transaction("r", db.tables, async () => {
    const meta = await db.table("state").get(0);
    if (!meta) return;
    version = meta.version;
    saved = Object.fromEntries([
      ["reference", meta.reference],
      ...(await Promise.all(
        keys.map(async (k) => [k, await db.table(k).toArray()]),
      )),
    ]) as Snapshot;
  });
}
export async function persist(s: Snapshot, event: string, reset = false) {
  try {
    if (!reset) {
      if (
        s.assignments.some(
          (a) =>
            !s.people[a.student] ||
            !s.people[a.mentor] ||
            a.student === a.mentor,
        ) ||
        s.sessions.some(
          (a) =>
            !s.people[a.presenter] || a.attendees.some((i) => !s.people[i]),
        )
      )
        throw Error("Invalid reference");
      s.history.unshift({ date: new Date().toISOString(), event });
    }
    await db.transaction("rw", db.tables, async () => {
      if (((await db.table("state").get(0))?.version || 0) !== version)
        throw Error("Data changed in another tab. Refresh before editing.");
      for (const k of keys) {
        await db.table(k).clear();
        if (!reset && s[k].length)
          await db.table(k).bulkPut(
            s[k] as unknown[],
            s[k].map((_, i) => i),
          );
      }
      if (reset) await db.table("state").clear();
      else
        await db
          .table("state")
          .put({ version: version + 1, reference: s.reference }, 0);
    });
    if (reset) {
      await Dexie.delete("forgenet-review");
      location.hash = "/Network Explorer";
    }
    location.reload();
  } catch (error) {
    alert("Unable to save. " + error);
  }
}
