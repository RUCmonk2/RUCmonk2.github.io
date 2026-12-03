"use client";

import { useState } from "react";

const bits = Array.from({ length: 8 }, (_, i) =>
  i.toString(2).padStart(3, "0"),
);
function negative(x: number, y: number) {
  const common = x & y;
  return ((common & 1) + ((common >> 1) & 1) + ((common >> 2) & 1)) % 2 === 1;
}
export function TcsInnerProduct({ en }: { en: boolean }) {
  const [x, setX] = useState(1);
  return (
    <details className="tcs-proof tcs-hadamard">
      <summary>
        {en
          ? "Compare an 8 × 8 inner-product matrix"
          : "对照一张 8 × 8 内积矩阵"}
      </summary>
      <p>
        {en
          ? "The old matrix has rank two and a monochromatic half. Here entry (x,y) is (−1) raised to the binary inner product. Pick a row to trace its signs."
          : "刚才那张秩 2 矩阵有一半可以同色。这里的格子是 (−1) 的 x·y 次幂，点积在模 2 下计算。点行标，看哪些列使符号翻转。"}
      </p>
      <table aria-label={en ? "Walsh sign matrix" : "Walsh 符号矩阵"}>
        <thead>
          <tr>
            <td />
            {bits.map((b) => (
              <th scope="col" key={b}>
                {b}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bits.map((b, i) => (
            <tr key={b}>
              <th scope="row">
                <button onClick={() => setX(i)} aria-pressed={x === i}>
                  {b}
                </button>
              </th>
              {bits.map((c, j) => (
                <td
                  key={c}
                  data-sign={negative(i, j) ? "negative" : "positive"}
                  data-live={x === i}
                >
                  {negative(i, j) ? "−" : "+"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {en
          ? "The rows are orthogonal: for two distinct rows, pair columns by flipping a bit on which those rows differ. The products cancel in pairs. Thus HᵀH=8I and rank H=8."
          : "任取两条不同行，在它们有分歧的一位翻转列标，原列与新列的两行乘积正负相反。逐对相消使两行正交，所以 HᵀH=8I，实数秩为 8。"}
      </p>
      <p>
        {en
          ? "For a monochromatic A × B of area s, the sum over it has magnitude s. Cauchy–Schwarz bounds this by ‖1_A‖·‖H1_B‖=√(8s), hence s≤8. The all-positive zero row attains eight, just one eighth of the table."
          : "设 A×B 单色且有 s 格，块内元素和的绝对值就是 s。柯西不等式给出 s ≤ ‖1_A‖·‖H1_B‖ = √(8s)，故 s ≤ 8。全正的第 000 行达到上界，但它只占整表的八分之一。"}
      </p>
    </details>
  );
}
