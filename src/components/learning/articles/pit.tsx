"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// Zeros of Q(x, y) = (x − y)(x + y − 6) on the grid S × S with S = {0, …, 6}.
const S = [0, 1, 2, 3, 4, 5, 6];
const Q = (x: number, y: number) => (x - y) * (x + y - 6);
const degree = 2;
const grid = S.flatMap((x) => S.map((y) => ({ x, y, zero: Q(x, y) === 0 })));
const zeroCount = grid.filter((p) => p.zero).length;
const bound = degree * S.length; // d · |S|^{n−1} with n = 2
const px = (x: number) => 60 + 34 * x;
const py = (y: number) => 262 - 34 * y;

function ZeroGridFigure({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 540 300"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
      fontFamily="var(--c-serif)"
      role="img"
      aria-label={
        en
          ? "Zeros of a degree-2 polynomial on a 7 by 7 grid"
          : "一个二次多项式在 7×7 网格上的零点"
      }
    >
      <line
        x1={px(0)}
        y1={py(0)}
        x2={px(6)}
        y2={py(6)}
        stroke="var(--r-gold)"
        strokeOpacity={0.5}
        strokeWidth={1.5}
      />
      <line
        x1={px(0)}
        y1={py(6)}
        x2={px(6)}
        y2={py(0)}
        stroke="var(--r-gold)"
        strokeOpacity={0.5}
        strokeWidth={1.5}
      />
      {S.map((v) => (
        <g key={v} fontSize={13} fill="var(--r-muted)" textAnchor="middle">
          <text x={px(v)} y={py(0) + 26}>
            {v}
          </text>
          <text x={px(0) - 26} y={py(v) + 5}>
            {v}
          </text>
        </g>
      ))}
      <text
        x={px(6) + 26}
        y={py(0) + 26}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        x
      </text>
      <text
        x={px(0) - 30}
        y={py(6) - 18}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        y
      </text>
      {grid.map(({ x, y, zero }) => (
        <circle
          key={`${x}-${y}`}
          cx={px(x)}
          cy={py(y)}
          r={zero ? 7 : 3}
          fill={zero ? "var(--r-gold)" : "var(--r-muted)"}
        />
      ))}
      <g fontSize={15} fill="var(--r-text)">
        <text x={330} y={110}>
          Q = (x − y)(x + y − 6)
        </text>
        <text x={330} y={145}>
          {en
            ? `zeros: ${zeroCount} of ${grid.length}`
            : `零点：${grid.length} 个中有 ${zeroCount} 个`}
        </text>
        <text x={330} y={180} fill="var(--r-muted)">
          {en ? `bound d·|S| = ${bound}` : `上界 d·|S| = ${bound}`}
        </text>
      </g>
    </svg>
  );
}

const article: Article = {
  kicker: ["研究主线 · 随机化与伪随机性", "Research line · Randomness"],
  meta: [
    "约 25 分钟 · 前置：多项式、有限域、基础概率",
    "About 25 min · Needs: polynomials, finite fields, basic probability",
  ],
  neighbours: ["derandomization", "primality", "matrix-exponent", "randomness"],
  history: [
    [
      "1977",
      "Freivalds 给出随机算法，用 O(n²) 时间验证矩阵乘积 AB = C。",
      "Freivalds gives a randomized O(n²)-time check of a matrix product AB = C.",
    ],
    [
      "1978",
      "DeMillo 与 Lipton 发表随机代入检验多项式恒等的引理；Zippel（1979）与 Schwartz（1980）独立给出同类结果。",
      "DeMillo and Lipton publish the random-substitution lemma for polynomial identities; Zippel (1979) and Schwartz (1980) obtain it independently.",
    ],
    [
      "1979",
      "Lovász 把 Tutte 矩阵的行列式与随机代入结合，判定图是否有完美匹配。",
      "Lovász combines the Tutte matrix determinant with random substitution to test for perfect matchings.",
    ],
    [
      "2002",
      "Agrawal、Kayal 与 Saxena 去随机化了一个特殊的多项式恒等检验，得到确定性多项式时间的素性判定。",
      "Agrawal, Kayal and Saxena derandomize one special identity test and obtain deterministic polynomial-time primality testing.",
    ],
    [
      "2004",
      "Kabanets 与 Impagliazzo 证明：PIT 的去随机化蕴含电路下界。",
      "Kabanets and Impagliazzo prove that derandomizing PIT implies circuit lower bounds.",
    ],
    [
      "2016",
      "Fenner、Gurjar 与 Thierauf 证明二部图完美匹配属于拟 NC。",
      "Fenner, Gurjar and Thierauf put bipartite perfect matching in quasi-NC.",
    ],
    [
      "2021",
      "Limaye、Srinivasan 与 Tavenas 证明常数深度代数电路的超多项式下界，由此得到这类电路的确定性次指数时间 PIT。",
      "Limaye, Srinivasan and Tavenas prove superpolynomial lower bounds for constant-depth algebraic circuits, yielding deterministic subexponential-time PIT for them.",
    ],
  ],
  papers: [
    [
      "1978",
      "R. A. DeMillo, R. J. Lipton. A probabilistic remark on algebraic program testing. Information Processing Letters, 1978.",
    ],
    [
      "1979",
      "R. Zippel. Probabilistic algorithms for sparse polynomials. EUROSAM, 1979.",
    ],
    [
      "1980",
      "J. T. Schwartz. Fast probabilistic algorithms for verification of polynomial identities. Journal of the ACM, 1980.",
    ],
    [
      "2004",
      "V. Kabanets, R. Impagliazzo. Derandomizing polynomial identity tests means proving circuit lower bounds. Computational Complexity, 2004.",
    ],
  ],
  body: (en) => ({
    lede: en
      ? "Two huge algebraic expressions: are they the same polynomial? Can plugging in a few random numbers tell?"
      : "两个巨大的代数式是否恒等？随手代入几个数，能判断吗？",
    intuition: (
      <>
        <h2>
          {en ? "A nonzero polynomial rarely vanishes" : "非零多项式很少等于零"}
        </h2>
        <p>
          {en ? (
            <>
              Is (<M>x</M>
              <sub>1</sub> + <M>y</M>
              <sub>1</sub>)(<M>x</M>
              <sub>2</sub> + <M>y</M>
              <sub>2</sub>)⋯(<M>x</M>
              <sub>n</sub> + <M>y</M>
              <sub>n</sub>) equal to some other expression of similar size?
              Expanding the product gives 2<sup>n</sup> monomials, so comparing
              coefficients is hopeless. This is{" "}
              <b>polynomial identity testing</b>: decide whether a polynomial,
              given as a compact formula or circuit, is identically zero. (Test{" "}
              <M>P</M> = <M>Q</M> by testing <M>P</M> − <M>Q</M>.)
            </>
          ) : (
            <>
              (<M>x</M>
              <sub>1</sub> + <M>y</M>
              <sub>1</sub>)(<M>x</M>
              <sub>2</sub> + <M>y</M>
              <sub>2</sub>)⋯(<M>x</M>
              <sub>n</sub> + <M>y</M>
              <sub>n</sub>) 与另一个差不多大小的式子是否相等？展开就有 2
              <sup>n</sup> 个单项式，逐项比较系数毫无希望。这就是
              <b>多项式恒等检验</b>
              （PIT）：给定一个以紧凑公式或电路表示的多项式，判断它是否恒为零。（检验{" "}
              <M>P</M> = <M>Q</M> 就是检验 <M>P</M> − <M>Q</M>。）
            </>
          )}
        </p>
        <p>
          {en
            ? "Evaluating is cheap: substitute numbers and follow the circuit. If the polynomial is zero, every evaluation gives 0. If it is not, its zeros form a thin hypersurface, and a random point of a large enough grid almost never lands on it."
            : "求值却很便宜：代入数字，顺着电路算一遍。若多项式为零，每次求值都得 0；若不为零，它的零点只构成一张“薄薄的”超曲面，在足够大的网格里随机取点，几乎不会正好落在上面。"}
        </p>
        <p>
          {en
            ? "In one variable this is just the fact that a nonzero polynomial of degree d has at most d roots. The Schwartz–Zippel lemma extends it to many variables, and it is the reason PIT is the most famous problem that has a simple randomized algorithm but no known deterministic polynomial-time one."
            : "一元时，这就是“非零的 d 次多项式至多有 d 个根”。Schwartz–Zippel 引理把它推广到多元。也正因如此，PIT 成了最著名的这样一个问题：有简单的随机算法，却不知道有没有确定性的多项式时间算法。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Count the bad points" : "数一数“坏点”"}</h2>
        <p>
          {en ? (
            <>
              Take <M>Q</M>(<M>x</M>, <M>y</M>) = (<M>x</M> − <M>y</M>)(<M>x</M>{" "}
              + <M>y</M> − 6), of degree 2, and the grid <M>S</M> × <M>S</M>{" "}
              with <M>S</M> = {"{0, …, 6}"}. Its zeros lie on two lines, which
              share the point (3, 3). A uniformly random grid point is a zero
              with probability {zeroCount}/{grid.length}, below the lemma&apos;s
              bound <M>d</M>/|<M>S</M>| = 2/7 = {bound}/{grid.length}.
            </>
          ) : (
            <>
              取二次多项式 <M>Q</M>(<M>x</M>, <M>y</M>) = (<M>x</M> − <M>y</M>)(
              <M>x</M> + <M>y</M> − 6)，网格为 <M>S</M> × <M>S</M>，<M>S</M> ={" "}
              {"{0, …, 6}"}。它的零点落在两条直线上，两线交于 (3, 3)
              。随机取一个格点，取到零点的概率是 {zeroCount}/{grid.length}
              ，低于引理给出的上界 <M>d</M>/|<M>S</M>| = 2/7 = {bound}/
              {grid.length}。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Gold dots are the ${zeroCount} zeros of Q among ${grid.length} grid points. The lemma allows at most d·|S| = ${bound} of them.`
              : `金点是 Q 在 ${grid.length} 个格点中的 ${zeroCount} 个零点。引理保证至多有 d·|S| = ${bound} 个。`
          }
        >
          <ZeroGridFigure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              The same idea checks a matrix product. To test <M>AB</M> ={" "}
              <M>C</M> for <M>n</M> × <M>n</M> matrices, pick a random <M>r</M>{" "}
              ∈ {"{0, 1}"}
              <sup>n</sup> and compare <M>A</M>(<M>Br</M>) with <M>Cr</M>: three
              matrix–vector products, O(<M>n</M>²) time. If <M>AB</M> ≠ <M>C</M>
              , some row of <M>AB</M> − <M>C</M> gives a nonzero linear form in{" "}
              <M>r</M>, which vanishes with probability at most 1/2.
            </>
          ) : (
            <>
              同样的想法可以检查矩阵乘积。要检验 <M>n</M> × <M>n</M> 矩阵满足{" "}
              <M>AB</M> = <M>C</M>，随机取 <M>r</M> ∈ {"{0, 1}"}
              <sup>n</sup>，比较 <M>A</M>(<M>Br</M>) 与 <M>Cr</M>
              ：只需三次矩阵乘向量，O(<M>n</M>²) 时间。若 <M>AB</M> ≠ <M>C</M>，
              <M>AB</M> − <M>C</M> 的某一行给出 <M>r</M>{" "}
              的一个非零线性式，它为零的概率至多 1/2。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Circuits and the lemma" : "电路与引理"}</h2>
        <p>
          {en ? (
            <>
              An <i>arithmetic circuit</i> over a field <M>F</M> is a directed
              acyclic graph whose inputs are variables <M>x</M>
              <sub>1</sub>, …, <M>x</M>
              <sub>n</sub> or constants and whose gates compute + or ×. It
              computes a polynomial in <M>F</M>[<M>x</M>
              <sub>1</sub>, …, <M>x</M>
              <sub>n</sub>]. PIT asks whether that polynomial is zero as a
              formal polynomial, which is stronger than vanishing on <M>F</M>
              <sup>n</sup>: over <M>F</M>
              <sub>p</sub>, <M>x</M>
              <sup>p</sup> − <M>x</M> is nonzero yet vanishes everywhere.
            </>
          ) : (
            <>
              域 <M>F</M> 上的<i>代数电路</i>
              是一个有向无环图，输入是变量 <M>x</M>
              <sub>1</sub>, …, <M>x</M>
              <sub>n</sub> 或常数，门做加法或乘法。它计算 <M>F</M>[<M>x</M>
              <sub>1</sub>, …, <M>x</M>
              <sub>n</sub>] 中的一个多项式。PIT
              问的是这个多项式作为形式多项式是否为零，这比“在 <M>F</M>
              <sup>n</sup> 上处处为零”更强：在 <M>F</M>
              <sub>p</sub> 上，<M>x</M>
              <sup>p</sup> − <M>x</M> 不是零多项式，却处处取零。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Lemma · DeMillo–Lipton–Schwartz–Zippel"
              : "引理 · DeMillo–Lipton–Schwartz–Zippel"
          }
        >
          <p>
            {en
              ? "Let P ∈ F[x₁, …, xₙ] be nonzero of total degree d, and S ⊆ F finite. For r₁, …, rₙ chosen independently and uniformly from S,"
              : "设 P ∈ F[x₁, …, xₙ] 非零，总次数为 d，S ⊆ F 为有限集。r₁, …, rₙ 独立均匀地取自 S，则"}
          </p>
          <MathFormula
            value={String.raw`\Pr\big[P(r_1,\dots,r_n)=0\big] \;\le\; \frac{d}{|S|}.`}
          />
        </Box>
        <p>
          {en
            ? "So for circuits computing polynomials of polynomially bounded degree, choosing |S| ≥ 2d (in an extension field if F is small) gives a one-sided-error test: zero polynomials are always accepted, nonzero ones rejected with probability at least 1/2. Thus PIT ∈ coRP; with extra care, reducing numbers modulo a random prime, this also holds for general circuits over the integers, whose degree can be exponential."
            : "因此，对计算多项式次数有多项式上界的电路，取 |S| ≥ 2d（F 太小就换到扩域里取），就得到单侧错误的检验：零多项式总被接受，非零多项式至少以 1/2 的概率被拒绝。所以 PIT ∈ coRP；对整数上次数可达指数的一般电路，再把运算对一个随机素数取模，结论依然成立。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Kabanets–Impagliazzo 2004"
              : "定理 · Kabanets–Impagliazzo 2004"
          }
        >
          <p>
            {en
              ? "If PIT for arithmetic circuits has a deterministic polynomial-time algorithm (even a nondeterministic subexponential-time one), then either NEXP ⊄ P/poly or the permanent has no polynomial-size arithmetic circuits."
              : "若算术电路的 PIT 有确定性多项式时间算法（甚至只要非确定性次指数时间算法），则要么 NEXP ⊄ P/poly，要么积和式（permanent）没有多项式规模的代数电路。"}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Proof of the lemma" : "引理的证明"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en ? "One variable: at most d roots." : "一元情形：至多 d 个根。"
          }
          open
        >
          <p>
            {en
              ? "Induct on n. For n = 1, a nonzero polynomial of degree d over a field has at most d roots, so at most d of the |S| choices are bad."
              : "对 n 归纳。n = 1 时，域上非零的 d 次多项式至多有 d 个根，|S| 个取值中至多 d 个是坏的。"}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en ? "Peel off the first variable." : "把第一个变量单独拿出来。"
          }
        >
          <p>
            {en
              ? "Write P as a polynomial in x₁ whose coefficients are polynomials in the other variables, and let k be the largest power of x₁ with a nonzero coefficient P_k:"
              : "把 P 看成 x₁ 的多项式，系数是其余变量的多项式；设 k 是系数 P_k 非零的最高次幂："}
          </p>
          <MathFormula
            value={String.raw`P = \sum_{i=0}^{k} x_1^{\,i}\, P_i(x_2,\dots,x_n), \qquad P_k \ne 0,\quad \deg P_k \le d-k.`}
          />
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Two ways to be unlucky; add them."
              : "两种倒霉的方式，概率相加。"
          }
        >
          <p>
            {en
              ? "Let A be the event P_k(r₂, …, rₙ) = 0. By induction Pr[A] ≤ (d − k)/|S|. If A fails, P(x₁, r₂, …, rₙ) is a nonzero univariate polynomial of degree k in x₁, and r₁ is independent of r₂, …, rₙ, so it vanishes at r₁ with probability at most k/|S|. Therefore"
              : "记事件 A 为 P_k(r₂, …, rₙ) = 0。由归纳假设，Pr[A] ≤ (d − k)/|S|。若 A 不发生，P(x₁, r₂, …, rₙ) 是 x₁ 的非零 k 次多项式，而 r₁ 与 r₂, …, rₙ 独立，所以它在 r₁ 处为零的概率至多 k/|S|。于是"}
          </p>
          <MathFormula
            value={String.raw`\Pr[P(r)=0] \le \Pr[A] + \Pr\big[P(r)=0 \mid \neg A\big] \le \frac{d-k}{|S|} + \frac{k}{|S|} = \frac{d}{|S|}.`}
          />
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={en ? "An application: matchings." : "一个应用：完美匹配。"}
        >
          <p>
            {en ? (
              <>
                For a graph on vertices 1, …, <M>n</M>, the Tutte matrix has
                entry <M>x</M>
                <sub>ij</sub> for each edge with <M>i</M> &lt; <M>j</M>, −
                <M>x</M>
                <sub>ij</sub> in the mirrored position, and 0 elsewhere. Tutte
                showed that its determinant, a polynomial of degree at most{" "}
                <M>n</M>, is nonzero exactly when the graph has a perfect
                matching. Substituting random field elements and computing one
                numeric determinant therefore decides the question with error at
                most <M>n</M>/|<M>S</M>|. Since determinants parallelize well,
                this places perfect matching in randomized NC; whether
                randomness is needed there is still open.
              </>
            ) : (
              <>
                对顶点为 1, …, <M>n</M> 的图，Tutte 矩阵在每条边（<M>i</M> &lt;{" "}
                <M>j</M>）的位置放变量 <M>x</M>
                <sub>ij</sub>，对称位置放 −<M>x</M>
                <sub>ij</sub>，其余为 0。Tutte 证明：它的行列式（次数至多{" "}
                <M>n</M>
                的多项式）非零，当且仅当图有完美匹配。于是代入随机域元素、算一个数值行列式，就能以至多{" "}
                <M>n</M>/|<M>S</M>|
                的错误概率判定。行列式易于并行计算，这把完美匹配放进了随机化
                NC；那里是否真的需要随机性，至今未知。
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
            ? "Does PIT for general arithmetic circuits (or even formulas) have a deterministic polynomial-time algorithm?"
            : "一般代数电路（甚至公式）的 PIT 有确定性多项式时间算法吗？"}
        </li>
        <li>
          {en
            ? "Can depth-3 circuits Σ∏Σ with unbounded top fan-in be tested deterministically in polynomial time?"
            : "顶层扇入不受限的深度 3 电路 Σ∏Σ，能否被确定性地在多项式时间内检验？"}
        </li>
        <li>
          {en
            ? "Is bipartite perfect matching in deterministic NC? It is known to be in quasi-NC."
            : "二部图完美匹配属于确定性 NC 吗？目前只知道它属于拟 NC。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
