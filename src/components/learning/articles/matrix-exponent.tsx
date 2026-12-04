"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data ───────────────────────────────────────────────────────

type Mat = number[][];
const A: Mat = [
  [1, 2],
  [3, 4],
];
const B: Mat = [
  [5, 6],
  [7, 8],
];

/** The seven Strassen products of two 2×2 matrices, and the assembled product. */
function strassen2(a: Mat, b: Mat) {
  const [[a11, a12], [a21, a22]] = a;
  const [[b11, b12], [b21, b22]] = b;
  const m1 = (a11 + a22) * (b11 + b22);
  const m2 = (a21 + a22) * b11;
  const m3 = a11 * (b12 - b22);
  const m4 = a22 * (b21 - b11);
  const m5 = (a11 + a12) * b22;
  const m6 = (a21 - a11) * (b11 + b12);
  const m7 = (a12 - a22) * (b21 + b22);
  const c: Mat = [
    [m1 + m4 - m5 + m7, m3 + m5],
    [m2 + m4, m1 - m2 + m3 + m6],
  ];
  return { m: [m1, m2, m3, m4, m5, m6, m7], c };
}
const standard2 = (a: Mat, b: Mat): Mat =>
  a.map((row) => [0, 1].map((j) => row[0] * b[0][j] + row[1] * b[1][j]));
const S = strassen2(A, B);
const C = standard2(A, B);
const strassenAgrees = JSON.stringify(S.c) === JSON.stringify(C);

/** Operation counts for n = 2^k, recursing all the way down to 1×1 blocks. */
const naiveOps = (n: number) => 2 * n ** 3 - n ** 2;
function strassenOps(k: number) {
  let t = 1;
  for (let i = 1; i <= k; i++) {
    const half = 2 ** (i - 1);
    t = 7 * t + 18 * half * half;
  }
  return t;
}
const closedForm = (k: number) => 7 * 7 ** k - 6 * 4 ** k;
const closedFormOK = Array.from({ length: 17 }, (_, k) => k).every(
  (k) => strassenOps(k) === closedForm(k),
);
const KS = Array.from({ length: 16 }, (_, i) => i + 1);
const ratio = (k: number) => strassenOps(k) / naiveOps(2 ** k);
const crossK = KS.find((k) => ratio(k) < 1) ?? 0;
const log27 = Math.log2(7);

// Plot geometry for the ratio curve.
const X0 = 70,
  X1 = 490,
  Y0 = 250,
  Y1 = 40,
  RMAX = 2.2;
const px = (k: number) => X0 + ((X1 - X0) * (k - 1)) / 15;
const py = (r: number) => Y0 - ((Y0 - Y1) * r) / RMAX;
const curve = KS.map(
  (k, i) => `${i ? "L" : "M"}${px(k).toFixed(1)},${py(ratio(k)).toFixed(1)}`,
).join(" ");

function RatioPlot({ en }: { en: boolean }) {
  const cx = px(crossK),
    cy = py(ratio(crossK));
  return (
    <svg
      viewBox="0 0 520 300"
      role="img"
      fontFamily="var(--c-serif)"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
    >
      <title>
        {en
          ? "Operation count of fully recursive Strassen over the standard algorithm"
          : "完全递归的 Strassen 算法与标准算法的运算次数之比"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[0, 1, 2].map((t) => (
        <text
          key={t}
          x={X0 - 10}
          y={py(t) + 5}
          fontSize={14}
          textAnchor="end"
          fill="var(--r-muted)"
        >
          {t}
        </text>
      ))}
      {[1, 5, 10, 15].map((k) => (
        <text
          key={k}
          x={px(k)}
          y={Y0 + 22}
          fontSize={14}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {2 ** k}
        </text>
      ))}
      <text
        x={X1 + 8}
        y={Y0 + 5}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        n
      </text>
      <text x={X0 + 8} y={Y1 - 16} fontSize={15} fill="var(--r-text)">
        {en ? "Strassen ÷ standard" : "Strassen ÷ 标准算法"}
      </text>
      <line
        x1={X0}
        y1={py(1)}
        x2={X1}
        y2={py(1)}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <text
        x={X1}
        y={py(1) - 8}
        fontSize={14}
        textAnchor="end"
        fill="var(--r-text)"
      >
        {en ? "equal cost" : "两者持平"}
      </text>
      <path d={curve} fill="none" stroke="var(--r-text)" strokeWidth={2} />
      <circle cx={cx} cy={cy} r={5} fill="var(--r-gold)" />
      <text
        x={cx - 12}
        y={cy + 28}
        fontSize={14}
        textAnchor="end"
        fill="var(--r-gold)"
      >
        {`n = ${2 ** crossK}: ${ratio(crossK).toFixed(3)}`}
      </text>
    </svg>
  );
}

// Exponent number line.
const E0 = 40,
  E1 = 480,
  EY = 110;
const ex = (t: number) => E0 + (E1 - E0) * (t - 2);
const RECORD = 2.371339;
const marks: {
  t: number;
  value: string;
  zh: string;
  en: string;
  above: boolean;
  anchor: "start" | "middle" | "end";
  gold?: boolean;
}[] = [
  {
    t: 2,
    value: "2",
    zh: "下界",
    en: "lower bound",
    above: true,
    anchor: "start",
  },
  {
    t: 2.25,
    value: "9/4",
    zh: "本星假设",
    en: "this node",
    above: false,
    anchor: "middle",
    gold: true,
  },
  {
    t: RECORD,
    value: "2.3713",
    zh: "2024 纪录",
    en: "2024 record",
    above: true,
    anchor: "middle",
  },
  {
    t: 2.522,
    value: "2.522",
    zh: "Schönhage 1981",
    en: "Schönhage 1981",
    above: false,
    anchor: "middle",
  },
  {
    t: log27,
    value: log27.toFixed(3),
    zh: "Strassen 1969",
    en: "Strassen 1969",
    above: true,
    anchor: "middle",
  },
  {
    t: 3,
    value: "3",
    zh: "标准算法",
    en: "standard",
    above: false,
    anchor: "end",
  },
];

function ExponentLine({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 520 190"
      role="img"
      fontFamily="var(--c-serif)"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
    >
      <title>
        {en ? "Exponents of matrix multiplication" : "矩阵乘法指数的几个刻度"}
      </title>
      <line x1={E0} y1={EY} x2={E1} y2={EY} stroke="var(--r-line)" />
      {marks.map((m) => {
        const colour = m.gold ? "var(--r-gold)" : "var(--r-text)";
        const dy = m.above ? -1 : 1;
        return (
          <g key={m.value}>
            <line
              x1={ex(m.t)}
              y1={EY - 6}
              x2={ex(m.t)}
              y2={EY + 6}
              stroke={colour}
              strokeWidth={2}
            />
            <text
              x={ex(m.t)}
              y={EY + dy * 28 + (m.above ? 0 : 5)}
              fontSize={15}
              textAnchor={m.anchor}
              fill={colour}
            >
              {m.value}
            </text>
            <text
              x={ex(m.t)}
              y={EY + dy * 46 + (m.above ? 0 : 5)}
              fontSize={13}
              textAnchor={m.anchor}
              fill="var(--r-muted)"
            >
              {en ? m.en : m.zh}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const fmt = (m: Mat) => `[${m.map((r) => `[${r.join(", ")}]`).join(", ")}]`;

const article: Article = {
  kicker: ["经典问题 · 代数复杂性", "Classic problem · Algebraic complexity"],
  meta: [
    "约 25 分钟 · 前置：矩阵乘法、递归与主定理、分块矩阵",
    "About 25 min · Needs: matrix multiplication, recurrences, block matrices",
  ],
  neighbours: [
    "rank-lower-bound",
    "shortest-paths",
    "circuit-lower-bounds",
    "pit",
  ],
  history: [
    [
      "1969",
      "Strassen 用 7 次乘法代替 8 次来乘 2×2 矩阵，递归得到 O(n^{log₂7}) = O(n^{2.81})，推翻了“n³ 不可改进”的直觉。",
      "Strassen multiplies 2×2 matrices with 7 products instead of 8; recursion gives O(n^{log₂7}) = O(n^{2.81}), overturning the belief that n³ is optimal.",
    ],
    [
      "1971",
      "Winograd 与 Hopcroft–Kerr 分别证明：乘 2×2 矩阵至少需要 7 次乘法，Strassen 的块乘数是最优的。",
      "Winograd and, independently, Hopcroft and Kerr prove that 2×2 matrix multiplication needs 7 multiplications, so Strassen's block count is optimal.",
    ],
    [
      "1978",
      "Pan 用“三线性聚合”给出更快的算法，指数低于 2.8，说明 Strassen 的指数并非终点。",
      "Pan, using trilinear aggregation, gets an exponent below 2.8, showing that Strassen's exponent is not final.",
    ],
    [
      "1981",
      "Schönhage 提出渐近和不等式，借助近似算法把指数降到 2.522。",
      "Schönhage proves the asymptotic sum inequality and, with approximate algorithms, lowers the exponent to 2.522.",
    ],
    [
      "1990",
      "Coppersmith 与 Winograd 利用等差数列构造，得到 ω < 2.376，此后二十多年是这一类方法的基准。",
      "Coppersmith and Winograd, using arithmetic-progression constructions, reach ω < 2.376, the benchmark for more than twenty years.",
    ],
    [
      "2012",
      "Vassilevska Williams 在 Stothers 工作的基础上把 Coppersmith–Winograd 方法推到更高次幂，得到 ω < 2.3729。",
      "Vassilevska Williams, following Stothers, pushes the Coppersmith–Winograd method to higher powers and reaches ω < 2.3729.",
    ],
    [
      "2024",
      "Duan、Wu、Zhou（2023）引入不对称哈希，首次越过 2.372；Alman、Duan、Vassilevska Williams、Xu、Xu、Zhou 进一步得到 ω < 2.371339。",
      "Duan, Wu and Zhou (2023) introduce asymmetric hashing, passing 2.372; Alman, Duan, Vassilevska Williams, Xu, Xu and Zhou then reach ω < 2.371339.",
    ],
  ],
  papers: [
    [
      "1969",
      "V. Strassen. Gaussian elimination is not optimal. Numerische Mathematik 13(4).",
    ],
    [
      "1990",
      "D. Coppersmith, S. Winograd. Matrix multiplication via arithmetic progressions. Journal of Symbolic Computation 9(3).",
    ],
    [
      "2012",
      "V. Vassilevska Williams. Multiplying matrices faster than Coppersmith–Winograd. STOC 2012.",
    ],
    [
      "2025",
      "J. Alman, R. Duan, V. Vassilevska Williams, Y. Xu, Z. Xu, R. Zhou. More asymmetry yields faster matrix multiplication. SODA 2025.",
    ],
    [
      "1997",
      "P. Bürgisser, M. Clausen, M. A. Shokrollahi. Algebraic Complexity Theory. Springer, 1997.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Multiplying two <M>n</M>×<M>n</M> matrices with the schoolbook method
        costs about <M>n</M>³ operations. What exponent <M>ω</M> is the truth,
        and could it be as low as 9/4?
      </>
    ) : (
      <>
        用教科书方法乘两个 <M>n</M> 阶方阵，大约需要 <M>n</M>³
        次运算。真正的指数 <M>ω</M> 是多少？它有没有可能低到 9/4？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "Trade one multiplication for a few additions"
            : "用几次加法换一次乘法"}
        </h2>
        <p>
          {en ? (
            <>
              Each of the <M>n</M>² entries of the product is a dot product of{" "}
              <M>n</M> terms, so the obvious algorithm does <M>n</M>³
              multiplications. For a long time this looked unavoidable. The key
              observation is that adding two numbers is far cheaper than
              multiplying two matrices: when the entries are themselves blocks,
              an addition costs <M>n</M>², a multiplication costs the whole
              problem again.
            </>
          ) : (
            <>
              乘积的每个元素都是 <M>n</M> 项的点积，一共 <M>n</M>²
              个元素，所以显然的算法做 <M>n</M>³
              次乘法。很长一段时间里，大家觉得这无法避免。关键的观察是：加法远比矩阵乘法便宜。当元素本身是分块时，一次加法只花{" "}
              <M>n</M>²，一次乘法却要把整个问题再解一遍。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              So cut each matrix into four blocks. The usual formula needs 8
              block products; Strassen found a way to get by with 7, at the
              price of 18 block additions. Applied recursively, saving one
              product in eight at every level of recursion compounds into a
              smaller exponent: 8 = 2³ becomes 7 = 2<sup>log₂7</sup>.
            </>
          ) : (
            <>
              于是把每个矩阵切成四块。通常的公式要做 8 次块乘；Strassen 发现 7
              次就够，代价是 18
              次块加。递归地使用，每一层都省下八分之一的乘法，复利累积成更小的指数：8
              = 2³ 变成 7 = 2<sup>log₂7</sup>。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The exponent <M>ω</M> matters far beyond matrices: determinants,
              inverses, triangle detection and unweighted all-pairs shortest
              paths in undirected graphs all run in time <M>n</M>
              <sup>ω+o(1)</sup>. A target such as <M>ω</M> ≤ 9/4, the statement
              on this node, is a benchmark rather than a result: the best bound
              known today is about 2.3713, and 2 is the trivial lower bound, so
              9/4 = 2.25 would still be a major improvement.
            </>
          ) : (
            <>
              指数 <M>ω</M>{" "}
              的意义远不止矩阵：行列式、求逆、三角形检测，以及无向无权图的全源最短路，都能在{" "}
              <M>n</M>
              <sup>ω+o(1)</sup> 时间内完成。像 <M>ω</M> ≤ 9/4
              （本星的陈述）这样的目标只是一个标杆，而不是已知结果：当前已知最好的上界约为
              2.3713，平凡下界是 2，所以 9/4 = 2.25 仍将是一次重大的改进。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Seven products, by hand" : "手算 Strassen 的七个乘积"}</h2>
        <p>
          {en ? (
            <>
              Take A = {fmt(A)} and B = {fmt(B)}. Strassen&apos;s seven products
              are M₁ = (a₁₁ + a₂₂)(b₁₁ + b₂₂), M₂ = (a₂₁ + a₂₂)b₁₁, M₃ = a₁₁(b₁₂
              − b₂₂), M₄ = a₂₂(b₂₁ − b₁₁), M₅ = (a₁₁ + a₁₂)b₂₂, M₆ = (a₂₁ −
              a₁₁)(b₁₁ + b₁₂), M₇ = (a₁₂ − a₂₂)(b₂₁ + b₂₂). Numerically they are{" "}
              {S.m.map((v, i) => `M${i + 1} = ${v}`).join(", ")}.
            </>
          ) : (
            <>
              取 A = {fmt(A)}，B = {fmt(B)}。Strassen 的七个乘积为 M₁ = (a₁₁ +
              a₂₂)(b₁₁ + b₂₂)，M₂ = (a₂₁ + a₂₂)b₁₁，M₃ = a₁₁(b₁₂ − b₂₂)，M₄ =
              a₂₂(b₂₁ − b₁₁)，M₅ = (a₁₁ + a₁₂)b₂₂，M₆ = (a₂₁ − a₁₁)(b₁₁ +
              b₁₂)，M₇ = (a₁₂ − a₂₂)(b₂₁ + b₂₂)。代入数值得{" "}
              {S.m.map((v, i) => `M${i + 1} = ${v}`).join("，")}。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Then c₁₁ = M₁ + M₄ − M₅ + M₇ = {S.c[0][0]}, c₁₂ = M₃ + M₅ ={" "}
              {S.c[0][1]}, c₂₁ = M₂ + M₄ = {S.c[1][0]}, c₂₂ = M₁ − M₂ + M₃ + M₆
              = {S.c[1][1]}. The ordinary row-by-column rule gives {fmt(C)}
              {strassenAgrees ? ": identical." : ": a mismatch!"} Note that only
              the 7 products are multiplications; the other 18 operations are
              additions and subtractions.
            </>
          ) : (
            <>
              于是 c₁₁ = M₁ + M₄ − M₅ + M₇ = {S.c[0][0]}，c₁₂ = M₃ + M₅ ={" "}
              {S.c[0][1]}，c₂₁ = M₂ + M₄ = {S.c[1][0]}，c₂₂ = M₁ − M₂ + M₃ + M₆
              = {S.c[1][1]}。用普通的“行乘列”规则得 {fmt(C)}
              {strassenAgrees ? "，完全一致。" : "，不一致！"}
              注意只有这 7 个是乘法，其余 18 次运算都是加减法。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Now count every field operation when the recursion runs all the
              way down to 1×1 blocks, for <M>n</M> = 2<sup>k</sup>. The standard
              algorithm uses 2<M>n</M>³ − <M>n</M>²; Strassen uses <M>T</M>(
              <M>n</M>) = 7<M>T</M>(<M>n</M>/2) + 18(<M>n</M>/2)², which equals
              7<M>n</M>
              <sup>log₂7</sup> − 6<M>n</M>²
              {closedFormOK ? " (checked exactly for k ≤ 16)" : ""}. For{" "}
              <M>n</M> = 2 that is {strassenOps(1)} operations against{" "}
              {naiveOps(2)}, for <M>n</M> = 4 it is {strassenOps(2)} against{" "}
              {naiveOps(4)}; the first size where the recursion actually wins is{" "}
              <M>n</M> = {2 ** crossK}. Real implementations switch to the
              standard method below a cutoff for exactly this reason.
            </>
          ) : (
            <>
              现在数一数：递归一直做到 1×1 块时，对 <M>n</M> = 2<sup>k</sup>
              ，每一次域运算都计入。标准算法用 2<M>n</M>³ − <M>n</M>²
              次；Strassen 满足 <M>T</M>(<M>n</M>) = 7<M>T</M>(<M>n</M>/2) + 18(
              <M>n</M>/2)²，解为 7<M>n</M>
              <sup>log₂7</sup> − 6<M>n</M>²
              {closedFormOK ? "（对 k ≤ 16 逐一验证过）" : ""}。<M>n</M> = 2
              时是 {strassenOps(1)} 次对 {naiveOps(2)} 次，<M>n</M> = 4 时是{" "}
              {strassenOps(2)} 次对 {naiveOps(4)} 次；第一个递归真正占优的规模是{" "}
              <M>n</M> = {2 ** crossK}
              。实际的程序在块小于某个阈值后改用标准算法，原因正在于此。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Operation count of fully recursive Strassen divided by that of the standard algorithm, for n = 2 up to 2^16. The ratio starts above 2, crosses 1 at n = ${2 ** crossK} (gold), and then falls like (7/8)^k.`
              : `完全递归的 Strassen 算法与标准算法的运算次数之比，n 从 2 到 2^16。比值起初大于 2，在 n = ${2 ** crossK}（金色点）穿过 1，之后按 (7/8)^k 的速度下降。`
          }
        >
          <RatioPlot en={en} />
        </Figure>
        <Figure
          n={2}
          caption={
            en
              ? "Exponent scale between the lower bound 2 and the standard 3. The upper bounds fell from 3 to log₂7 and then, over fifty years, to about 2.3713. The target 9/4 (gold) lies below every proved bound."
              : "指数刻度，从下界 2 到标准算法的 3。上界先从 3 降到 log₂7，此后五十余年里一步步降到约 2.3713。目标 9/4（金色）低于所有已被证明的上界。"
          }
        >
          <ExponentLine en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en ? "The exponent and bilinear rank" : "矩阵乘法指数与双线性秩"}
        </h2>
        <p>
          {en ? (
            <>
              Fix a field <M>F</M>. Let <M>M</M>
              <sub>F</sub>(<M>n</M>) be the least number of field operations (
              +, −, ×, scalar constants) in an arithmetic circuit computing the
              product of two <M>n</M>×<M>n</M> matrices from their <M>2n²</M>{" "}
              entries. The <i>exponent of matrix multiplication</i> is
            </>
          ) : (
            <>
              固定域 <M>F</M>。设 <M>M</M>
              <sub>F</sub>(<M>n</M>) 为用算术电路由两个 <M>n</M> 阶矩阵的 2
              <M>n</M>²
              个元素算出乘积所需的最少域运算数（加、减、乘、数乘常数）。
              <i>矩阵乘法指数</i>定义为
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\omega_F = \inf\{\tau : M_F(n) = O(n^{\tau})\}.`}
        />
        <p>
          {en ? (
            <>
              The product has <M>n</M>² distinct outputs, so 2 ≤ <M>ω</M> ≤ 3.
              The claim on this node, <M>ω</M> ≤ 9/4, is exactly the statement
              that for every ε &gt; 0 there is an algorithm using O(<M>n</M>
              <sup>9/4+ε</sup>) operations. A <i>bilinear algorithm</i> of rank{" "}
              <M>r</M> for ⟨<M>m</M>, <M>m</M>, <M>m</M>⟩ (the product of{" "}
              <M>m</M>×<M>m</M> matrices) computes <M>r</M> products <M>P</M>
              <sub>t</sub> = (Σ <M>u</M>
              <sub>t,ij</sub>
              <M>a</M>
              <sub>ij</sub>)(Σ <M>v</M>
              <sub>t,ij</sub>
              <M>b</M>
              <sub>ij</sub>) of linear forms in the entries and obtains each{" "}
              <M>c</M>
              <sub>ij</sub> as a linear combination of the <M>P</M>
              <sub>t</sub>. The least such <M>r</M> is the <i>rank</i> of the
              tensor ⟨<M>m</M>, <M>m</M>, <M>m</M>⟩. Strassen&apos;s algorithm
              has <M>m</M> = 2 and <M>r</M> = 7.
            </>
          ) : (
            <>
              乘积有 <M>n</M>² 个互不相同的输出，因此 2 ≤ <M>ω</M> ≤
              3。本星的陈述 <M>ω</M> ≤ 9/4，恰好说：对每个 ε &gt; 0 都有只用 O(
              <M>n</M>
              <sup>9/4+ε</sup>) 次运算的算法。⟨<M>m</M>, <M>m</M>, <M>m</M>⟩（
              <M>m</M> 阶矩阵的乘法）的秩为 <M>r</M> 的<i>双线性算法</i>，先算出{" "}
              <M>r</M> 个乘积 <M>P</M>
              <sub>t</sub> = (Σ <M>u</M>
              <sub>t,ij</sub>
              <M>a</M>
              <sub>ij</sub>)(Σ <M>v</M>
              <sub>t,ij</sub>
              <M>b</M>
              <sub>ij</sub>)，其中两个因子都是输入元素的线性型，再把每个{" "}
              <M>c</M>
              <sub>ij</sub> 写成这些 <M>P</M>
              <sub>t</sub> 的线性组合。这样的 <M>r</M> 的最小值就是张量 ⟨
              <M>m</M>, <M>m</M>, <M>m</M>⟩ 的<i>秩</i>。Strassen 的算法是{" "}
              <M>m</M> = 2，
              <M>r</M> = 7。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Rank gives an exponent (Strassen 1969)"
              : "定理 · 秩给出指数（Strassen 1969）"
          }
        >
          <p>
            {en
              ? "If ⟨m, m, m⟩ has a bilinear algorithm of rank r over F, then"
              : "若 ⟨m, m, m⟩ 在 F 上有秩为 r 的双线性算法，则"}
          </p>
          <MathFormula value={String.raw`\omega_F \le \log_m r.`} />
          <p>
            {en
              ? "In particular m = 2, r = 7 gives ω ≤ log₂7 < 2.81 over every field."
              : "特别地，m = 2、r = 7 给出对任何域都有 ω ≤ log₂7 < 2.81。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              The same bound holds for the <i>border rank</i>, where the
              algorithm is only required to approximate the product (Bini et
              al., 1979), and Schönhage&apos;s asymptotic sum inequality extends
              it to several products at once. All improvements since Strassen go
              through these two ideas and the cleverly chosen tensors of
              Coppersmith–Winograd and their successors.
            </>
          ) : (
            <>
              同样的界对<i>边界秩</i>也成立，此时算法只需逼近乘积（Bini
              等，1979）；Schönhage
              的渐近和不等式又把它推广到同时计算多个乘积的情形。Strassen
              之后的一切改进，都经由这两个想法，以及 Coppersmith–Winograd
              及其后继者精心选择的张量。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en ? "Why seven products give log₂7" : "为什么七个乘积给出 log₂7"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "The seven identities really compute the product."
              : "七个恒等式确实算出了乘积。"
          }
          open
        >
          <p>
            {en ? (
              <>
                It suffices to expand. For the last entry, M₁ − M₂ + M₃ + M₆ =
                (a₁₁ + a₂₂)(b₁₁ + b₂₂) − (a₂₁ + a₂₂)b₁₁ + a₁₁(b₁₂ − b₂₂) + (a₂₁
                − a₁₁)(b₁₁ + b₁₂). The terms a₁₁b₁₁, a₁₁b₂₂, a₂₂b₁₁, a₂₁b₁₁ and
                a₁₁b₁₂ each appear once with + and once with −, leaving a₂₂b₂₂ +
                a₂₁b₁₂ = c₂₂. The other three entries are checked the same way;
                c₁₂ = M₃ + M₅ and c₂₁ = M₂ + M₄ take one line each. No
                commutativity of the entries was used, so the identities hold
                when a<sub>ij</sub>, b<sub>ij</sub> are themselves matrices.
              </>
            ) : (
              <>
                展开即可。以最后一个元素为例：M₁ − M₂ + M₃ + M₆ = (a₁₁ +
                a₂₂)(b₁₁ + b₂₂) − (a₂₁ + a₂₂)b₁₁ + a₁₁(b₁₂ − b₂₂) + (a₂₁ −
                a₁₁)(b₁₁ + b₁₂)。项 a₁₁b₁₁、a₁₁b₂₂、a₂₂b₁₁、a₂₁b₁₁、a₁₁b₁₂ 各以
                + 号和 − 号出现一次，互相抵消，剩下 a₂₂b₂₂ + a₂₁b₁₂ =
                c₂₂。其余三个元素同样验证；c₁₂ = M₃ + M₅ 与 c₂₁ = M₂ + M₄
                各只需一行。整个过程没有用到元素的交换律，所以当 a<sub>ij</sub>
                、b
                <sub>ij</sub> 本身是矩阵时，这些恒等式仍然成立。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={en ? "Recurse on blocks." : "对分块做递归。"}
        >
          <p>
            {en ? (
              <>
                Let <M>n</M> = 2<sup>k</sup> and split <M>A</M>, <M>B</M> into
                four <M>n</M>/2 blocks. By step 1, <M>AB</M> is obtained from 7
                products of <M>n</M>/2 matrices and 18 additions of <M>n</M>/2
                matrices, each costing (<M>n</M>/2)². Therefore
              </>
            ) : (
              <>
                设 <M>n</M> = 2<sup>k</sup>，把 <M>A</M>、<M>B</M> 各分成四个{" "}
                <M>n</M>/2 阶的块。由第一步，<M>AB</M> 由 7 次 <M>n</M>/2
                阶矩阵乘法和 18 次 <M>n</M>/2 阶矩阵加减法得到，每次加减花 (
                <M>n</M>/2)²。因此
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`T(n) = 7\,T(n/2) + \tfrac{9}{2}\,n^{2}, \qquad T(1)=1.`}
          />
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={en ? "Solve the recurrence." : "解递推。"}
        >
          <p>
            {en ? (
              <>
                Try <M>T</M>(<M>n</M>) = α<M>n</M>
                <sup>log₂7</sup> + β<M>n</M>². Substitute into <M>T</M>(<M>n</M>
                ) − 7<M>T</M>(<M>n</M>/2) = 9<M>n</M>²/2. The first term
                cancels, and β<M>n</M>² − 7β<M>n</M>²/4 = −3β
                <M>n</M>²/4 must equal 9<M>n</M>²/2, so β = −6; <M>T</M>(1) = 1
                gives α = 7. Hence <M>T</M>(<M>n</M>) = 7<M>n</M>
                <sup>log₂7</sup> − 6<M>n</M>² = O(<M>n</M>
                <sup>log₂7</sup>). For arbitrary <M>n</M>, pad with zeros up to
                the next power of 2, which at most doubles <M>n</M> and
                multiplies the cost by a constant.
              </>
            ) : (
              <>
                设 <M>T</M>(<M>n</M>) = α<M>n</M>
                <sup>log₂7</sup> + β<M>n</M>²，代入 <M>T</M>(<M>n</M>) − 7
                <M>T</M>(<M>n</M>/2) = 9<M>n</M>²/2。第一项恰好消去，剩下 β
                <M>n</M>² − 7β<M>n</M>²/4 = −3β<M>n</M>²/4，它必须等于 9<M>n</M>
                ²/2，故 β = −6；再由 <M>T</M>(1) = 1 得 α = 7。所以 <M>T</M>(
                <M>n</M>) = 7<M>n</M>
                <sup>log₂7</sup> − 6<M>n</M>² = O(<M>n</M>
                <sup>log₂7</sup>)。对一般的 <M>n</M>，用零补到下一个 2
                的幂即可，这至多把 <M>n</M> 放大一倍，代价只差一个常数。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Any rank r works the same way (sketch)."
              : "任意秩 r 同理（概要）。"
          }
        >
          <p>
            {en ? (
              <>
                <i>Sketch.</i> A rank-<M>r</M> algorithm for ⟨<M>m</M>, <M>m</M>
                , <M>m</M>⟩ uses no commutativity, so it applies to blocks of
                size <M>n</M>/<M>m</M>: <M>r</M> block products and O(<M>m</M>
                <sup>2</sup>
                <M>r</M>) block additions. Thus <M>T</M>(<M>n</M>) ≤ <M>rT</M>(
                <M>n</M>/<M>m</M>) + <M>c</M>
                <M>n</M>² for a constant <M>c</M> depending on the algorithm. If{" "}
                <M>r</M> &gt; <M>m</M>², the recurrence solves to <M>O</M>(
                <M>n</M>
                <sup>log_m r</sup>); if <M>r</M> ≤ <M>m</M>² it gives ω = 2
                outright, and the bound ω ≤ log<sub>m</sub> <M>r</M> still
                holds. This proves the theorem. The border-rank version needs an
                extra argument controlling the approximation error, omitted
                here.
              </>
            ) : (
              <>
                <i>概要。</i>秩为 <M>r</M> 的 ⟨<M>m</M>, <M>m</M>, <M>m</M>⟩
                算法不依赖交换律，所以可以作用在 <M>n</M>/<M>m</M> 阶的块上：做{" "}
                <M>r</M> 次块乘和 O(<M>m</M>
                <sup>2</sup>
                <M>r</M>) 次块加。因而 <M>T</M>(<M>n</M>) ≤ <M>rT</M>(<M>n</M>/
                <M>m</M>) + <M>c</M>
                <M>n</M>²，其中常数 <M>c</M> 取决于该算法。若 <M>r</M> &gt;{" "}
                <M>m</M>² ，递推解为 <M>O</M>(<M>n</M>
                <sup>log_m r</sup>)；若 <M>r</M> ≤ <M>m</M>² 则直接得 ω =
                2，不等式 ω ≤ log<sub>m</sub> <M>r</M>{" "}
                依然成立。定理得证。边界秩的版本需要额外控制逼近误差，这里从略。
              </>
            )}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "Is ω = 2? The best known upper bound is ω < 2.371339 (Alman, Duan, Vassilevska Williams, Xu, Xu, Zhou), and nothing above the trivial bound 2 is proved as a lower bound. Even ω ≤ 9/4, the statement on this node, is open."
            : "ω 是否等于 2？目前最好的上界是 ω < 2.371339（Alman、Duan、Vassilevska Williams、Xu、Xu、Zhou），而下界只有平凡的 2，没有更强的结论。本星的陈述 ω ≤ 9/4 也尚未解决。"}
        </li>
        <li>
          {en
            ? "Barriers. Ambainis, Filmus and Le Gall (2015) showed that the Coppersmith–Winograd laser method applied to its own tensors cannot prove ω below about 2.3078; Alman and Vassilevska Williams (2018) proved limits that cover all known approaches in a wider framework. Reaching 9/4 would need genuinely new ideas."
            : "障碍。Ambainis、Filmus 与 Le Gall（2015）证明，把 Coppersmith–Winograd 激光方法用在它自己的张量上，无法证明 ω 低于约 2.3078；Alman 与 Vassilevska Williams（2018）在更宽的框架里给出了涵盖所有已知方法的局限。要到达 9/4，需要真正新的想法。"}
        </li>
        <li>
          {en
            ? "The group-theoretic approach of Cohn and Umans (2003) reduces ω to the representation theory of finite groups. Whether some family of groups proves ω = 2 is unknown."
            : "Cohn 与 Umans（2003）的群论方法把 ω 归结为有限群的表示论。是否存在某族群能证明 ω = 2，尚不知道。"}
        </li>
        <li>
          {en
            ? "Small cases. The rank of ⟨3, 3, 3⟩ is only known to lie between 19 (Bläser 2003) and 23 (Laderman 1976). Pinning it down would test how far small tensors can go."
            : "小规模情形。⟨3, 3, 3⟩ 的秩只知道介于 19（Bläser 2003）与 23（Laderman 1976）之间。把它确定下来，将检验小张量究竟能走多远。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
