"use client";

import { useState } from "react";

const labels = ["s", "a", "b", "t"];
const positions = [
  [55, 110],
  [180, 48],
  [180, 174],
  [305, 110],
];
const arcs = [
  { u: 0, v: 1, c: 3, label: [107, 65] },
  { u: 0, v: 2, c: 2, label: [107, 163] },
  { u: 1, v: 3, c: 3, label: [249, 65] },
  { u: 2, v: 3, c: 2, label: [249, 163] },
  { u: 1, v: 2, c: 1, label: [204, 114] },
];
const flows = [
  [0, 0, 0, 0, 0],
  [3, 0, 3, 0, 0],
  [3, 2, 3, 2, 0],
];
export function TcsFlowLesson({ en }: { en: boolean }) {
  const [step, setStep] = useState(0);
  return (
    <div className="tcs-long-lesson">
      <section>
        <h4>{en ? "Match a flow to a cut" : "用一个割证明流已经最大"}</h4>
        <p>
          {en
            ? "Each edge is labeled flow / capacity. Send flow along the two paths and compare the total to the cut that isolates s."
            : "边上标的是流量 / 容量。试向两条路径送流，然后看从 s 出去的两条边是否形成了一个同样大的上界。"}{" "}
        </p>
        <figure className="tcs-lesson-figure">
          <svg
            viewBox="0 0 360 222"
            role="img"
            aria-label={
              en
                ? "Flow network with two paths and a cut isolating s"
                : "两条增广路径和一个切开源点的割"
            }
          >
            <defs>
              <marker
                id="tcs-flow-tip"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M0 0 8 4 0 8Z" fill="currentColor" />
              </marker>
            </defs>
            {step === 2 && (
              <path
                d="M97 18V202"
                stroke="var(--map-matrix)"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
            )}
            {arcs.map(({ u, v, c, label }, i) => {
              const [x1, y1] = positions[u];
              const [x2, y2] = positions[v];
              const d = Math.hypot(x2 - x1, y2 - y1);
              return (
                <g key={u + "-" + v}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2 - ((x2 - x1) * 17) / d}
                    y2={y2 - ((y2 - y1) * 17) / d}
                    stroke="currentColor"
                    opacity={flows[step][i] ? 1 : 0.5}
                    strokeWidth={flows[step][i] ? 3 : 1.5}
                    markerEnd="url(#tcs-flow-tip)"
                  />
                  <text x={label[0]} y={label[1]} textAnchor="middle">
                    {flows[step][i]} / {c}
                  </text>
                </g>
              );
            })}
            {labels.map((name, i) => (
              <g key={name}>
                <circle cx={positions[i][0]} cy={positions[i][1]} r="15" />
                <text
                  x={positions[i][0]}
                  y={positions[i][1] + 5}
                  textAnchor="middle"
                >
                  {name}
                </text>
              </g>
            ))}
          </svg>
          <div className="tcs-matrix-controls">
            {(en
              ? ["No flow", "Send 3 along s–a–t", "Send 2 along s–b–t"]
              : ["从零流开始", "沿 s–a–t 送 3", "沿 s–b–t 送 2"]
            ).map((name, i) => (
              <button
                key={i}
                aria-pressed={step === i}
                onClick={() => setStep(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <figcaption aria-live="polite">
            {en
              ? `Flow value ${[0, 3, 5][step]}. Cut capacity 5.`
              : `当前流值 ${[0, 3, 5][step]}，割容量 5。`}
          </figcaption>
        </figure>
        <p>
          {en
            ? "Sum the conservation equations over the vertices on the source side of a cut. Internal edges cancel; the remaining net flow across the cut equals the flow value. It is no greater than the sum of capacities directed out of the source side. Here the exhibited flow reaches that bound, so both witnesses are optimal."
            : "将割的源点一侧各点的流量方程相加。内部边的流入流出相消，剩下跨割净流量，恰等于流值。净流量不超过正向跨割边的容量和。这里流值达到割容量，因此给出的流和割分别是最优解。"}{" "}
        </p>
        <a
          className="tcs-paper-jump"
          href="https://doi.org/10.4153/CJM-1956-045-5"
        >
          {en
            ? "Ford and Fulkerson, Maximal Flow Through a Network"
            : "读 Ford 与 Fulkerson 的原论文"}{" "}
          ↗
        </a>
      </section>
    </div>
  );
}
