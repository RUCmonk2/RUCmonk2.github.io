"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data: Fourier expansions over {−1, 1}^n ────────────────────

const popcount = (m: number) => {
  let c = 0;
  for (let v = m; v > 0; v >>= 1) c += v & 1;
  return c;
};

/** Value table of Maj_n (n odd) with bit 1 read as the real number −1. */
function majority(n: number) {
  return Array.from({ length: 1 << n }, (_, x) =>
    n - 2 * popcount(x) > 0 ? 1 : -1,
  );
}

/** Fourier coefficients f̂(S) = E[f(x)·χ_S(x)] for every subset S (a bitmask). */
function fourier(vals: number[], n: number) {
  const N = 1 << n;
  return Array.from({ length: N }, (_, S) => {
    let sum = 0;
    for (let x = 0; x < N; x++) sum += vals[x] * (popcount(x & S) % 2 ? -1 : 1);
    return sum / N;
  });
}

const weightByDegree = (coefs: number[], n: number) => {
  const w = new Array<number>(n + 1).fill(0);
  coefs.forEach((c, S) => (w[popcount(S)] += c * c));
  return w;
};

const influence = (coefs: number[], i: number) =>
  coefs.reduce((acc, c, S) => acc + ((S >> i) & 1 ? c * c : 0), 0);

const stability = (coefs: number[], rho: number) =>
  coefs.reduce((acc, c, S) => acc + rho ** popcount(S) * c * c, 0);

const maj3 = majority(3);
const coef3 = fourier(maj3, 3);
const weight3 = weightByDegree(coef3, 3);
const inf3 = influence(coef3, 0);
const totalInf3 = [0, 1, 2].reduce((a, i) => a + influence(coef3, i), 0);
const RHO = 0.8;
const stab3 = stability(coef3, RHO);
/** Inputs on which f(x)·x₁ = +1, i.e. where Maj₃ agrees with the character χ_{1}. */
const agree1 = maj3.filter((v, x) => v === (x & 1 ? -1 : 1)).length;
/** Inputs on which f(x)·x₁x₂x₃ = +1. */
const agree123 = maj3.filter((v, x) => v === (popcount(x) % 2 ? -1 : 1)).length;

const maj9 = majority(9);
const weight9 = weightByDegree(fourier(maj9, 9), 9);

const subsetLabel = (S: number) =>
  S === 0
    ? "∅"
    : [0, 1, 2, 3, 4, 5, 6, 7, 8]
        .filter((i) => (S >> i) & 1)
        .map((i) => i + 1)
        .join("");
/** The eight subsets of {1,2,3}, ordered by size. */
const subsetOrder = [0, 1, 2, 4, 3, 5, 6, 7];
const sub = ["₁", "₂", "₃"];
const termOf = (S: number) =>
  [0, 1, 2]
    .filter((i) => (S >> i) & 1)
    .map((i) => `x${sub[i]}`)
    .join("");
const signed = (v: number, d = 2) =>
  `${v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}`;
const expansion = subsetOrder
  .filter((S) => Math.abs(coef3[S]) > 1e-12)
  .map(
    (S, k) =>
      `${coef3[S] < 0 ? "−" : k ? "+" : ""} ${Math.abs(coef3[S]).toFixed(2)}·${termOf(S)}`,
  )
  .join(" ")
  .trim();

// ── Figures ─────────────────────────────────────────────────────────────

function CoefBars({ en }: { en: boolean }) {
  const Y0 = 150,
    SCALE = 160;
  const px = (i: number) => 90 + i * 54;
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
          ? "Fourier coefficients of the majority of three bits"
          : "三位多数函数的傅里叶系数"}
      </title>
      <line x1={70} y1={Y0} x2={500} y2={Y0} stroke="var(--r-line)" />
      {[0.5, -0.5].map((t) => (
        <text
          key={t}
          x={58}
          y={Y0 - SCALE * t + 5}
          fontSize={13}
          textAnchor="end"
          fill="var(--r-muted)"
        >
          {signed(t, 1)}
        </text>
      ))}
      <text
        x={58}
        y={Y0 + 5}
        fontSize={13}
        textAnchor="end"
        fill="var(--r-muted)"
      >
        0
      </text>
      {subsetOrder.map((S, i) => {
        const v = coef3[S];
        const h = Math.abs(v) * SCALE;
        const nonzero = Math.abs(v) > 1e-12;
        return (
          <g key={S}>
            {nonzero && (
              <rect
                x={px(i) - 17}
                y={v > 0 ? Y0 - h : Y0}
                width={34}
                height={h}
                fill={v > 0 ? "var(--r-text)" : "var(--r-gold)"}
                opacity={0.85}
              />
            )}
            <text
              x={px(i)}
              y={nonzero ? (v > 0 ? Y0 - h - 8 : Y0 + h + 17) : Y0 - 8}
              fontSize={13}
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {nonzero ? signed(v) : "0"}
            </text>
            <text
              x={px(i)}
              y={272}
              fontSize={14}
              textAnchor="middle"
              fill="var(--r-muted)"
            >
              {subsetLabel(S)}
            </text>
          </g>
        );
      })}
      <text
        x={70}
        y={292}
        fontSize={13}
        fill="var(--r-muted)"
        fontStyle="italic"
      >
        {en ? "subset S" : "子集 S"}
      </text>
    </svg>
  );
}

function WeightBars({ en }: { en: boolean }) {
  const Y0 = 250,
    SCALE = 200;
  const px = (k: number) => 70 + k * 44;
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
          ? "Spectral weight of Maj9 at each degree"
          : "Maj₉ 在各阶上的谱权重"}
      </title>
      <line x1={46} y1={Y0} x2={500} y2={Y0} stroke="var(--r-line)" />
      <line
        x1={46}
        y1={Y0 - SCALE}
        x2={500}
        y2={Y0 - SCALE}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <text
        x={38}
        y={Y0 - SCALE + 5}
        fontSize={13}
        textAnchor="end"
        fill="var(--r-muted)"
      >
        1
      </text>
      <text
        x={38}
        y={Y0 + 5}
        fontSize={13}
        textAnchor="end"
        fill="var(--r-muted)"
      >
        0
      </text>
      {weight9.map((w, k) => {
        const h = w * SCALE;
        return (
          <g key={k}>
            {w > 1e-12 && (
              <rect
                x={px(k) - 14}
                y={Y0 - h}
                width={28}
                height={h}
                fill={k <= 3 ? "var(--r-gold)" : "var(--r-text)"}
                opacity={0.85}
              />
            )}
            <text
              x={px(k)}
              y={Y0 - h - 8}
              fontSize={12}
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {w > 1e-12 ? w.toFixed(2) : "0"}
            </text>
            <text
              x={px(k)}
              y={Y0 + 20}
              fontSize={14}
              textAnchor="middle"
              fill="var(--r-muted)"
            >
              {k}
            </text>
          </g>
        );
      })}
      <text
        x={285}
        y={290}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-muted)"
        fontStyle="italic"
      >
        {en ? "degree k = |S|" : "阶数 k = |S|"}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: [
    "核心工具 · 布尔函数分析",
    "Core tool · Analysis of Boolean functions",
  ],
  meta: [
    "约 25 分钟 · 前置：期望与方差、线性代数中的正交基、布尔电路",
    "About 25 min · Needs: expectation and variance, orthogonal bases, Boolean circuits",
  ],
  neighbours: [
    "circuit-lower-bounds",
    "pac-learning",
    "decision-trees",
    "error-correcting-codes",
  ],
  history: [
    [
      "1923",
      "Walsh 给出由 ±1 值函数构成的完备正交系，即后来所称的 Walsh 函数。",
      "Walsh constructs a complete orthogonal system of ±1-valued functions, now called Walsh functions.",
    ],
    [
      "1986",
      "Håstad 证明切换引理，随机限制可把常数深度电路压成浅决策树。",
      "Håstad proves the switching lemma: a random restriction collapses a constant-depth circuit to a shallow decision tree.",
    ],
    [
      "1988",
      "Kahn、Kalai 与 Linial 用超压缩性证明：任何均衡布尔函数都有一个影响力至少为 Ω(log n / n) 的变量。",
      "Kahn, Kalai and Linial use hypercontractivity to show every balanced Boolean function has a variable of influence Ω(log n / n).",
    ],
    [
      "1989",
      "Linial、Mansour 与 Nisan 证明 AC⁰ 函数的傅里叶权重集中在低阶，并得到拟多项式时间的学习算法。",
      "Linial, Mansour and Nisan prove that AC⁰ functions have their Fourier weight on low degrees and derive a quasi-polynomial-time learning algorithm.",
    ],
    [
      "1991",
      "Kushilevitz 与 Mansour 借助查询，高效地找出大傅里叶系数，从而学习决策树。",
      "Kushilevitz and Mansour find the large Fourier coefficients efficiently with queries, and so learn decision trees.",
    ],
    [
      "2005",
      "Mossel、O'Donnell 与 Oleszkiewicz 宣布“多数最稳定”定理，并由此推出 Max-Cut 的唯一游戏猜想下的最优不可近似性。",
      "Mossel, O'Donnell and Oleszkiewicz announce the Majority Is Stablest theorem, which yields optimal Max-Cut hardness under the Unique Games Conjecture.",
    ],
  ],
  papers: [
    [
      "1993",
      "N. Linial, Y. Mansour, N. Nisan. Constant depth circuits, Fourier transform, and learnability. Journal of the ACM 40(3).",
    ],
    [
      "1988",
      "J. Kahn, G. Kalai, N. Linial. The influence of variables on Boolean functions. Proc. 29th FOCS.",
    ],
    [
      "1993",
      "E. Kushilevitz, Y. Mansour. Learning decision trees using the Fourier spectrum. SIAM Journal on Computing 22(6).",
    ],
    [
      "2010",
      "E. Mossel, R. O'Donnell, K. Oleszkiewicz. Noise stability of functions with low influences: invariance and optimality. Annals of Mathematics 171(1).",
    ],
    [
      "2014",
      "R. O'Donnell. Analysis of Boolean Functions. Cambridge University Press.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A Boolean function is just a table of 2<sup>n</sup> bits. If we rewrite
        it as a sum of parities, what becomes visible: which functions are
        simple, which are fragile under noise, and which can be learned from
        random examples?
      </>
    ) : (
      <>
        布尔函数不过是一张含 2<sup>n</sup>{" "}
        个比特的表。若把它改写成若干奇偶函数的叠加，会看出什么：哪些函数简单，哪些在噪声下脆弱，哪些能从随机样本中学会？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "Parities are the pure tones" : "奇偶函数是纯音"}</h2>
        <p>
          {en ? (
            <>
              Write the bits as <M>x</M>
              <sub>i</sub> ∈ {"{"}−1, 1{"}"}. For a set <M>S</M> of positions,
              the <i>parity</i> <M>χ</M>
              <sub>
                <M>S</M>
              </sub>
              (<M>x</M>) is the product of the bits in <M>S</M>: it is +1 or −1
              according to whether an even or odd number of them are −1. These 2
              <sup>n</sup> parities behave like pure tones of a musical
              instrument: they are mutually orthogonal, and every function on
              the cube is a unique chord of them.
            </>
          ) : (
            <>
              把比特记为 <M>x</M>
              <sub>i</sub> ∈ {"{"}−1, 1{"}"}。对位置集合 <M>S</M>，
              <i>奇偶函数</i> <M>χ</M>
              <sub>
                <M>S</M>
              </sub>
              (<M>x</M>) 是 <M>S</M> 中各位的乘积：其中 −1 的个数为偶数时取
              +1，为奇数时取 −1。这 2<sup>n</sup>{" "}
              个奇偶函数像乐器的纯音：彼此正交，而立方体上的每个函数都唯一地是它们的一个和弦。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The coefficients of the chord say what kind of function we have. A
              function whose energy sits on low-order parities, those involving
              few bits at a time, is smooth: flipping one input rarely matters
              and a short list of numbers describes it. A function with energy
              on high-order parities is jagged, like parity itself, which is a
              single pure tone of the highest pitch.
            </>
          ) : (
            <>
              和弦的系数说明了这是什么样的函数。能量落在低阶奇偶函数（每次只牵涉少数几位）上的函数是平滑的：翻转一位输入很少改变结果，几个数就能描述它。能量落在高阶上的函数则锯齿丛生，奇偶函数本身就是最高音的一个纯音。
            </>
          )}
        </p>
        <p>
          {en
            ? "The surprise of the subject is that this picture constrains computation. Shallow circuits cannot produce high tones, so they are learnable; and the same energy bookkeeping measures how much each input bit matters and how a function reacts to noise."
            : "这门学问的惊喜在于，这幅图景约束着计算本身：浅层电路奏不出高音，所以能够被学会；同一套能量账本，还度量每个输入位有多重要、函数对噪声有多敏感。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "Expanding the majority of three bits"
            : "手算三位多数函数的展开"}
        </h2>
        <p>
          {en ? (
            <>
              Let Maj₃(<M>x</M>) be the sign of <M>x</M>₁ + <M>x</M>₂ + <M>x</M>
              ₃. The coefficient of the parity <M>x</M>₁ is the average of Maj₃(
              <M>x</M>)·<M>x</M>₁ over the 8 inputs. The product is +1 when the
              majority agrees with the first bit, which happens on {agree1}{" "}
              inputs, and −1 on the other {8 - agree1}, so the average is (
              {agree1} − {8 - agree1})/8 = {signed(coef3[1])}. By symmetry{" "}
              <M>x</M>₂ and <M>x</M>₃ get the same coefficient. For the top
              parity <M>x</M>₁<M>x</M>₂<M>x</M>₃ the product is +1 on only{" "}
              {agree123} inputs (all bits equal), so its coefficient is (
              {agree123} − {8 - agree123})/8 = {signed(coef3[7])}. The other
              four coefficients vanish, and
            </>
          ) : (
            <>
              设 Maj₃(<M>x</M>) 为 <M>x</M>₁ + <M>x</M>₂ + <M>x</M>₃
              的符号。奇偶函数 <M>x</M>₁ 的系数，是 Maj₃(<M>x</M>)·<M>x</M>₁ 在
              8 个输入上的平均。多数与第一位一致时乘积为 +1，这样的输入有{" "}
              {agree1} 个，其余 {8 - agree1} 个为 −1，平均值为 ({agree1} −{" "}
              {8 - agree1})/8 = {signed(coef3[1])}。由对称性，<M>x</M>₂ 与{" "}
              <M>x</M>₃ 的系数相同。顶阶奇偶函数 <M>x</M>₁<M>x</M>₂<M>x</M>₃
              只在 {agree123} 个输入（各位全相同）上乘积为 +1，系数为 (
              {agree123} − {8 - agree123})/8 = {signed(coef3[7])}
              。其余四个系数都是 0，于是
            </>
          )}
        </p>
        <p style={{ textAlign: "center" }}>
          <M>Maj₃</M> = {expansion}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "All eight Fourier coefficients of Maj₃, indexed by subsets S of {1, 2, 3}. The three singletons carry weight 0.25 each and the full set carries 0.25: together exactly 1."
              : "Maj₃ 的全部八个傅里叶系数，按 {1, 2, 3} 的子集 S 排列。三个单点集各带 0.25 的权重，全集再带 0.25，合起来恰为 1。"
          }
        >
          <CoefBars en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              Squaring the coefficients gives a distribution on subsets, the
              spectrum. Its weight on degree 1 is {weight3[1].toFixed(2)} and on
              degree 3 is {weight3[3].toFixed(2)}; no mass sits on degree 0 or
              2. The same numbers answer two other questions. Flipping the first
              bit changes Maj₃ exactly when the other two bits disagree, and the
              spectrum predicts that probability as {inf3.toFixed(2)}, the sum
              of squares of the coefficients that contain bit 1. Summing over
              the three bits gives total influence {totalInf3.toFixed(2)}. And
              if each bit is flipped independently so that the correlation is ρ
              = {RHO}, the chance that Maj₃ survives is ½ + ½·(
              {stab3.toFixed(3)}), because degree-1 weight decays by ρ and
              degree-3 weight by ρ³.
            </>
          ) : (
            <>
              把系数平方，得到子集上的一个分布，称为谱。它在 1 阶上的权重是{" "}
              {weight3[1].toFixed(2)}，在 3 阶上是 {weight3[3].toFixed(2)}；0
              阶与 2
              阶上没有质量。同样几个数还回答了另外两个问题。翻转第一位，当且仅当另外两位不同时才会改变
              Maj₃；谱预言这个概率是 {inf3.toFixed(2)}，正是含有第 1
              位的系数的平方和。三位求和，得到总影响力 {totalInf3.toFixed(2)}
              。若每一位以相关系数 ρ = {RHO} 独立地被扰动，Maj₃
              的值保持不变的概率是 ½ + ½·(
              {stab3.toFixed(3)})，因为 1 阶权重按 ρ 衰减，3 阶权重按 ρ³ 衰减。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              For more bits the picture sharpens. For Maj₉, computed by the same
              brute-force sum, the weight on degrees 1 and 3 is already{" "}
              {(weight9[1] + weight9[3]).toFixed(2)}, and the weight on degree 1
              alone is {weight9[1].toFixed(2)}; as <M>n</M> grows it tends to
              2/π ≈ 0.64. Majority is smooth, in sharp contrast with parity,
              whose whole weight 1 lies on degree <M>n</M>.
            </>
          ) : (
            <>
              位数增加时，图像更加清晰。对 Maj₉，用同样的暴力求和算得，1 阶与 3
              阶上的权重之和已有 {(weight9[1] + weight9[3]).toFixed(2)}，仅 1
              阶就占 {weight9[1].toFixed(2)}；随着 <M>n</M> 增大，它趋向于 2/π ≈
              0.64。多数函数是平滑的，与奇偶函数形成鲜明对比，后者的全部权重 1
              都落在 <M>n</M> 阶。
            </>
          )}
        </p>
        <Figure
          n={2}
          caption={
            en
              ? "Spectral weight of Maj₉ at each degree k. The gold bars (degrees up to 3) already hold most of the mass, and even degrees carry none, because Maj₉ is an odd function. Parity on 9 bits would be a single bar of height 1 at k = 9."
              : "Maj₉ 在各阶 k 上的谱权重。金色柱（不超过 3 阶）已含大部分质量；偶数阶上为零，因为 Maj₉ 是奇函数。9 位奇偶函数则只在 k = 9 处有一根高为 1 的柱。"
          }
        >
          <WeightBars en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "The Fourier basis, influence and noise"
            : "傅里叶基、影响力与噪声"}
        </h2>
        <p>
          {en
            ? "Functions on the cube {−1, 1}ⁿ form a real vector space with the inner product given by the uniform expectation, and the parities are the characters:"
            : "立方体 {−1, 1}ⁿ 上的函数构成实向量空间，内积取均匀分布下的期望，奇偶函数就是特征："}
        </p>
        <MathFormula
          value={String.raw`\langle f,g\rangle=\mathbb{E}_x\big[f(x)\,g(x)\big],\qquad \chi_S(x)=\prod_{i\in S}x_i.`}
        />
        <p>
          {en
            ? "The Fourier coefficients and the expansion of f are"
            : "傅里叶系数与 f 的展开式是"}
        </p>
        <MathFormula
          value={String.raw`\hat f(S)=\langle f,\chi_S\rangle,\qquad f=\sum_{S\subseteq[n]}\hat f(S)\,\chi_S.`}
        />
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Parseval and influence"
              : "定理 · Parseval 恒等式与影响力公式"
          }
        >
          <p>
            {en
              ? "The 2ⁿ characters form an orthonormal basis, so for all f, g"
              : "2ⁿ 个特征构成标准正交基，因此对任意 f、g，"}
          </p>
          <MathFormula
            value={String.raw`\langle f,g\rangle=\sum_{S}\hat f(S)\,\hat g(S).`}
          />
          <p>
            {en ? (
              <>
                In particular Σ<sub>S</sub> f̂(<M>S</M>)² = 1 whenever f takes
                values in {"{"}−1, 1{"}"}. The influence of coordinate <M>i</M>{" "}
                is the probability that flipping it changes the output, and it
                is a sum of squares of coefficients:
              </>
            ) : (
              <>
                特别地，当 f 取值于 {"{"}−1, 1{"}"} 时 Σ<sub>S</sub> f̂(<M>S</M>
                )² = 1。第 <M>i</M>{" "}
                位的影响力是翻转它会改变输出的概率，它等于若干系数的平方和：
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\mathrm{Inf}_i(f)=\Pr_x\big[f(x)\ne f(x^{\oplus i})\big]=\sum_{S\ni i}\hat f(S)^2.`}
          />
          <p>
            {en
              ? "Summing over i gives the total influence, a weighted average of the degree:"
              : "对 i 求和得到总影响力，也就是阶数的加权平均："}
          </p>
          <MathFormula
            value={String.raw`I(f)=\sum_i \mathrm{Inf}_i(f)=\sum_S |S|\,\hat f(S)^2.`}
          />
        </Box>
        <p>
          {en ? (
            <>
              Noise is treated the same way. Let <M>y</M> be obtained from{" "}
              <M>x</M> by keeping each bit with probability (1 + ρ)/2 and
              re-randomising it otherwise, so that each pair (<M>x</M>
              <sub>i</sub>, <M>y</M>
              <sub>i</sub>) has correlation ρ. The <i>noise stability</i> of{" "}
              <M>f</M> is
            </>
          ) : (
            <>
              噪声用同样的方式处理。设 <M>y</M> 由 <M>x</M> 得到：每一位以概率
              (1 + ρ)/2 保留，否则重新随机取值，于是每对 (<M>x</M>
              <sub>i</sub>, <M>y</M>
              <sub>i</sub>) 的相关系数为 ρ。<M>f</M> 的<i>噪声稳定度</i>是
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\mathrm{Stab}_\rho(f)=\mathbb{E}\big[f(x)f(y)\big]=\sum_S \rho^{|S|}\,\hat f(S)^2.`}
        />
        <p>
          {en
            ? "Low-degree weight is exactly what survives noise. The central theorem of the subject links this spectral picture to circuits."
            : "能扛过噪声的，恰恰是低阶权重。本学科的核心定理把这幅谱的图景与电路联系了起来。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Linial–Mansour–Nisan (1989)"
              : "定理 · Linial–Mansour–Nisan（1989）"
          }
        >
          <p>
            {en
              ? "Let f be computed by an unbounded fan-in circuit of depth d and size s over AND, OR and NOT (an AC⁰ circuit). For every t,"
              : "设 f 由深度为 d、规模为 s 的无界扇入 AND、OR、NOT 电路（AC⁰ 电路）计算。则对每个 t，"}
          </p>
          <MathFormula
            value={String.raw`\sum_{|S|>t}\hat f(S)^2\ \le\ 2s\cdot 2^{-t^{1/d}/20}.`}
          />
          <p>
            {en ? (
              <>
                Hence f is ε-concentrated on degrees at most <M>t</M> = (20
                log₂(2<M>s</M>/ε))<sup>d</sup>: the weight above that degree is
                at most ε. For constant <M>d</M> and polynomial <M>s</M> this is
                polylogarithmic in <M>n</M>, and there is a learning algorithm
                for AC⁰ from uniform random examples with running time
                quasi-polynomial in <M>n</M> (the exponent is polylogarithmic).
              </>
            ) : (
              <>
                因此 f 在不超过 <M>t</M> = (20 log₂(2<M>s</M>/ε))<sup>d</sup>{" "}
                的阶上 ε-集中：高于该阶的权重至多为 ε。当 <M>d</M> 为常数、
                <M>s</M> 为多项式时，这个阶数是 <M>n</M>{" "}
                的多对数，于是有一个从均匀随机样本学习 AC⁰ 的算法，运行时间关于{" "}
                <M>n</M> 是拟多项式的（指数为多对数）。
              </>
            )}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>
          {en ? "From orthogonality to learning AC⁰" : "从正交性到学习 AC⁰"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Orthonormality of the parities gives Parseval."
              : "奇偶函数的标准正交性给出 Parseval。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Since <M>x</M>
                <sub>i</sub>² = 1, the product χ<sub>S</sub>χ<sub>T</sub> equals
                χ<sub>S△T</sub>, where △ is the symmetric difference. For{" "}
                <M>U</M> ≠ ∅ the bits are independent and uniform, so E χ
                <sub>U</sub> = Π<sub>i∈U</sub> E <M>x</M>
                <sub>i</sub> = 0; for <M>U</M> = ∅ it is 1. Hence ⟨χ
                <sub>S</sub>, χ<sub>T</sub>⟩ = 1 if <M>S</M> = <M>T</M> and 0
                otherwise. There are 2<sup>n</sup> orthonormal vectors in a
                space of dimension 2<sup>n</sup>, so they form a basis, and
                expanding both functions in it gives ⟨f, g⟩ = Σ f̂(<M>S</M>)ĝ(
                <M>S</M>). For {"{"}−1, 1{"}"}-valued f, ⟨f, f⟩ = E f² = 1.
              </>
            ) : (
              <>
                因 <M>x</M>
                <sub>i</sub>² = 1，乘积 χ<sub>S</sub>χ<sub>T</sub> 等于 χ
                <sub>S△T</sub>，其中 △ 是对称差。当 <M>U</M> ≠ ∅
                时各位独立且均匀，故 E χ<sub>U</sub> = Π<sub>i∈U</sub> E{" "}
                <M>x</M>
                <sub>i</sub> = 0；当 <M>U</M> = ∅ 时它等于 1。因此 ⟨χ
                <sub>S</sub>, χ<sub>T</sub>⟩ 在 <M>S</M> = <M>T</M> 时为
                1，否则为 0。维数为 2<sup>n</sup> 的空间里有 2<sup>n</sup>{" "}
                个标准正交向量，它们构成一组基；把两个函数都按它展开，即得 ⟨f,
                g⟩ = Σ f̂(<M>S</M>)ĝ(<M>S</M>)。对取值于 {"{"}−1, 1{"}"} 的
                f，⟨f, f⟩ = E f² = 1。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Influence is the energy of a discrete derivative."
              : "影响力是离散导数的能量。"
          }
        >
          <p>
            {en ? (
              <>
                Define <M>D</M>
                <sub>i</sub>f(<M>x</M>) = (f(<M>x</M>) − f(<M>x</M>
                <sup>⊕i</sup>))/2. The parities not containing <M>i</M> cancel
                in the difference and those containing it are doubled, so{" "}
                <M>D</M>
                <sub>i</sub>f = Σ<sub>S∋i</sub> f̂(<M>S</M>)χ<sub>S</sub>. For
                Boolean f the value <M>D</M>
                <sub>i</sub>f(<M>x</M>) is ±1 when flipping bit <M>i</M> changes
                f and 0 otherwise, so (<M>D</M>
                <sub>i</sub>f)² is the indicator of that event. Parseval applied
                to <M>D</M>
                <sub>i</sub>f gives Inf<sub>i</sub>(f) = E(<M>D</M>
                <sub>i</sub>f)² = Σ<sub>S∋i</sub> f̂(<M>S</M>)². Summing over{" "}
                <M>i</M>, each <M>S</M> is counted |<M>S</M>| times. As a check,
                parity has I = <M>n</M> and a dictator has I = 1.
              </>
            ) : (
              <>
                定义 <M>D</M>
                <sub>i</sub>f(<M>x</M>) = (f(<M>x</M>) − f(<M>x</M>
                <sup>⊕i</sup>))/2。不含 <M>i</M> 的奇偶函数在差中相互抵消，含{" "}
                <M>i</M> 的则翻倍，故 <M>D</M>
                <sub>i</sub>f = Σ<sub>S∋i</sub> f̂(<M>S</M>)χ<sub>S</sub>。对布尔
                f，翻转第 <M>i</M> 位改变 f 时 <M>D</M>
                <sub>i</sub>f(<M>x</M>) 为 ±1，否则为 0，所以 (<M>D</M>
                <sub>i</sub>f)² 正是该事件的指示函数。对 <M>D</M>
                <sub>i</sub>f 用 Parseval，得 Inf<sub>i</sub>(f) = E(<M>D</M>
                <sub>i</sub>f)² = Σ<sub>S∋i</sub> f̂(<M>S</M>)²。对 <M>i</M>{" "}
                求和时，每个 <M>S</M> 被计了 |<M>S</M>| 次。作为检验，奇偶函数的
                I =<M>n</M>，独裁函数的 I = 1。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "The low-degree algorithm: concentration implies learnability."
              : "低阶算法：谱集中蕴含可学习。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose f is ε-concentrated on degrees ≤ <M>t</M>. From random
                examples (<M>x</M>, f(<M>x</M>)) estimate each f̂(<M>S</M>) with
                |<M>S</M>| ≤ <M>t</M> by the empirical average of f(<M>x</M>)χ
                <sub>S</sub>(<M>x</M>); a Chernoff bound makes every estimate{" "}
                <M>c</M>
                <sub>S</sub> accurate enough that Σ(f̂ − <M>c</M>
                <sub>S</sub>)² ≤ ε with high probability, using a number of
                samples polynomial in <M>n</M>
                <sup>t</sup> and 1/ε (there are at most <M>n</M>
                <sup>t</sup> + 1 such sets). Let <M>g</M> = Σ <M>c</M>
                <sub>S</sub>χ<sub>S</sub> and output the hypothesis <M>h</M> =
                sign(<M>g</M>). If <M>h</M>(<M>x</M>) ≠ f(<M>x</M>) then f
                <M>g</M> ≤ 0, hence |f − <M>g</M>| ≥ 1, and so
              </>
            ) : (
              <>
                设 f 在不超过 <M>t</M> 的阶上 ε-集中。从随机样本 (<M>x</M>, f(
                <M>x</M>)) 出发，对每个满足 |<M>S</M>| ≤ <M>t</M> 的 <M>S</M>
                ，用 f(<M>x</M>)χ<sub>S</sub>(<M>x</M>) 的经验平均估计 f̂(
                <M>S</M>)；由 Chernoff 界，样本数只需是 <M>n</M>
                <sup>t</sup> 与 1/ε 的多项式（这样的集合至多 <M>n</M>
                <sup>t</sup> + 1 个），就能以高概率使每个估计值 <M>c</M>
                <sub>S</sub> 足够准确，从而 Σ(f̂ − <M>c</M>
                <sub>S</sub>)² ≤ ε。令 <M>g</M> = Σ <M>c</M>
                <sub>S</sub>χ<sub>S</sub>，输出假设 <M>h</M> = sign(<M>g</M>
                )。若 <M>h</M>(<M>x</M>) ≠ f(<M>x</M>)，则 f<M>g</M> ≤ 0，即 |f
                − <M>g</M>| ≥ 1，于是
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\Pr[h\ne f]\ \le\ \mathbb{E}\,(f-g)^2 .`}
          />
          <MathFormula
            value={String.raw`\mathbb{E}\,(f-g)^2=\sum_{|S|>t}\hat f(S)^2+\sum_{|S|\le t}\big(\hat f(S)-c_S\big)^2\ \le\ 2\varepsilon .`}
          />
          <p>
            {en
              ? "The equality is Parseval again. Together with the LMN bound, the running time is n^{O(t)} with t polylogarithmic."
              : "等式仍是 Parseval。结合 LMN 界，t 取多对数量级，运行时间为 n^{O(t)}。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Sketch of LMN: restrictions turn Fourier tails into decision trees."
              : "LMN 的证明梗概：用限制把傅里叶尾部化为决策树。"
          }
        >
          <p>
            {en ? (
              <>
                <b>Sketch.</b> Choose a random set <M>J</M> of free coordinates
                (each kept with probability <M>p</M>) and random values <M>z</M>{" "}
                for the others; write f<sub>ρ</sub> for the restricted function
                on <M>J</M>, and tail<sub>k</sub>(g) = Σ<sub>|T|&gt;k</sub> ĝ(
                <M>T</M>)². The coefficient of f<sub>ρ</sub> at <M>T</M> ⊆{" "}
                <M>J</M> is Σ<sub>U⊆J̄</sub> f̂(<M>T</M> ∪ <M>U</M>)z<sup>U</sup>;
                averaging its square over <M>z</M> kills the cross terms by
                orthogonality, which gives the exact identity
              </>
            ) : (
              <>
                <b>梗概。</b>随机取一个自由坐标集合 <M>J</M>（每个坐标以概率{" "}
                <M>p</M> 保留），其余坐标取随机值 <M>z</M>；记 f<sub>ρ</sub>{" "}
                为限制到 <M>J</M> 上的函数，并令 tail<sub>k</sub>(g) = Σ
                <sub>|T|&gt;k</sub> ĝ(<M>T</M>)²。f<sub>ρ</sub> 在 <M>T</M> ⊆{" "}
                <M>J</M> 处的系数是 Σ<sub>U⊆J̄</sub> f̂(<M>T</M> ∪ <M>U</M>)z
                <sup>U</sup>；对 <M>z</M>{" "}
                取平方的平均时交叉项由正交性消去，得到精确等式
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\mathbb{E}_\rho\,\mathrm{tail}_k(f_\rho)=\sum_S\hat f(S)^2\,\Pr_J\big[|S\cap J|>k\big].`}
          />
          <p>
            {en ? (
              <>
                If f<sub>ρ</sub> has a decision tree of depth ≤ <M>k</M> then
                its coefficients above degree <M>k</M> vanish, because a depth-
                <M>k</M> tree is a sum of leaf indicators each of degree ≤{" "}
                <M>k</M>; otherwise tail<sub>k</sub> ≤ 1. So the left side is at
                most the probability that f<sub>ρ</sub> needs depth &gt;{" "}
                <M>k</M>. On the right, a Chernoff bound shows Pr[|S ∩ J| &gt;{" "}
                <M>k</M>] ≥ ½ whenever |S| &gt; <M>t</M> with <M>pt</M> ≥ 2
                <M>k</M>. Therefore the weight above degree <M>t</M> is at most
                twice that probability. Håstad&apos;s switching lemma, applied
                layer by layer to the circuit with <M>p</M> about 1/(log{" "}
                <M>s</M>)<sup>d−1</sup>, shows that after the restriction the
                circuit collapses to a decision tree of depth <M>k</M> ≈ log{" "}
                <M>s</M> except with probability about <M>s</M>·2<sup>−k</sup>.
                Choosing the parameters carefully gives the stated bound; we
                omit that routine calculation.
              </>
            ) : (
              <>
                若 f<sub>ρ</sub> 有深度不超过 <M>k</M> 的决策树，则它在高于{" "}
                <M>k</M> 的阶上系数全为 0——深度为 <M>k</M>{" "}
                的树是叶指示函数之和，每个指示函数的次数不超过 <M>k</M>
                ；否则 tail<sub>k</sub> ≤ 1。所以左边至多是 f<sub>ρ</sub>{" "}
                需要深度 &gt; <M>k</M> 的概率。右边，由 Chernoff 界，当 |
                <M>S</M>| &gt; <M>t</M> 且 <M>pt</M> ≥ 2<M>k</M> 时 Pr[|<M>S</M>{" "}
                ∩ <M>J</M>| &gt; <M>k</M>] ≥ ½。因此高于 <M>t</M>{" "}
                阶的权重至多是该概率的两倍。Håstad 的切换引理逐层作用于电路，取{" "}
                <M>p</M> 约为 1/(log <M>s</M>)<sup>d−1</sup>
                ，可知限制之后电路坍缩为深度 <M>k</M> ≈ log <M>s</M>{" "}
                的决策树，失败概率约为 <M>s</M>·2<sup>−k</sup>
                。仔细选取参数即得所述界；这一常规计算此处从略。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "Corollary: parity needs large AC⁰ circuits."
              : "推论：奇偶函数需要很大的 AC⁰ 电路。"
          }
        >
          <p>
            {en ? (
              <>
                Parity χ<sub>[n]</sub> has all its weight 1 on degree <M>n</M>.
                Applying the LMN bound with <M>t</M> = <M>n</M> − 1 gives 1 ≤ 2
                <M>s</M>·2<sup>−(n−1)^(1/d)/20</sup>, so any depth-
                <M>d</M> circuit for parity has size at least ½·2
                <sup>(n−1)^(1/d)/20</sup>, exponential for constant <M>d</M>.
                (Håstad&apos;s direct use of the switching lemma gives the
                stronger 2<sup>Ω(n^(1/(d−1)))</sup>.)
              </>
            ) : (
              <>
                奇偶函数 χ<sub>[n]</sub> 的全部权重 1 都在 <M>n</M> 阶。取{" "}
                <M>t</M> = <M>n</M> − 1 套用 LMN 界，得 1 ≤ 2<M>s</M>·2
                <sup>−(n−1)^(1/d)/20</sup>，所以任何计算奇偶的深度 <M>d</M>{" "}
                电路规模至少为 ½·2<sup>(n−1)^(1/d)/20</sup>，对常数 <M>d</M>{" "}
                是指数级。（Håstad 直接用切换引理，得到更强的 2
                <sup>Ω(n^(1/(d−1)))</sup>。）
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
            ? "Fourier Entropy–Influence conjecture (Friedgut–Kalai 1996): is the entropy of the spectral distribution f̂(S)² at most C·I(f) for a universal constant C and every Boolean f? It would imply, among other things, a good learning algorithm for functions of low total influence, and it remains open."
            : "傅里叶熵–影响力猜想（Friedgut–Kalai 1996）：对每个布尔函数 f，谱分布 f̂(S)² 的熵是否至多为 C·I(f)，其中 C 为绝对常数？它将推出对低总影响力函数的良好学习算法，这一猜想至今未解。"}
        </li>
        <li>
          {en
            ? "Mansour's conjecture: is every DNF formula with s terms ε-concentrated on s^{O(log 1/ε)} Fourier coefficients? Mansour (1995) proved a weaker bound, and the full statement would give learning of polynomial-size DNF with queries in polynomial time."
            : "Mansour 猜想：含 s 个项的 DNF，其傅里叶谱是否 ε-集中在 s^{O(log 1/ε)} 个系数上？Mansour（1995）证明了较弱的界；完整命题将给出借助查询在多项式时间内学习多项式规模 DNF 的算法。"}
        </li>
        <li>
          {en
            ? "Learning DNF from uniform random examples alone: the best known algorithm for polynomial-size DNF runs in time n^{O(log n)} (Verbeurgt 1990), and a polynomial-time algorithm is not known. The same question for AC⁰ circuits of any constant depth is also open."
            : "仅用均匀随机样本学习 DNF：多项式规模 DNF 的已知最好算法耗时 n^{O(log n)}（Verbeurgt 1990），多项式时间算法尚未找到。对任意常数深度的 AC⁰ 电路，同一问题同样悬而未决。"}
        </li>
        <li>
          {en
            ? "Aaronson–Ambainis conjecture: does every bounded polynomial of degree d on the cube have a variable of influence at least (Var f / d)^{O(1)}? It would imply that quantum query algorithms can be simulated on most inputs by classical ones with only polynomial overhead."
            : "Aaronson–Ambainis 猜想：立方体上每个次数为 d 的有界多项式，是否都有一个影响力至少为 (Var f / d)^{O(1)} 的变量？它将推出：量子查询算法在大多数输入上可被经典算法仅以多项式代价模拟。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
