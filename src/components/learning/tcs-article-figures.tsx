"use client";

import { useState } from "react";

// Ink-line figures for the long-form articles: thin strokes, paper ground, one gold accent.
const ink = "#2b2a26",
  paper = "#f6f2ea",
  rule = "#cfc6b2",
  muted = "#6f685c",
  gold = "#b8873a";
const serif = "Iowan Old Style, Songti SC, serif";

// ── Log-rank ─────────────────────────────────────────────────────────────

/** The protocol for x ≥ y on 2-bit numbers: high bits first, then low bits. */
type Region = { rows: [number, number]; cols: [number, number] };
function geTrace(x: number, y: number) {
  const steps: { region: Region; say: [string, string] }[] = [
    {
      region: { rows: [0, 4], cols: [0, 4] },
      say: ["开始：16 格都可能", "Start: all 16 cells"],
    },
  ];
  const xh = x >> 1,
    yh = y >> 1,
    xl = x & 1,
    yl = y & 1;
  const r: [number, number] = [xh * 2, xh * 2 + 2];
  steps.push({
    region: { rows: r, cols: [0, 4] },
    say: [`Alice 说 x 高位 ${xh}`, `Alice sends x's high bit ${xh}`],
  });
  const c: [number, number] = [yh * 2, yh * 2 + 2];
  steps.push({
    region: { rows: r, cols: c },
    say: [`Bob 说 y 高位 ${yh}`, `Bob sends y's high bit ${yh}`],
  });
  if (xh !== yh) return steps;
  const r2: [number, number] = [x, x + 1];
  steps.push({
    region: { rows: r2, cols: c },
    say: [`Alice 说 x 低位 ${xl}`, `Alice sends x's low bit ${xl}`],
  });
  if (xl === 1) return steps;
  steps.push({
    region: { rows: r2, cols: [y, y + 1] },
    say: [`Bob 说 y 低位 ${yl}`, `Bob sends y's low bit ${yl}`],
  });
  return steps;
}

const bits = (i: number) => i.toString(2).padStart(2, "0");

export function RankFigure({ en }: { en: boolean }) {
  // The eight leaf rectangles of the protocol above, as [row, col, rows, cols].
  const leaves = [
    [2, 0, 2, 2],
    [0, 2, 2, 2],
    [1, 0, 1, 2],
    [0, 0, 1, 1],
    [0, 1, 1, 1],
    [3, 2, 1, 2],
    [2, 2, 1, 1],
    [2, 3, 1, 1],
  ];
  return (
    <svg viewBox="0 0 640 250" width="100%" fontFamily={serif} role="img">
      <title>
        {en
          ? "The x ≥ y table with its eight leaf rectangles, and the protocol tree"
          : "x ≥ y 的答案表、八块叶子矩形与协议树"}
      </title>
      <defs>
        <pattern
          id="tcs-ink-hatch"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <rect width="5" height="5" fill={ink} />
          <line x1="0" y1="0" x2="0" y2="5" stroke="#3a3832" strokeWidth="2" />
        </pattern>
      </defs>
      <g transform="translate(46,26)">
        <text x="96" y="-8" fontSize="12" fill={muted} textAnchor="middle">
          y →
        </text>
        <text x="-30" y="100" fontSize="12" fill={muted} textAnchor="middle">
          x ↓
        </text>
        {[0, 1, 2, 3].flatMap((x) =>
          [0, 1, 2, 3].map((y) => (
            <rect
              key={`${x}${y}`}
              x={y * 48 + 4}
              y={x * 48 + 4}
              width="40"
              height="40"
              rx="2"
              fill={x >= y ? "url(#tcs-ink-hatch)" : paper}
              stroke={rule}
              strokeWidth=".6"
            />
          )),
        )}
        {[0, 1, 2, 3].map((i) => (
          <g key={i} fontSize="11" fill={muted}>
            <text x={i * 48 + 24} y="208" textAnchor="middle">
              {bits(i)}
            </text>
            <text x="-8" y={i * 48 + 28} textAnchor="end">
              {bits(i)}
            </text>
          </g>
        ))}
        <g fill="none" stroke={gold} strokeWidth="2.2" strokeLinejoin="round">
          {leaves.map(([r, c, h, w]) => (
            <rect
              key={`${r}${c}`}
              x={c * 48 + 1.5}
              y={r * 48 + 1.5}
              width={w * 48 - 3}
              height={h * 48 - 3}
              rx="3"
            />
          ))}
        </g>
      </g>
      <g transform="translate(300,30)" fontSize="12.5" fill="#24221e">
        <path
          stroke="#a39a88"
          strokeWidth="1"
          fill="none"
          d="M150 12 L70 62 M150 12 L230 62 M70 62 L30 112 M70 62 L110 112 M230 62 L190 112 M230 62 L270 112 M30 112 L10 162 M30 112 L50 162 M50 162 L36 202 M50 162 L64 202 M270 112 L250 162 M270 112 L290 162 M250 162 L236 202 M250 162 L264 202"
        />
        <g textAnchor="middle">
          <text x="150" y="8">
            {en ? "Alice: high bit of x" : "Alice：x 的高位"}
          </text>
          <text x="56" y="58">
            {en ? "Bob: y high" : "Bob：y 高位"}
          </text>
          <text x="248" y="58">
            {en ? "Bob: y high" : "Bob：y 高位"}
          </text>
          <text x="6" y="108" fontSize="11.5">
            {en ? "Alice: x low" : "Alice：x 低位"}
          </text>
          <text x="294" y="108" fontSize="11.5">
            {en ? "Alice: x low" : "Alice：x 低位"}
          </text>
        </g>
        <g fontSize="13" textAnchor="middle" fill={gold}>
          <text x="110" y="128">
            0
          </text>
          <text x="190" y="128">
            1
          </text>
          <text x="10" y="178">
            1
          </text>
          <text x="36" y="218">
            1
          </text>
          <text x="64" y="218">
            0
          </text>
          <text x="290" y="178">
            1
          </text>
          <text x="236" y="218">
            1
          </text>
          <text x="264" y="218">
            0
          </text>
        </g>
      </g>
    </svg>
  );
}

/** Pick any cell; the figure replays the conversation that reaches it. */
export function TraceFigure({ en }: { en: boolean }) {
  const [pick, setPick] = useState<[number, number]>([2, 1]);
  const steps = geTrace(...pick);
  const answer = pick[0] >= pick[1] ? 1 : 0;
  return (
    <div className="tcs-trace">
      <div
        className="tcs-trace-pick"
        role="group"
        aria-label={en ? "Choose an input" : "选一组输入"}
      >
        <span>{en ? "Choose (x, y):" : "点一格选 (x, y)："}</span>
        <svg viewBox="0 0 104 104" width="104" height="104">
          {[0, 1, 2, 3].flatMap((x) =>
            [0, 1, 2, 3].map((y) => {
              const on = pick[0] === x && pick[1] === y;
              return (
                <rect
                  key={`${x}${y}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`x=${bits(x)}, y=${bits(y)}`}
                  aria-pressed={on}
                  x={y * 26 + 1}
                  y={x * 26 + 1}
                  width="23"
                  height="23"
                  rx="2"
                  fill={x >= y ? ink : paper}
                  stroke={on ? gold : rule}
                  strokeWidth={on ? 3 : 0.6}
                  onClick={() => setPick([x, y])}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPick([x, y]);
                    }
                  }}
                />
              );
            }),
          )}
        </svg>
        <b>
          x = {bits(pick[0])}, y = {bits(pick[1])} →{" "}
          {en ? `answer ${answer}` : `答案 ${answer}`} ·{" "}
          {en ? `${steps.length - 1} bits` : `共 ${steps.length - 1} 比特`}
        </b>
      </div>
      <svg
        viewBox={`0 0 ${steps.length * 128} 150`}
        width="100%"
        fontFamily={serif}
        role="img"
        aria-label={steps.map((s) => s.say[en ? 1 : 0]).join(" → ")}
      >
        {steps.map((step, k) => {
          const ox = k * 128 + 14;
          const { rows, cols } = step.region;
          return (
            <g key={k}>
              {[0, 1, 2, 3].flatMap((x) =>
                [0, 1, 2, 3].map((y) => {
                  const live =
                    x >= rows[0] && x < rows[1] && y >= cols[0] && y < cols[1];
                  return (
                    <rect
                      key={`${x}${y}`}
                      x={ox + y * 24}
                      y={10 + x * 24}
                      width="21"
                      height="21"
                      rx="1.5"
                      fill={x >= y ? ink : paper}
                      opacity={live ? 1 : 0.13}
                      stroke={rule}
                      strokeWidth=".5"
                    />
                  );
                }),
              )}
              <rect
                x={ox + cols[0] * 24 - 3}
                y={10 + rows[0] * 24 - 3}
                width={(cols[1] - cols[0]) * 24 + 3}
                height={(rows[1] - rows[0]) * 24 + 3}
                rx="3"
                fill="none"
                stroke={gold}
                strokeWidth="1.8"
              />
              <text
                x={ox + 48}
                y="128"
                fontSize="11.5"
                fill={muted}
                textAnchor="middle"
              >
                {step.say[en ? 1 : 0]}
              </text>
              {k < steps.length - 1 && (
                <text x={ox + 104} y="62" fontSize="16" fill={gold}>
                  →
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ── MST ──────────────────────────────────────────────────────────────────

const V: readonly [number, number][] = [
  [60, 60],
  [170, 30],
  [280, 70],
  [90, 170],
  [200, 140],
  [300, 190],
  [170, 230],
];
const E: readonly [number, number, number][] = [
  [0, 1, 4],
  [1, 2, 8],
  [0, 3, 6],
  [1, 4, 3],
  [2, 4, 7],
  [2, 5, 2],
  [3, 4, 5],
  [4, 5, 9],
  [3, 6, 10],
  [4, 6, 1],
  [5, 6, 11],
];

function components(n: number) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (i: number): number =>
    parent[i] === i ? i : (parent[i] = find(parent[i]));
  return { find, union: (a: number, b: number) => (parent[find(a)] = find(b)) };
}
// The order in which each algorithm adds MST edges (edge index → step label).
function kruskal() {
  const { find, union } = components(V.length);
  const order = new Map<number, number>();
  [...E.keys()]
    .sort((a, b) => E[a][2] - E[b][2])
    .forEach((i) => {
      if (find(E[i][0]) !== find(E[i][1])) {
        union(E[i][0], E[i][1]);
        order.set(i, order.size + 1);
      }
    });
  return order;
}
function prim() {
  const inTree = new Set([0]);
  const order = new Map<number, number>();
  while (inTree.size < V.length) {
    let best = -1;
    E.forEach(([a, b, w], i) => {
      if (inTree.has(a) !== inTree.has(b) && (best < 0 || w < E[best][2]))
        best = i;
    });
    inTree.add(E[best][0]).add(E[best][1]);
    order.set(best, order.size + 1);
  }
  return order;
}
function boruvka() {
  const { find, union } = components(V.length);
  const round = new Map<number, number>();
  for (let r = 1; round.size < V.length - 1; r++) {
    const cheapest = new Map<number, number>();
    E.forEach(([a, b, w], i) => {
      const [ca, cb] = [find(a), find(b)];
      if (ca === cb) return;
      for (const c of [ca, cb])
        if (!cheapest.has(c) || w < E[cheapest.get(c)!][2]) cheapest.set(c, i);
    });
    for (const i of cheapest.values())
      if (find(E[i][0]) !== find(E[i][1])) {
        union(E[i][0], E[i][1]);
        round.set(i, r);
      }
  }
  return round;
}
const orders = { kruskal: kruskal(), prim: prim(), boruvka: boruvka() };

function Graph({
  marks,
  label,
  cut,
  size = 11,
}: {
  marks: Map<number, number | string>;
  label?: (i: number) => string;
  cut?: Set<number>;
  size?: number;
}) {
  return (
    <>
      {E.map(([a, b, w], i) => {
        const on = marks.has(i);
        const [x1, y1] = V[a],
          [x2, y2] = V[b];
        return (
          <g key={i}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={on ? gold : "#a39a88"}
              strokeWidth={on ? 2.6 : 1}
              strokeDasharray={cut?.has(i) && !on ? "4 4" : undefined}
            />
            <text
              x={(x1 + x2) / 2 + 5}
              y={(y1 + y2) / 2 - 5}
              fontSize={size}
              fill={on ? gold : muted}
            >
              {label ? label(i) : w}
            </text>
          </g>
        );
      })}
      {V.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="6"
          fill={paper}
          stroke={ink}
          strokeWidth="1.4"
        />
      ))}
    </>
  );
}

/** A cut S | V∖S: the lightest crossing edge belongs to some MST. */
export function CutFigure({ en }: { en: boolean }) {
  const side = new Set([0, 1, 3]);
  const crossing = new Set(
    [...E.keys()].filter((i) => side.has(E[i][0]) !== side.has(E[i][1])),
  );
  const lightest = [...crossing].sort((a, b) => E[a][2] - E[b][2])[0];
  return (
    <svg
      viewBox="0 0 360 260"
      width="100%"
      fontFamily={serif}
      role="img"
      style={{ display: "block", maxWidth: 400, margin: "0 auto" }}
    >
      <title>
        {en
          ? "A cut: dashed edges cross it, and the lightest one is gold"
          : "一个割：虚线边跨过它，最轻的一条是金色"}
      </title>
      <path
        d="M215 0 C150 100 200 150 40 260"
        fill="none"
        stroke={gold}
        strokeWidth="1"
        strokeDasharray="2 5"
        opacity=".8"
      />
      <text x="20" y="250" fontSize="12" fill={muted}>
        S
      </text>
      <text x="330" y="250" fontSize="12" fill={muted}>
        V∖S
      </text>
      <Graph marks={new Map([[lightest, 0]])} cut={crossing} />
    </svg>
  );
}

/** The same graph, with the step at which Kruskal, Prim and Borůvka take each edge. */
export function ThreeWaysFigure({ en }: { en: boolean }) {
  const panels = [
    ["Kruskal", orders.kruskal, en ? "global order by weight" : "全局按权排序"],
    [
      "Prim",
      orders.prim,
      en ? "grow one tree from the top-left vertex" : "从左上角一棵树长大",
    ],
    [
      "Borůvka",
      orders.boruvka,
      en ? "rounds: every component at once" : "按轮：每个分量同时选边",
    ],
  ] as const;
  return (
    <div className="tcs-three">
      {panels.map(([name, order, note]) => (
        <figure key={name}>
          <svg
            viewBox="20 0 320 260"
            width="100%"
            fontFamily={serif}
            role="img"
          >
            <title>{`${name}: ${note}`}</title>
            <Graph
              size={17}
              marks={order}
              label={(i) =>
                order.has(i)
                  ? name === "Borůvka"
                    ? `${E[i][2]}·R${order.get(i)}`
                    : `${E[i][2]}·${order.get(i)}`
                  : String(E[i][2])
              }
            />
          </svg>
          <figcaption>
            <b>{name}</b>
            {note}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** One level of the Karger–Klein–Tarjan recursion. */
export function KktFigure({ en }: { en: boolean }) {
  const boxes = en
    ? [
        ["G", "n vertices, m edges"],
        ["2 Borůvka rounds", "≤ n/4 vertices"],
        ["sample each edge with p = ½", "recurse → forest F"],
        ["drop F-heavy edges", "E[F-light] ≤ 2·n/4"],
        ["recurse on the rest", "MST = Borůvka edges ∪ result"],
      ]
    : [
        ["G", "n 个点，m 条边"],
        ["两轮 Borůvka", "至多 n/4 个点"],
        ["每条边以 ½ 概率抽样", "递归得到森林 F"],
        ["删去 F-重边", "F-轻边期望 ≤ 2·n/4"],
        ["对剩下的边递归", "MST = 收缩边 ∪ 结果"],
      ];
  return (
    <svg viewBox="0 0 640 120" width="100%" fontFamily={serif} role="img">
      <title>{boxes.map((b) => b[0]).join(" → ")}</title>
      {boxes.map(([head, sub], i) => (
        <g key={head} transform={`translate(${i * 128 + 4},20)`}>
          <rect
            width="112"
            height="70"
            rx="6"
            fill={paper}
            stroke={i === 3 ? gold : rule}
            strokeWidth={i === 3 ? 1.8 : 1}
          />
          <text
            x="56"
            y="30"
            fontSize="12.5"
            fill="#24221e"
            textAnchor="middle"
          >
            {head}
          </text>
          <text x="56" y="52" fontSize="11" fill={muted} textAnchor="middle">
            {sub}
          </text>
          {i < boxes.length - 1 && (
            <text x="114" y="40" fontSize="14" fill={gold}>
              →
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
