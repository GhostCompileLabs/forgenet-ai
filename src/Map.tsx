import { useEffect, useRef, useState } from "react";
import { select, zoom, zoomIdentity } from "d3";
import {
  Cloud,
  Network,
  BrainCircuit,
  Database,
  ShieldCheck,
  Plus,
  Minus,
  Maximize,
  RotateCcw,
} from "lucide-react";
import {
  groups,
  people,
  pairs,
  active,
  skills,
  initiatives,
  recommend,
  Person,
} from "./model";
export const icons = [Network, BrainCircuit, Cloud, Database, ShieldCheck];
export const title = (id: number) =>
  id < people.length
    ? people[id].name
    : id < people.length + groups.length
      ? groups[id - people.length]
      : id < people.length + groups.length + 40
        ? skills[id - (people.length + groups.length)]
        : initiatives[id - (people.length + groups.length + 40)].name;
export const kind = (id: number) =>
  people[id]?.mentor
    ? "Mentor"
    : id < people.length
      ? "Engineer"
      : id < people.length + groups.length
        ? "Community"
        : id < people.length + groups.length + 40
          ? "Skill"
          : "Initiative";
export const related = (id: number, p: Person) =>
  id < people.length
    ? id === p.id
    : id < people.length + groups.length
      ? p.g === id - people.length
      : id < people.length + groups.length + 40
        ? !!p.ability[id - (people.length + groups.length)] ||
          p.goal === id - (people.length + groups.length)
        : initiatives[
            id - (people.length + groups.length + 40)
          ].members.includes(p.id);
type Props = {
  list: Person[];
  current: number;
  choose: (id: number) => void;
  mode: string;
  phone: boolean;
  route: number[];
};
export function MapView({ list, current, choose, mode, phone, route }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const [control] = useState(() =>
    zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.55, 4])
      .filter((e) => e.type !== "wheel" || e.ctrlKey),
  );
  const [ratio, setRatio] = useState(1);
  useEffect(() => {
    const el = ref.current!,
      svg = select(el);
    control.on("zoom", (e) => {
      svg.select(".world").attr("transform", e.transform);
      setRatio(e.transform.k);
    });
    svg.call(control).on("dblclick.zoom", null);
    return () => {
      svg.on(".zoom", null);
    };
  }, []);
  const reset = () => control.transform(select(ref.current!), zoomIdentity);
  useEffect(() => {
    if (
      !phone &&
      current >= people.length &&
      current < people.length + groups.length
    ) {
      const [x, y] = centers[current - people.length];
      control.transform(
        select(ref.current!),
        zoomIdentity
          .translate(640, 280)
          .scale(1.18)
          .translate(
            -Math.min(780, Math.max(500, x)),
            -Math.min(325, Math.max(235, y)),
          ),
      );
    } else reset();
  }, [current, phone]);
  const W = phone ? 350 : 1280,
    H = phone ? 520 : 560;
  const centers = phone
    ? [
        [100, 119],
        [249, 183],
        [94, 266],
        [242, 340],
        [103, 407],
      ]
    : [
        [182, 199],
        [397, 369],
        [638, 185],
        [873, 371],
        [1098, 199],
      ];
  if (groups.length > 5)
    groups.forEach((_, g) => {
      centers[g] = phone
        ? [g % 2 ? 245 : 100, 90 + (g * 340) / (groups.length - 1)]
        : [145 + (g * 990) / (groups.length - 1), g % 2 ? 370 : 175];
    });
  const nodes: { id: number; x: number; y: number }[] = [],
    edges: [number, number][] = [];
  const expanded = current >= 0 && !phone;
  const rec =
    current >= 0 && current < people.length
      ? recommend(people[current]).map((r) => r.m.id)
      : [];
  const visible = list.filter(
    (p) =>
      !phone &&
      (p.mentor ||
        (list.length < people.length && current < 0) ||
        (expanded && related(current, p)) ||
        route.includes(p.id) ||
        (current >= 0 &&
          current < people.length &&
          graphRelated(current, p.id))),
  );
  function graphRelated(a: number, b: number) {
    return (
      pairs.some((e) => e.includes(a) && e.includes(b)) ||
      active.some(
        (e) =>
          [e.student, e.mentor].includes(a) &&
          [e.student, e.mentor].includes(b),
      )
    );
  }
  centers.forEach(([x, y], g) => {
    if (!list.some((p) => p.g === g)) return;
    nodes.push({ id: people.length + g, x, y });
    const ps = visible.filter((p) => p.g === g);
    ps.forEach((p, i) => {
      const outer = i >= 10,
        n = outer ? ps.length - 10 : Math.min(10, ps.length);
      const angle =
        (2 * Math.PI * (outer ? i - 10 : i)) / n + g * 0.58 + (i % 3) * 0.073;
      const r = outer
        ? 142 + (i % 2) * 17
        : [109, 83, 118, 97, 114, 89, 125, 93, 106, 87][i];
      const dx = r * Math.cos(angle);
      let dy = r * 0.87 * Math.sin(angle);
      // Reserve a clear strip for the community label below each hub.
      if (Math.abs(dx) < [95, 79, 70, 77, 57][g] && dy > 23 && dy < 72) dy = 72;
      nodes.push({ id: p.id, x: x + dx, y: y + dy });
      edges.push([p.id, people.length + g]);
    });
  });
  const byId = (id: number) => nodes.find((n) => n.id === id);
  const links =
    mode === "Mentorship"
      ? active.map((a) => [a.mentor, a.student])
      : mode === "Collaboration"
        ? pairs
        : [...pairs, ...active.map((a) => [a.mentor, a.student])];
  const aggregate = new Set<string>();
  links.forEach(([a, b]) => {
    if (!list.some((p) => p.id === a) || !list.some((p) => p.id === b)) return;
    if (byId(a) && byId(b)) edges.push([a, b]);
    else if (people[a].g !== people[b].g) {
      const [u, v] = [
        people.length + people[a].g,
        people.length + people[b].g,
      ].sort();
      if (!aggregate.has(u + "," + v)) {
        aggregate.add(u + "," + v);
        edges.push([u, v]);
      }
    }
  });
  if (current >= 0 && current < people.length && !phone) {
    const p = people[current];
    const extra = [
      ...Object.keys(p.ability).map(
        (i) => people.length + groups.length + Number(i),
      ),
      people.length + groups.length + p.goal,
      ...initiatives.flatMap((a, i) =>
        a.members.includes(current)
          ? [people.length + groups.length + 40 + i]
          : [],
      ),
    ];
    Array.from(new Set(extra)).forEach((id, i) => {
      nodes.push({ id, x: 90 + i * 157, y: 502 });
      edges.push([current, id]);
    });
    rec.forEach((id) => {
      if (byId(id)) edges.push([current, id]);
    });
  } else if (current >= people.length + groups.length && !phone) {
    nodes.push({ id: current, x: 640, y: 514 });
    visible
      .filter((p) => related(current, p))
      .forEach((p) => edges.push([p.id, current]));
  }
  const connected = new Set(edges.filter((e) => e.includes(current)).flat());
  const lit = (id: number) =>
    current < 0 || id === current || connected.has(id) || route.includes(id);
  return (
    <div className="map">
      <svg
        ref={ref}
        className="plot"
        viewBox={"0 0 " + W + " " + H}
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="grid"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r=".85" fill="#24302a" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        <g className="world">
          {edges.map(([a, b], i) => {
            const u = byId(a)!,
              v = byId(b)!,
              on =
                a === current ||
                b === current ||
                route.some(
                  (n, j) =>
                    (n === a && route[j + 1] === b) ||
                    (n === b && route[j + 1] === a),
                );
            const bend = Math.abs(u.x - v.x) * 0.16 * (i % 2 ? 1 : -1);
            return (
              <path
                key={i}
                d={
                  "M" +
                  u.x +
                  " " +
                  u.y +
                  " Q" +
                  (u.x + v.x) / 2 +
                  " " +
                  ((u.y + v.y) / 2 + bend) +
                  " " +
                  v.x +
                  " " +
                  v.y
                }
                fill="none"
                stroke={on ? "#4ADE80" : "#1E2622"}
                strokeOpacity={on ? 0.9 : 0.6}
                opacity={current < 0 || on ? 1 : 0.25}
                strokeWidth={on ? 1.7 : 1.6}
                strokeDasharray={
                  rec.includes(a === current ? b : a) && on ? "5 4" : undefined
                }
              />
            );
          })}
          {nodes
            .sort(
              (a, b) => Number(lit(a.id)) - Number(lit(b.id)) || a.id - b.id,
            )
            .map(({ id, x, y }) => {
              const community =
                  id >= people.length && id < people.length + groups.length,
                Icon = icons[id - people.length] || Network,
                mentor = people[id]?.mentor;
              const label =
                community ||
                id >= people.length + groups.length ||
                current === id ||
                (!expanded &&
                  !nodes.some(
                    (n) =>
                      n.id !== id &&
                      Math.abs(n.x - x) < 45 &&
                      Math.abs(
                        n.y -
                          y -
                          (y < centers[people[id].g][1] - 20 ? -23 : 22),
                      ) < 16,
                  ) &&
                  mentor &&
                  [0, 3, 6].includes(Math.floor(id / 5))) ||
                route.includes(id);
              return (
                <g
                  key={id}
                  transform={"translate(" + x + "," + y + ")"}
                  opacity={lit(id) ? 1 : 0.25}
                  onClick={() => choose(id)}
                  className="node"
                  fill="#111614"
                  stroke={id === current ? "white" : "#5C6B66"}
                  strokeWidth={id === current ? 1.5 : 1}
                >
                  <title>
                    {title(id)} · {kind(id)}
                  </title>
                  {community ? (
                    <>
                      <path d="M0 -31 27 -15.5 27 15.5 0 31 -27 15.5 -27 -15.5Z" />
                      <Icon
                        x={-12}
                        y={-12}
                        size={24}
                        color="#E8EDE9"
                        strokeWidth={1.5}
                      />
                    </>
                  ) : id >= people.length + groups.length ? (
                    <rect
                      x="-7"
                      y="-7"
                      width="14"
                      height="14"
                      transform={
                        id < people.length + groups.length + 40
                          ? "rotate(45)"
                          : ""
                      }
                    />
                  ) : (
                    <>
                      <circle r={mentor ? 8 : 5} />
                      {mentor && (
                        <circle
                          r="11"
                          fill="none"
                          stroke="#4ADE80"
                          strokeWidth="1.5"
                        />
                      )}
                    </>
                  )}
                  {label && (
                    <text
                      y={
                        community
                          ? 50
                          : mentor && y < centers[people[id].g][1] - 20
                            ? -19
                            : 26
                      }
                      textAnchor="middle"
                    >
                      {title(id)}
                    </text>
                  )}
                </g>
              );
            })}
        </g>
      </svg>
      <div className="legend">
        {(phone
          ? ["Community"]
          : expanded || list.length < people.length
            ? ["Community", "Mentor", "Engineer", "Skill", "Initiative"]
            : ["Community", "Mentor"]
        ).map((k) => (
          <span key={k}>
            <i className={k} />
            {k}
          </span>
        ))}
      </div>
      <div className="zoom">
        <button
          aria-label="Zoom out"
          onClick={() => control.scaleBy(select(ref.current!), 0.8)}
        >
          <Minus />
        </button>
        <output>{Math.round(ratio * 100)}%</output>
        <button
          aria-label="Zoom in"
          onClick={() => control.scaleBy(select(ref.current!), 1.25)}
        >
          <Plus />
        </button>
        <button
          aria-label="Reset graph"
          onClick={() => {
            reset();
            choose(-1);
          }}
        >
          <RotateCcw />
        </button>
        <button
          aria-label="Toggle fullscreen"
          onClick={() =>
            document.fullscreenElement
              ? document.exitFullscreen()
              : ref.current?.closest(".workspace")?.requestFullscreen()
          }
        >
          <Maximize />
        </button>
      </div>
    </div>
  );
}
