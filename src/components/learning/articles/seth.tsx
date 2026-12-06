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

/** Schöning's base for k-SAT: (2(k−1)/k)^n, so the saving per variable is log₂(k/(k−1)) bits. */
const schoeningBase = (k: number) => (2 * (k - 1)) / k;
const saving = (k: number) => Math.log2(k / (k - 1));
const tableKs = [3, 4, 5, 10, 20, 100];

// A tiny 3-CNF on four variables, used to run the split-and-list reduction by hand.
const NV = 4;
const CLAUSES: number[][] = [
  [1, 2, -3],
  [-1, 3, 4],
  [-2, -3, -4],
  [-1, -2, 4],
  [1, -3, -4],
];
const litText = (l: number) => `${l < 0 ? "¬" : ""}x${Math.abs(l)}`;
const clauseText = (c: number[]) => `(${c.map(litText).join(" ∨ ")})`;
const HALF = NV / 2;
const halfStrings = Array.from({ length: 1 << HALF }, (_, h) =>
  Array.from({ length: HALF }, (_, i) => (h >> i) & 1).join(""),
);

/** Bit j is 1 when the half-assignment h of half `side` fails to satisfy clause j. */
function halfVector(side: number, h: number) {
  return CLAUSES.map((c) =>
    c.some((l) => {
      const v = Math.abs(l) - 1 - side * HALF;
      if (v < 0 || v >= HALF) return false;
      const bit = (h >> v) & 1;
      return l > 0 ? bit === 1 : bit === 0;
    })
      ? 0
      : 1,
  );
}
const leftVecs = halfStrings.map((_, h) => halfVector(0, h));
const rightVecs = halfStrings.map((_, h) => halfVector(1, h));
const orthogonal: [number, number][] = [];
leftVecs.forEach((a, i) =>
  rightVecs.forEach((b, j) => {
    if (a.every((x, t) => x * b[t] === 0)) orthogonal.push([i, j]);
  }),
);
let bruteSat = 0;
for (let mask = 0; mask < 1 << NV; mask++) {
  const ok = CLAUSES.every((c) =>
    c.some((l) => {
      const bit = (mask >> (Math.abs(l) - 1)) & 1;
      return l > 0 ? bit === 1 : bit === 0;
    }),
  );
  if (ok) bruteSat++;
}

// Plot geometry for the Schöning curve.
const X0 = 70,
  X1 = 490,
  Y0 = 250,
  Y1 = 40;
const KMIN = 3,
  KMAX = 30,
  BMIN = 1.2,
  BMAX = 2;
const px = (k: number) => X0 + ((X1 - X0) * (k - KMIN)) / (KMAX - KMIN);
const py = (b: number) => Y0 - ((Y0 - Y1) * (b - BMIN)) / (BMAX - BMIN);
const ks = Array.from({ length: KMAX - KMIN + 1 }, (_, i) => KMIN + i);
const curve = ks
  .map(
    (k, i) =>
      `${i ? "L" : "M"}${px(k).toFixed(1)},${py(schoeningBase(k)).toFixed(1)}`,
  )
  .join(" ");
const marked = [3, 4, 10, 20];

function BaseCurve({ en }: { en: boolean }) {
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
          ? "Schöning's base 2(k−1)/k as k grows"
          : "Schöning 算法的底数 2(k−1)/k 随 k 的变化"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[1.2, 1.4, 1.6, 1.8, 2].map((b) => (
        <text
          key={b}
          x={X0 - 10}
          y={py(b) + 5}
          fontSize={14}
          textAnchor="end"
          fill="var(--r-muted)"
        >
          {b.toFixed(1)}
        </text>
      ))}
      {[3, 10, 20, 30].map((k) => (
        <text
          key={k}
          x={px(k)}
          y={Y0 + 22}
          fontSize={14}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {k}
        </text>
      ))}
      <text
        x={X1 + 8}
        y={Y0 + 5}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        k
      </text>
      <text
        x={X0 + 8}
        y={Y1 - 16}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        {en ? "base b" : "底数 b"}
      </text>
      <line
        x1={X0}
        y1={py(2)}
        x2={X1}
        y2={py(2)}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <text
        x={X1}
        y={py(2) - 8}
        fontSize={14}
        textAnchor="end"
        fill="var(--r-text)"
      >
        {en ? "b = 2: exhaustive search" : "b = 2：穷举"}
      </text>
      <path d={curve} fill="none" stroke="var(--r-text)" strokeWidth={2} />
      {marked.map((k) => (
        <g key={k}>
          <circle
            cx={px(k)}
            cy={py(schoeningBase(k))}
            r={5}
            fill="var(--r-gold)"
          />
          <text
            x={px(k) + 12}
            y={py(schoeningBase(k)) + 22}
            fontSize={14}
            fill="var(--r-gold)"
          >
            {`k=${k}: ${schoeningBase(k).toFixed(3)}`}
          </text>
        </g>
      ))}
    </svg>
  );
}

const cell = { padding: "2px 10px", textAlign: "center" as const };
// Wide tables scroll sideways on phones instead of widening the page.
const tableScroll = { overflowX: "auto" as const, marginBottom: "1em" };
const mono = { fontFamily: "monospace" };

const article: Article = {
  kicker: ["猜想 · 细粒度复杂性", "Hypothesis · Fine-grained complexity"],
  meta: [
    "约 25 分钟 · 前置：k-SAT、指数时间算法、O(·) 记号",
    "About 25 min · Needs: k-SAT, exponential-time algorithms, O(·) notation",
  ],
  neighbours: ["eth", "sat-completeness", "two-sat", "p-vs-np", "resolution"],
  history: [
    [
      "1985",
      "Monien 与 Speckenmeyer 给出分支算法，首次说明 3-SAT 可以在远少于 2ⁿ 的时间内求解（约 1.62ⁿ）。",
      "Monien and Speckenmeyer give a branching algorithm showing that 3-SAT can be solved in well under 2ⁿ time (about 1.62ⁿ).",
    ],
    [
      "1998",
      "Impagliazzo、Paturi 与 Zane 证明稀疏化引理，并提出指数时间假设 ETH：3-SAT 需要 2^{δn} 时间。",
      "Impagliazzo, Paturi and Zane prove the sparsification lemma and state the Exponential Time Hypothesis: 3-SAT needs 2^{δn} time for some δ > 0.",
    ],
    [
      "1999",
      "Schöning 给出随机局部搜索算法，k-SAT 的运行时间为 (2(k−1)/k)ⁿ·poly(n)，3-SAT 为 (4/3)ⁿ。",
      "Schöning gives a randomised local-search algorithm running in (2(k−1)/k)ⁿ·poly(n) for k-SAT, (4/3)ⁿ for 3-SAT.",
    ],
    [
      "2001",
      "Impagliazzo 与 Paturi 研究 k-SAT 的最优指数 s_k，并提出 s_k 趋于 1 的猜想，即后来的 SETH。",
      "Impagliazzo and Paturi study the optimal exponents s_k of k-SAT and conjecture that they tend to 1: the statement later called SETH.",
    ],
    [
      "2005",
      "Williams 证明：若 SETH 成立，正交向量问题不存在 N^{2−ε}·poly(d) 的算法。这是 SETH 通往多项式时间问题的第一座桥。",
      "Williams shows that SETH rules out N^{2−ε}·poly(d) algorithms for Orthogonal Vectors, the first bridge from SETH to polynomial-time problems.",
    ],
    [
      "2010",
      "Pătraşcu 与 Williams 证明 SETH 蕴含 k-支配集（k ≥ 3）不存在 O(n^{k−ε}) 算法。",
      "Pătraşcu and Williams show that SETH rules out O(n^{k−ε}) algorithms for k-Dominating Set, k ≥ 3.",
    ],
    [
      "2015",
      "Backurs 与 Indyk 证明：除非 SETH 不成立，编辑距离不存在强次二次时间算法。",
      "Backurs and Indyk prove that edit distance has no strongly subquadratic algorithm unless SETH fails.",
    ],
  ],
  papers: [
    [
      "2001",
      "R. Impagliazzo, R. Paturi. On the complexity of k-SAT. Journal of Computer and System Sciences 62(2).",
    ],
    [
      "2001",
      "R. Impagliazzo, R. Paturi, F. Zane. Which problems have strongly exponential complexity? Journal of Computer and System Sciences 63(4).",
    ],
    [
      "1999",
      "U. Schöning. A probabilistic algorithm for k-SAT and constraint satisfaction problems. FOCS 1999.",
    ],
    [
      "2005",
      "R. Williams. A new algorithm for optimal 2-constraint satisfaction and its implications. Theoretical Computer Science 348(2–3).",
    ],
    [
      "2015",
      "A. Backurs, P. Indyk. Edit distance cannot be computed in strongly subquadratic time (unless SETH is false). STOC 2015.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Every k-SAT algorithm known saves something over trying all 2ⁿ
        assignments, but the saving shrinks as the clauses get wider. Does it
        shrink all the way to nothing?
      </>
    ) : (
      <>
        已知的每个 k-SAT 算法都比穷举全部 2ⁿ
        个赋值略快一点，但子句越宽，省下的越少。它最终会缩到一无所有吗？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "Savings that evaporate as clauses widen"
            : "越宽的子句，省得越少"}
        </h2>
        <p>
          {en ? (
            <>
              Take a clause with 2 literals: of the four settings of its two
              variables, one is forbidden, and propagating that fact is easy
              enough that 2-SAT is solved in linear time. With 3 literals, one
              of eight settings is forbidden; with 10 literals, only one of
              1024. A wide clause rules out almost nothing, so a search can
              hardly prune.
            </>
          ) : (
            <>
              两个文字的子句，四种取法里有一种被禁止，传播这个事实相当容易，所以
              2-SAT
              能在线性时间内解决。三个文字的子句，八种取法里禁一种；十个文字的子句，一千零二十四种里才禁一种。宽子句几乎什么也排除不了，搜索也就剪不掉多少枝。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              This matches the algorithms. Writing the running time as <M>b</M>
              <sub>k</sub>
              <sup>n</sup>, the base <M>b</M>
              <sub>k</sub> creeps up towards 2 as <M>k</M> grows, for branching
              algorithms, for local search, and for the sharpest known method
              (PPSZ). The <b>Strong Exponential Time Hypothesis</b> says that
              this is not an accident of today&apos;s algorithms: for any
              constant saving <M>δ</M>, some width <M>k</M> is so wide that no
              algorithm keeps it.
            </>
          ) : (
            <>
              算法的表现正是如此。把运行时间写成 <M>b</M>
              <sub>k</sub>
              <sup>n</sup>，无论是分支算法、局部搜索，还是目前最好的 PPSZ
              方法，底数 <M>b</M>
              <sub>k</sub> 都随 <M>k</M> 增大而爬向 2。<b>强指数时间假设</b>
              （SETH）断言这不是现有算法的偶然：对任何固定的节省幅度 <M>δ</M>
              ，总有某个宽度 <M>k</M> 宽到让任何算法都留不住这份节省。
            </>
          )}
        </p>
        <p>
          {en
            ? "Its importance goes beyond SAT. Because k-SAT reduces to many polynomial-time problems in a way that preserves the exponent, a clever sub-quadratic algorithm for edit distance, say, would translate into a (2−ε)ⁿ algorithm for every k-SAT. SETH is the standard source of conditional lower bounds inside P."
            : "它的意义不止于 SAT。k-SAT 可以保持指数地归约到许多多项式时间问题，所以，比如编辑距离的一个聪明的次二次算法，就会翻译成对每个 k 的 (2−ε)ⁿ 的 k-SAT 算法。SETH 因此成了 P 内部条件下界的标准来源。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "How much does Schöning save, and a split-and-list by hand"
            : "Schöning 省了多少，以及手算一次“折半枚举”"}
        </h2>
        <p>
          {en ? (
            <>
              Schöning&apos;s random-walk algorithm runs in time (2(k−1)/k)
              <sup>n</sup>·poly(<M>n</M>), which is 2<sup>n</sup> divided by (
              <M>k</M>/(<M>k</M>−1))<sup>n</sup>. The saving per variable is
              therefore log₂(<M>k</M>/(<M>k</M>−1)) bits, which behaves like 1/(
              <M>k</M> ln 2) and vanishes. Computed values:
            </>
          ) : (
            <>
              Schöning 的随机游走算法运行时间为 (2(k−1)/k)<sup>n</sup>·poly(
              <M>n</M>)，也就是 2<sup>n</sup> 除以 (<M>k</M>/(<M>k</M>−1))
              <sup>n</sup>。每个变量省下 log₂(<M>k</M>/(<M>k</M>−1))
              比特，大致是 1/(<M>k</M> ln 2)，随 <M>k</M> 增大趋于 0。数值如下：
            </>
          )}
        </p>
        <div style={tableScroll}>
          <table style={{ margin: "0 auto" }}>
            <tbody>
              <tr>
                <th style={cell}>k</th>
                {tableKs.map((k) => (
                  <td key={k} style={cell}>
                    {k}
                  </td>
                ))}
              </tr>
              <tr>
                <th style={cell}>{en ? "base" : "底数"}</th>
                {tableKs.map((k) => (
                  <td key={k} style={cell}>
                    {schoeningBase(k).toFixed(3)}
                  </td>
                ))}
              </tr>
              <tr>
                <th style={cell}>{en ? "bits saved" : "省下的比特"}</th>
                {tableKs.map((k) => (
                  <td key={k} style={cell}>
                    {saving(k).toFixed(3)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <Figure
          n={1}
          caption={
            en
              ? "The base b = 2(k−1)/k of Schöning's algorithm for k = 3, …, 30. Each width gets a base below 2, but the curve climbs towards the dashed line. SETH asserts that no algorithm family can stay a fixed distance below it."
              : "Schöning 算法在 k = 3, …, 30 时的底数 b = 2(k−1)/k。每个宽度的底数都低于 2，但曲线不断逼近虚线。SETH 断言：没有哪族算法能始终离虚线保持固定的距离。"
          }
        >
          <BaseCurve en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              Now the bridge to polynomial time. Take the 3-CNF{" "}
              {CLAUSES.map(clauseText).join(" ∧ ")} on <M>n</M> = {NV}{" "}
              variables. Split the variables into the halves {"{x₁, x₂}"} and{" "}
              {"{x₃, x₄}"}. Each half-assignment gets a 0/1 vector with one
              coordinate per clause, where the coordinate is 1 exactly when that
              half does <i>not</i> satisfy the clause:
            </>
          ) : (
            <>
              再来搭通往多项式时间的桥。取 <M>n</M> = {NV} 个变量的 3-CNF{" "}
              {CLAUSES.map(clauseText).join(" ∧ ")}
              。把变量分成两半 {"{x₁, x₂}"} 与 {"{x₃, x₄}"}
              。每个半赋值对应一个 0/1 向量，每个子句占一个坐标；该半赋值
              <i>不</i>
              满足这个子句时，坐标为 1：
            </>
          )}
        </p>
        <div style={tableScroll}>
          <table style={{ margin: "0 auto" }}>
            <tbody>
              <tr>
                <th style={cell}>{en ? "left x₁x₂" : "左半 x₁x₂"}</th>
                <th style={cell}>{en ? "vector" : "向量"}</th>
                <th style={cell}>{en ? "right x₃x₄" : "右半 x₃x₄"}</th>
                <th style={cell}>{en ? "vector" : "向量"}</th>
              </tr>
              {halfStrings.map((s, h) => (
                <tr key={s}>
                  <td style={{ ...cell, ...mono }}>{s}</td>
                  <td style={{ ...cell, ...mono }}>{leftVecs[h].join("")}</td>
                  <td style={{ ...cell, ...mono }}>{s}</td>
                  <td style={{ ...cell, ...mono }}>{rightVecs[h].join("")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          {en ? (
            <>
              A left vector and a right vector are orthogonal exactly when no
              clause fails on both sides, i.e. when the combined assignment
              satisfies every clause. For example, the left vector{" "}
              {leftVecs[orthogonal[0][0]].join("")} and the right vector{" "}
              {rightVecs[orthogonal[0][1]].join("")} are orthogonal, which is
              the satisfying assignment x₁x₂x₃x₄ ={" "}
              {halfStrings[orthogonal[0][0]]}
              {halfStrings[orthogonal[0][1]]}. There are {orthogonal.length}{" "}
              orthogonal pairs in all, and brute force over all {1 << NV}{" "}
              assignments finds the same {bruteSat} satisfying assignments. With{" "}
              <M>n</M> variables there are only 2<sup>n/2</sup> vectors per
              side, so an algorithm for finding one orthogonal pair in time{" "}
              <M>N</M>
              <sup>2−ε</sup> would solve SAT in 2<sup>(1−ε/2)n</sup>.
            </>
          ) : (
            <>
              左右两个向量正交，当且仅当没有哪个子句在两边同时不被满足，也就是合并后的赋值满足全部子句。例如左向量{" "}
              {leftVecs[orthogonal[0][0]].join("")} 与右向量{" "}
              {rightVecs[orthogonal[0][1]].join("")} 正交，对应满足赋值 x₁x₂x₃x₄
              = {halfStrings[orthogonal[0][0]]}
              {halfStrings[orthogonal[0][1]]}。正交对共 {orthogonal.length}{" "}
              个；对全部 {1 << NV} 个赋值穷举，得到同样的 {bruteSat}{" "}
              个满足赋值。
              <M>n</M> 个变量时每边只有 2<sup>n/2</sup> 个向量，因此若能在{" "}
              <M>N</M>
              <sup>2−ε</sup> 时间内找出一对正交向量，就能在 2<sup>(1−ε/2)n</sup>{" "}
              时间内解 SAT。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Definitions and consequences" : "定义与推论"}</h2>
        <p>
          {en ? (
            <>
              A <i>k-CNF</i> is a conjunction of clauses, each a disjunction of
              at most <M>k</M> literals. Let <M>n</M> be the number of variables
              and <M>L</M> the encoding length. Define
            </>
          ) : (
            <>
              <i>k-CNF</i> 是若干子句的合取，每个子句至多含 <M>k</M>{" "}
              个文字的析取。记 <M>n</M> 为变量数，<M>L</M> 为编码长度。定义
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`s_k = \inf\{\delta \ge 0 : k\text{-SAT} \in O(2^{\delta n}\,\mathrm{poly}(L))\}.`}
        />
        <p>
          {en ? (
            <>
              Brute force gives <M>s</M>
              <sub>k</sub> ≤ 1, and since a <M>k</M>-CNF is also a (<M>k</M>+1)
              -CNF, <M>s</M>
              <sub>3</sub> ≤ <M>s</M>
              <sub>4</sub> ≤ ⋯ ≤ 1. Algorithms known so far (Schöning; PPSZ)
              give <M>s</M>
              <sub>k</sub> ≤ 1 − Ω(1/<M>k</M>) for every <M>k</M>.
            </>
          ) : (
            <>
              穷举给出 <M>s</M>
              <sub>k</sub> ≤ 1；又因 <M>k</M>-CNF 也是 (<M>k</M>+1)-CNF，
              <M>s</M>
              <sub>3</sub> ≤ <M>s</M>
              <sub>4</sub> ≤ ⋯ ≤ 1。已知算法（Schöning、PPSZ）对每个 <M>k</M>{" "}
              都给出 <M>s</M>
              <sub>k</sub> ≤ 1 − Ω(1/<M>k</M>)。
            </>
          )}
        </p>
        <Box
          kind="conjecture"
          title={
            en
              ? "Hypotheses · ETH and SETH (Impagliazzo–Paturi–Zane)"
              : "假设 · ETH 与 SETH（Impagliazzo–Paturi–Zane）"
          }
        >
          <p>
            {en
              ? "ETH: s₃ > 0, i.e. 3-SAT needs 2^{δn} time for some constant δ > 0. SETH:"
              : "ETH：s₃ > 0，即 3-SAT 在某个常数 δ > 0 下需要 2^{δn} 时间。SETH："}
          </p>
          <MathFormula value={String.raw`\lim_{k\to\infty} s_k = 1.`} />
          <p>
            {en
              ? "Equivalently: for every ε > 0 there is a k such that k-SAT has no O((2−ε)ⁿ · poly(L)) algorithm. (Randomised variants replace “algorithm” by “randomised algorithm”.)"
              : "等价地：对每个 ε > 0，存在 k，使 k-SAT 没有 O((2−ε)ⁿ · poly(L)) 的算法。（随机版本把“算法”换成“随机算法”。）"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              In the <i>Orthogonal Vectors</i> problem (OV) we are given sets{" "}
              <M>A</M>, <M>B</M> ⊆ {"{0,1}"}
              <sup>d</sup>, each of size <M>N</M>, and must decide whether some{" "}
              <M>a</M> ∈ <M>A</M>, <M>b</M> ∈ <M>B</M> have inner product 0.
              Trivially OV takes O(<M>N</M>²<M>d</M>) time.
            </>
          ) : (
            <>
              <i>正交向量问题</i>（OV）：给定两个大小各为 <M>N</M> 的集合{" "}
              <M>A</M>, <M>B</M> ⊆ {"{0,1}"}
              <sup>d</sup>，判断是否存在 <M>a</M> ∈ <M>A</M>, <M>b</M> ∈{" "}
              <M>B</M> 使内积为 0。平凡算法需要 O(<M>N</M>²<M>d</M>) 时间。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · SETH implies OV hardness (Williams 2005)"
              : "定理 · SETH 蕴含 OV 的难度（Williams 2005）"
          }
        >
          <p>
            {en
              ? "If SETH holds, then for no ε > 0 can OV be solved in time"
              : "若 SETH 成立，则对任何 ε > 0，OV 都不能在如下时间内解决："}
          </p>
          <MathFormula
            value={String.raw`O\big(N^{2-\varepsilon}\,\mathrm{poly}(d)\big).`}
          />
        </Box>
        <p>
          {en
            ? "Sparsification (Impagliazzo–Paturi–Zane) strengthens this to dimension d = O(log N), the form used for reductions to edit distance, Fréchet distance and others; the proof below uses only the simpler form."
            : "借助稀疏化引理（Impagliazzo–Paturi–Zane）可把结论加强到维数 d = O(log N)，这正是向编辑距离、Fréchet 距离等问题归约时用的形式；下面的证明只用较简单的形式。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "From a faster OV to a faster k-SAT"
            : "从更快的 OV 到更快的 k-SAT"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Split the variables and list the halves."
              : "把变量分成两半，各自列出。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Let <M>φ</M> be a <M>k</M>-CNF on <M>n</M> variables (add a
                dummy variable if <M>n</M> is odd) with clauses <M>C</M>
                <sub>1</sub>, …, <M>C</M>
                <sub>m</sub>. Remove duplicate clauses; the number of distinct
                clauses of width at most <M>k</M> is at most (2<M>n</M>+1)
                <sup>k</sup>, so <M>m</M> = poly(<M>n</M>) for fixed <M>k</M>.
                Split the variables into <M>V</M>
                <sub>1</sub>, <M>V</M>
                <sub>2</sub> of size <M>n</M>/2.
              </>
            ) : (
              <>
                设 <M>φ</M> 是 <M>n</M> 个变量上的 <M>k</M>-CNF（<M>n</M>{" "}
                为奇数时补一个哑变量），子句为 <M>C</M>
                <sub>1</sub>, …, <M>C</M>
                <sub>m</sub>。去掉重复子句；宽度至多 <M>k</M> 的不同子句至多 (2
                <M>n</M>+1)
                <sup>k</sup> 个，所以固定 <M>k</M> 时 <M>m</M> = poly(<M>n</M>
                )。把变量分成大小各为 <M>n</M>/2 的两组 <M>V</M>
                <sub>1</sub>, <M>V</M>
                <sub>2</sub>。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={en ? "Orthogonal means satisfying." : "正交即满足。"}
        >
          <p>
            {en ? (
              <>
                For each assignment <M>α</M> of <M>V</M>
                <sub>1</sub> define <M>a</M>
                <sub>α</sub> ∈ {"{0,1}"}
                <sup>m</sup> by <M>a</M>
                <sub>α</sub>[<M>j</M>] = 0 if <M>α</M> satisfies some literal of{" "}
                <M>C</M>
                <sub>j</sub>, and 1 otherwise; define <M>b</M>
                <sub>β</sub> for assignments <M>β</M> of <M>V</M>
                <sub>2</sub> in the same way. Then <M>a</M>
                <sub>α</sub> · <M>b</M>
                <sub>β</sub> = 0 iff no clause fails on both sides iff every
                clause has a literal made true by <M>α</M> or by <M>β</M> iff{" "}
                <M>α</M>∪<M>β</M> satisfies <M>φ</M>. So <M>φ</M> is satisfiable
                iff the two lists, of <M>N</M> = 2<sup>n/2</sup> vectors each in
                dimension <M>d</M> = <M>m</M>, contain an orthogonal pair.
                Building them takes O(2<sup>n/2</sup>
                <M>m</M>) time.
              </>
            ) : (
              <>
                对 <M>V</M>
                <sub>1</sub> 的每个赋值 <M>α</M>，定义 <M>a</M>
                <sub>α</sub> ∈ {"{0,1}"}
                <sup>m</sup>：若 <M>α</M> 使 <M>C</M>
                <sub>j</sub> 中某个文字为真，则 <M>a</M>
                <sub>α</sub>[<M>j</M>] = 0，否则为 1。对 <M>V</M>
                <sub>2</sub> 的赋值 <M>β</M> 同样定义 <M>b</M>
                <sub>β</sub>。于是 <M>a</M>
                <sub>α</sub> · <M>b</M>
                <sub>β</sub> = 0
                当且仅当没有子句在两边同时失败，当且仅当每个子句都含有一个被{" "}
                <M>α</M> 或 <M>β</M> 满足的文字，当且仅当 <M>α</M>∪<M>β</M> 满足{" "}
                <M>φ</M>。所以 <M>φ</M> 可满足，当且仅当这两张各有 <M>N</M> = 2
                <sup>n/2</sup>
                个向量、维数 <M>d</M> = <M>m</M>{" "}
                的列表里存在正交对。构造列表需要 O(2<sup>n/2</sup>
                <M>m</M>) 时间。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "A fast OV algorithm would defeat SETH."
              : "快的 OV 算法会推翻 SETH。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose OV had an algorithm with time <M>N</M>
                <sup>2−ε</sup>poly(<M>d</M>) for some ε &gt; 0. For any fixed{" "}
                <M>k</M>, the reduction decides <M>φ</M> in time
              </>
            ) : (
              <>
                假设对某个 ε &gt; 0，OV 有时间为 <M>N</M>
                <sup>2−ε</sup>poly(<M>d</M>) 的算法。对任意固定的 <M>k</M>
                ，上面的归约在如下时间内判定 <M>φ</M>：
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`2^{n/2}\,m + \big(2^{n/2}\big)^{2-\varepsilon}\mathrm{poly}(m) = 2^{(1-\varepsilon/2)n}\,\mathrm{poly}(n).`}
          />
          <p>
            {en ? (
              <>
                The polynomial depends on <M>k</M> but the exponent 1 − ε/2 does
                not. Hence <M>s</M>
                <sub>k</sub> ≤ 1 − ε/2 for every <M>k</M>, so <M>s</M>
                <sub>k</sub> does not tend to 1 and SETH fails. This proves the
                theorem by contraposition.
              </>
            ) : (
              <>
                多项式因子依赖于 <M>k</M>，但指数 1 − ε/2 不依赖。因此对每个{" "}
                <M>k</M> 都有 <M>s</M>
                <sub>k</sub> ≤ 1 − ε/2，<M>s</M>
                <sub>k</sub> 并不趋于 1，SETH 不成立。由逆否命题即得定理。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={en ? "Sketch: SETH implies ETH." : "证明概要：SETH 蕴含 ETH。"}
        >
          <p>
            {en ? (
              <>
                <i>Sketch.</i> Suppose ETH fails: 3-SAT is in 2<sup>o(n)</sup>.
                By the sparsification lemma, a <M>k</M>-CNF on <M>n</M>{" "}
                variables is a disjunction of 2<sup>εn</sup> <M>k</M>-CNFs, each
                with <M>O</M>
                <sub>k,ε</sub>(<M>n</M>) clauses, computable in matching time.
                The standard clause-splitting reduction turns a width-<M>k</M>{" "}
                clause into <M>k</M>−2 clauses of width 3 using <M>k</M>−3 new
                variables, so each piece becomes a 3-CNF with <M>O</M>
                <sub>k,ε</sub>(<M>n</M>) variables. Solving all pieces with the
                assumed 3-SAT algorithm gives <M>k</M>-SAT in 2
                <sup>(ε+o(1))n</sup> for every ε &gt; 0, so <M>s</M>
                <sub>k</sub> = 0 for all <M>k</M> and SETH fails as well.
              </>
            ) : (
              <>
                <i>概要。</i>设 ETH 不成立：3-SAT 在 2<sup>o(n)</sup>{" "}
                时间内可解。由稀疏化引理，<M>n</M> 个变量上的 <M>k</M>-CNF 是 2
                <sup>εn</sup> 个 <M>k</M>-CNF 的析取，每个只有 <M>O</M>
                <sub>k,ε</sub>(<M>n</M>)
                个子句，并且能在相应时间内算出。标准的子句拆分把一个宽为{" "}
                <M>k</M> 的子句换成 <M>k</M>−2 个宽为 3 的子句，引入 <M>k</M>−3
                个新变量，于是每一块都成为变量数为 <M>O</M>
                <sub>k,ε</sub>(<M>n</M>) 的 3-CNF。用假设的 3-SAT
                算法解全部各块，就得到对每个 ε &gt; 0 的 2<sup>(ε+o(1))n</sup>{" "}
                的 <M>k</M>-SAT 算法，即对一切 <M>k</M> 有 <M>s</M>
                <sub>k</sub> = 0，SETH 也不成立。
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
            ? "SETH itself. Neither a proof nor a refutation is known. Beating (2−ε)ⁿ for all widths simultaneously would need a method that does not degrade with k, and none is known; equally, no argument shows the saving must vanish."
            : "SETH 本身。证明与反驳都没有。若要对所有宽度同时做到 (2−ε)ⁿ，需要一个不随 k 退化的方法，目前没有；也没有任何论证表明节省必定消失。"}
        </li>
        <li>
          {en
            ? "Is SETH needed? The Orthogonal Vectors hypothesis (no N^{2−ε}·poly(d) algorithm for OV) follows from SETH, but whether it is equivalent to SETH, or strictly weaker, is open. Many conditional bounds only need the weaker statement."
            : "SETH 是否必要？正交向量假设（OV 没有 N^{2−ε}·poly(d) 的算法）可由 SETH 推出，但二者是否等价、还是前者严格更弱，仍是未解的。许多条件下界其实只需要较弱的这条。"}
        </li>
        <li>
          {en
            ? "Nondeterministic SETH. Carmosino, Gao, Impagliazzo, Mihajlin, Paturi and Schneider (2016) proposed NSETH, the analogous statement for nondeterministic algorithms refuting unsatisfiability. It would explain why some problems resist SETH-based hardness proofs; its truth is open."
            : "非确定性 SETH。Carmosino、Gao、Impagliazzo、Mihajlin、Paturi 与 Schneider（2016）提出 NSETH，即对“非确定性地证明不可满足”的类似断言。它能解释为什么一些问题难以得到基于 SETH 的难度证明；它是否成立仍属未知。"}
        </li>
        <li>
          {en
            ? "Exact exponents. Even for k = 3 the best known randomised algorithms run in about 1.307ⁿ (PPSZ-type), while ETH only asserts some constant δ > 0; the true value of s₃ is unknown."
            : "确切的指数。即使 k = 3，已知最好的随机算法也要约 1.307ⁿ（PPSZ 类型），而 ETH 只断言存在某个常数 δ > 0；s₃ 的真实值未知。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
