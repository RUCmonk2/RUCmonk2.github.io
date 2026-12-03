"use client";

import { useState } from "react";

export function TcsKW({ en }: { en: boolean }) {
  const [answer, setAnswer] = useState<number | null>(null);
  const a = "110",
    b = "100";
  const names = ["x₁", "x₂", "x₃"];
  return (
    <section className="tcs-pair">
      <h4>
        {en
          ? "Play a Karchmer–Wigderson move"
          : "走一步 Karchmer–Wigderson 游戏"}
      </h4>
      <p>
        {en
          ? "For majority on three bits, Alice holds the positive input 110 and Bob the negative input 100. At which coordinate does Alice have 1 and Bob 0?"
          : "三位多数函数中，Alice 持有正例 110，Bob 持有反例 100。找一处 Alice 为 1、Bob 为 0 的坐标。"}
      </p>
      <div className="tcs-matrix-controls">
        {names.map((name, i) => (
          <button
            key={name}
            aria-pressed={answer === i}
            onClick={() => setAnswer(i)}
          >
            {name}
          </button>
        ))}
      </div>
      {answer !== null && (
        <p aria-live="polite">
          {a[answer] === b[answer]
            ? en
              ? "Both bits agree. Try the other coordinates."
              : "这个坐标的取值相同，再找一处。"
            : en
              ? "The second coordinate separates the inputs. In a monotone formula, Alice chooses a true child at OR, Bob a false child at AND. A leaf identifies just such a coordinate."
              : "第二个坐标分开了正反例。在单调公式里，遇到或门由 Alice 选一个取真的子式，遇到与门由 Bob 选一个取假的子式。走到变量处，正好找到这样的坐标。"}
        </p>
      )}
      <a href="https://doi.org/10.1137/0403021">
        Karchmer &amp; Wigderson · 1990 ↗
      </a>
    </section>
  );
}
