import { UndirectedGraph } from "graphology";
import { connectedComponents } from "graphology-components";
import betweenness from "graphology-metrics/centrality/betweenness.js";
import { bidirectional } from "graphology-shortest-path";
export const groups = [
  "Networking & Infrastructure",
  "AI & Machine Learning",
  "Cloud Engineering",
  "Distributed Systems",
  "Cybersecurity",
];
export const departments = [
  "Network Engineering",
  "Artificial Intelligence",
  "Cloud Infrastructure",
  "Platform Engineering",
  "Cybersecurity",
  "Data Engineering",
  "Site Reliability Engineering",
  "Product Engineering",
];
export const skills =
  "Python|Java|C#|Go|SQL|Kubernetes|Docker|Terraform|Ansible|AWS|Azure|Linux|Machine Learning|Natural Language Processing|LLM Evaluation|RAG|Kafka|Apache Spark|PostgreSQL|MongoDB|Cassandra|Redis|Distributed Systems|Microservices|REST APIs|Network Automation|TCP/IP|BGP|Routing and Switching|Wireless Networking|Network Observability|Prometheus|Grafana|Site Reliability Engineering|Cloud Security|Identity and Access Management|CI/CD|System Architecture|Data Modeling|Performance Engineering".split(
    "|",
  );
const focus = [
  [25, 26, 28, 29, 30, 8, 11, 31],
  [12, 13, 14, 15, 0, 17, 38, 4],
  [5, 6, 7, 9, 10, 36, 33, 3],
  [22, 16, 18, 19, 20, 21, 1, 23],
  [34, 35, 11, 37, 2, 24, 32, 39],
];
const first =
  "Maya Leo Priya Noah Aisha James Elena Luca Arjun Grace Daniel Zoe Samir Alice Oliver Ana Felix Nina Theo Iris".split(
    " ",
  );
const last = "Chen Kim Shah Silva Okafor Patel Park Tanaka Reed Rivera".split(
  " ",
);
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
export function generate(seed = 42, reference = "2026-12-16") {
  const random = (n: number) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  const people = seq(200).map((id) => {
    const g = id % 5,
      r = Math.floor(id / 5),
      mentor = id < 50,
      dept = r % 4 === 3 ? 5 + ((r + g) % 3) : g;
    const ability: Record<number, number> = {};
    for (let k = 0; k < 5; k++)
      ability[focus[g][(r + k) % 8]] = mentor ? 4 + random(2) : 2 + random(4);
    ability[[0, 3, 4, 6, 11][r % 5]] = 3 + random(3);
    if (id === 0) ability[27] = 5;
    const goal = id === 199 ? 27 : focus[g][(r + 6) % 8];
    const zone = random(4);
    return {
      id,
      hours: 8 + (id % 13),
      g,
      mentor,
      dept,
      ability,
      goal,
      zone,
      location: ["Seattle", "New York", "London", "Singapore"][zone],
      years: mentor ? 9 + random(12) : 1 + random(9),
      name: first[id % 20] + " " + last[(Math.floor(id / 20) + id * 3) % 10],
      role: [
        "Network engineer",
        "ML engineer",
        "Cloud engineer",
        "Systems engineer",
        "Security engineer",
        "Data engineer",
        "Reliability engineer",
        "Software engineer",
      ][dept],
      cap: mentor ? 2 : 0,
    };
  });
  const assignments = seq(80).map((i) => ({
    notes: "",
    goal: people[50 + (i % 78)].goal,
    frequency: "Monthly",
    target: 90,
    mentor: i % 50,
    student: i < 78 ? 50 + i : 50 + i - 78,
    status: i < 78 ? "Active" : i === 78 ? "Reassigned" : "Completed",
    review: i < 4 ? -7 : 14,
  }));
  const sessions = seq(60).map((i) => {
    const g = i % 5,
      round = Math.floor(i / 5),
      days = [6, 9, 3, 12, 43][g] + round * 16;
    return {
      g,
      days,
      title:
        skills[focus[g][round % 8]] +
        " · " +
        ["Workshop", "Office hours", "Architecture review"][round % 3],
      summary: "",
      duration: 60,
      skill: focus[g][round % 8],
      attendees: seq([31, 32, 35, 26, 18][g]).map(
        (j) => g + 5 * ((j + Math.floor(round / 4)) % 40),
      ),
      presenter: g + 5 * (round % 10),
    };
  });
  const pairs: number[][] = [];
  function connect(a: number, b: number) {
    if (
      a === b ||
      [people[a].dept, people[b].dept].sort().join() === "1,4" ||
      pairs.some((p) => p.includes(a) && p.includes(b))
    )
      return;
    pairs.push([a, b]);
  }
  for (let i = 0; i < 200; i++) connect(i, (i + 5) % 200);
  for (let i = 0; i < 50; i++) {
    connect(i, (i + 10) % 50);
    connect(i, (i + 1) % 50);
  }
  while (pairs.length < 400) connect(random(200), random(200));
  const initiatives = seq(20).map((i) => ({
    name:
      [
        "Reliability review",
        "Capacity forecast",
        "Performance study",
        "Automation pilot",
      ][Math.floor(i / 5)] +
      " · " +
      groups[i % 5],
    members: seq(10).map((j) => i + 20 * j),
  }));
  return {
    reference,
    people,
    assignments,
    sessions,
    pairs,
    initiatives,
    recognitions: seq(30).map((i) => ({
      session: i,
      person: sessions[i].presenter,
    })),
  };
}
import { saved, persist, type Snapshot } from "./store";
export const categories = [
  "Outstanding Mentor",
  "Technical Knowledge Contributor",
  "Cross-Team Collaboration",
  "Emerging Technical Leader",
  "Community Champion",
  "Engineering Innovation Contributor",
];
const seed = generate();
export const data: Snapshot = saved ?? {
  ...seed,
  communities: groups.map((name, lead) => ({
    name,
    lead,
    objective: [
      "Network reliability",
      "Applied AI and evaluation",
      "Cloud automation",
      "Scalable data services",
      "Secure engineering",
    ][lead],
    action: "",
  })),
  awards: seed.recognitions.map(({ session, person }, i) => ({
    person,
    category: categories[i % 6],
    reason: "Led a technical session",
    evidence: "Session " + (session + 1),
    status: "Approved",
  })),
  teams: [],
  history: [],
  results: [],
};
groups.splice(0, groups.length, ...data.communities.map((c) => c.name));
export const save = (event: string, fn: (s: Snapshot) => void) => {
  const next = structuredClone(data);
  fn(next);
  return persist(next, event);
};
export function resetDemo() {
  if (
    prompt(
      "Type RESET to restore the synthetic data and remove local edits.",
    ) === "RESET"
  )
    void persist(data, "", true);
}

export const { people, assignments, sessions, pairs, initiatives } = data;
export type Person = (typeof people)[number];
export const graph = new UndirectedGraph();
people.forEach((p) => graph.addNode(String(p.id)));
pairs.forEach(([a, b]) => graph.addEdge(String(a), String(b)));
export const centrality = betweenness(graph);
export const components = connectedComponents(graph).length;
export const path = (a: number, b: number) =>
  bidirectional(graph, String(a), String(b))?.map(Number) ?? [];
export const active = assignments.filter((a) => a.status === "Active");
export const load = (id: number) =>
  active.filter((a) => a.mentor === id).length;
export const mentors = people.filter((p) => p.mentor);
export const capacity = mentors.reduce((n, p) => n + p.cap, 0);
export const utilization = Math.round((100 * active.length) / (capacity || 1));
export const health = groups.map((name, g) => {
  const events = sessions.filter((e) => e.g === g && e.days >= 0),
    recent = events.filter((e) => e.days <= 60);
  const count = new Set(
    recent.flatMap((e) => e.attendees).filter((id) => people[id].g === g),
  ).size;
  return {
    name,
    count,
    size: people.filter((p) => p.g === g).length,
    days: events.length ? Math.min(...events.map((e) => e.days)) : Infinity,
    events: recent.length,
  };
});
export const members = health.reduce((n, h) => n + h.count, 0);
export const experts = (s: number) => people.filter((p) => p.ability[s] === 5);
export const isolated = (p: Person) => graph.degree(p.id) === 0;
export const bridge = (p: Person) =>
  new Set(graph.neighbors(p.id).map((i) => people[+i].dept)).size > 1;
export const cross = pairs.filter(
  ([a, b]) => people[a].dept !== people[b].dept,
).length;
const overdue = active.filter((a) => a.review < 0).length,
  full = mentors.filter((p) => load(p.id) >= p.cap).length;
const unique = skills.flatMap((s, i) => (experts(i).length === 1 ? [s] : []));
const gap = pairs.filter(
  ([a, b]) => [people[a].dept, people[b].dept].sort().join() === "1,4",
).length;
const uncovered = people.filter(
  (p) =>
    !mentors.some(
      (m) => m.id !== p.id && m.ability[p.goal] >= 4 && load(m.id) < m.cap,
    ),
);
export const risks: {
  title: string;
  evidence: string;
  action: string;
  g: number;
  level: string;
}[] = [];
function risk(
  g: number,
  title: string,
  evidence: string,
  action: string,
  level = "Warning",
) {
  risks.push({ g, title, evidence, action, level });
}
if (people.some(isolated))
  risk(
    0,
    "Isolated engineers",
    people.filter(isolated).length + " without collaborators.",
    "Pair new members with a project lead.",
  );
if (unique.length)
  risk(
    0,
    "Knowledge concentration",
    unique.join(", ") + " has only one level-five expert.",
    "Pair the expert with a backup engineer for a routing exercise.",
    "Critical",
  );
health.forEach((h, g) => {
  if (h.days > 30)
    risk(
      g,
      "Inactive community",
      isFinite(h.days)
        ? h.name + " last met " + h.days + " days ago."
        : h.name + " has no session history.",
      g === 4
        ? "Schedule a security review and invite the platform team."
        : "Schedule a technical session.",
      "Critical",
    );
});
if (overdue)
  risk(
    2,
    "Overdue reviews",
    overdue + " mentorship reviews are past due.",
    "Contact each mentor and agree on a new review date.",
  );
if (full)
  risk(
    3,
    "Mentor capacity",
    full + " mentors are at capacity.",
    "Redirect requests to mentors with free slots.",
  );
if (!gap)
  risk(
    1,
    "Collaboration gap",
    "No AI and security projects overlap.",
    "Plan a joint model review.",
  );
if (uncovered.length)
  risk(
    0,
    "Unmet learning goals",
    uncovered.length +
      (uncovered.length === 1 ? " member lacks" : " members lack") +
      " an available mentor.",
    "Recruit specialists for uncovered skills.",
  );
export function recommend(p: Person, w = [35, 25, 15, 15, 10], limit = 5) {
  return mentors
    .filter(
      (m) =>
        m.id !== p.id &&
        load(m.id) < m.cap &&
        !active.some((a) => a.mentor === m.id && a.student === p.id),
    )
    .map((m) => {
      const shared = Object.keys(p.ability)
        .map(Number)
        .filter((i) => m.ability[i]);
      const overlap = Math.max(
        0,
        8 - Math.abs([-8, -5, 0, 8][m.zone] - [-8, -5, 0, 8][p.zone]),
      );
      const score =
        ((w[0] / 100) * shared.reduce((n, i) => n + m.ability[i] / 5, 0)) /
          Object.keys(p.ability).length +
        ((w[1] / 100) * (m.ability[p.goal] || 0)) / 5 +
        (w[2] / 100) * Math.min(1, Math.max(0, m.years - p.years) / 8) +
        ((w[3] / 100) * (1 - load(m.id) / m.cap) * overlap) / 8 +
        (w[4] / 100) * Number(p.dept !== m.dept);
      return { m, shared, overlap, score: Math.round(score * 100) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
