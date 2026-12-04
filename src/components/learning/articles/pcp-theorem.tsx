"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data: the linearity test of Blum–Luby–Rubinfeld, exhaustively ──
// A "proof table" is a function f : F₂ⁿ → F₂, stored as a bit-vector (bit x = f(x)).

const parity = (x: number) => {
  let c = 0;
  for (let v = x; v; v >>= 1) c ^= v & 1;
  return c;
};
const popcount = (x: number) => {
  let c = 0;
  for (let v = x; v; v &= v - 1) c++;
  return c;
};

/** The 2ⁿ linear tables x ↦ a·x, as bit-vectors. */
const linearTables = (n: number) =>
  Array.from({ length: 1 << n }, (_, a) => {
    let t = 0;
    for (let x = 0; x < 1 << n; x++) if (parity(a & x)) t |= 1 << x;
    return t;
  });

/** Distance to the nearest linear table (in entries) and number of rejected pairs (x, y). */
function analyse(n: number, f: number, lin: number[]) {
  const size = 1 << n;
  let dist = size;
  for (const l of lin) dist = Math.min(dist, popcount(f ^ l));
  let rejected = 0;
  for (let x = 0; x < size; x++)
    for (let y = 0; y < size; y++)
      if (((f >> x) ^ (f >> y) ^ (f >> (x ^ y))) & 1) rejected++;
  return { dist, rejected, pairs: size * size, size };
}

// By hand, n = 2: f = AND(x₁, x₂), i.e. f(11) = 1 and f is 0 elsewhere (bit 3 of the vector).
const andExample = analyse(2, 0b1000, linearTables(2));

// Exhaustive, n = 4: all 65 536 tables, grouped by distance to the nearest linear table.
const BN = 4;
const LIN4 = linearTables(BN);
const byDist = new Map<
  number,
  { d: number; count: number; minRej: number; maxRej: number }
>();
for (let f = 0; f < 1 << (1 << BN); f++) {
  const a = analyse(BN, f, LIN4);
  const s = byDist.get(a.dist) ?? {
    d: a.dist,
    count: 0,
    minRej: a.pairs,
    maxRej: 0,
  };
  s.count++;
  s.minRej = Math.min(s.minRej, a.rejected);
  s.maxRej = Math.max(s.maxRej, a.rejected);
  byDist.set(a.dist, s);
}
const stats = [...byDist.values()].sort((a, b) => a.d - b.d);
const PAIRS4 = 1 << (2 * BN);
/** Does "rejection probability ≥ distance" hold for every one of the 2^16 tables? */
const boundHolds = stats.every(
  (s) => s.minRej / PAIRS4 >= s.d / (1 << BN) - 1e-12,
);
const oneFlip = stats.find((s) => s.d === 1)!;

// Naive spot-checking: how many random clauses must be examined to catch a single violated clause among m?
const M_CLAUSES = 1000;
const naiveSamples = Math.ceil(Math.LN2 / -Math.log(1 - 1 / M_CLAUSES));

const pct = (v: number) => `${(100 * v).toFixed(1)}%`;

// ── Figures ──────────────────────────────────────────────────────────────

const X0 = 70,
  X1 = 490,
  Y0 = 250,
  Y1 = 40;
const px = (delta: number) => X0 + ((X1 - X0) * delta) / 0.5;
const py = (v: number) => Y0 - (Y0 - Y1) * v;

function BlrPlot({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 520 310"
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
          ? "Rejection probability of the linearity test against distance from the nearest linear table"
          : "线性性检验的拒绝概率与到最近线性表的距离"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[0, 0.25, 0.5].map((t) => (
        <text
          key={t}
          x={px(t)}
          y={Y0 + 22}
          fontSize={14}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {t}
        </text>
      ))}
      {[0, 0.5, 1].map((t) => (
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
      <text
        x={(X0 + X1) / 2}
        y={Y0 + 48}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-text)"
      >
        {en ? "distance δ to the nearest linear table" : "到最近线性表的距离 δ"}
      </text>
      <text x={X0 + 8} y={Y1 - 16} fontSize={14} fill="var(--r-text)">
        {en ? "Pr[test rejects]" : "检验拒绝的概率"}
      </text>
      <line
        x1={px(0)}
        y1={py(0)}
        x2={px(0.5)}
        y2={py(0.5)}
        stroke="var(--r-gold)"
        strokeDasharray="4 4"
      />
      <text
        x={px(0.5)}
        y={py(0.5) + 46}
        fontSize={14}
        textAnchor="end"
        fill="var(--r-gold)"
      >
        {en ? "rejection = δ" : "拒绝概率 = δ"}
      </text>
      {stats.map((s) => {
        const x = px(s.d / (1 << BN));
        return (
          <g key={s.d}>
            <line
              x1={x}
              y1={py(s.minRej / PAIRS4)}
              x2={x}
              y2={py(s.maxRej / PAIRS4)}
              stroke="var(--r-text)"
              strokeWidth={7}
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </svg>
  );
}

function GapPicture({ en }: { en: boolean }) {
  const A = 70,
    B = 470;
  const at = (v: number) => A + (B - A) * v;
  const rows = [
    {
      y: 60,
      edge: 0.72,
      label: en
        ? "PCP theorem: some constant ε > 0"
        : "PCP 定理：某个常数 ε > 0",
      edgeLabel: "1 − ε",
    },
    {
      y: 140,
      edge: 0.875 + 0.04,
      label: en ? "Håstad: any ε > 0" : "Håstad：任意 ε > 0",
      edgeLabel: "7/8 + ε",
    },
  ];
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
        {en
          ? "The gap between satisfiable and far-from-satisfiable formulas"
          : "可满足公式与远离可满足公式之间的间隙"}
      </title>
      {rows.map((r) => (
        <g key={r.y}>
          <text x={A} y={r.y - 24} fontSize={14} fill="var(--r-text)">
            {r.label}
          </text>
          <line x1={A} y1={r.y} x2={B} y2={r.y} stroke="var(--r-line)" />
          <line
            x1={A}
            y1={r.y}
            x2={at(r.edge)}
            y2={r.y}
            stroke="var(--r-text)"
            strokeWidth={6}
            strokeLinecap="round"
          />
          <line
            x1={at(r.edge)}
            y1={r.y}
            x2={B}
            y2={r.y}
            stroke="var(--r-muted)"
            strokeDasharray="3 5"
            strokeWidth={2}
          />
          <circle cx={B} cy={r.y} r={6} fill="var(--r-gold)" />
          <text x={A} y={r.y + 22} fontSize={13} fill="var(--r-muted)">
            0
          </text>
          <text
            x={at(r.edge)}
            y={r.y + 22}
            fontSize={13}
            textAnchor="middle"
            fill="var(--r-text)"
          >
            {r.edgeLabel}
          </text>
          <text
            x={B}
            y={r.y + 22}
            fontSize={13}
            textAnchor="middle"
            fill="var(--r-gold)"
          >
            1
          </text>
          <text
            x={(at(r.edge) + B) / 2}
            y={r.y - 8}
            fontSize={12}
            textAnchor="middle"
            fill="var(--r-muted)"
          >
            {en ? "gap" : "间隙"}
          </text>
        </g>
      ))}
      <text x={A} y={182} fontSize={12} fill="var(--r-muted)">
        {en
          ? "bar: fraction of clauses a best assignment can satisfy in a NO instance; gold dot: YES instances"
          : "粗线：NO 实例中最优赋值能满足的子句比例；金点：YES 实例"}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 计算复杂性", "Classic problem · Complexity"],
  meta: [
    "约 35 分钟 · 前置：NP 与 3-SAT、基本概率、傅里叶展开（证明第二步）",
    "About 35 min · Needs: NP and 3-SAT, basic probability, Fourier basics (proof step 2)",
  ],
  neighbours: [
    "sat-completeness",
    "p-vs-np",
    "interactive-proofs",
    "error-correcting-codes",
    "expanders",
  ],
  history: [
    [
      "1990",
      "Babai、Fortnow、Lund 证明 MIP = NEXP：多个互不通气的证明者能让随机验证者相信指数时间的命题，这是 PCP 的直接前身。",
      "Babai, Fortnow and Lund prove MIP = NEXP: several non-communicating provers can convince a randomized verifier of exponential-time statements, the direct ancestor of PCPs.",
    ],
    [
      "1990",
      "Blum、Luby、Rubinfeld 提出线性性检验：只读三个位置，就能判断一张表是否接近线性函数。",
      "Blum, Luby and Rubinfeld introduce the linearity test: three queries suffice to tell whether a table is close to a linear function.",
    ],
    [
      "1991",
      "Feige、Goldwasser、Lovász、Safra、Szegedy 发现概率可检查证明与近似算法的联系，证明团问题难以近似。",
      "Feige, Goldwasser, Lovász, Safra and Szegedy connect probabilistically checkable proofs to approximation and show that Clique is hard to approximate.",
    ],
    [
      "1992",
      "Arora–Safra 与 Arora–Lund–Motwani–Sudan–Szegedy 先后证明 NP = PCP(log n, 1)，即 PCP 定理。",
      "Arora–Safra and Arora–Lund–Motwani–Sudan–Szegedy prove NP = PCP(log n, 1): the PCP theorem.",
    ],
    [
      "1997",
      "Håstad 证明 MAX-3SAT 的最优不可近似性：对可满足的公式，要满足超过 7/8 + ε 比例的子句也是 NP 难的。",
      "Håstad proves optimal inapproximability for MAX-3SAT: even on satisfiable formulas, satisfying more than a 7/8 + ε fraction of the clauses is NP-hard.",
    ],
    [
      "2002",
      "Khot 提出唯一游戏猜想，设想一种更强的 PCP，可推出许多问题的紧致不可近似性。",
      "Khot proposes the Unique Games Conjecture, a stronger PCP-type statement that would yield tight inapproximability for many problems.",
    ],
    [
      "2006",
      "Dinur 用“间隙放大”给出 PCP 定理的组合式证明，取代了此前依赖代数的长篇论证。",
      "Dinur gives a combinatorial proof of the PCP theorem by gap amplification, replacing the earlier long algebraic argument.",
    ],
  ],
  papers: [
    [
      "1993",
      "M. Blum, M. Luby, R. Rubinfeld. Self-testing/correcting with applications to numerical problems. Journal of Computer and System Sciences 47(3).",
    ],
    [
      "1998",
      "S. Arora, S. Safra. Probabilistic checking of proofs: a new characterization of NP. Journal of the ACM 45(1).",
    ],
    [
      "1998",
      "S. Arora, C. Lund, R. Motwani, M. Sudan, M. Szegedy. Proof verification and the hardness of approximation problems. Journal of the ACM 45(3).",
    ],
    [
      "2001",
      "J. Håstad. Some optimal inapproximability results. Journal of the ACM 48(4).",
    ],
    [
      "2007",
      "I. Dinur. The PCP theorem by gap amplification. Journal of the ACM 54(3), Article 12.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Someone hands you a proof a million lines long. Can you become convinced
        that it is correct by reading only a handful of randomly chosen symbols
        of it?
      </>
    ) : (
      <>
        有人递给你一份长达百万行的证明。你能否只随机读其中几个符号，就确信它是对的？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en ? "Fragile proofs and robust proofs" : "脆弱的证明与稳健的证明"}
        </h2>
        <p>
          {en ? (
            <>
              An ordinary proof is fragile. One wrong line can break the whole
              argument, yet that line may sit anywhere, so a spot check finds it
              with probability about 1/<M>length</M>. To be sure, you must read
              everything.
            </>
          ) : (
            <>
              普通的证明很脆弱：一行错误就能毁掉整个论证，可这一行可能藏在任何位置，抽查撞上它的概率只有大约
              1/<M>长度</M>。想要放心，就得从头读到尾。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The idea of a <b>probabilistically checkable proof</b> (PCP) is to
              rewrite the proof in the manner of an error-correcting code. A
              codeword has the property that changing it a little yields
              something that is either still recognisably close to the original
              or visibly broken in many places. In a PCP, a flaw in the claimed
              argument cannot stay local: it is smeared over a constant fraction
              of the written proof, and a verifier who probes a constant number
              of random positions sees it with constant probability.
            </>
          ) : (
            <>
              <b>概率可检查证明</b>
              （PCP）的想法，是把证明改写成纠错码的样子。码字有这样的性质：稍作改动后，要么仍然明显接近原来的码字，要么在很多位置上露出破绽。在
              PCP
              里，所声称的论证中的一处错误无法停留在局部，它会被抹开，分布到证明的常数比例的位置上，于是验证者随机探查常数个位置，就有常数概率看见它。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The PCP theorem says that this is possible for <i>every</i>{" "}
              statement in NP, with a verifier that uses only logarithmically
              many coin flips. Seen from the other side, it is a statement about
              optimisation: if every clause of a formula must either be
              satisfiable all at once or fail in a constant fraction of clauses,
              then even telling &ldquo;perfect&rdquo; from &ldquo;a bit
              short&rdquo; is as hard as all of NP, and approximating the best
              assignment is hopeless.
            </>
          ) : (
            <>
              PCP 定理说，对 NP 中的<i>每一个</i>
              命题，这都能做到，而且验证者只需对数多个随机比特。换个角度看，它也是关于最优化的陈述：若一个公式的子句要么能同时全部满足，要么至少有常数比例的子句必然不满足，那么仅仅区分“完美”与“差一点”，就已经和整个
              NP 一样难，近似最优赋值因而无从谈起。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Spot-checking, by hand" : "手工抽查"}</h2>
        <p>
          {en ? (
            <>
              <b>Why plain proofs fail.</b> Take a 3-CNF formula with <M>m</M> ={" "}
              {M_CLAUSES} clauses and an assignment that violates exactly one of
              them. A verifier that samples a random clause and checks it
              catches the error with probability 1/{M_CLAUSES} per sample, and
              needs about {naiveSamples} samples before the failure probability
              falls to ½. Nothing here depends on cleverness: the flaw is simply
              too small a fraction of the object.
            </>
          ) : (
            <>
              <b>普通证明为什么不行。</b>
              取一个有 <M>m</M> = {M_CLAUSES} 个子句的 3-CNF
              公式，以及恰好违反其中一个子句的赋值。验证者随机抽一个子句检查，每次抽样只有
              1/{M_CLAUSES} 的概率发现错误，要抽约 {naiveSamples}{" "}
              次，漏检概率才降到
              ½。这与技巧无关，是错误在整个对象里占的比例太小。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>A robust encoding.</b> Write a bit-vector <M>a</M> of length{" "}
              <M>n</M> as the table of <i>all</i> its parities <M>x</M> ↦{" "}
              <M>a</M>·<M>x</M> (mod 2) over <M>x</M> ∈ F₂
              <sup>
                <M>n</M>
              </sup>
              : the Hadamard code, of length 2
              <sup>
                <M>n</M>
              </sup>
              . A table <M>f</M> is a legitimate codeword exactly when it is
              linear. The <b>linearity test</b> picks random <M>x</M>, <M>y</M>,
              reads the three entries <M>f</M>(<M>x</M>), <M>f</M>(<M>y</M>),{" "}
              <M>f</M>(<M>x</M>+<M>y</M>) and accepts iff <M>f</M>(<M>x</M>) +{" "}
              <M>f</M>(<M>y</M>) = <M>f</M>(<M>x</M>+<M>y</M>).
            </>
          ) : (
            <>
              <b>一种稳健的编码。</b>
              把长为 <M>n</M> 的比特向量 <M>a</M> 写成它<i>所有</i>
              奇偶校验的表：对每个 <M>x</M> ∈ F₂
              <sup>
                <M>n</M>
              </sup>
              ，记下 <M>a</M>·<M>x</M>（模 2），这就是长度为 2
              <sup>
                <M>n</M>
              </sup>{" "}
              的 Hadamard 码。表 <M>f</M> 是合法码字，当且仅当它是线性的。
              <b>线性性检验</b>随机取 <M>x</M>、<M>y</M>，读三个位置 <M>f</M>(
              <M>x</M>)、<M>f</M>(<M>y</M>)、<M>f</M>(<M>x</M>+<M>y</M>
              )，当且仅当 <M>f</M>(<M>x</M>) + <M>f</M>(<M>y</M>) = <M>f</M>(
              <M>x</M>+<M>y</M>) 时接受。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>Smallest case.</b> For <M>n</M> = 2 let <M>f</M> = AND(
              <M>x</M>₁, <M>x</M>₂), the table that is 0 except <M>f</M>(11) =
              1. The nearest linear tables are 0, <M>x</M>₁ and <M>x</M>₂, each
              differing from <M>f</M> in one entry of four, so δ ={" "}
              {andExample.dist}/{andExample.size}. Any pair involving 00 or{" "}
              <M>x</M> = <M>y</M> passes trivially; the remaining ordered pairs
              of distinct non-zero points, such as (01, 10) with <M>f</M>(01) +{" "}
              <M>f</M>(10) = 0 ≠ 1 = <M>f</M>(11), fail. Counting all{" "}
              {andExample.pairs} ordered pairs gives {andExample.rejected}{" "}
              rejections, probability {andExample.rejected}/{andExample.pairs} ={" "}
              {pct(andExample.rejected / andExample.pairs)} ≥ δ ={" "}
              {pct(andExample.dist / andExample.size)}.
            </>
          ) : (
            <>
              <b>最小的例子。</b>取 <M>n</M> = 2，<M>f</M> = AND(<M>x</M>₁,{" "}
              <M>x</M>₂)，即除 <M>f</M>(11) = 1 外处处为 0
              的表。离它最近的线性表是 0、<M>x</M>₁ 和 <M>x</M>₂，各与 <M>f</M>{" "}
              在四个位置中的一个不同，所以 δ = {andExample.dist}/
              {andExample.size}。凡是涉及 00 或 <M>x</M> = <M>y</M>{" "}
              的对都平凡地通过；其余由两个不同非零点组成的有序对，例如 (01,
              10)：<M>f</M>(01) + <M>f</M>(10) = 0 ≠ 1 = <M>f</M>
              (11)，都被拒绝。数遍全部 {andExample.pairs} 个有序对，共{" "}
              {andExample.rejected} 个被拒绝，概率 {andExample.rejected}/
              {andExample.pairs} = {pct(andExample.rejected / andExample.pairs)}{" "}
              ≥ δ = {pct(andExample.dist / andExample.size)}。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>Everything for n = 4.</b> There are only 2<sup>16</sup> ={" "}
              {1 << 16} tables of length 16, so we can run the test on all of
              them. The 16 linear tables are never rejected. A table obtained
              from a linear one by flipping a single entry is rejected with
              probability between {pct(oneFlip.minRej / PAIRS4)} and{" "}
              {pct(oneFlip.maxRej / PAIRS4)}, more than twice the 1/16 ={" "}
              {pct(1 / 16)} a plain spot check of that entry would give. In
              every one of the {1 << 16} tables the rejection probability is at
              least the distance δ to the nearest linear table
              {boundHolds
                ? " (checked by the program that draws Figure 1)"
                : ""}
              ; the proof section shows this holds for every <M>n</M>.
            </>
          ) : (
            <>
              <b>n = 4 时穷举。</b>长度为 16 的表只有 2<sup>16</sup> = {1 << 16}{" "}
              张，可以把检验对它们逐一跑一遍。16
              张线性表永不被拒绝。在线性表上翻转单个位置得到的表，被拒绝的概率在{" "}
              {pct(oneFlip.minRej / PAIRS4)} 到 {pct(oneFlip.maxRej / PAIRS4)}{" "}
              之间，超过对该位置做普通抽查所得 1/16 = {pct(1 / 16)} 的两倍。
              {1 << 16} 张表中，每一张的拒绝概率都不小于它到最近线性表的距离 δ
              {boundHolds ? "（由绘制图 1 的程序验证）" : ""}
              ；证明部分将说明这对任意 <M>n</M> 都成立。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Exhaustive run of the linearity test on all 2^16 tables of length 16 (n = 4). Each bar covers the smallest to the largest rejection probability among the tables at distance δ = d/16 from the nearest linear table, for d = ${stats.map((s) => s.d).join(", ")} (${stats.map((s) => s.count).join(", ")} tables). Every bar lies on or above the dashed line.`
              : `在全部 2^16 张长度为 16 的表上穷举线性性检验（n = 4）。每根粗线覆盖到最近线性表距离为 δ = d/16 的那些表的最小与最大拒绝概率，d = ${stats.map((s) => s.d).join("、")}，对应表数依次为 ${stats.map((s) => s.count).join("、")}。每根线都在虚线之上或与之相接。`
          }
        >
          <BlrPlot en={en} />
        </Figure>
        <p>
          {en
            ? "That is the whole mechanism in miniature: a table is either close to a genuine codeword, so every entry of the intended object can still be recovered by a couple of queries, or it is far, and then the three-query test notices. A PCP for NP wires this robustness into a proof that the formula is satisfiable."
            : "这就是整套机制的缩影：一张表要么接近真正的码字，于是目标对象的每个分量仍能用两三次查询恢复出来；要么相距甚远，三次查询的检验便会察觉。NP 的 PCP 把这种稳健性织进“公式可满足”的证明里。"}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Verifiers, proofs and gaps" : "验证者、证明与间隙"}</h2>
        <p>
          {en ? (
            <>
              A <b>PCP verifier</b> is a polynomial-time probabilistic machine{" "}
              <M>V</M> with oracle access to a proof string <M>π</M>. On input{" "}
              <M>x</M> of length <M>n</M> it tosses <M>r</M>(<M>n</M>) coins,
              then reads <M>q</M>(<M>n</M>) positions of <M>π</M> chosen by{" "}
              <M>x</M> and the coins alone (non-adaptively), and accepts or
              rejects. A language <M>L</M> is in{" "}
              <b>
                PCP[<M>r</M>, <M>q</M>]
              </b>{" "}
              if some such verifier satisfies
            </>
          ) : (
            <>
              <b>PCP 验证者</b>是多项式时间的概率机器 <M>V</M>，可以对证明串{" "}
              <M>π</M> 作预言机访问。输入长为 <M>n</M> 的 <M>x</M> 时，它先掷{" "}
              <M>r</M>(<M>n</M>) 个硬币，再读 <M>π</M> 中的 <M>q</M>(<M>n</M>)
              个位置（位置仅由 <M>x</M>{" "}
              和硬币决定，即非自适应），最后接受或拒绝。若某个这样的验证者满足
              下面的条件，就称语言 <M>L</M> 属于{" "}
              <b>
                PCP[<M>r</M>, <M>q</M>]
              </b>
              ：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\Pr_{\rho}\big[V^{\pi}(x;\rho)\ \text{accepts}\big]\ \begin{cases}=1 & \text{for some } \pi, \text{ if } x\in L,\\[2pt] \le \tfrac12 & \text{for every } \pi, \text{ if } x\notin L.\end{cases}`}
        />
        <p>
          {en ? (
            <>
              The first line is <i>completeness</i>, the second <i>soundness</i>
              . Extreme cases calibrate the definition: PCP[0, poly] = NP (a
              classical verifier reads the proof), PCP[poly, 0] = coRP (no proof
              is read), and PCP[<M>O</M>(log <M>n</M>), poly] ⊆ NP, since a
              deterministic machine can try all polynomially many random
              strings.
            </>
          ) : (
            <>
              第一行是<i>完备性</i>，第二行是<i>可靠性</i>
              。几个极端情形可以校准这个定义： PCP[0, poly] =
              NP（经典验证者读整个证明），PCP[poly, 0] =
              coRP（根本不读证明），而 PCP[<M>O</M>(log <M>n</M>), poly] ⊆
              NP，因为确定性机器可以逐一尝试多项式多个随机串。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · PCP theorem (Arora–Safra; Arora–Lund–Motwani–Sudan–Szegedy, 1992)"
              : "定理 · PCP 定理（Arora–Safra；Arora–Lund–Motwani–Sudan–Szegedy，1992）"
          }
        >
          <MathFormula
            value={String.raw`\mathsf{NP}=\mathsf{PCP}\big[\,O(\log n),\ O(1)\,\big].`}
          />
          <p>
            {en
              ? "Every language in NP has a proof system in which the verifier uses logarithmically many random bits, reads a constant number of proof bits, accepts correct proofs always, and accepts any proof of a false statement with probability at most 1/2."
              : "NP 中的每个语言都有这样一种证明系统：验证者只用对数多个随机比特，只读常数个证明比特，对正确的证明永远接受，对虚假命题的任何证明至多以 1/2 的概率接受。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              For a 3-CNF formula <M>φ</M> with <M>m</M> clauses write
            </>
          ) : (
            <>
              对有 <M>m</M> 个子句的 3-CNF 公式 <M>φ</M>，记
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\operatorname{val}(\varphi)=\max_{a\in\{0,1\}^n}\ \frac{\#\{\text{clauses of }\varphi\text{ satisfied by }a\}}{m}.`}
        />
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Gap form of the PCP theorem"
              : "定理 · PCP 定理的间隙形式"
          }
        >
          <p>
            {en
              ? "There are a constant ε > 0 and a polynomial-time map φ ↦ φ′ between 3-CNF formulas such that"
              : "存在常数 ε > 0 和一个多项式时间的 3-CNF 公式映射 φ ↦ φ′，使得"}
          </p>
          <MathFormula
            value={String.raw`\varphi\ \text{satisfiable}\ \Rightarrow\ \operatorname{val}(\varphi')=1,\qquad \varphi\ \text{unsatisfiable}\ \Rightarrow\ \operatorname{val}(\varphi')\le 1-\varepsilon.`}
          />
          <p>
            {en
              ? "It follows that, unless P = NP, no polynomial-time algorithm approximates MAX-3SAT within a factor better than 1/(1 − ε); in particular MAX-3SAT has no polynomial-time approximation scheme."
              : "由此，除非 P = NP，没有多项式时间算法能把 MAX-3SAT 近似到优于 1/(1 − ε) 的比值；特别地，MAX-3SAT 没有多项式时间近似方案。"}
          </p>
        </Box>
        <Figure
          n={2}
          caption={
            en
              ? "The gap. A reduction produces formulas that are either perfectly satisfiable or at best satisfy a fixed fraction of their clauses, so even deciding which case holds is NP-hard."
              : "间隙。归约产生的公式要么完全可满足，要么最优赋值也只能满足固定比例的子句，仅仅判断是哪一种情形就已是 NP 难的。"
          }
        >
          <GapPicture en={en} />
        </Figure>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Optimal inapproximability of MAX-3SAT (Håstad 2001)"
              : "定理 · MAX-3SAT 的最优不可近似性（Håstad 2001）"
          }
        >
          <p>
            {en
              ? "For every ε > 0 it is NP-hard to distinguish, among 3-CNF formulas,"
              : "对任意 ε > 0，在 3-CNF 公式中区分下面两种情形是 NP 难的："}
          </p>
          <MathFormula
            value={String.raw`\operatorname{val}(\varphi)=1\qquad\text{versus}\qquad \operatorname{val}(\varphi)\le \tfrac78+\varepsilon.`}
          />
          <p>
            {en
              ? "A uniformly random assignment already satisfies 7/8 of the clauses in expectation, so the constant 7/8 cannot be improved."
              : "均匀随机的赋值期望上已能满足 7/8 的子句，因此常数 7/8 无法再改进。"}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>
          {en ? "From local tests to the PCP theorem" : "从局部检验到 PCP 定理"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "The PCP form and the gap form are the same statement."
              : "PCP 形式与间隙形式是同一个陈述。"
          }
          open
        >
          <p>
            {en ? (
              <>
                <b>Gap ⇒ PCP.</b> Reduce <M>x</M> ∈ <M>L</M> ∈ NP to a 3-CNF{" "}
                <M>φ</M> by Cook–Levin, then to <M>φ′</M> by the gap map. The
                proof <M>π</M> is a satisfying assignment of <M>φ′</M>. The
                verifier picks a clause uniformly (log <M>m</M> bits), reads its
                three variables, and checks it; it repeats this <M>k</M> = ⌈ln
                2/ε⌉ times independently. Satisfiable inputs are accepted
                always, while on unsatisfiable inputs any <M>π</M> violates at
                least an ε-fraction of clauses, so it survives all rounds with
                probability at most (1 − ε)
                <sup>
                  <M>k</M>
                </sup>{" "}
                ≤ e
                <sup>
                  −ε<M>k</M>
                </sup>{" "}
                ≤ ½. Randomness <M>k</M> log <M>m</M> = <M>O</M>(log <M>n</M>),
                queries 3<M>k</M> = <M>O</M>
                (1).
              </>
            ) : (
              <>
                <b>间隙 ⇒ PCP。</b>对 <M>x</M> ∈ <M>L</M> ∈ NP，先用 Cook–Levin
                归约成 3-CNF <M>φ</M>，再用间隙映射得到 <M>φ′</M>。证明 <M>π</M>{" "}
                取为 <M>φ′</M> 的一个满足赋值。验证者均匀地选一个子句（log{" "}
                <M>m</M> 个比特），读它的三个变量并检查；独立重复 <M>k</M> = ⌈ln
                2/ε⌉ 次。可满足的输入总被接受；对不可满足的输入，任何 <M>π</M>{" "}
                都至少违反 ε 比例的子句，因此通过全部轮次的概率至多是 (1 − ε)
                <sup>
                  <M>k</M>
                </sup>{" "}
                ≤ e
                <sup>
                  −ε<M>k</M>
                </sup>{" "}
                ≤ ½。随机比特 <M>k</M> log <M>m</M> = <M>O</M>(log <M>n</M>
                )，查询 3<M>k</M> = <M>O</M>(1)。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                <b>PCP ⇒ gap.</b> Let <M>V</M> use <M>r</M> = <M>O</M>(log{" "}
                <M>n</M>) coins and <M>q</M> queries. For each of the <M>N</M> =
                2
                <sup>
                  <M>r</M>
                </sup>{" "}
                coin strings <M>ρ</M>, the accept condition is a Boolean
                function of <M>q</M> proof bits, so it is a <M>q</M>-CNF with at
                most 2
                <sup>
                  <M>q</M>
                </sup>{" "}
                clauses (one clause forbids each rejected pattern). A width-
                <M>q</M> clause (<M>l</M>₁ ∨ … ∨ <M>l</M>
                <sub>
                  <M>q</M>
                </sub>
                ) becomes at most <M>q</M> − 2 clauses of width 3 using fresh
                variables, in such a way that if the original clause is false
                then, whatever the fresh variables, some new clause is false.
                Let <M>φ</M>
                <sub>
                  <M>x</M>
                </sub>{" "}
                be the conjunction over all <M>ρ</M>; it has at most <M>N</M>·2
                <sup>
                  <M>q</M>
                </sup>
                <M>q</M> clauses. If <M>x</M> ∈ <M>L</M> a good proof satisfies
                all of them. If <M>x</M> ∉ <M>L</M>, every proof makes at least{" "}
                <M>N</M>/2 coin strings reject, and each rejecting <M>ρ</M>{" "}
                forces a violated clause, so at least a 1/(2
                <sup>
                  <M>q</M>+1
                </sup>
                <M>q</M>) fraction of clauses fail: a constant ε.
              </>
            ) : (
              <>
                <b>PCP ⇒ 间隙。</b>设 <M>V</M> 用 <M>r</M> = <M>O</M>(log{" "}
                <M>n</M>) 个硬币、<M>q</M> 次查询。对 <M>N</M> = 2
                <sup>
                  <M>r</M>
                </sup>{" "}
                个硬币串 <M>ρ</M> 中的每一个，接受条件都是 <M>q</M>{" "}
                个证明比特的布尔函数，因此是至多 2
                <sup>
                  <M>q</M>
                </sup>{" "}
                个子句的 <M>q</M>
                -CNF（每个被拒绝的取值模式对应一个禁止它的子句）。宽度为{" "}
                <M>q</M> 的子句 (<M>l</M>₁ ∨ … ∨ <M>l</M>
                <sub>
                  <M>q</M>
                </sub>
                ) 借助新变量改写成至多 <M>q</M> − 2 个宽度为 3
                的子句，并且保证：原子句为假时，无论新变量取何值，新子句中至少有一个为假。令{" "}
                <M>φ</M>
                <sub>
                  <M>x</M>
                </sub>{" "}
                是所有 <M>ρ</M> 对应子句的合取，子句数至多 <M>N</M>·2
                <sup>
                  <M>q</M>
                </sup>
                <M>q</M>。若 <M>x</M> ∈ <M>L</M>，好证明满足全部子句。若{" "}
                <M>x</M> ∉ <M>L</M>，任何证明都使至少 <M>N</M>/2
                个硬币串拒绝，每个拒绝的 <M>ρ</M> 迫使某个子句被违反，所以至少有
                1/(2
                <sup>
                  <M>q</M>+1
                </sup>
                <M>q</M>) 比例的子句不满足，这是一个常数 ε。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                For the converse inclusion PCP[<M>O</M>(log <M>n</M>), <M>O</M>
                (1)] ⊆ NP, an NP machine guesses the polynomially many proof
                bits that any random string can touch, then runs the verifier on
                all polynomially many random strings.
              </>
            ) : (
              <>
                反向的包含 PCP[<M>O</M>(log <M>n</M>), <M>O</M>(1)] ⊆ NP
                则很直接：NP
                机器猜出所有随机串可能碰到的多项式多个证明比特，再对多项式多个随机串逐一运行验证者。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "A local test with a global conclusion: linearity testing."
              : "局部检验，整体结论：线性性检验。"
          }
        >
          <p>
            {en ? (
              <>
                Let <M>F</M> = (−1)<sup>f</sup> take values ±1 and define the
                Fourier coefficients <M>F̂</M>(<M>a</M>) = E<sub>x</sub> <M>F</M>
                (<M>x</M>)(−1)
                <sup>
                  <M>a</M>·<M>x</M>
                </sup>
                . Comparing agreement and disagreement with the linear table{" "}
                <M>ℓ</M>
                <sub>
                  <M>a</M>
                </sub>
                (<M>x</M>) = <M>a</M>·<M>x</M> gives <M>F̂</M>(<M>a</M>) = 1 − 2
                dist(<M>f</M>, <M>ℓ</M>
                <sub>
                  <M>a</M>
                </sub>
                ), and Parseval says Σ<sub>a</sub> <M>F̂</M>(<M>a</M>)² = 1. The
                test accepts exactly when <M>F</M>(<M>x</M>)<M>F</M>(<M>y</M>)
                <M>F</M>(<M>x</M>+<M>y</M>) = +1, so
              </>
            ) : (
              <>
                令 <M>F</M> = (−1)<sup>f</sup> 取值 ±1，并定义傅里叶系数{" "}
                <M>F̂</M>(<M>a</M>) = E<sub>x</sub> <M>F</M>(<M>x</M>)(−1)
                <sup>
                  <M>a</M>·<M>x</M>
                </sup>
                。比较它与线性表 <M>ℓ</M>
                <sub>
                  <M>a</M>
                </sub>
                (<M>x</M>) = <M>a</M>·<M>x</M> 的相同与相异位置，得 <M>F̂</M>(
                <M>a</M>) = 1 − 2 dist(<M>f</M>, <M>ℓ</M>
                <sub>
                  <M>a</M>
                </sub>
                )，而 Parseval 等式给出 Σ<sub>a</sub> <M>F̂</M>(<M>a</M>)² =
                1。检验当且仅当 <M>F</M>(<M>x</M>)<M>F</M>(<M>y</M>)<M>F</M>(
                <M>x</M>+<M>y</M>) = +1 时接受，因此
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\Pr[\text{accept}]=\frac{1+\mathbb{E}_{x,y}\,F(x)F(y)F(x+y)}{2}=\frac12+\frac12\sum_{a}\widehat F(a)^{3}.`}
          />
          <p>
            {en ? (
              <>
                (Expand each <M>F</M> in characters; averaging over <M>x</M> and{" "}
                <M>y</M> kills every term except those with equal frequencies.)
                Let δ be the distance from <M>f</M> to the nearest linear table,
                so that max<sub>a</sub> <M>F̂</M>(<M>a</M>) = 1 − 2δ. Then
              </>
            ) : (
              <>
                （把每个 <M>F</M> 按特征函数展开；对 <M>x</M>、<M>y</M>{" "}
                取平均后，只有频率相同的项留下。）设 δ 为 <M>f</M>{" "}
                到最近线性表的距离，即 max<sub>a</sub> <M>F̂</M>(<M>a</M>) = 1 −
                2δ。于是
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\sum_a \widehat F(a)^3\ \le\ \max_a \widehat F(a)\cdot\sum_a \widehat F(a)^2\ =\ 1-2\delta,\qquad\text{hence}\qquad \Pr[\text{reject}]\ \ge\ \delta.`}
          />
          <p>
            {en ? (
              <>
                So a table far from every linear table is rejected with
                correspondingly large probability. A table close to a linear
                table <M>ℓ</M> can be <i>self-corrected</i>: to learn <M>ℓ</M>(
                <M>x</M>), pick random <M>y</M> and output <M>f</M>(<M>x</M>+
                <M>y</M>) + <M>f</M>(<M>y</M>). Both <M>x</M>+<M>y</M> and{" "}
                <M>y</M> are uniformly distributed, and the answer is wrong only
                if one of the two entries is corrupted, which happens with
                probability at most 2δ. A table that differs from a linear one
                in at most 5% of its entries therefore answers every question
                about the intended object correctly with probability at least
                90%.
              </>
            ) : (
              <>
                所以，远离所有线性表的表会以相应大的概率被拒绝。而接近某个线性表{" "}
                <M>ℓ</M> 的表可以<i>自我纠错</i>：要获知 <M>ℓ</M>(<M>x</M>
                )，随机取 <M>y</M>，输出 <M>f</M>(<M>x</M>+<M>y</M>) + <M>f</M>(
                <M>y</M>
                )。<M>x</M>+<M>y</M> 与 <M>y</M>{" "}
                都服从均匀分布，只有这两项之一被破坏时答案才会错，概率至多
                2δ。所以，若表与某张线性表至多在 5%
                的位置上不同，关于目标对象的每个问题，仍能以至少 90%
                的概率答对。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "The original route: compose proofs inside proofs."
              : "最初的路线：把证明套进证明里。"
          }
        >
          <p>
            {en ? (
              <>
                Arora, Lund, Motwani, Sudan and Szegedy used step 2 as the inner
                component. The Hadamard encoding (together with an encoding of
                the pairwise products <M>a</M>
                <sub>i</sub>
                <M>a</M>
                <sub>j</sub>, linearity-tested and checked for consistency with{" "}
                <M>a</M>) lets a verifier check a system of quadratic equations
                over F₂ with a constant number of queries, but the proof has
                length 2
                <sup>
                  poly(<M>n</M>)
                </sup>
                , far too long. An outer PCP based on low-degree polynomials has
                short proofs and polylogarithmic queries. Composing them lets
                the exponentially long proof check the small tests of the outer
                verifier, and repeated composition yields <M>O</M>(log <M>n</M>)
                randomness and <M>O</M>(1) queries. Carrying this out needs a
                low-degree test and sum-check-style machinery; it is the long
                algebraic route of the 1992 papers.
              </>
            ) : (
              <>
                Arora、Lund、Motwani、Sudan 与 Szegedy
                把第二步作为内层组件。Hadamard 编码（再加上两两乘积 <M>a</M>
                <sub>i</sub>
                <M>a</M>
                <sub>j</sub> 的编码，对它做线性性检验并核对与 <M>a</M>{" "}
                的一致性），使验证者只用常数次查询就能检验 F₂
                上的二次方程组，但证明长度是 2
                <sup>
                  poly(<M>n</M>)
                </sup>
                ，实在太长。基于低次多项式的外层 PCP
                证明较短，但需要多对数次查询。把二者复合，就让指数长的证明去检验外层验证者的那些小检验；反复复合，最终得到{" "}
                <M>O</M>(log <M>n</M>) 个随机比特、<M>O</M>(1)
                次查询。完成这条路线还要用到低次检验和 sum-check
                一类的工具，这就是 1992 年那几篇论文走的、依赖代数的长路。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Dinur: double the gap, again and again."
              : "Dinur：一遍遍把间隙加倍。"
          }
        >
          <p>
            {en ? (
              <>
                A <b>constraint graph</b> is a graph <M>G</M> = (<M>V</M>,{" "}
                <M>E</M>) with an alphabet Σ and, for each edge <M>e</M>, a
                constraint <M>c</M>
                <sub>
                  <M>e</M>
                </sub>{" "}
                ⊆ Σ × Σ. For an assignment σ : <M>V</M> → Σ,
              </>
            ) : (
              <>
                <b>约束图</b>是一个图 <M>G</M> = (<M>V</M>, <M>E</M>
                )，附带字母表 Σ，以及对每条边 <M>e</M> 的约束 <M>c</M>
                <sub>
                  <M>e</M>
                </sub>{" "}
                ⊆ Σ × Σ。对赋值 σ : <M>V</M> → Σ，定义
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\mathrm{UNSAT}(G)=\min_{\sigma:V\to\Sigma}\ \frac{\big|\{e\in E:\ \sigma\text{ violates }c_e\}\big|}{|E|}.`}
          />
          <p>
            {en ? (
              <>
                Graph 3-colouring is NP-hard and is such a problem with Σ =
                &#123;1, 2, 3&#125; and the constraint &ldquo;different
                colours&rdquo;. A graph with <M>m</M> edges that is not
                3-colourable has UNSAT ≥ 1/<M>m</M>: tiny, the same
                &ldquo;fragile&rdquo; situation as before. Dinur&apos;s main
                lemma is a polynomial-time map <M>G</M> ↦ <M>G′</M> over a fixed
                alphabet Σ₀ with
              </>
            ) : (
              <>
                图的 3-着色问题是 NP 难的，正是这样一类问题，其中 Σ = &#123;1,
                2, 3&#125;，约束是“两端颜色不同”。一个有 <M>m</M> 条边、不可
                3-着色的图满足 UNSAT ≥ 1/
                <M>m</M>：小得可怜，正是前面说的“脆弱”处境。Dinur
                的主引理是固定字母表 Σ₀ 上的多项式时间映射 <M>G</M> ↦ <M>G′</M>
                ，满足
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`|G'|\le C\,|G|,\qquad \mathrm{UNSAT}(G)=0\ \Rightarrow\ \mathrm{UNSAT}(G')=0,\qquad \mathrm{UNSAT}(G')\ \ge\ \min\big(2\cdot\mathrm{UNSAT}(G),\ \alpha\big),`}
          />
          <p>
            {en ? (
              <>
                where <M>C</M> and α &gt; 0 are absolute constants. Start from a
                3-colouring instance <M>G</M>₀ with UNSAT ≥ 1/<M>m</M> or 0 and
                apply the map <M>k</M> = ⌈log₂(<M>αm</M>)⌉ times. Then UNSAT(
                <M>G</M>
                <sub>
                  <M>k</M>
                </sub>
                ) is 0 for colourable inputs and at least α otherwise, while the
                size grows only to <M>C</M>
                <sup>
                  <M>k</M>
                </sup>
                <M>m</M> = poly(<M>m</M>). A constant-size gadget turns a
                constraint over a constant alphabet into a few 3-clauses, which
                is the gap form of step 1.
              </>
            ) : (
              <>
                其中 <M>C</M> 与 α &gt; 0 是绝对常数。从 UNSAT ≥ 1/<M>m</M>
                （或为 0）的 3-着色实例 <M>G</M>₀ 出发，把这个映射用 <M>k</M> =
                ⌈log₂(<M>αm</M>)⌉ 次。可着色的输入得到 UNSAT(<M>G</M>
                <sub>
                  <M>k</M>
                </sub>
                ) = 0，不可着色的则至少为 α，而规模只增长到 <M>C</M>
                <sup>
                  <M>k</M>
                </sup>
                <M>m</M> = poly(<M>m</M>
                )。再用常数规模的小工具把常数字母表上的约束写成几个 3
                子句，就得到第一步的间隙形式。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "Three operations, and why powering helps."
              : "三种操作，以及为什么“取幂”有效。"
          }
        >
          <p>
            {en ? (
              <>
                The map is the composition of three operations; each costs at
                most a constant factor in size.
              </>
            ) : (
              <>这个映射由三种操作复合而成，每种至多使规模增加常数倍。</>
            )}
          </p>
          <p>
            {en ? (
              <>
                <b>Preprocessing.</b> Turn <M>G</M> into a <M>d</M>-regular
                expander with self-loops, for constants <M>d</M> and λ &lt;{" "}
                <M>d</M> (the second eigenvalue). It keeps satisfiability and
                loses only a constant factor, UNSAT(<M>G′</M>) ≥ β₁ UNSAT(
                <M>G</M>).
              </>
            ) : (
              <>
                <b>预处理。</b>把 <M>G</M> 变成带自环的 <M>d</M>-正则扩展图（
                <M>d</M> 与第二特征值 λ &lt; <M>d</M>{" "}
                都是常数）。可满足性不变，UNSAT 只损失常数倍：UNSAT(<M>G′</M>) ≥
                β₁ UNSAT(<M>G</M>)。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                <b>Powering.</b> The graph <M>G</M>
                <sup>
                  <M>t</M>
                </sup>{" "}
                has the same vertices; an assignment gives each vertex an
                opinion on all vertices within <M>t</M> steps, so its alphabet
                has size up to |Σ|
                <sup>
                  <M>d</M>
                  <sup>
                    <M>t</M>
                  </sup>
                </sup>
                . It has an edge for every walk of length <M>t</M>, with the
                constraint that the opinions of the two endpoints agree about
                the vertices along the walk and satisfy every original
                constraint on it. For expanders,
              </>
            ) : (
              <>
                <b>取幂。</b>图 <M>G</M>
                <sup>
                  <M>t</M>
                </sup>{" "}
                顶点不变，赋值让每个顶点对距离不超过 <M>t</M>{" "}
                的所有顶点都发表意见，所以字母表的大小可达 |Σ|
                <sup>
                  <M>d</M>
                  <sup>
                    <M>t</M>
                  </sup>
                </sup>
                。每条长为 <M>t</M>{" "}
                的路径对应一条新边，约束要求其两端对路径上各顶点的意见一致，并满足路径上每条原有的约束。对扩展图，
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\mathrm{UNSAT}(G^{t})\ \ge\ \beta_2\sqrt{t}\ \min\big(\mathrm{UNSAT}(G),\ 1/t\big),`}
          />
          <p>
            {en ? (
              <>
                with β₂ independent of <M>t</M>. Heuristically, a random walk of
                length <M>t</M> crosses one of the violated edges with
                probability about <M>t</M>·UNSAT(<M>G</M>) as long as that is
                below 1, and the expander makes the individual vertex opinions
                behave like independent samples. The full proof extracts a
                single assignment by plurality vote and shows that the
                correlations lose only a square root, so the gain is √<M>t</M>{" "}
                rather than <M>t</M>. The price is size growing by <M>d</M>
                <sup>
                  <M>O</M>(<M>t</M>)
                </sup>
                , a constant for constant <M>t</M>, and an alphabet that has
                become huge.
              </>
            ) : (
              <>
                其中 β₂ 与 <M>t</M> 无关。直观地说，只要 <M>t</M>·UNSAT(<M>G</M>
                ) 小于 1，长为 <M>t</M> 的随机游走碰到某条被违反的边的概率就约为{" "}
                <M>t</M>·UNSAT(<M>G</M>
                )，而扩展性使各顶点的意见近似于相互独立的样本。严格的证明用多数表决从各顶点的意见里取出一个赋值，并证明相关性只损失一个平方根，所以增益是{" "}
                √<M>t</M> 而不是 <M>t</M>。代价是规模乘以 <M>d</M>
                <sup>
                  <M>O</M>(<M>t</M>)
                </sup>
                （<M>t</M> 为常数时仍是常数），并且字母表变得很大。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                <b>Composition (alphabet reduction).</b> Replace each constraint
                over the huge alphabet by a small constraint graph that checks
                it, built from a PCP of exponential size such as the Hadamard
                one of step 3. Since the constraint now acts on a constant-size
                problem, the exponentially long inner proof is harmless. The
                alphabet returns to Σ₀ and UNSAT is multiplied by a constant β₃
                independent of <M>t</M>.
              </>
            ) : (
              <>
                <b>复合（压缩字母表）。</b>
                把大字母表上的每条约束换成一个检验它的小约束图，所用的是指数长度的
                PCP，例如第三步的 Hadamard
                版本。此时约束所作用的是常数规模的问题，指数长的内层证明就无伤大雅。字母表回到
                Σ₀，UNSAT 乘上与 <M>t</M> 无关的常数 β₃。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                <b>Bookkeeping.</b> Choose the constant <M>t</M> so large that
                β₁β₂β₃√<M>t</M> ≥ 2. If the preprocessed UNSAT is at least 1/
                <M>t</M>, the final value is at least β₂β₃/√<M>t</M> =: α; if it
                is smaller, powering and composition multiply it by at least 2
                overall. This is exactly the main lemma.
              </>
            ) : (
              <>
                <b>记账。</b>取常数 <M>t</M> 足够大，使 β₁β₂β₃√<M>t</M> ≥
                2。若预处理后的 UNSAT 不小于 1/<M>t</M>，最终值至少为 β₂β₃/√
                <M>t</M> =: α；若更小，取幂与复合合起来至少把它乘以
                2。这正是主引理。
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
            ? "Unique Games Conjecture (Khot 2002). It asserts a PCP-type hardness for constraints that are permutations on each edge, and would give tight inapproximability for problems such as Vertex Cover and MAX-CUT. The related 2-to-2 Games Conjecture was proved by Khot, Minzer and Safra in 2018, but this does not settle the Unique Games Conjecture itself."
            : "唯一游戏猜想（Khot 2002）。它断言：对每条边上的约束都是置换的约束满足问题，同样存在 PCP 型的难度，从而将给出顶点覆盖、MAX-CUT 等问题的紧致不可近似性。与之相关的 2-to-2 游戏猜想已由 Khot、Minzer 与 Safra 于 2018 年证明，但这并不能解决唯一游戏猜想本身。"}
        </li>
        <li>
          {en
            ? "Linear-size PCPs. Dinur's construction gives proofs of length n·polylog(n) with constant queries and constant soundness. Can the length be O(n) with constant queries and constant soundness?"
            : "线性长度的 PCP。Dinur 的构造给出长度 n·polylog(n)、常数次查询、常数可靠性误差的证明。能否做到长度为 O(n)，同时只需常数次查询？"}
        </li>
        <li>
          {en
            ? "Quantum PCP conjecture. Is it QMA-hard to decide whether a local Hamiltonian has ground energy below a threshold or above it by a constant fraction of the number of terms? The NLTS theorem of Anshu, Breuckmann and Nirkhe (2022) settled a consequence of it, but the conjecture itself is open."
            : "量子 PCP 猜想。对局部哈密顿量，判断基态能量低于某个阈值，还是高出阈值项数的常数比例，是否是 QMA 难的？Anshu、Breuckmann 与 Nirkhe（2022）证明的 NLTS 定理解决了它的一个推论，但猜想本身仍然开放。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
