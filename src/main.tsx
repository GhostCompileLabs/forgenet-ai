import { Program } from "./Program";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  ChevronDown,
  ChevronRight,
  FileDown,
  SlidersHorizontal,
  Table2,
  Share2,
  X,
  Menu,
  ArrowLeft,
  Printer,
  UsersRound,
} from "lucide-react";
import Dexie from "dexie";
import {
  groups,
  health,
  members,
  utilization,
  risks,
  people,
  departments,
  skills,
  load,
  active,
  recommend,
  graph,
  initiatives,
  capacity,
  components,
  centrality,
  cross,
  bridge,
  path,
  experts,
  isolated,
  seq,
  data,
} from "./model";
import { MapView, icons, kind, title, related } from "./Map";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
const tabs = [
  "Network Explorer",
  "Engineering Directory",
  "Mentor Matching",
  "Team Builder",
  "Communities",
  "Knowledge Exchange",
  "Recognition",
  "Leadership Insights",
  "Evaluation Lab",
  "Reports",
];
const db = new Dexie("forgenet-review");
db.version(1).stores({ preferences: "key" });
const settings = db.table("preferences");
const readRoute = () =>
  location.hash.slice(2) ||
  (location.pathname.endsWith("/briefing") ? "briefing" : tabs[0]);
const media = matchMedia("(max-width: 700px)");
function Brand() {
  return (
    <a href="#/Network Explorer" className="brand">
      <svg
        viewBox="0 0 36 36"
        width="34"
        height="34"
        fill="#0b6e4f"
        aria-hidden="true"
      >
        <path d="M2 10 18 1l16 9-8 4.5L18 10l-8 4.5V24l-8-4.5zM12 16l6-3.5L34 22l-8 4.5-8-4.6-6 3.5zM2 22l16 9 6-3.3-6-3.4-6 3.4-10-5.8zM2 22l16 9v4L2 26z" />
      </svg>
      ForgeNet <em>AI</em>
    </a>
  );
}
function App() {
  const [page, setPage] = useState(decodeURIComponent(readRoute())),
    [phone, setPhone] = useState(media.matches),
    [menu, setMenu] = useState(false),
    [search, setSearch] = useState(false),
    [term, setTerm] = useState(""),
    [current, set] = useState(-1);
  const dialog = useRef<HTMLDialogElement>(null);
  function choose(i: number) {
    set(i);
    setSearch(false);
    if (i >= 0 && page !== tabs[0]) location.hash = "/Network Explorer";
  }
  useEffect(() => {
    const hash = () => {
      setPage(decodeURIComponent(readRoute()));
      setMenu(false);
      window.scrollTo(0, 0);
    };
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
      if (e.key === "Escape") {
        setMenu(false);
        if (!dialog.current?.open) set(-1);
      }
    };
    const resize = () => setPhone(media.matches);
    addEventListener("hashchange", hash);
    addEventListener("keydown", key);
    media.addEventListener("change", resize);
    return () => {
      removeEventListener("hashchange", hash);
      removeEventListener("keydown", key);
      media.removeEventListener("change", resize);
    };
  }, []);
  useEffect(() => {
    if (search) {
      setTerm("");
      dialog.current?.showModal();
    } else dialog.current?.close();
  }, [search]);
  useEffect(() => {
    document.title = "ForgeNet AI | " + page;
  }, [page]);
  if (page === "briefing") return <Briefing />;
  const link = (t: string) => (
    <a
      key={t}
      className={t === page ? "selected" : ""}
      href={"#/" + t}
      onClick={() => setMenu(false)}
    >
      {t}
    </a>
  );
  return (
    <>
      <header>
        <Brand />
        <nav>
          {tabs.slice(0, 4).map(link)}
          <button aria-expanded={menu} onClick={() => setMenu(!menu)}>
            More <ChevronDown />
          </button>
        </nav>
        <div className="right">
          <span className="demo">Synthetic Demo Data</span>
          <button
            className="search"
            aria-label="Search network"
            onClick={() => setSearch(true)}
          >
            <Search />
            <span>Search</span>
            <kbd>⌘ K</kbd>
          </button>
          <button
            className="mobile"
            aria-label="Navigation"
            onClick={() => setMenu(!menu)}
          >
            <Menu />
          </button>
        </div>
        {menu && <div className="menu">{tabs.slice(0).map(link)}</div>}
      </header>
      <dialog ref={dialog} onCancel={() => setSearch(false)}>
        <div className="flex items-center gap-3">
          <Search />
          <input
            placeholder="Search people, communities, skills or initiatives"
            aria-label="Search network"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
          <button aria-label="Close search" onClick={() => setSearch(false)}>
            <X />
          </button>
        </div>
        {seq(people.length + groups.length + 60)
          .filter((i) => title(i).toLowerCase().includes(term.toLowerCase()))
          .sort(
            (a, b) => Number(b >= people.length) - Number(a >= people.length),
          )
          .map((i) => (
            <button key={i} className="row" onClick={() => choose(i)}>
              {title(i)}
              <small>{kind(i)}</small>
            </button>
          ))}
      </dialog>
      {page === tabs[0] ? (
        <Overview {...{ phone, current, choose }} />
      ) : (
        <Program
          key={page}
          tab={tabs.indexOf(page)}
          page={page}
          choose={choose}
        />
      )}
    </>
  );
}
type Context = {
  phone: boolean;
  current: number;
  choose: (id: number) => void;
};
function Overview({ phone, current, choose }: Context) {
  const [table, toggle] = useState(phone),
    [filter, show] = useState(false),
    [mode, change] = useState("All relationships"),
    [values, update] = useState(["", "", "", "", "", "", ""]),
    [query, find] = useState(""),
    [section, select] = useState("Communities");
  useEffect(() => {
    toggle(phone);
  }, [phone]);
  useEffect(() => {
    settings
      .get("mode")
      .then((v) => v && change(v.value))
      .catch(() => {});
  }, []);
  const [dept, skill, community, years, test, from, to] = values;
  const route = from && to ? path(+from, +to) : [];
  const list = people.filter(
    (p) =>
      (!dept || departments[p.dept] === dept) &&
      (!skill || p.ability[skills.indexOf(skill)]) &&
      (!community || groups[p.g] === community) &&
      p.years >= Number(years || 0) &&
      (!test ||
        [
          p.g === 0 &&
            Object.entries(p.ability).some(
              ([i, n]) => +i >= 25 && +i <= 30 && n === 5,
            ),
          p.mentor && p.g === 1 && load(p.id) < p.cap,
          bridge(p),
          isolated(p),
          Object.keys(p.ability).some(
            (i) => experts(+i).length === 1 && p.ability[+i] === 5,
          ),
          !data.pairs.some(
            ([a, b]) =>
              people[a].g !== people[b].g &&
              [people[a].g, people[b].g].includes(p.g),
          ),
        ][tests.indexOf(test)]),
  );
  const groupIds = groups
    .map((_, i) => people.length + i)
    .filter((i) => list.some((p) => related(i, p)));
  const rows = (
    section === "Communities"
      ? groupIds
      : section === "People"
        ? list.map((p) => p.id)
        : section === "Mentors"
          ? list.filter((p) => p.mentor).map((p) => p.id)
          : section === "Skills"
            ? seq(40).map((i) => people.length + groups.length + i)
            : seq(20).map((i) => people.length + groups.length + 40 + i)
  ).filter((i) => title(i).toLowerCase().includes(query.toLowerCase()));
  const n = values.filter(Boolean).length;
  function clear() {
    update(values.map(() => ""));
    find("");
    choose(-1);
    change("All relationships");
    settings.clear().catch(() => {});
  }
  function field(i: number, name: string, opts: string[]) {
    return (
      <label key={i}>
        {name}
        <select
          value={values[i]}
          onChange={(e) => {
            update(values.map((v, j) => (i === j ? e.target.value : v)));
            choose(-1);
            if (i === 4 && table) select("People");
          }}
        >
          <option value="">Any</option>
          {opts.map((v, k) => (
            <option key={v} value={i > 4 ? k : v}>
              {v}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <main>
      <div className="heading">
        <div>
          <h1>Who knows what?</h1>
          <p>
            {phone
              ? "Select a row for details. Explore communities in graph view."
              : "Select a community to expand its engineers. Select any node for details."}
          </p>
        </div>
        <div className="export">
          <a className="primary" href="#/briefing">
            <FileDown />
            Export briefing
          </a>
          <span className="demo narrow">Synthetic Demo Data</span>
        </div>
      </div>
      <div className="rail">
        <div className="stats">
          <span>
            active members <b>{members}</b>
          </span>{" "}
          ·{" "}
          <span>
            mentor utilization <b>{utilization}%</b>
          </span>{" "}
          ·{" "}
          <span>
            open risks <b>{risks.length}</b>
          </span>
        </div>
        <div className="switch">
          {["Graph", "Table"].map((v, i) => (
            <button
              key={v}
              aria-pressed={table === !!i}
              onClick={() => {
                toggle(!!i);
                if (phone) choose(-1);
              }}
            >
              {i ? <Table2 /> : <Share2 />}
              {v}
            </button>
          ))}
        </div>
      </div>
      <div
        className={
          "workspace " +
          (table ? "light" : "dark") +
          (current >= 0 ? " open" : "")
        }
      >
        <section className="surface">
          <div className="toolbar">
            {table ? (
              <select
                aria-label="Table category"
                value={section}
                onChange={(e) => {
                  select(e.target.value);
                  find("");
                }}
              >
                {[
                  "Communities",
                  "People",
                  "Mentors",
                  "Skills",
                  "Initiatives",
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            ) : (
              <select
                aria-label="Relationships"
                value={mode}
                onChange={(e) => {
                  change(e.target.value);
                  settings
                    .put({ key: "mode", value: e.target.value })
                    .catch(() => {});
                }}
              >
                {["All relationships", "Mentorship", "Collaboration"].map(
                  (v) => (
                    <option key={v}>{v}</option>
                  ),
                )}
              </select>
            )}
            <button onClick={() => show(!filter)} aria-expanded={filter}>
              <SlidersHorizontal />
              Filters {n || ""}
            </button>
            {table && (
              <input
                aria-label="Filter rows"
                type="search"
                value={query}
                placeholder="Search"
                onChange={(e) => find(e.target.value)}
              />
            )}
          </div>
          {filter && (
            <div className="filters">
              <div className="flex justify-between items-center">
                <strong>Network filters</strong>
                <button onClick={() => show(false)} aria-label="Close filters">
                  <X />
                </button>
              </div>
              {field(0, "Department", departments)}
              {field(1, "Skill", skills)}
              {field(2, "Community", groups)}
              {field(3, "Minimum years", ["3", "5", "10", "15"])}
              {field(4, "Quick query", tests)}
              <details open={!!from}>
                <summary>Shortest collaboration path</summary>
                {field(
                  5,
                  "From",
                  people.map((p) => p.name),
                )}
                {field(
                  6,
                  "To",
                  people.map((p) => p.name),
                )}
                {route.map(title).join(" → ")}
              </details>
              <div className="flex justify-between items-center">
                <button onClick={clear}>Clear filters</button>
                <button
                  className="primary"
                  onClick={() => {
                    show(false);
                    if (n && table) select("People");
                  }}
                >
                  Show {list.length} people
                </button>
              </div>
            </div>
          )}
          {!list.length ? (
            <div className="empty">
              No matching engineers.{" "}
              <button onClick={clear}>Clear filters</button>
            </div>
          ) : table ? (
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>{section}</th>
                    <th>
                      {section === "Communities"
                        ? "Active"
                        : section === "People" || section === "Mentors"
                          ? "Experience"
                          : "Members"}
                    </th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((id) => (
                    <tr
                      key={id}
                      className={current === id ? "active" : ""}
                      onClick={() => choose(id)}
                    >
                      <td>
                        <button>
                          <i className={kind(id)} />
                          {title(id)}
                        </button>
                      </td>
                      <td>
                        {id < people.length
                          ? people[id].years + " yr"
                          : id < people.length + groups.length
                            ? health[id - people.length].count
                            : list.filter((p) => related(id, p)).length}
                      </td>
                      <td>
                        <ChevronRight />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!rows.length && <p>No matching rows</p>}
            </div>
          ) : (
            <MapView {...{ phone, list, current, choose, mode, route }} />
          )}
          {!table && (
            <div className="counts">
              {groupIds.length} communities <span>/</span>{" "}
              {list.filter((p) => p.mentor).length} mentors <span>/</span>{" "}
              {list.length} engineers
            </div>
          )}
        </section>
        {current >= 0 && (
          <Inspector key={current} {...{ current, choose, phone }} />
        )}
      </div>
      <details className="metrics">
        <summary>Collaboration metrics</summary>
        {components} connected component(s) · {graph.size} collaborations ·{" "}
        {cross} across departments · {people.filter(isolated).length} isolated
        engineers ·{" "}
        {((200 * graph.size) / (graph.order * (graph.order - 1))).toFixed(2)}%
        density. Components are groups connected by paths. Density is the share
        of possible pairs who worked together. Skills do not count as
        collaborations.
      </details>
    </main>
  );
}
const tests = [
  "Networking experts",
  "Available AI mentors",
  "Department bridges",
  "Isolated engineers",
  "Sole experts",
  "Isolated communities",
];
function Inspector({ current: id, choose }: Context) {
  const p = people[id],
    h = health[id - people.length],
    Icon = icons[id - people.length] || UsersRound;
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement;
    close.current?.focus({ preventScroll: true });
    return () => prev?.focus({ preventScroll: true });
  }, []);
  const row = (i: number, info = kind(i)) => (
    <button key={i} className="row" onClick={() => choose(i)}>
      <span>
        {title(i)}
        <small>{info}</small>
      </span>
      <ChevronRight />
    </button>
  );
  const members = people.filter((v) => related(id, v));
  return (
    <aside aria-label="Inspector">
      <div className="flex items-center justify-between">
        <span className="eyebrow">
          <Icon />
          {kind(id)}
        </span>
        <button
          ref={close}
          onClick={() => choose(-1)}
          aria-label="Close inspector"
        >
          <X />
        </button>
      </div>
      <h2>{title(id)}</h2>
      {h && (
        <>
          <div className={h.days > 30 ? "warning badge" : "badge"}>
            {h.days > 30 ? "Inactive" : "Active"}
          </div>
          <dl>
            <dt>Community lead</dt>
            <dd>{people[data.communities[id - people.length].lead].name}</dd>
            <dt>Active members</dt>
            <dd>
              {h.count} / {h.size}
            </dd>
            <dt>Participation</dt>
            <dd>
              {h.size
                ? Number(((h.count * 100) / h.size).toFixed(1)) + "%"
                : "—"}
            </dd>
            <dt>Last session</dt>
            <dd>{isFinite(h.days) ? h.days + " days ago" : "No sessions"}</dd>
            <dt>Sessions in 60 days</dt>
            <dd>{h.events}</dd>
          </dl>
        </>
      )}
      {p ? (
        <>
          <p>
            {p.role} · {p.location}
            <br />
            {departments[p.dept]} · {p.years} years
          </p>
          {p.mentor && (
            <div className={"badge " + (load(id) === p.cap ? "warning" : "")}>
              {p.cap - load(id)} mentor slots available
            </div>
          )}
          {row(people.length + p.g, "Community")}
          <h3>Skills · level out of 5</h3>
          {Object.entries(p.ability).map(([s, n]) =>
            row(people.length + groups.length + Number(s), String(n)),
          )}
          {row(p.goal + (people.length + groups.length), "Learning objective")}
          {initiatives.map(
            (a, i) =>
              a.members.includes(id) &&
              row(people.length + groups.length + 40 + i, "Initiative"),
          )}
          <h3>Mentorships</h3>
          {active
            .filter((a) => a.mentor === id || a.student === id)
            .map((a) =>
              row(
                a.mentor === id ? a.student : a.mentor,
                a.mentor === id ? "Mentee" : "Mentor",
              ),
            )}
          <h3>Suggested mentors</h3>
          <p>
            Weighted fit from skills, goals, experience, availability and
            department. Dashed links show suggestions.
          </p>
          {recommend(p).map(({ m, score, shared, overlap }) =>
            row(
              m.id,
              score +
                "% fit · " +
                overlap +
                " shared hours · " +
                (shared.map((i) => skills[i]).join(", ") ||
                  "No shared skills") +
                " · " +
                (m.cap - load(m.id)) +
                " free slots",
            ),
          )}
          <h3>Collaboration</h3>
          <p>
            Degree measures direct connections (
            {((100 * graph.degree(id)) / (people.length - 1)).toFixed(1)}%).
            Betweenness measures paths that pass through this person (
            {(100 * centrality[id]).toFixed(2)}% of shortest paths).
          </p>
          {graph.neighbors(id).map((i) =>
            row(
              +i,
              Object.keys(p.ability)
                .filter((k) => people[+i].ability[+k])
                .map((k) => skills[+k])
                .join(", ") || "No shared skills",
            ),
          )}
        </>
      ) : (
        <>
          <h3>Engineers ({members.length})</h3>
          {members.map((v) =>
            row(
              v.id,
              id >= people.length + groups.length &&
                id < people.length + groups.length + 40
                ? v.ability[id - (people.length + groups.length)]
                  ? "Level " + v.ability[id - (people.length + groups.length)]
                  : "Learning objective"
                : v.mentor
                  ? load(v.id) < v.cap
                    ? "Mentor · Available"
                    : "Mentor · At capacity"
                  : v.role,
            ),
          )}
        </>
      )}
    </aside>
  );
}
function Briefing() {
  const date = new Date().toLocaleDateString("sv-SE");
  return (
    <div className="report">
      <div className="printbar">
        <a href="#/Network Explorer">
          <ArrowLeft /> Network Explorer
        </a>
        <button className="primary" onClick={() => window.print()}>
          <Printer />
          Print / Save PDF
        </button>
      </div>
      {[1, 2].map((n) => (
        <article key={n}>
          <div className="mast">
            <Brand />
            <span>Engineering mentorship program</span>
            <time>{date}</time>
          </div>
          {n === 1 ? (
            <>
              <div className="eyebrow">Leadership briefing</div>
              <h1>
                {experts(27).length === 1
                  ? "Only one engineer has expert-level BGP skills."
                  : "Engineering community health and capacity"}
              </h1>
              <p>
                The program has {members} active members and{" "}
                {capacity - active.length} open mentoring slots.{" "}
                {!people.some(
                  (p) => p.ability[27] >= 4 && p.cap > load(p.id),
                ) &&
                  "No available mentor covers Border Gateway Protocol (BGP)."}
              </p>
              <h2>Top three risks</h2>
              {risks.slice(0, 3).map((r) => (
                <section key={r.title}>
                  <div className={"badge " + r.level}>{r.level}</div>
                  <h3>{r.title}</h3>
                  <p>
                    {r.evidence} {r.action}
                  </p>
                </section>
              ))}
              <h2>Management actions</h2>
              {risks
                .slice(0, 3)
                .map(
                  (r) =>
                    people[data.communities[r.g].lead].name + " · " + r.action,
                )
                .map((v, i) => (
                  <div className="action" key={v}>
                    <b>0{i + 1}</b>
                    {v}
                  </div>
                ))}
            </>
          ) : (
            <>
              <h2>Risk register</h2>
              <table>
                <thead>
                  <tr>
                    <th>Open risk</th>
                    <th>Severity</th>
                    <th>Lead</th>
                  </tr>
                </thead>
                <tbody>
                  {risks.map((r) => (
                    <tr key={r.title}>
                      <td>
                        {r.title}
                        <small>
                          {r.evidence} {r.action}
                        </small>
                      </td>
                      <td>
                        <span className={"badge " + r.level}>{r.level}</span>
                      </td>
                      <td>{people[data.communities[r.g].lead].name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <h2>Community health</h2>
              <table>
                <thead>
                  <tr>
                    <th>Community</th>
                    <th>Active</th>
                    <th>Rate</th>
                    <th>Days since session</th>
                  </tr>
                </thead>
                <tbody>
                  {health.map((h) => (
                    <tr key={h.name}>
                      <td>{h.name}</td>
                      <td>{h.count}</td>
                      <td>
                        {h.size
                          ? Number(((h.count * 100) / h.size).toFixed(1)) + "%"
                          : "—"}
                      </td>
                      <td>{isFinite(h.days) ? h.days : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <h2>Mentorship summary</h2>
              <p>
                {active.length} of {capacity} slots filled ({utilization}%).{" "}
                {people.filter((p) => p.cap > load(p.id)).length} mentors can
                accept a new mentee.
              </p>
              <h3>Methodology</h3>
              <p>
                As of {data.reference}, active members attended a session in the
                prior 60 days. Communities with no session in 30 days are
                inactive. Experts have level-five proficiency. Capacity is
                measured in mentee slots. Risks are grouped by rule, with
                critical issues first.
              </p>
            </>
          )}
          <footer>
            Synthetic demonstration data — generated {date}
            <span>{n} / 2</span>
          </footer>
        </article>
      ))}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
