"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// Growth curves on a log scale, computed here so the figure is exact.
const W = { x0: 64, x1: 484, y0: 290, y1: 40 };
const nMax = 300;
const yMax = 150;
const px = (n: number) => W.x0 + (n / nMax) * (W.x1 - W.x0);
const py = (l: number) => W.y0 - (l / yMax) * (W.y0 - W.y1);
const log2Schoening = Math.log2(4 / 3);

type Curve = { key: string; log2: (n: number) => number };
const curves: Curve[] = [
  { key: "brute", log2: (n) => n },
  { key: "schoening", log2: (n) => log2Schoening * n },
  { key: "tenth", log2: (n) => n / 10 },
  { key: "sqrt", log2: (n) => Math.sqrt(n) },
];
const pathOf = (c: Curve) => {
  const pts: string[] = [];
  for (let n = 0; n <= nMax; n += 2) {
    const l = c.log2(n);
    if (l > yMax) break;
    pts.push(`${px(n).toFixed(1)},${py(l).toFixed(1)}`);
  }
  return pts.join(" ");
};
const endY = (c: Curve) => py(c.log2(nMax));

// Worked numbers at n = 100.
function sci(log2v: number) {
  const l10 = log2v * Math.log10(2);
  const e = Math.floor(l10);
  return { m: (10 ** (l10 - e)).toFixed(1), e };
}
const at100 = {
  brute: sci(100),
  schoening: sci(100 * log2Schoening),
  sqrt: 2 ** Math.sqrt(100),
};

// Branching on a 3-clause: T(n) ≤ T(n−1) + T(n−2) + T(n−3); its base is the root of x³ = x² + x + 1.
function tribonacciRoot() {
  let lo = 1;
  let hi = 2;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (mid ** 3 - mid ** 2 - mid - 1 > 0) hi = mid;
    else lo = mid;
  }
  return lo;
}
const branchBase = tribonacciRoot();

function GrowthFigure({ en }: { en: boolean }) {
  const serif = "var(--c-serif)";
  const colour: Record<string, string> = {
    brute: "var(--r-muted)",
    schoening: "var(--r-accent)",
    tenth: "var(--r-accent)",
    sqrt: "var(--r-gold)",
  };
  return (
    <svg
      viewBox="0 0 560 340"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
      fontFamily={serif}
      role="img"
    >
      <g stroke="var(--r-line)">
        <line x1={W.x0} x2={W.x1} y1={W.y0} y2={W.y0} />
        <line x1={W.x0} x2={W.x0} y1={W.y0} y2={W.y1} />
      </g>
      <g fontSize="13" fill="var(--r-muted)">
        {[0, 100, 200, 300].map((n) => (
          <text key={n} x={px(n)} y={W.y0 + 20} textAnchor="middle">
            {n}
          </text>
        ))}
        {[0, 50, 100, 150].map((l) => (
          <text key={l} x={W.x0 - 8} y={py(l) + 5} textAnchor="end">
            {l}
          </text>
        ))}
        <text x={(W.x0 + W.x1) / 2} y={W.y0 + 42} textAnchor="middle">
          {en ? "n (variables)" : "n（变量数）"}
        </text>
        <text x={W.x0 - 8} y={W.y1 - 14} textAnchor="start">
          {en ? "log₂ (time)" : "log₂（时间）"}
        </text>
      </g>
      {curves.map((c) => (
        <polyline
          key={c.key}
          points={pathOf(c)}
          fill="none"
          stroke={colour[c.key]}
          strokeWidth={c.key === "sqrt" ? 2.5 : 1.8}
          strokeDasharray={c.key === "tenth" ? "6 4" : undefined}
        />
      ))}
      <g fontSize="15" fill="var(--r-text)">
        <text x={px(yMax) + 8} y={W.y1 + 6}>
          2ⁿ
        </text>
        <text x={W.x1 + 6} y={endY(curves[1]) + 5}>
          (4/3)ⁿ
        </text>
        <text x={W.x1 + 6} y={endY(curves[2]) + 5}>
          2
          <tspan dy="-7" fontSize="13">
            n/10
          </tspan>
        </text>
        <text x={W.x1 + 6} y={endY(curves[3]) + 5}>
          2
          <tspan dy="-7" fontSize="13">
            √n
          </tspan>
        </text>
      </g>
    </svg>
  );
}

const article: Article = {
  kicker: ["研究主线 · 复杂性与下界", "Research line · Complexity"],
  meta: [
    "约 25 分钟 · 前置：3-SAT、多项式归约、渐近记号",
    "About 25 min · Needs: 3-SAT, polynomial reductions, asymptotic notation",
  ],
  neighbours: ["p-vs-np", "seth", "sat-completeness", "two-sat", "complexity"],
  history: [
    [
      "1985",
      "Monien 与 Speckenmeyer 给出约 1.619ⁿ 时间的确定性 3-SAT 算法。",
      "Monien and Speckenmeyer give a deterministic 3-SAT algorithm running in about 1.619ⁿ time.",
    ],
    [
      "1998",
      "Paturi、Pudlák、Saks 与 Zane 提出 PPSZ 随机算法，此后多年一直是 3-SAT 最快算法的基础。",
      "Paturi, Pudlák, Saks and Zane introduce the randomized PPSZ algorithm, for years the basis of the fastest 3-SAT algorithms.",
    ],
    [
      "1999",
      "Schöning 的随机游走算法在 (4/3)ⁿ · poly(n) 时间内解 3-SAT。",
      "Schöning's random-walk algorithm solves 3-SAT in (4/3)ⁿ · poly(n) time.",
    ],
    [
      "2001",
      "Impagliazzo 与 Paturi 提出指数时间假设 ETH，以及更强的 SETH。",
      "Impagliazzo and Paturi formulate the exponential time hypothesis, and the stronger SETH.",
    ],
    [
      "2001",
      "Impagliazzo、Paturi 与 Zane 证明稀疏化引理，让 ETH 能沿线性规模的归约传递。",
      "Impagliazzo, Paturi and Zane prove the sparsification lemma, letting ETH travel along linear-size reductions.",
    ],
    [
      "2006",
      "Chen、Huang、Kanj 与 Xia 证明：在 ETH 下，k-团问题没有 f(k) · n^{o(k)} 时间的算法。",
      "Chen, Huang, Kanj and Xia show that under ETH, k-Clique has no f(k) · n^{o(k)}-time algorithm.",
    ],
    [
      "2019",
      "Hansen、Kaplan、Zamir 与 Zwick 改进 PPSZ，把随机 3-SAT 算法推进到约 1.307ⁿ。",
      "Hansen, Kaplan, Zamir and Zwick refine PPSZ, bringing randomized 3-SAT down to about 1.307ⁿ.",
    ],
  ],
  papers: [
    [
      "1999",
      "U. Schöning. A probabilistic algorithm for k-SAT and constraint satisfaction problems. FOCS, 1999.",
    ],
    [
      "2001",
      "R. Impagliazzo, R. Paturi. On the complexity of k-SAT. Journal of Computer and System Sciences 62(2), 2001.",
    ],
    [
      "2001",
      "R. Impagliazzo, R. Paturi, F. Zane. Which problems have strongly exponential complexity? Journal of Computer and System Sciences 63(4), 2001.",
    ],
    [
      "2011",
      "D. Lokshtanov, D. Marx, S. Saurabh. Lower bounds based on the Exponential Time Hypothesis. Bulletin of the EATCS 105, 2011.",
    ],
  ],
  body: (en) => ({
    lede: en
      ? "Suppose 3-SAT has no polynomial-time algorithm. Could it still be solved in time 2 to the square root of n, or must every algorithm pay 2 to a constant times n?"
      : "即使 3-SAT 没有多项式时间算法，它会不会仍有 2 的 √n 次方这样的次指数算法？还是说每个算法都得付出 2 的常数倍 n 次方？",
    intuition: (
      <>
        <h2>{en ? "How exponential is exponential?" : "指数有多“指数”？"}</h2>
        <p>
          {en ? (
            <>
              P ≠ NP only says that 3-SAT needs more than polynomial time. That
              leaves a vast middle ground: 2<sup>√n</sup> or <M>n</M>
              <sup>log n</sup> are superpolynomial but far from 2
              <sup>
                <M>n</M>
              </sup>
              . The <b>exponential time hypothesis</b> closes that ground for
              3-SAT: the exponent must grow linearly in the number of variables{" "}
              <M>n</M>.
            </>
          ) : (
            <>
              P ≠ NP 只说 3-SAT 需要超多项式时间。中间还有一大片地带：2
              <sup>√n</sup> 或 <M>n</M>
              <sup>log n</sup> 都是超多项式的，却远小于 2
              <sup>
                <M>n</M>
              </sup>
              。<b>指数时间假设</b>
              把这片地带对 3-SAT 关上：指数必须随变量数 <M>n</M> 线性增长。
            </>
          )}
        </p>
        <p>
          {en
            ? "The base can still be improved, and it has been, many times: from 2 to about 1.84 by simple branching, to 4/3 by random walks, to about 1.307 today. ETH says these improvements can never push the base all the way down to 1."
            : "底数仍可改进，事实上也一再被改进：简单分支把 2 降到约 1.84，随机游走降到 4/3，如今约为 1.307。ETH 断言：这些改进永远不能把底数一路压到 1。"}
        </p>
        <p>
          {en
            ? "Its real power is as a ruler. Through reductions that keep sizes linear, one hypothesis about one problem gives tight running-time lower bounds for hundreds of others: graph colouring, independent set, Hamiltonian cycle, problems on planar graphs, and parameterized problems."
            : "它真正的用处是当一把尺子。借助保持线性规模的归约，关于一个问题的一个假设，就能给数百个问题带来紧的运行时间下界：图着色、独立集、哈密顿回路、平面图上的问题，以及参数化问题。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Read the slope" : "看斜率"}</h2>
        <p>
          {en
            ? "Plot log₂ of the running time against n. An algorithm of time cⁿ is a straight line of slope log₂ c; ETH says no 3-SAT algorithm has slope that can be made as small as we like."
            : "以 log₂（运行时间）为纵轴、n 为横轴作图。时间为 cⁿ 的算法是一条斜率为 log₂ c 的直线；ETH 说，3-SAT 算法的斜率不能任意小。"}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Brute force has slope 1; Schöning's randomized walk has slope log₂(4/3) ≈ ${log2Schoening.toFixed(3)}. The dashed line, slope 0.1, would still respect ETH. The gold curve 2^√n bends flat: its slope tends to 0, which ETH forbids.`
              : `暴力枚举的斜率为 1；Schöning 随机游走的斜率为 log₂(4/3) ≈ ${log2Schoening.toFixed(3)}。斜率 0.1 的虚线仍与 ETH 相容。金色曲线 2^√n 越来越平，斜率趋于 0，这正是 ETH 所禁止的。`
          }
        >
          <GrowthFigure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              At <M>n</M> = 100: brute force tries about {at100.brute.m}×10
              <sup>{at100.brute.e}</sup> assignments, Schöning&apos;s bound is
              about {at100.schoening.m}×10
              <sup>{at100.schoening.e}</sup>, and 2<sup>√n</sup> would be only{" "}
              {at100.sqrt}.
            </>
          ) : (
            <>
              当 <M>n</M> = 100 时：暴力枚举约要试 {at100.brute.m}×10
              <sup>{at100.brute.e}</sup> 个赋值，Schöning 的界约为{" "}
              {at100.schoening.m}×10<sup>{at100.schoening.e}</sup>，而 2
              <sup>√n</sup> 只有 {at100.sqrt}。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Now track sizes through a reduction. The textbook map from 3-SAT
              to Independent Set makes one vertex per literal occurrence:{" "}
              <M>N</M> = 3<M>m</M> vertices for <M>m</M> clauses. If <M>m</M> =
              O(
              <M>n</M>), a 2<sup>o(N)</sup> algorithm for Independent Set would
              solve 3-SAT in 2<sup>o(n)</sup>. Reductions to planar graphs need
              crossing gadgets and blow the size up to <M>N</M> = O(<M>m</M>
              <sup>2</sup>); the same reasoning then only rules out 2
              <sup>o(√N)</sup>, and indeed planar Independent Set is solvable in
              2<sup>O(√N)</sup> via planar separators.
            </>
          ) : (
            <>
              再沿着归约追踪规模。从 3-SAT
              到独立集的标准归约为每个文字出现建一个点：
              <M>m</M> 个子句得到 <M>N</M> = 3<M>m</M> 个点。若 <M>m</M> = O(
              <M>n</M>)，独立集的 2<sup>o(N)</sup> 算法就会给出 3-SAT 的 2
              <sup>o(n)</sup> 算法。归约到平面图要用交叉小工具，规模涨到{" "}
              <M>N</M> = O(<M>m</M>
              <sup>2</sup>)，同样的推理只能排除 2<sup>o(√N)</sup>
              ；而平面图上的独立集确实可以借平面分隔定理在 2<sup>
                O(√N)
              </sup>{" "}
              时间内解出。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "The hypothesis, precisely" : "假设的精确表述"}</h2>
        <p>
          {en ? (
            <>
              For <M>k</M> ≥ 3 let <M>n</M> be the number of variables of a{" "}
              <M>k</M>-CNF formula. A <M>k</M>-CNF has at most (2<M>n</M>)
              <sup>
                <M>k</M>
              </sup>{" "}
              distinct clauses, so polynomial factors in the input length are
              absorbed by the infimum below.
            </>
          ) : (
            <>
              对 <M>k</M> ≥ 3，记 <M>n</M> 为 <M>k</M>-CNF 公式的变量数。
              <M>k</M>-CNF 至多有 (2<M>n</M>)
              <sup>
                <M>k</M>
              </sup>{" "}
              个不同子句，所以输入长度的多项式因子会被下面的下确界吸收。
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`s_k = \inf\{\, \delta \ge 0 : k\text{-SAT can be solved in time } O(2^{\delta n}) \,\}`}
        />
        <Box
          kind="conjecture"
          title={
            en
              ? "Conjecture · ETH, Impagliazzo–Paturi 2001"
              : "猜想 · ETH，Impagliazzo–Paturi 2001"
          }
        >
          <MathFormula value={String.raw`s_3 > 0`} />
          <p>
            {en ? (
              <>
                In particular 3-SAT has no 2<sup>o(n)</sup>-time algorithm.
                Versions for deterministic and for randomized algorithms are
                both in use; the arguments below work for either.
              </>
            ) : (
              <>
                特别地，3-SAT 没有 2<sup>o(n)</sup>{" "}
                时间的算法。文献中确定性与随机化两种版本都有人用；下面的论证对两者都成立。
              </>
            )}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              The strong version, SETH, asserts that <M>s</M>
              <sub>
                <M>k</M>
              </sub>{" "}
              tends to 1 as <M>k</M> grows. ETH alone is about one problem; what
              makes it transferable is the following lemma.
            </>
          ) : (
            <>
              更强的 SETH 断言：<M>k</M> 增大时 <M>s</M>
              <sub>
                <M>k</M>
              </sub>{" "}
              趋于 1。ETH 本身只关于一个问题；让它能传递出去的，是下面这条引理。
            </>
          )}
        </p>
        <Box
          kind="lemma"
          title={
            en
              ? "Sparsification lemma · Impagliazzo–Paturi–Zane 2001"
              : "稀疏化引理 · Impagliazzo–Paturi–Zane 2001"
          }
        >
          <p>
            {en ? (
              <>
                For every <M>k</M> and every ε &gt; 0 there is a constant{" "}
                <M>C</M> = <M>C</M>(<M>k</M>, ε) such that any <M>k</M>-CNF{" "}
                <M>F</M> on <M>n</M> variables can be written, in time 2
                <sup>εn</sup> · poly(<M>n</M>), as
              </>
            ) : (
              <>
                对每个 <M>k</M> 与每个 ε &gt; 0，存在常数 <M>C</M> = <M>C</M>(
                <M>k</M>, ε)，使得任意 <M>n</M> 变量的 <M>k</M>-CNF <M>F</M>{" "}
                都能在 2<sup>εn</sup> · poly(<M>n</M>) 时间内写成
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`F \equiv \bigvee_{i=1}^{t} F_i, \qquad t \le 2^{\varepsilon n}, \qquad \text{each } F_i \text{ a } k\text{-CNF with at most } C n \text{ clauses.}`}
          />
        </Box>
        <Box
          kind="theorem"
          title={en ? "Theorem · consequences of ETH" : "定理 · ETH 的推论"}
        >
          <p>
            {en ? (
              <>
                If ETH holds, 3-SAT with <M>m</M> clauses has no 2
                <sup>o(n+m)</sup> algorithm, and Independent Set, Vertex Cover,
                Clique and 3-Colouring on <M>N</M>-vertex graphs have no 2
                <sup>o(N)</sup> algorithm.
              </>
            ) : (
              <>
                若 ETH 成立，则含 <M>m</M> 个子句的 3-SAT 没有 2
                <sup>o(n+m)</sup> 算法；<M>N</M>{" "}
                个点的图上的独立集、顶点覆盖、团与 3-着色，都没有 2
                <sup>o(N)</sup> 算法。
              </>
            )}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>
          {en ? "Upper bounds, and how ETH spreads" : "上界，以及 ETH 如何传播"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? `s₃ < 1: branching beats brute force, base ≈ ${branchBase.toFixed(3)}.`
              : `s₃ < 1：分支胜过暴力，底数 ≈ ${branchBase.toFixed(3)}。`
          }
          open
        >
          <p>
            {en ? (
              <>
                Pick a clause (<M>a</M> ∨ <M>b</M> ∨ <M>c</M>). Every satisfying
                assignment falls in exactly one of three cases: <M>a</M> true;{" "}
                <M>a</M> false and <M>b</M> true; <M>a</M>, <M>b</M> false and{" "}
                <M>c</M> true. Recurse on each, having fixed 1, 2 or 3
                variables. (Shorter clauses only help.) The number of leaves
                obeys <M>T</M>(<M>n</M>) ≤ <M>T</M>(<M>n</M>−1) + <M>T</M>(
                <M>n</M>−2) + <M>T</M>(<M>n</M>−3), so <M>T</M>(<M>n</M>) = O(
                <M>λ</M>
                <sup>
                  <M>n</M>
                </sup>
                ) with <M>λ</M> the real root of <M>λ</M>
                <sup>3</sup> = <M>λ</M>
                <sup>2</sup> + <M>λ</M> + 1, about {branchBase.toFixed(4)}.
                Hence <M>s</M>
                <sub>3</sub> ≤ log₂ <M>λ</M> ≈{" "}
                {Math.log2(branchBase).toFixed(3)}.
              </>
            ) : (
              <>
                取一个子句 (<M>a</M> ∨ <M>b</M> ∨ <M>c</M>
                )。每个满足赋值恰好落入三种情形之一：<M>a</M> 为真；<M>a</M>{" "}
                为假而 <M>b</M> 为真；<M>a</M>、<M>b</M> 为假而 <M>c</M>{" "}
                为真。对每种情形递归，分别固定了 1、2、3
                个变量（更短的子句只会更好）。叶子数满足 <M>T</M>(<M>n</M>) ≤{" "}
                <M>T</M>(<M>n</M>−1) + <M>T</M>(<M>n</M>−2) + <M>T</M>(<M>n</M>
                −3)，于是 <M>T</M>(<M>n</M>) = O(<M>λ</M>
                <sup>
                  <M>n</M>
                </sup>
                )，<M>λ</M> 是 <M>λ</M>
                <sup>3</sup> = <M>λ</M>
                <sup>2</sup> + <M>λ</M> + 1 的实根，约为 {branchBase.toFixed(4)}
                。所以 <M>s</M>
                <sub>3</sub> ≤ log₂ <M>λ</M> ≈{" "}
                {Math.log2(branchBase).toFixed(3)}。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en ? (
              <>
                Sparsification: few clauses, at a 2<sup>εn</sup> price.
              </>
            ) : (
              <>
                稀疏化：用 2<sup>εn</sup> 的代价换来少量子句。
              </>
            )
          }
        >
          <p>
            {en ? (
              <>
                A 3-CNF may have up to Θ(<M>n</M>
                <sup>3</sup>) clauses, so &quot;linear in <M>n</M>&quot; and
                &quot;linear in the formula size&quot; can differ. The lemma
                removes the gap. Its proof (omitted) repeatedly finds a
                sunflower, many clauses sharing a common core of literals, and
                branches: either the core is satisfied, which replaces all those
                clauses by the shorter core, or it is false, which shortens each
                petal clause. A careful count bounds the number of branches by 2
                <sup>εn</sup> and leaves at most <M>C</M>
                <M>n</M> clauses in each leaf formula.
              </>
            ) : (
              <>
                3-CNF 可能有多达 Θ(<M>n</M>
                <sup>3</sup>) 个子句，所以“关于 <M>n</M>{" "}
                线性”和“关于公式规模线性”并不相同。稀疏化引理抹平了这一差别。它的证明（从略）反复寻找“向日葵”，即许多共享同一核心文字的子句，然后分支：要么核心被满足，于是这些子句都被更短的核心取代；要么核心为假，于是每个花瓣子句都变短。仔细计数可知分支数不超过
                2<sup>εn</sup>，每个叶子公式至多 <M>C</M>
                <M>n</M> 个子句。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "A linear reduction carries the bound over."
              : "线性归约把下界搬过去。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose Independent Set had a 2<sup>o(N)</sup> algorithm, so for
                every <M>δ</M> &gt; 0 it runs in O(2<sup>δN</sup>). Given ε &gt;
                0, sparsify with ε/2: at most 2<sup>εn/2</sup> formulas, each
                with <M>m</M> ≤ <M>C</M>
                <M>n</M> clauses, <M>C</M> = <M>C</M>(3, ε/2). Map each to a
                graph with <M>N</M> = 3<M>m</M> ≤ 3<M>C</M>
                <M>n</M> vertices and ask for an independent set of size{" "}
                <M>m</M>; choose <M>δ</M> = ε/(6<M>C</M>), so each call costs
                O(2<sup>εn/2</sup>). The total is 2<sup>εn</sup> · poly(
                <M>n</M>). As ε was arbitrary, <M>s</M>
                <sub>3</sub> = 0, contradicting ETH. The same bookkeeping works
                for any reduction producing instances of size O(<M>n</M> +{" "}
                <M>m</M>).
              </>
            ) : (
              <>
                假设独立集有 2<sup>o(N)</sup> 算法，即对每个 <M>δ</M> &gt; 0
                它都在 O(2<sup>δN</sup>) 时间内运行。给定 ε &gt; 0，用 ε/2
                做稀疏化：至多 2<sup>εn/2</sup> 个公式，每个至多 <M>m</M> ≤{" "}
                <M>C</M>
                <M>n</M> 个子句，<M>C</M> = <M>C</M>(3, ε/2) 。把每个公式映成{" "}
                <M>N</M> = 3<M>m</M> ≤ 3<M>C</M>
                <M>n</M> 个点的图，问是否有大小为 <M>m</M> 的独立集；取 <M>δ</M>{" "}
                = ε/(6<M>C</M>)，每次调用花费 O(2<sup>εn/2</sup>
                )。总时间为 2<sup>εn</sup> · poly(<M>n</M>)。ε 是任意的，所以{" "}
                <M>s</M>
                <sub>3</sub> = 0，与 ETH 矛盾。任何产生 O(<M>n</M> + <M>m</M>)
                规模实例的归约，都能照此记账。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Size blow-ups weaken the conclusion, exactly as they should."
              : "规模膨胀会削弱结论，而且恰到好处。"
          }
        >
          <p>
            {en ? (
              <>
                If a reduction outputs size <M>N</M> = O(<M>n</M>
                <sup>2</sup>), the argument of step 3 only rules out 2
                <sup>o(√N)</sup>. For planar graphs this is the truth: planar
                Independent Set, Vertex Cover and 3-Colouring have 2
                <sup>O(√N)</sup> algorithms and, under ETH, no 2<sup>o(√N)</sup>{" "}
                ones. The trade can also run the other way: split the vertices
                of a 3-Colouring instance into <M>k</M> groups and make one
                vertex per proper colouring of a group, joining consistent ones.
                A <M>k</M>-clique is a proper colouring, the graph has at most{" "}
                <M>k</M> · 3<sup>N/k</sup> vertices, and an n<sup>o(k)</sup>{" "}
                algorithm for <M>k</M>-Clique would give 3-Colouring in 2
                <sup>o(N)</sup> (letting <M>k</M> grow slowly). This is why the
                trivial n<sup>O(k)</sup> algorithm is optimal in the exponent
                under ETH.
              </>
            ) : (
              <>
                若归约输出规模为 <M>N</M> = O(<M>n</M>
                <sup>2</sup>)，第三步的论证只能排除 2<sup>o(√N)</sup>
                。在平面图上这正是实情：平面图的独立集、顶点覆盖与 3-着色都有 2
                <sup>O(√N)</sup> 算法，而在 ETH 下没有 2<sup>o(√N)</sup>{" "}
                算法。这种交换也可以反过来做：把 3-着色实例的顶点分成 <M>k</M>{" "}
                组，每组的每个合法着色作为一个点，相容的点之间连边。<M>k</M>{" "}
                团恰是一个合法着色，图至多有 <M>k</M> · 3<sup>N/k</sup> 个点；
                <M>k</M>-团若有 n<sup>o(k)</sup> 算法，就能（让 <M>k</M>{" "}
                缓慢增长）在 2<sup>o(N)</sup> 时间内解 3-着色。所以在 ETH
                下，平凡的 n<sup>O(k)</sup> 算法在指数上已是最优。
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
            ? "Is ETH true? It implies P ≠ NP, and no standard assumption is known to imply it."
            : "ETH 成立吗？它蕴含 P ≠ NP，而目前不知道有哪个标准假设能推出它。"}
        </li>
        <li>
          {en
            ? "What is the exact value of s₃? For randomized algorithms it is below 0.39, and under ETH above 0; nothing pins it down further."
            : "s₃ 的确切值是多少？对随机算法它小于 0.39，在 ETH 下大于 0；除此之外一无所知。"}
        </li>
        <li>
          {en
            ? "Is SETH false, i.e. is there one ε > 0 such that k-SAT can be solved in O((2 − ε)ⁿ) time for every k?"
            : "SETH 是否不成立？即是否存在一个 ε > 0，使每个 k-SAT 都能在 O((2 − ε)ⁿ) 时间内解出？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
