"use client";

import { useState } from "react";

const controls = [
  [0, 1],
  [1, 2],
  [0, 1],
];
const permutations = [
  [3, 1, 2],
  [2, 3, 1],
  [1, 3, 2],
  [3, 2, 1],
];
export function TcsSortLesson({ en }: { en: boolean }) {
  const [sample, setSample] = useState(0);
  const [step, setStep] = useState(0);
  const values = [...permutations[sample]];
  for (const [a, b] of controls.slice(0, step)) {
    if (values[a] > values[b]) [values[a], values[b]] = [values[b], values[a]];
  }
  return (
    <div className="tcs-long-lesson">
      <section>
        <h4>{en ? "Run three comparators" : "亲手走完三个比较器"}</h4>
        <p>
          {en
            ? "Every comparison sends the smaller value to the upper wire and the larger value to the lower one. The comparator schedule is fixed for every input."
            : "每次比较把较小的数送到上面的线，较大的数送到下面的线。换输入时，比较器的位置保持不动。"}{" "}
        </p>
        <figure className="tcs-lesson-figure">
          <svg
            viewBox="0 0 430 180"
            role="img"
            aria-label={en ? "Three-wire sorting network" : "三根线的排序网络"}
          >
            {values.map((_, i) => (
              <line
                key={i}
                x1={45}
                x2={385}
                y1={44 + i * 45}
                y2={44 + i * 45}
                stroke="currentColor"
                strokeWidth="1.5"
              />
            ))}
            {controls.map(([a, b], i) => (
              <g key={i} opacity={i === step ? 0.99 : 0.45}>
                <line
                  x1={116 + i * 96}
                  x2={116 + i * 96}
                  y1={44 + a * 45}
                  y2={44 + b * 45}
                  stroke="currentColor"
                  strokeWidth={i === step ? 4 : 2}
                />
                <circle cx={116 + i * 96} cy={44 + a * 45} r="5" />
                <circle cx={116 + i * 96} cy={44 + b * 45} r="5" />
              </g>
            ))}
            {values.map((v, i) => (
              <text key={i} x={408} y={49 + i * 45} textAnchor="middle">
                {v}
              </text>
            ))}
          </svg>
          <div className="tcs-matrix-controls">
            <button disabled={step === 3} onClick={() => setStep(step + 1)}>
              {en ? "Run next comparison" : "执行下一次比较"}
            </button>
            <button
              onClick={() => {
                setStep(0);
                setSample((sample + 1) % permutations.length);
              }}
            >
              {en ? "Change input" : "换一组输入"}
            </button>
          </div>
          <figcaption aria-live="polite">
            {en
              ? `After ${step} comparisons: ${values.join(" · ")}`
              : `完成 ${step} 次比较：${values.join(" · ")}`}
          </figcaption>
        </figure>
        <p>
          {en
            ? "After the first comparator, the lower of wires 1 and 2 holds the larger of those two inputs. The next comparator moves the largest of all three to wire 3. The last comparison orders the remaining two."
            : "第一次比较把前两个数中较大的放到第 2 线。第二次比较让三个数中的最大值抵达第 3 线。最后比较前两根线，它们留下的两个数就排好。"}{" "}
        </p>
        <p>
          {en
            ? "For a larger network that fails, choose a threshold between an out-of-order pair. Thresholding commutes with min and max, so the failure persists on a zero-one input. This is why exhaustively checking binary inputs suffices."
            : "如果一个更大的网络输出有逆序，挑一个位于逆序两数之间的阈值。把低于阈值的数映成 0，其他数映成 1。阈值映射与取最小、最大可交换，原来的逆序就变成了 1 排在 0 前面。这给出了只测二值输入的理由。"}{" "}
        </p>
      </section>
    </div>
  );
}
