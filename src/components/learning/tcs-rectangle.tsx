"use client";

import { useState } from "react";

import { TcsInnerProduct } from "@/components/learning/tcs-inner-product";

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
    "只剩上方两行，秩从 2 降到 1，但符号仍有正负。Bob 接着报告列标的第一位。",
    "The top two rows have rank one, down from two. Both signs remain, so Bob reports the first bit of his column.",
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
  const [reverse, setReverse] = useState(false);
  const [rows, setRows] = useState<number[]>([0, 1, 2, 3]);
  const [cols, setCols] = useState<number[]>([0, 1, 2, 3]);
  function toggle(list: number[], i: number) {
    return list.includes(i) ? list.filter((n) => n !== i) : [...list, i];
  }
  const branch = reverse ? { rows, cols } : branches[step];
  const area = rows.length * cols.length;
  const signs = new Set(
    rows.flatMap((i) => cols.map((j) => (i < 2 && j >= 2 ? -1 : 1))),
  );
  const verdict = !area
    ? en
      ? "Choose a row and a column."
      : "至少选一行、一列。"
    : signs.size === 1
      ? en
        ? `Monochromatic · ${area}/16 cells`
        : `单色矩形 · ${area}/16 格`
      : en
        ? `Mixed signs · ${area}/16 cells`
        : `两种符号 · ${area}/16 格`;
  const next = step === 0 ? [1, 4] : step === 1 ? [2, 3] : [];
  return (
    <figure className="tcs-rectangle">
      <figcaption>
        {en ? "Follow a transcript" : "沿着一次对话裁矩阵"}
      </figcaption>
      <div className="tcs-matrix-controls">
        <button aria-pressed={!reverse} onClick={() => setReverse(false)}>
          {en ? "Follow protocol" : "顺着协议走"}
        </button>
        <button aria-pressed={reverse} onClick={() => setReverse(true)}>
          {en ? "Find a rectangle" : "反找单色矩形"}
        </button>
      </div>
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
            {labels.map((y, j) => (
              <th key={y} scope="col">
                {reverse ? (
                  <button
                    aria-pressed={cols.includes(j)}
                    aria-label={(en ? "Column " : "列 ") + y}
                    onClick={() => setCols(toggle(cols, j))}
                  >
                    {y}
                  </button>
                ) : (
                  y
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((x, i) => (
            <tr key={x}>
              <th scope="row">
                {reverse ? (
                  <button
                    aria-pressed={rows.includes(i)}
                    aria-label={(en ? "Row " : "行 ") + x}
                    onClick={() => setRows(toggle(rows, i))}
                  >
                    {x}
                  </button>
                ) : (
                  x
                )}
              </th>
              {labels.map((y, j) => (
                <td
                  key={y}
                  data-sign={i < 2 && j >= 2 ? "negative" : "positive"}
                  data-live={branch.rows.includes(i) && branch.cols.includes(j)}
                >
                  {i < 2 && j >= 2 ? "−" : "+"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {reverse ? (
        <>
          <p aria-live="polite">{verdict}</p>
          <p>
            {en
              ? "Toggle row and column labels. How large can a monochromatic product be?"
              : "点行标与列标，找出面积最大的单色矩形。"}
          </p>
          <details className="tcs-proof">
            <summary>
              {en ? "Check the bound and read on" : "核对上界，接着读论文"}
            </summary>
            <p>
              {en
                ? "The last two rows give eight positive cells. With three or more rows and three or more columns, both row types and both column types occur, so both signs occur. Every monochromatic rectangle therefore has at most eight cells."
                : "取末两行与全部列，得到 8 个正号。若同时选至少三行、三列，两类行和两类列都会出现，块内必有正负两种符号。单色块因此至多占两行或两列，面积上界恰为 8。"}
            </p>
            <p>
              {en
                ? "Lovett’s §1.1 asks how discrepancy yields a large monochromatic rectangle for an arbitrary low-rank sign matrix. The example above uses just two row types."
                : "这个小例子只有两种行。任意低秩符号矩阵可能有许多种行，怎样保证里面仍有足够大的单色块？Lovett 在 §1.1 从 discrepancy 的界入手。"}
            </p>
            <a href="https://arxiv.org/pdf/1306.1877#page=2">
              Lovett · §1.1 Proof overview ↗
            </a>
          </details>
          <TcsInnerProduct en={en} />
        </>
      ) : (
        <>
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
        </>
      )}
    </figure>
  );
}
