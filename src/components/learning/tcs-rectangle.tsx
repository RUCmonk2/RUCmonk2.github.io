"use client";

import { useState } from "react";

const labels = ["00", "01", "10", "11"];
const branches = [
  { rows: [0, 1, 2, 3], cols: [0, 1, 2, 3], zh: "根节点", en: "Root" },
  { rows: [0, 1], cols: [0, 1, 2, 3], zh: "Alice 说 0", en: "Alice says 0" },
  { rows: [0, 1], cols: [0, 1], zh: "Bob 说 0", en: "Bob says 0" },
  { rows: [0, 1], cols: [2, 3], zh: "Bob 说 1", en: "Bob says 1" },
  { rows: [2, 3], cols: [0, 1, 2, 3], zh: "Alice 说 1", en: "Alice says 1" },
];
const explanations = [
  [
    "16 个输入都可能。Alice 先报告行标的第一位。",
    "All 16 inputs remain. Alice reports the first bit of her row.",
  ],
  [
    "只剩上方两行，颜色还不相同。Bob 接着报告列标的第一位。",
    "Only the top two rows remain. Both signs occur, so Bob reports the first bit of his column.",
  ],
  [
    "这条记录留下左上角四格。输出全是 +1。",
    "This transcript leaves the four top-left cells. Every output is +1.",
  ],
  [
    "这条记录留下右上角四格。输出全是 −1。",
    "This transcript leaves the four top-right cells. Every output is −1.",
  ],
  [
    "下方两行全是 +1。Alice 发出一位后，双方就可以停下。",
    "Both bottom rows are all +1. The parties can stop after Alice sends one bit.",
  ],
];
export function TcsRectangle({ en }: { en: boolean }) {
  const [step, setStep] = useState(0);
  const branch = branches[step];
  const next = step === 0 ? [1, 4] : step === 1 ? [2, 3] : [];
  return (
    <figure className="tcs-rectangle">
      <figcaption>
        {en ? "Follow a transcript" : "沿着一次对话裁矩阵"}
      </figcaption>
      <table
        aria-label={en ? "Four-by-four communication matrix" : "四阶通信矩阵"}
      >
        <thead>
          <tr>
            <td />
            <th scope="col" colSpan={4}>
              Bob · y
            </th>
          </tr>
          <tr>
            <th scope="col">x ∖ y</th>
            {labels.map((y) => (
              <th key={y} scope="col">
                {y}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((x, i) => (
            <tr key={x}>
              <th scope="row">{x}</th>
              {labels.map((y, j) => (
                <td
                  key={y}
                  data-live={branch.rows.includes(i) && branch.cols.includes(j)}
                >
                  {i < 2 && j >= 2 ? "−" : "+"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p aria-live="polite">{explanations[step][en ? 1 : 0]}</p>
      <div className="tcs-matrix-controls">
        {next.map((i) => (
          <button key={i} onClick={() => setStep(i)}>
            {branches[i][en ? "en" : "zh"]}
          </button>
        ))}
        {step !== 0 && (
          <button onClick={() => setStep(0)}>
            {en ? "Start over" : "回到整表"}
          </button>
        )}
      </div>
    </figure>
  );
}
