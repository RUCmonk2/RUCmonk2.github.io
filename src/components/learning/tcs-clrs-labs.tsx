"use client";

import { useState } from "react";

export function DynamicTableLab() {
  const [count, setCount] = useState(0);
  const [doubling, setDoubling] = useState(true);
  let capacity = 1,
    total = 0,
    actual = 0,
    delta = 0;
  const trace = Array.from({ length: count }, (_, i) => {
    const before = Math.max(0, 2 * i - capacity);
    actual = i < capacity ? 1 : capacity + 1;
    if (i === capacity) capacity = doubling ? 2 * capacity : capacity + 4;
    delta = Math.max(0, 2 * (i + 1) - capacity) - before;
    total += actual;
    return {
      step: i + 1,
      capacity,
      actual,
      delta,
      charged: actual + delta,
      total,
    };
  });
  return (
    <figure className="clrs-lab">
      <figcaption>逐项对照动态表的三笔账</figcaption>
      <div className="tcs-matrix-controls">
        <button onClick={() => setDoubling(true)} aria-pressed={doubling}>
          容量翻倍
        </button>
        <button onClick={() => setDoubling(false)} aria-pressed={!doubling}>
          容量加 4
        </button>
        <button onClick={() => setCount((n) => n + 1)} disabled={count >= 18}>
          插入一个元素
        </button>
        <button onClick={() => setCount(0)}>从空表开始</button>
      </div>
      <div className="clrs-array" aria-hidden="true">
        {Array.from({ length: capacity }, (_, i) => (
          <span key={i} data-filled={i < count}>
            {i < count ? i + 1 : ""}
          </span>
        ))}
      </div>
      <p aria-live="polite">
        已插入 {count} 项 · 容量 {capacity} · 合计真实代价 {total} · 统一每次收
        3 后余额 {3 * count - total}
      </p>
      {trace.length > 0 && (
        <div className="clrs-trace">
          <table>
            <thead>
              <tr>
                {[
                  "第几次",
                  "容量",
                  "真实价",
                  "势能差",
                  "摊还价",
                  "累计真实价",
                ].map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {trace.map((r) => (
                <tr key={r.step} data-spike={r.actual > 1}>
                  <th scope="row">{r.step}</th>
                  <td>{r.capacity}</td>
                  <td>{r.actual}</td>
                  <td>{r.delta}</td>
                  <td>{r.charged}</td>
                  <td>{r.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </figure>
  );
}

const literals = [
  ["x", "y", "¬z"],
  ["¬x", "y", "z"],
  ["x", "¬y", "z"],
];
const points = literals.flatMap((col, i) =>
  col.map((name, j) => ({ col: i, name, x: 80 + 143 * i, y: 68 + 58 * j })),
);
function compatible(a: number, b: number) {
  const p = points[a],
    q = points[b];
  return p.col !== q.col && p.name !== "¬" + q.name && q.name !== "¬" + p.name;
}
const pairs = points
  .flatMap((_, i) => points.slice(i + 1).map((_, j) => [i, i + j + 1] as const))
  .filter(([a, b]) => points[a].col !== points[b].col);

export function ReductionGraph() {
  const [picked, setPicked] = useState<number[]>([]);
  const [allowConflicts, setAllowConflicts] = useState(false);
  const blockers = pairs.filter(
    ([a, b]) => picked.includes(a) && picked.includes(b) && !compatible(a, b),
  );
  function select(i: number) {
    setPicked((current) =>
      current.includes(i)
        ? current.filter((x) => x !== i)
        : [...current.filter((x) => points[x].col !== points[i].col), i],
    );
  }
  return (
    <figure className="clrs-lab">
      <figcaption>从每个子句选一个文字，拼出三团</figcaption>
      <svg
        viewBox="0 0 445 213"
        role="img"
        aria-label="三个子句各画三个顶点，同列无边，互为否定的文字之间也无边"
      >
        {[0, 1, 2].map((i) => (
          <text key={i} x={80 + i * 143} y={25} textAnchor="middle">
            子句 {i + 1}
          </text>
        ))}
        {pairs.map(([a, b]) => {
          const p = points[a],
            q = points[b],
            hot = picked.includes(a) && picked.includes(b),
            legal = compatible(a, b);
          if (!legal && !allowConflicts && !hot) return null;
          return (
            <line
              key={a + "-" + b}
              x1={p.x}
              y1={p.y}
              x2={q.x}
              y2={q.y}
              data-legal={legal}
              data-hot={hot}
              strokeDasharray={!legal ? "5 4" : undefined}
            />
          );
        })}
        {points.map((p, i) => (
          <g key={i} data-chosen={picked.includes(i)}>
            <circle cx={p.x} cy={p.y} r={17} />
            <text x={p.x} y={p.y + 5} textAnchor="middle">
              {p.name}
            </text>
          </g>
        ))}
      </svg>
      <div className="clrs-literals">
        {literals.map((col, i) => (
          <div key={i}>
            <b>子句 {i + 1}</b>
            <div className="tcs-matrix-controls">
              {col.map((name, j) => (
                <button
                  key={name}
                  aria-label={"子句 " + (i + 1) + " " + name}
                  aria-pressed={picked.includes(3 * i + j)}
                  onClick={() => select(3 * i + j)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="tcs-matrix-controls">
        <button onClick={() => setPicked([0, 4, 8])}>看可行选择</button>
        <button onClick={() => setPicked([0, 3, 8])}>看冲突选择</button>
        <button
          onClick={() => setAllowConflicts((v) => !v)}
          aria-pressed={allowConflicts}
        >
          试着把冲突边连上
        </button>
      </div>
      <p aria-live="polite">
        {blockers.length
          ? allowConflicts
            ? "图里出现了本不该有的边，选点成团，却不能还原成同一份赋值。"
            : "选中的文字互相冲突，虚线标着缺失的边。这组点成不了团。"
          : picked.length === 3
            ? "三列各取一点，三条边都在。这些文字可以同时成立。"
            : "已选 " + picked.length + " 列。选满三列，再核对全部三条边。"}
      </p>
    </figure>
  );
}

export function QuicksortLab() {
  const [mode, setMode] = useState<"left" | "middle" | "random">("left");
  const [seed, setSeed] = useState(1);
  let key = seed,
    comparisons = 0;
  const sequence: { keys: number[]; pivot: number; cost: number }[] = [];
  function partition(values: number[]) {
    if (values.length < 2) return;
    key = (Math.imul(key, 1664525) + 1013904223) >>> 0;
    const i =
      mode === "left"
        ? 0
        : mode === "middle"
          ? Math.floor(values.length / 2)
          : Math.floor((key / 4294967296) * values.length);
    const pivot = values[i],
      cost = values.length - 1;
    comparisons += cost;
    sequence.push({ keys: values, pivot, cost });
    partition(values.slice(0, i));
    partition(values.slice(i + 1));
  }
  partition([1, 2, 3, 4, 5, 6, 7]);
  return (
    <figure className="clrs-lab">
      <figcaption>用同一份输入换三种枢轴选择</figcaption>
      <div className="tcs-matrix-controls">
        <button aria-pressed={mode === "left"} onClick={() => setMode("left")}>
          总选最小
        </button>
        <button
          aria-pressed={mode === "middle"}
          onClick={() => setMode("middle")}
        >
          总选中间
        </button>
        <button
          aria-pressed={mode === "random"}
          onClick={() => setMode("random")}
        >
          随机抽
        </button>
        <button
          disabled={mode !== "random"}
          onClick={() => setSeed((n) => n + 1)}
        >
          换一串随机数
        </button>
      </div>
      <ol>
        {sequence.map(({ keys, pivot, cost }) => (
          <li key={pivot}>
            [{keys.join("、")}] 选 {pivot}，与其余 {cost} 项比较
          </li>
        ))}
      </ol>
      <p aria-live="polite">共比较 {comparisons} 次</p>
    </figure>
  );
}

export function CliqueMini() {
  return (
    <figure className="clrs-minigraph">
      <svg
        viewBox="0 0 270 125"
        role="img"
        aria-label="ABC 两两连边形成三角形，D 仅与 C 相连"
      >
        <path d="M35 95 85 24 135 95Z" />
        <path d="M135 95 222 77" />
        {[
          [35, 95, "A"],
          [85, 24, "B"],
          [135, 95, "C"],
          [222, 77, "D"],
        ].map(([x, y, n]) => (
          <g key={n}>
            <circle cx={x} cy={y} r={14} />
            <text x={x} y={Number(y) + 5} textAnchor="middle">
              {n}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>ABC 是团。ACD 缺 AD 这条边。</figcaption>
    </figure>
  );
}
