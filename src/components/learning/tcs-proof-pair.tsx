"use client";

import { useState } from "react";

export function TcsProofPair({ en }: { en: boolean }) {
  const [stage, setStage] = useState(0);
  const text = en
    ? [
        ["Claim", "The sum of n odd integers has the parity of n."],
        [
          "Induct on the count",
          "Adding one odd integer flips parity. Start with the empty sum 0.",
        ],
        [
          "Expose the representation",
          "Write each input as 2kᵢ+1. The entire sum is 2Σkᵢ+n.",
        ],
        [
          "Transfer the argument",
          "Replace 2 and 1 by m and a. For xᵢ=mkᵢ+a the sum is congruent to na modulo m, for any positive m.",
        ],
      ]
    : [
        ["待证", "n 个奇数的和，与 n 同奇偶。"],
        [
          "逐项归纳",
          "从空和 0 开始。每增加一个奇数，总和的奇偶性翻转一次，项数的奇偶性也翻转一次。",
        ],
        [
          "直接换表示",
          "把第 i 项写作 2kᵢ+1。求和后，所有细节都收进偶数 2Σkᵢ，剩下 n。",
        ],
        [
          "把证明搬到模 m",
          "设 m 是正整数，每项都同余于 a。写成 mkᵢ+a，求和便有 Σxᵢ ≡ na (mod m)。归纳证明也能推广，换表示的写法直接暴露了系数。",
        ],
      ];
  return (
    <section className="tcs-pair">
      <h4>{en ? "Two proofs, one statement" : "同一命题的两条证明"}</h4>
      <div className="tcs-matrix-controls">
        {text.map(([label], i) => (
          <button
            aria-pressed={stage === i}
            key={label}
            onClick={() => setStage(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite">{text[stage][1]}</p>
    </section>
  );
}
