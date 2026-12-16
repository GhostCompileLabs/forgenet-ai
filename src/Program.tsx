import { useState, ReactNode } from "react";
import {
  data,
  people,
  groups,
  skills,
  departments,
  health,
  risks,
  seq,
  mentors,
  load,
  active,
  assignments,
  experts,
  utilization,
  capacity,
  save,
  resetDemo,
  recommend,
  categories,
  sessions,
  pairs,
  cross,
} from "./model";
import { form, evaluate, defaults, csv, benchmark } from "./analytics";
import { Download, ArrowUpRight } from "lucide-react";
import "./program.css";
const names = people.map((p) => p.name);
const buttons = [
  "Find expertise and compare skills across departments.",
  "Compare weighted recommendations and manage active mentorships.",
  "Assemble a team around a technical challenge.",
  "Review participation, leads and commitments.",
  "Explore technical sessions and record attendance.",
  "Review contributions with supporting evidence.",
  "Review program risks, technical coverage and collaboration.",
  "Compare methods on the current synthetic dataset.",
  "Download local records or prepare a leadership briefing.",
];
function grid(cols: string[], rows: ReactNode[][]) {
  return (
    <div className="sheet">
      <table>
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p>No matching records.</p>}
    </div>
  );
}
function pick(
  label: string,
  opts: string[],
  v: number,
  set: (i: number) => void,
  any = "",
) {
  return (
    <label>
      {label}
      <select value={v} onChange={(e) => set(+e.target.value)}>
        {any && <option value={-1}>{any}</option>}
        {opts.map((s, i) => (
          <option key={i} value={i}>
            {s}
          </option>
        ))}
      </select>
    </label>
  );
}
function input(label: string, v: string, set: (s: string) => void) {
  return (
    <label>
      {label}
      <input type="text" value={v} onChange={(e) => set(e.target.value)} />
    </label>
  );
}
function num(
  label: string,
  v: number,
  set: (n: number) => void,
  min = 0,
  max = 100,
) {
  return (
    <label>
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={v}
        onChange={(e) =>
          set(Math.max(min, Math.min(max, Math.floor(+e.target.value))))
        }
      />
    </label>
  );
}
function flip(ids: number[], id: number) {
  return ids.includes(id) ? ids.filter((n) => n !== id) : [...ids, id];
}
function Directory({ choose }: { choose: (i: number) => void }) {
  const [q, find] = useState(""),
    [d, dept] = useState(-1),
    [s, skill] = useState(-1),
    [years, exp] = useState(0),
    [compare, select] = useState<number[]>([]),
    [edit, set] = useState(-1);
  const [profile, change] = useState(people[0]);
  const rows = people.filter(
    (p) =>
      (d < 0 || p.dept === d) &&
      (s < 0 || p.ability[s]) &&
      p.years >= years &&
      [p.name, p.role, ...Object.keys(p.ability).map((k) => skills[+k])]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  function open(i: number) {
    change(
      people[i] ?? {
        ...people[0],
        id: i,
        name: "",
        mentor: false,
        cap: 0,
        ability: { 0: 3 },
        years: 3,
      },
    );
    set(i);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <div className="bar">
        {input("Search name or skill", q, find)}
        {pick("Department", departments, d, dept, "All departments")}
        {pick("Expertise", skills, s, skill, "All skills")}
        {num("Minimum years", years, exp, 0, 60)}
        <button className="primary" onClick={() => open(people.length)}>
          New engineer
        </button>
      </div>
      {edit >= 0 && (
        <section>
          <h2>Engineer profile</h2>
          <p>
            Use a synthetic identity only. Set mentor slots to zero to disable
            mentoring.
          </p>
          <div className="bar">
            {input("Synthetic name", profile.name, (v) =>
              change({ ...profile, name: v }),
            )}
            {input("Role", profile.role, (v) =>
              change({ ...profile, role: v }),
            )}
            {pick("Department", departments, profile.dept, (v) =>
              change({ ...profile, dept: v }),
            )}
            {pick("Community", groups, profile.g, (v) =>
              change({ ...profile, g: v }),
            )}
            {pick("Learning goal", skills, profile.goal, (v) =>
              change({ ...profile, goal: v }),
            )}
            {pick(
              "Location",
              ["Seattle", "New York", "London", "Singapore"],
              profile.zone,
              (v) =>
                change({
                  ...profile,
                  zone: v,
                  location: ["Seattle", "New York", "London", "Singapore"][v],
                }),
            )}
            {num(
              "Years",
              profile.years,
              (v) => change({ ...profile, years: v }),
              0,
              60,
            )}
            {num(
              "Monthly hours",
              profile.hours,
              (v) => change({ ...profile, hours: v }),
              0,
              20,
            )}
            {num(
              "Mentor slots",
              profile.cap,
              (v) => change({ ...profile, cap: v, mentor: v > 0 }),
              load(edit),
              12,
            )}
          </div>
          <details>
            <summary>Edit proficiencies (0 removes skill)</summary>
            <div className="bar">
              {skills.map((k, i) => (
                <div key={i}>
                  {num(
                    k,
                    profile.ability[i] || 0,
                    (v) => {
                      const ability = { ...profile.ability };
                      if (v) ability[i] = v;
                      else delete ability[i];
                      change({ ...profile, ability });
                    },
                    0,
                    5,
                  )}
                </div>
              ))}
            </div>
          </details>
          <button
            className="primary"
            disabled={
              !profile.name.trim() ||
              !profile.role.trim() ||
              !Object.keys(profile.ability).length ||
              names.some((n, i) => i !== edit && n === profile.name)
            }
            onClick={() =>
              save("Saved profile " + profile.name, (t) => {
                t.people[edit] = profile;
              })
            }
          >
            Save profile
          </button>{" "}
          <button onClick={() => set(-1)}>Cancel</button>
        </section>
      )}
      {compare.length > 0 && (
        <section>
          <h2>Skill comparison</h2>
          {grid(
            ["Proficiency", ...compare.map((i) => names[i])],
            skills.flatMap((s, i) =>
              compare.some((j) => people[j].ability[i])
                ? [[s, ...compare.map((j) => people[j].ability[i] || "—")]]
                : [],
            ),
          )}
        </section>
      )}
      {grid(
        [
          "Engineer · " + rows.length,
          "Department",
          "Experience",
          "Open slots",
          "Compare",
          "",
        ],
        rows.map((p) => [
          <button onClick={() => choose(p.id)}>
            {p.name}
            <ArrowUpRight />
          </button>,
          departments[p.dept],
          p.years + " yr",
          p.cap - load(p.id),
          <input
            type="checkbox"
            aria-label={"Compare " + p.name}
            checked={compare.includes(p.id)}
            onChange={() => select(flip(compare, p.id).slice(-3))}
          />,
          <button onClick={() => open(p.id)}>Edit</button>,
        ]),
      )}
    </>
  );
}
function Matching() {
  const [id, set] = useState(128),
    [goal, learn] = useState(people[id].goal),
    [w, weights] = useState([35, 25, 15, 15, 10]),
    [filter, find] = useState("");
  const sum = w.reduce((a, b) => a + b, 0),
    matches = recommend({ ...people[id], goal }, w);
  function assign(i: number) {
    if (
      load(i) >= people[i].cap ||
      id === i ||
      active.some((a) => a.student === id && a.mentor === i)
    )
      return;
    const old = active.find((a) => a.student === id);
    const notes = prompt(
      old ? "Reason for reassignment" : "Initial milestone for " + skills[goal],
      "Complete a practical exercise in " + skills[goal],
    );
    if (!notes?.trim()) return;
    save("Assigned " + names[i] + " to " + names[id], (t) => {
      if (old) t.assignments[assignments.indexOf(old)].status = "Reassigned";
      t.people[id].goal = goal;
      t.assignments.unshift({
        student: id,
        mentor: i,
        status: "Active",
        review: 30,
        notes,
        goal,
        frequency: "Monthly",
        target: 90,
      });
    });
  }
  return (
    <>
      <div className="bar">
        {pick("Mentee", names, id, (i) => {
          set(i);
          learn(people[i].goal);
        })}
        {pick("Learning objective", skills, goal, learn)}
        <button onClick={() => weights([35, 25, 15, 15, 10])}>
          Restore weights
        </button>
      </div>
      <details>
        <summary>Adjust scoring weights · {sum}%</summary>
        <div className="bar">
          {[
            "Technical skills",
            "Learning goal",
            "Experience",
            "Availability",
            "Cross-functional",
          ].map((s, i) => (
            <div key={i}>
              {num(s + " %", w[i], (n) =>
                weights(w.map((v, j) => (i === j ? n : v))),
              )}
            </div>
          ))}
        </div>
      </details>
      <h2>Recommended mentors</h2>
      <p>
        Weighted scores update as you change inputs. Check goal proficiency
        before assigning. Selecting a new mentor replaces an existing
        assignment.
      </p>
      {sum !== 100 ? (
        <p role="alert">Weights must total 100%.</p>
      ) : (
        grid(
          [
            "Mentor",
            "Shared skills",
            "Goal level",
            "Experience",
            "Shared hours",
            "Free slots",
            "Fit",
            "",
          ],
          matches.map(({ m, score, overlap, shared }) => [
            m.name,
            shared.map((i) => skills[i]).join(", ") || "None",
            m.ability[goal] || "None",
            m.years + " yr",
            overlap,
            m.cap - load(m.id),
            score + "%",
            <button onClick={() => assign(m.id)}>Assign</button>,
          ]),
        )
      )}
      <h2>Mentorship history</h2>
      <div className="bar">{input("Search by participant", filter, find)}</div>
      {grid(
        ["Mentee", "Mentor", "Objective", "Review", "Status", "Update"],
        assignments.flatMap((a, i) =>
          (names[a.student] + " " + names[a.mentor])
            .toLowerCase()
            .includes(filter.toLowerCase())
            ? [
                [
                  <>
                    {names[a.student]}
                    <small>{a.notes}</small>
                  </>,
                  names[a.mentor],
                  skills[a.goal],
                  a.status !== "Active"
                    ? "—"
                    : a.review < 0
                      ? "Overdue"
                      : a.review + " days",
                  a.status,
                  a.status === "Active" ? (
                    <select
                      aria-label={"Update " + names[a.student]}
                      value=""
                      onChange={(e) => {
                        const status = e.target.value;
                        if (status === "Reassign") {
                          set(a.student);
                          learn(a.goal);
                          window.scrollTo(0, 0);
                          return;
                        }
                        const note = prompt(
                          "Record feedback, milestone or outcome",
                        );
                        if (note?.trim())
                          save(status + " · " + names[a.student], (t) => {
                            Object.assign(t.assignments[i], {
                              status,
                              notes: a.notes + " · " + note,
                              review: 30,
                            });
                          });
                      }}
                    >
                      <option value="">Actions</option>
                      <option value="Active">Log review</option>
                      <option>Reassign</option>
                      <option>Completed</option>
                      <option>Terminated</option>
                    </select>
                  ) : (
                    "—"
                  ),
                ],
              ]
            : [],
        ),
      )}
    </>
  );
}
function Builder() {
  const [o, set] = useState(defaults),
    [name, rename] = useState("Predicting Enterprise Network Failures"),
    [problem, describe] = useState("Predict outages from network telemetry."),
    [months, duration] = useState(3),
    [locked, lock] = useState<number[]>([]),
    [ids, result] = useState<number[]>([]),
    [alt, alternative] = useState<number[]>([]),
    [error, warn] = useState("");
  function run(omit: number[] = []) {
    try {
      const a = form(o, locked, omit);
      result(a);
      warn("");
      const other = a.find((i) => !locked.includes(i));
      alternative(other === undefined ? [] : form(o, locked, [other]));
    } catch (e) {
      warn(String(e));
      result([]);
      alternative([]);
    }
  }
  const m = evaluate(ids, o);
  function update(part: Partial<typeof o>) {
    set({ ...o, ...part });
    result([]);
    alternative([]);
  }
  return (
    <>
      <div className="bar">
        {input("Initiative", name, rename)}
        {input("Problem", problem, describe)}
        {num("Team size", o.size, (n) => update({ size: n }), 1, 15)}
        {num("Minimum level", o.level, (n) => update({ level: n }), 1, 5)}
        {num("Hours / month each", o.hours, (n) => update({ hours: n }), 1, 40)}
        {num("Months", months, duration, 1, 24)}
      </div>
      <h3>Required expertise</h3>
      <div className="bar">
        {o.required.map((i) => (
          <button
            key={i}
            onClick={() => update({ required: flip(o.required, i) })}
          >
            {skills[i]} ×
          </button>
        ))}
        {pick(
          "Add skill",
          skills,
          -1,
          (i) => {
            if (i >= 0 && !o.required.includes(i))
              update({ required: [...o.required, i] });
          },
          "Select skill",
        )}
      </div>
      <details>
        <summary>Required roles and preferences</summary>
        <div className="bar">
          {Array.from(new Set(people.map((p) => p.role))).map((r) => (
            <label key={r}>
              <input
                type="checkbox"
                checked={o.roles.includes(r)}
                onChange={() =>
                  update({
                    roles: o.roles.includes(r)
                      ? o.roles.filter((x) => x !== r)
                      : [...o.roles, r],
                  })
                }
              />
              {r}
            </label>
          ))}
          <label>
            <input
              type="checkbox"
              checked={o.cross}
              onChange={() => update({ cross: !o.cross })}
            />
            Cross-department
          </label>
          <label>
            <input
              type="checkbox"
              checked={o.overlap}
              onChange={() => update({ overlap: !o.overlap })}
            />
            Working-hour overlap
          </label>
        </div>
      </details>
      <div className="bar">
        <button className="primary" onClick={() => run()}>
          Generate team
        </button>
        {locked.length > 0 && (
          <button onClick={() => lock([])}>
            Release {locked.length} locks
          </button>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {!!ids.length && (
        <>
          <h2>Team fit {m.score.toFixed(1)}%</h2>
          <p>
            {Math.round(m.coverage * 100)}% coverage · {m.groups} departments ·{" "}
            {m.hours * months} available hours · {m.overlap} shared hours daily
            · Missing skills{" "}
            {m.missing.map((i) => skills[i]).join(", ") || "none"}
          </p>
          {grid(
            [
              "Engineer",
              "Responsibilities",
              "Department",
              "Hours / month",
              "Lock",
              "",
            ],
            ids.map((i) => [
              names[i],
              o.required
                .filter((k) => people[i].ability[k] >= o.level)
                .map((k) => skills[k])
                .join(", ") || people[i].role,
              departments[people[i].dept],
              people[i].hours,
              <input
                aria-label={"Lock " + names[i]}
                type="checkbox"
                checked={locked.includes(i)}
                onChange={() => {
                  lock(flip(locked, i));
                  alternative([]);
                }}
              />,
              <button disabled={locked.includes(i)} onClick={() => run([i])}>
                Replace
              </button>,
            ]),
          )}
          {!!alt.length && (
            <p>
              Alternative · {evaluate(alt, o).score.toFixed(1)}% fit ·{" "}
              {alt.map((i) => names[i]).join(", ")}{" "}
              <button
                onClick={() => {
                  result(alt);
                  alternative(ids);
                }}
              >
                Use alternative
              </button>
            </p>
          )}
          <div className="bar">
            <button
              disabled={!name.trim()}
              onClick={() =>
                save("Saved " + name, (t) =>
                  t.teams.unshift({
                    name,
                    members: ids,
                    score: m.score,
                    coverage: m.coverage,
                    ...{ problem, months, options: o },
                  }),
                )
              }
            >
              Save team
            </button>
            <button
              onClick={() =>
                csv(
                  name,
                  ids.map((i) => ({
                    name: names[i],
                    role: people[i].role,
                    hours: people[i].hours,
                  })),
                )
              }
            >
              Export team
            </button>
          </div>
        </>
      )}
      {data.teams.length > 0 &&
        grid(
          ["Saved teams", "Members", "Fit"],
          data.teams.map((t) => [
            t.name,
            t.members.map((i) => names[i]).join(", "),
            t.score.toFixed(1) + "%",
          ]),
        )}
    </>
  );
}
function Communities() {
  const [g, set] = useState(0),
    [c, edit] = useState(data.communities[0]),
    [person, select] = useState(0);
  const h = health[g],
    events = sessions.filter((a) => a.g === g && a.days >= 0 && a.days <= 60);
  return (
    <>
      {grid(
        [
          "Community",
          "Lead",
          "Active",
          "Participation",
          "Days since session",
          "Health",
        ],
        health.map((v, i) => [
          <button
            onClick={() => {
              set(i);
              edit(data.communities[i]);
            }}
          >
            {v.name}
          </button>,
          names[data.communities[i].lead],
          v.count + " / " + v.size,
          v.size ? ((100 * v.count) / v.size).toFixed(1) + "%" : "—",
          isFinite(v.days) ? v.days : "—",
          <span className={"badge " + (v.days > 30 ? "Warning" : "")}>
            {v.days > 30 ? "Inactive" : "Active"}
          </span>,
        ]),
      )}
      <div className="bar">
        <button
          onClick={() => {
            set(groups.length);
            edit({ name: "", lead: 0, objective: "", action: "" });
          }}
        >
          New community
        </button>
        <a href="#/Knowledge Exchange">Manage sessions</a>
      </div>
      <h2>{h?.name || "New community"}</h2>
      <div className="bar">
        {input("Name", c.name, (name) => edit({ ...c, name }))}
        {pick("Community lead", names, c.lead, (lead) => edit({ ...c, lead }))}
        {input("Objective", c.objective, (objective) =>
          edit({ ...c, objective }),
        )}
        {input("Open commitment", c.action, (action) => edit({ ...c, action }))}
        <button
          className="primary"
          disabled={
            !c.name.trim() || groups.some((v, i) => i !== g && v === c.name)
          }
          onClick={() =>
            save("Community · " + c.name, (t) => {
              t.communities[g] = c;
            })
          }
        >
          Save community
        </button>
      </div>
      {h && (
        <>
          <p>
            {events.length} sessions in 60 days ·{" "}
            {
              people.filter(
                (p) =>
                  events.filter((e) => e.attendees.includes(p.id)).length > 1,
              ).length
            }{" "}
            repeat attendees ·{" "}
            {
              new Set(
                events.flatMap((e) => e.attendees.map((i) => people[i].dept)),
              ).size
            }{" "}
            departments represented
          </p>
          <div className="bar">
            {pick("Move engineer into this community", names, person, select)}
            <button
              disabled={people[person].g === g}
              onClick={() =>
                save("Moved " + names[person] + " to " + h.name, (t) => {
                  t.people[person].g = g;
                })
              }
            >
              Move member
            </button>
          </div>
          {grid(
            ["Members", "Department", "Presentations"],
            people
              .filter((p) => p.g === g)
              .map((p) => [
                p.name,
                departments[p.dept],
                sessions.filter((e) => e.days >= 0 && e.presenter === p.id)
                  .length,
              ]),
          )}
        </>
      )}
    </>
  );
}
function Exchange() {
  const [q, find] = useState(""),
    [g, filter] = useState(-1),
    [learner, choose] = useState(-1),
    [id, set] = useState(-1),
    [item, edit] = useState(sessions[0]);
  function open(i: number) {
    set(i);
    edit(sessions[i] ?? { ...sessions[0], title: "", attendees: [], days: 0 });
    window.scrollTo(0, 0);
  }
  return (
    <>
      <div className="bar">
        {input("Session, topic or presenter", q, find)}
        {pick("Community", groups, g, filter, "All communities")}
        {pick("Recommend for", names, learner, choose, "All members")}
        <button className="primary" onClick={() => open(sessions.length)}>
          New session
        </button>
      </div>
      {id >= 0 && (
        <section>
          <h2>Session details</h2>
          <div className="bar">
            {input("Title", item.title, (title) => edit({ ...item, title }))}
            {pick("Topic", skills, item.skill, (skill) =>
              edit({ ...item, skill }),
            )}
            {pick("Presenter", names, item.presenter, (presenter) =>
              edit({ ...item, presenter }),
            )}
            {pick("Host", groups, item.g, (g) => edit({ ...item, g }))}
            {input("Agenda, notes and next steps", item.summary, (summary) =>
              edit({ ...item, summary }),
            )}
            {num(
              "Minutes",
              item.duration,
              (duration) => edit({ ...item, duration }),
              1,
              480,
            )}
            <label>
              Date
              <input
                type="date"
                value={sessionDate(item.days)}
                onChange={(e) => {
                  if (e.target.value)
                    edit({
                      ...item,
                      days:
                        (Date.parse(data.reference) -
                          Date.parse(e.target.value)) /
                        86400000,
                    });
                }}
              />
            </label>
          </div>
          <details>
            <summary>Attendance · {item.attendees.length} engineers</summary>
            <div className="bar attendees">
              {people.map((p) => (
                <label key={p.id}>
                  <input
                    type="checkbox"
                    checked={item.attendees.includes(p.id)}
                    onChange={() =>
                      edit({ ...item, attendees: flip(item.attendees, p.id) })
                    }
                  />
                  {p.name}
                </label>
              ))}
            </div>
          </details>
          <div className="bar">
            <button
              className="primary"
              disabled={!item.title.trim()}
              onClick={() =>
                save("Session · " + item.title, (t) => {
                  t.sessions[id] = item;
                })
              }
            >
              Save session
            </button>
            <button onClick={() => set(-1)}>Cancel</button>
          </div>
        </section>
      )}
      {learner >= 0 && (
        <p>
          Sorted by learning objective ({skills[people[learner].goal]}), then
          existing skills.
        </p>
      )}
      {grid(
        ["Session", "Presenter", "Community", "Date", "Attendees"],
        sessions
          .map((a, i) => ({
            ...a,
            i,
            rank:
              learner < 0
                ? 0
                : people[learner].goal === a.skill
                  ? 10
                  : people[learner].ability[a.skill] || 0,
          }))
          .filter(
            (a) =>
              (g < 0 || a.g === g) &&
              [a.title, skills[a.skill], names[a.presenter]]
                .join(" ")
                .toLowerCase()
                .includes(q.toLowerCase()),
          )
          .sort((a, b) => b.rank - a.rank || a.days - b.days)
          .map((a) => [
            <>
              <button onClick={() => open(a.i)}>{a.title}</button>
              <small>{a.summary}</small>
            </>,
            names[a.presenter],
            groups[a.g],
            sessionDate(a.days),
            a.days < 0 ? "Scheduled" : a.attendees.length,
          ]),
      )}
    </>
  );
}
const sessionDate = (days: number) =>
  new Date(Date.parse(data.reference) - days * 86400000)
    .toISOString()
    .slice(0, 10);
function Recognition() {
  const [id, set] = useState(0),
    [cat, category] = useState(0),
    [reason, why] = useState(""),
    [evidence, proof] = useState("");
  return (
    <>
      <div className="bar">
        {pick("Nominee", names, id, set)}
        {pick("Category", categories, cat, category)}
        {input("Rationale", reason, why)}
        {input("Contribution evidence", evidence, proof)}
        <button
          className="primary"
          disabled={!evidence.trim() || !reason.trim()}
          onClick={() =>
            save("Nominated " + names[id], (t) =>
              t.awards.unshift({
                person: id,
                category: categories[cat],
                reason,
                evidence,
                status: "Pending",
              }),
            )
          }
        >
          Nominate
        </button>
      </div>
      <details>
        <summary>Approved recognition by department</summary>
        {grid(
          ["Department", "Awards"],
          departments.map((d, i) => [
            d,
            data.awards.filter(
              (a) => a.status === "Approved" && people[a.person].dept === i,
            ).length,
          ]),
        )}
      </details>
      {grid(
        ["Nominee", "Category", "Rationale", "Evidence", "Decision"],
        data.awards.map((a, i) => [
          names[a.person],
          a.category,
          a.reason,
          a.evidence,
          a.status === "Pending" ? (
            <>
              {["Approved", "Declined"].map((v) => (
                <button
                  key={v}
                  onClick={() =>
                    save(v + " nomination for " + names[a.person], (t) => {
                      t.awards[i].status = v;
                    })
                  }
                >
                  {v.slice(0, -1)}
                </button>
              ))}
            </>
          ) : (
            a.status
          ),
        ]),
      )}
    </>
  );
}
const pct = (v: number) => (100 * v).toFixed(1) + "%";
function Insights() {
  const [view, set] = useState(0);
  return (
    <>
      <div className="bar">
        {pick(
          "Analysis",
          [
            "Open risks",
            "Expertise by department",
            "Department collaboration",
            "Community engagement",
            "Mentor capacity",
          ],
          view,
          set,
        )}
        <a className="primary" href="#/briefing">
          Export briefing
        </a>
      </div>
      <p>
        {people.length} engineers · {active.length} active mentorships ·{" "}
        {utilization}% utilization · {capacity - active.length} free slots ·{" "}
        {pct(cross / pairs.length)} cross-department collaborations ·{" "}
        {skills.filter((_, i) => experts(i).length).length} skills with experts
      </p>
      {view === 0
        ? grid(
            ["Open risk", "Severity", "Evidence", "Lead", "Recommended action"],
            risks.map((r) => [
              r.title,
              <span className={"badge " + r.level}>{r.level}</span>,
              r.evidence,
              names[data.communities[r.g].lead],
              r.action,
            ]),
          )
        : view === 1
          ? grid(
              ["Level-five skill", ...departments],
              skills.map((s, i) => [
                s,
                ...departments.map((_, j) => {
                  const n = experts(i).filter((p) => p.dept === j).length;
                  return (
                    <span
                      className="cell"
                      style={{ background: n ? "#d1ede1" : "#f9e9da" }}
                    >
                      {n}
                    </span>
                  );
                }),
              ]),
            )
          : view === 2
            ? grid(
                ["Shared projects", ...departments],
                departments.map((d, i) => [
                  d,
                  ...departments.map(
                    (_, j) =>
                      pairs.filter(
                        ([a, b]) =>
                          [people[a].dept, people[b].dept].sort().join() ===
                          [i, j].sort().join(),
                      ).length,
                  ),
                ]),
              )
            : view === 3
              ? grid(
                  ["Community", "Active", "Sessions", "Days since session"],
                  health.map((h) => [h.name, h.count, h.events, h.days]),
                )
              : grid(
                  ["Area", "Mentors", "Filled", "Capacity"],
                  groups.map((g, i) => {
                    const m = mentors.filter((p) => p.g === i);
                    return [
                      g,
                      m.length,
                      m.reduce((a, p) => a + load(p.id), 0),
                      m.reduce((a, p) => a + p.cap, 0),
                    ];
                  }),
                )}
    </>
  );
}
function Lab() {
  const [seed, set] = useState(42),
    [busy, run] = useState(false),
    [view, show] = useState(0);
  const rows = data.results.filter(
      (r) => r.experiment === ["Mentors", "Teams", "Knowledge"][view],
    ),
    keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r)))).filter(
      (k) => k !== "experiment",
    );
  return (
    <>
      <div className="bar">
        {num("Random seed", seed, set, 1, 1000000)}
        {pick(
          "Experiment",
          ["Mentor matching", "Team formation", "Knowledge loss"],
          view,
          show,
        )}
        <button
          disabled={busy}
          className="primary"
          onClick={() => {
            run(true);
            setTimeout(() => {
              const results = benchmark(seed);
              save("Benchmark · seed " + seed, (t) => {
                t.results = results.map((row) => ({ ...row, seed }));
              });
            }, 60);
          }}
        >
          {busy ? "Evaluating…" : "Run benchmark"}
        </button>
        <button
          disabled={!rows.length}
          onClick={() => csv("Benchmark", data.results)}
        >
          Download CSV
        </button>
        {data.results.length > 0 && (
          <button
            onClick={() =>
              save("Cleared simulation output", (t) => {
                t.results = [];
              })
            }
          >
            Clear simulation
          </button>
        )}
      </div>
      <h2>
        {
          ["Ranking quality", "Skill coverage", "Skills losing every expert"][
            view
          ]
        }
      </h2>
      <p>
        {
          [
            "Relevance requires advanced goal proficiency and two more years of experience. Precision measures relevant results in the top five. MRR rewards early hits. nDCG discounts lower ranks.",
            "Twenty skill sets are rotated from the default challenge. Each method uses the same pool and five seats.",
            "Expert removal uses inverse redundancy across level-five skills. Random removal averages twenty trials.",
          ][view]
        }
      </p>
      {!rows.length ? (
        <p>Run the three experiments to generate results.</p>
      ) : (
        <>
          {rows.map((r, i) => {
            const v = Number(r[["precision", "coverage", "lost"][view]]);
            return (
              <div className="line" key={i}>
                <span>
                  {r.method} {r.split || r.removed}
                </span>
                <meter
                  min="0"
                  max={
                    view === 2
                      ? Math.max(...rows.map((r) => Number(r.lost)), 1)
                      : 1
                  }
                  value={v}
                />
                {view === 2 ? v : pct(v)}
              </div>
            );
          })}
          {grid(
            keys,
            rows.map((r) => keys.map((k) => r[k])),
          )}
          <p>
            Timings in milliseconds vary by device. Results are a snapshot of
            the last run. Simulations use copies and leave all original profiles
            intact. Synthetic relevance labels do not measure real mentorship
            outcomes.
          </p>
        </>
      )}
    </>
  );
}
function Reports() {
  const reports: [string, object[]][] = [
    [
      "Engineering directory",
      people.map((p) => ({
        name: p.name,
        role: p.role,
        department: departments[p.dept],
        years: p.years,
        location: p.location,
        goal: skills[p.goal],
      })),
    ],
    [
      "Technical skill inventory",
      people.flatMap((p) =>
        Object.entries(p.ability).map(([i, level]) => ({
          person: p.name,
          skill: skills[+i],
          level,
        })),
      ),
    ],
    [
      "Mentor availability",
      mentors.map((p) => ({
        name: p.name,
        capacity: p.cap,
        free: p.cap - load(p.id),
      })),
    ],
    ["Mentorship assignments", assignments],
    ["Mentorship outcomes", assignments.filter((a) => a.status !== "Active")],
    [
      "Team recommendations",
      data.teams.map((t) => ({
        name: t.name,
        members: t.members.map((i) => names[i]).join(", "),
        score: t.score,
        coverage: t.coverage,
      })),
    ],
    [
      "Community memberships",
      people.map((p) => ({ name: p.name, group: groups[p.g] })),
    ],
    [
      "Technical session attendance",
      sessions.flatMap((s) =>
        s.attendees.map((i) => ({
          title: s.title,
          date: sessionDate(s.days),
          member: names[i],
        })),
      ),
    ],
    [
      "Knowledge concentration",
      skills.map((skill, i) => ({ skill, experts: experts(i).length })),
    ],
    ["Organizational risks", risks],
    ["Recognition history", data.awards],
    ["Experimental benchmark results", data.results],
    ["Audit history", data.history],
  ];
  return (
    <>
      <div className="bar">
        <a className="primary" href="#/briefing">
          Export briefing
        </a>
        <button onClick={resetDemo}>Reset demo</button>
      </div>
      {grid(
        ["Report", "Records", "Export"],
        reports.map(([s, r]) => [
          s,
          r.length,
          <button disabled={!r.length} onClick={() => csv(s, r)}>
            <Download /> CSV
          </button>,
        ]),
      )}
    </>
  );
}
export function Program({
  tab,
  page,
  choose,
}: {
  tab: number;
  page: string;
  choose: (i: number) => void;
}) {
  const Screen = [
    Directory,
    Matching,
    Builder,
    Communities,
    Exchange,
    Recognition,
    Insights,
    Lab,
    Reports,
  ][tab - 1];
  return (
    <main className="program">
      <div className="eyebrow">Synthetic demo data · {data.reference}</div>
      <h1>{page}</h1>
      <p>{buttons[tab - 1]}</p>
      {Screen ? (
        <Screen choose={choose} />
      ) : (
        <a href="#/Network Explorer">Return to Network Explorer</a>
      )}
    </main>
  );
}
