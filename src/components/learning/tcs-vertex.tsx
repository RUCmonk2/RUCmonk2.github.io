"use client";

import { useState } from "react";

import { inkMark } from "@/components/math-map/ink-mark";

const names = ["A", "B", "C"];
const dots = names.map((name) => inkMark(name));
export function TcsRounding({ en }: { en: boolean }) {
  const [cut, setCut] = useState(5);
  const [triangle, setTriangle] = useState(false);
  const values = triangle ? [0.5, 0.5, 0.5] : [0.4, 0.6, 0.4];
  const chosen = values.map((value) => value >= cut / 10);
  const edges = triangle
    ? [
        [0, 1],
        [1, 2],
        [0, 2],
      ]
    : [
        [0, 1],
        [1, 2],
      ];
  const points = triangle
    ? [
        [42, 66],
        [130, 20],
        [218, 66],
      ]
    : [
        [42, 42],
        [130, 42],
        [218, 42],
      ];
  const uncovered = edges.filter(([a, b]) => !chosen[a] && !chosen[b]).length;
  return (
    <figure className="tcs-rectangle">
      <figcaption>
        {en ? "Try the rounding threshold" : "调一调舍入门槛"}
      </figcaption>
      <div className="tcs-matrix-controls">
        <button aria-pressed={!triangle} onClick={() => setTriangle(false)}>
          {en ? "Path" : "路径"}
        </button>
        <button aria-pressed={triangle} onClick={() => setTriangle(true)}>
          {en ? "Triangle" : "三角形"}
        </button>
      </div>
      <p>
        {triangle
          ? en
            ? "Each vertex has fractional weight ½. What changes immediately above ½?"
            : "三点都取 1/2，每条边两端的和恰好是 1。把门槛向右推一格。"
          : en
            ? "A—B—C has a feasible fractional cover (0.4, 0.6, 0.4). Keep vertices at or above the threshold."
            : "路径 A—B—C 有一组可行分数解 (0.4, 0.6, 0.4)。保留数值达到门槛的顶点。"}
      </p>
      <svg
        viewBox="0 0 260 95"
        role="img"
        aria-label={
          en
            ? "Rounded vertices and uncovered edges"
            : "舍入后保留的顶点及未覆盖的边"
        }
        style={{ width: "100%", maxHeight: 110 }}
      >
        {edges.map(([a, b]) => (
          <line
            key={a + "-" + b}
            x1={points[a][0]}
            y1={points[a][1]}
            x2={points[b][0]}
            y2={points[b][1]}
            stroke={
              chosen[a] || chosen[b]
                ? "var(--note-accent)"
                : "var(--map-matrix)"
            }
            strokeWidth={2}
            strokeDasharray={chosen[a] || chosen[b] ? undefined : "4 3"}
          />
        ))}
        {points.map(([x, y], i) => (
          <g key={names[i]} transform={`translate(${x} ${y})`}>
            <path
              d={dots[i]}
              transform="scale(8)"
              fill={chosen[i] ? "var(--note-accent)" : "var(--note-paper)"}
              stroke="var(--note-accent)"
              strokeWidth=".15"
            />
            <text
              y={22}
              textAnchor="middle"
              fill="var(--note-ink)"
              fontSize={12}
            >
              {names[i]} · {values[i]}
            </text>
          </g>
        ))}
      </svg>
      <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {en ? "Threshold" : "门槛"} {cut / 10}
        <input
          aria-label={en ? "Threshold" : "舍入门槛"}
          type="range"
          min="0"
          max="10"
          value={cut}
          onChange={(e) => setCut(Number(e.target.value))}
        />
      </label>
      <p aria-live="polite">
        {en ? "Selected" : "选中"}{" "}
        {names.filter((_, i) => chosen[i]).join(", ") || "∅"} ·{" "}
        {en ? "Uncovered edges" : "未覆盖边"} {uncovered}
      </p>
      <details className="tcs-proof">
        <summary>{en ? "Why one half?" : "为什么选 1/2？"}</summary>
        <p>
          {en
            ? "If both endpoints lay below ½, their sum would be less than one. Each selected vertex costs at most twice its fractional contribution. Summing gives the factor two from an optimal LP solution."
            : "若一条边两端均小于 1/2，两端和就小于 1，与约束矛盾。被选顶点的代价至多为它在分数解中的两倍。把它们相加，从最优 LP 解出发就得到 2-近似。"}
        </p>
      </details>
    </figure>
  );
}
