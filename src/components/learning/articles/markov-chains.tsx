"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the figures and the worked examples ───────────────

/**
 * Exact total variation distance to uniform after k riffle shuffles of n cards
 * (Bayer–Diaconis): a permutation with r rising sequences has probability
 * C(2^k + n − r, n) / 2^{kn}. The number of permutations with r rising
 * sequences is the Eulerian number A(n, r − 1); we carry it normalised by n!.
 */
function riffleTV(n: number, k: number) {
  let a = [1]; // a[j] = Pr[a uniform permutation of m cards has j descents]
  for (let m = 2; m <= n; m++) {
    a = Array.from(
      { length: m },
      (_, j) =>
        ((j + 1) * (a[j] ?? 0) + (m - j) * (j > 0 ? (a[j - 1] ?? 0) : 0)) / m,
    );
  }
  const q = 2 ** k;
  let tv = 0;
  for (let r = 1; r <= n; r++) {
    const m = q + n - r;
    let ratio = 1; // n! · C(m, n) / q^n, the probability relative to uniform
    for (let i = 0; i < n; i++) {
      if (m - i <= 0) {
        ratio = 0;
        break;
      }
      ratio *= (m - i) / q;
    }
    tv += a[r - 1] * Math.abs(ratio - 1);
  }
  return tv / 2;
}

const DECK = 52;
const riffle = Array.from({ length: 12 }, (_, i) => ({
  k: i + 1,
  tv: riffleTV(DECK, i + 1),
}));

/** Lazy walk on the n-cycle (stay with prob 1/2, step ±1 with prob 1/4 each) from vertex 0. */
function cycleWalk(n: number, T: number) {
  let v = new Array<number>(n).fill(0);
  v[0] = 1;
  const tv: number[] = [];
  for (let t = 0; t <= T; t++) {
    tv.push(v.reduce((s, x) => s + Math.abs(x - 1 / n), 0) / 2);
    const u = v;
    v = u.map(
      (x, i) => 0.5 * x + 0.25 * u[(i + 1) % n] + 0.25 * u[(i + n - 1) % n],
    );
  }
  // Eigenvalues are (1 + cos(2πj/n))/2 ≥ 0, so the second one is the absolute one.
  const lambda = (1 + Math.cos((2 * Math.PI) / n)) / 2;
  const bound = tv.map((_, t) => 0.5 * Math.sqrt(n - 1) * Math.pow(lambda, t));
  return { n, lambda, tv, bound };
}
const T_MAX = 60;
const cycles = [8, 16].map((n) => cycleWalk(n, T_MAX));

// Shared plot frame.
const X0 = 70,
  X1 = 490,
  Y0 = 250,
  Y1 = 40;

function RiffleCurve({ en }: { en: boolean }) {
  const px = (k: number) => X0 + ((X1 - X0) * (k - 1)) / 11;
  const py = (v: number) => Y0 - (Y0 - Y1) * v;
  const path = riffle
    .map(
      (p, i) => `${i ? "L" : "M"}${px(p.k).toFixed(1)},${py(p.tv).toFixed(1)}`,
    )
    .join(" ");
  const seven = riffle[6];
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
          ? "Total variation distance of a 52-card deck after k riffle shuffles"
          : "52 张牌洗 k 次后离均匀分布的全变差距离"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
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
      {riffle.map((p) => (
        <text
          key={p.k}
          x={px(p.k)}
          y={Y0 + 22}
          fontSize={13}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {p.k}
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
        d(k)
      </text>
      <path d={path} fill="none" stroke="var(--r-text)" strokeWidth={2} />
      {riffle.map((p) => (
        <circle
          key={p.k}
          cx={px(p.k)}
          cy={py(p.tv)}
          r={3}
          fill="var(--r-text)"
        />
      ))}
      <line
        x1={px(7)}
        y1={py(seven.tv)}
        x2={px(7)}
        y2={Y0}
        stroke="var(--r-gold)"
        strokeDasharray="4 4"
      />
      <circle cx={px(7)} cy={py(seven.tv)} r={5} fill="var(--r-gold)" />
      <text
        x={px(7) + 12}
        y={py(seven.tv) - 8}
        fontSize={14}
        fill="var(--r-gold)"
      >
        {`k = 7: ${seven.tv.toFixed(3)}`}
      </text>
    </svg>
  );
}

function CycleCurves({ en }: { en: boolean }) {
  const LO = -4; // log10 floor of the plot
  const px = (t: number) => X0 + ((X1 - X0) * t) / T_MAX;
  const py = (v: number) => {
    const l = Math.max(LO, Math.min(0, Math.log10(Math.max(v, 1e-12))));
    return Y0 - ((Y0 - Y1) * (l - LO)) / -LO;
  };
  const line = (ys: number[]) =>
    ys
      .map((v, t) => `${t ? "L" : "M"}${px(t).toFixed(1)},${py(v).toFixed(1)}`)
      .join(" ");
  const colours = ["var(--r-text)", "var(--r-gold)"];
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
          ? "Mixing of the lazy walk on a cycle against its spectral bound"
          : "圈上的懒惰游走：实际混合速度与谱界"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[0, 20, 40, 60].map((t) => (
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
      {[0, -1, -2, -3, -4].map((l) => (
        <g key={l}>
          <line
            x1={X0}
            y1={py(10 ** l)}
            x2={X1}
            y2={py(10 ** l)}
            stroke="var(--r-line)"
            strokeDasharray="2 5"
          />
          <text
            x={X0 - 10}
            y={py(10 ** l) + 5}
            fontSize={13}
            textAnchor="end"
            fill="var(--r-muted)"
          >
            {l === 0 ? "1" : `10^${l}`}
          </text>
        </g>
      ))}
      <text
        x={X1 + 8}
        y={Y0 + 5}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        t
      </text>
      <text
        x={X0 + 8}
        y={Y1 - 16}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        d(t)
      </text>
      {cycles.map((c, i) => (
        <g key={c.n}>
          <path
            d={line(c.bound)}
            fill="none"
            stroke={colours[i]}
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
          <path
            d={line(c.tv)}
            fill="none"
            stroke={colours[i]}
            strokeWidth={2.2}
          />
          <text
            x={X1 - 6}
            y={Y1 + 14 + 18 * i}
            fontSize={14}
            textAnchor="end"
            fill={colours[i]}
          >
            {`n = ${c.n}, λ₂ = ${c.lambda.toFixed(3)}`}
          </text>
        </g>
      ))}
    </svg>
  );
}

const article: Article = {
  kicker: [
    "经典问题 · 随机游走与采样",
    "Classic problem · Random walks & sampling",
  ],
  meta: [
    "约 22 分钟 · 前置：概率、矩阵与特征值、线性代数基础",
    "About 22 min · Needs: probability, matrices and eigenvalues, basic linear algebra",
  ],
  neighbours: ["expanders", "derandomization", "randomness", "algorithms"],
  history: [
    [
      "1906",
      "Markov 研究依赖于前一步的随机序列，证明大数定律对这类序列仍然成立。",
      "Markov studies random sequences in which each step depends on the previous one, and shows the law of large numbers still holds for them.",
    ],
    [
      "1953",
      "Metropolis 等人提出以马尔可夫链模拟平衡态分布的算法，后经 Hastings（1970）推广。",
      "Metropolis and coauthors propose simulating equilibrium distributions by a Markov chain; Hastings generalises it in 1970.",
    ],
    [
      "1981",
      "Diaconis 与 Shahshahani 用群表示论证明：随机换位洗牌约需 (1/2) n log n 步。",
      "Diaconis and Shahshahani use representation theory to show that random transpositions need about (1/2) n log n steps.",
    ],
    [
      "1989",
      "Sinclair 与 Jerrum 用导电率（Cheeger 常数）界定混合时间，并把近似计数归结为快速混合的采样。",
      "Sinclair and Jerrum bound mixing times by conductance (the Cheeger constant) and reduce approximate counting to rapidly mixing sampling.",
    ],
    [
      "1992",
      "Bayer 与 Diaconis 精确算出鸽尾洗牌的分布：52 张牌洗 7 次已接近均匀。",
      "Bayer and Diaconis compute the riffle-shuffle distribution exactly: seven shuffles bring a 52-card deck close to uniform.",
    ],
    [
      "1996",
      "Propp 与 Wilson 提出“从过去耦合”，可以从精确的平稳分布采样。",
      "Propp and Wilson introduce coupling from the past, which samples exactly from the stationary distribution.",
    ],
    [
      "2004",
      "Jerrum、Sinclair 与 Vigoda 给出非负矩阵积和式的多项式时间近似方案。",
      "Jerrum, Sinclair and Vigoda give a polynomial-time approximation scheme for the permanent of a non-negative matrix.",
    ],
  ],
  papers: [
    [
      "1989",
      "A. Sinclair, M. Jerrum. Approximate counting, uniform generation and rapidly mixing Markov chains. Information and Computation 82(1).",
    ],
    [
      "1992",
      "D. Bayer, P. Diaconis. Trailing the dovetail shuffle to its lair. Annals of Applied Probability 2(2).",
    ],
    [
      "2004",
      "M. Jerrum, A. Sinclair, E. Vigoda. A polynomial-time approximation algorithm for the permanent of a matrix with nonnegative entries. Journal of the ACM 51(4).",
    ],
    [
      "2009",
      "D. A. Levin, Y. Peres, E. L. Wilmer. Markov Chains and Mixing Times. American Mathematical Society, 2009.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A random walk forgets where it started, but how quickly? A deck of cards
        shuffled again and again drifts toward a uniformly random order: how
        many shuffles does it take before it is, for all practical purposes,
        there?
      </>
    ) : (
      <>
        随机游走终会忘记自己从哪里出发，可它要多久才忘得干净？一副牌洗了又洗，顺序渐渐趋于均匀随机：到底要洗几次，才能算洗匀了？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "Forgetting the starting point" : "把出发点忘掉"}</h2>
        <p>
          {en ? (
            <>
              A <b>Markov chain</b> is a process that moves between states,
              where the next state depends only on the current one. Shuffling is
              the model example: the new order of the deck depends on the old
              one and on fresh coin flips, and on nothing else.
            </>
          ) : (
            <>
              <b>马尔可夫链</b>
              是在若干状态之间移动的过程，下一个状态只依赖当前状态。洗牌是最典型的例子：新的牌序只取决于旧牌序和新抛的硬币，别无其他。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Start with a brand-new deck and shuffle once. The result is still
              very predictable: the cards are in two interleaved runs of the
              original order. After a few more shuffles that structure blurs,
              and eventually the order of the deck says nothing about where it
              began. The distribution it settles into is the chain&apos;s{" "}
              <b>stationary distribution</b>: once reached, one more shuffle
              leaves it unchanged. The question is how long the settling takes.
            </>
          ) : (
            <>
              从一副崭新的牌开始，洗一次。结果依然很好预测：它只是原牌序的两段交错。再洗几次，这种结构逐渐模糊，最终牌序不再透露它从哪里开始。它最终稳定到的分布叫
              <b>平稳分布</b>
              ：一旦到达，再洗一次也不会改变。问题在于，稳定下来要花多久。
            </>
          )}
        </p>
        <p>
          {en
            ? "Two pictures help. A chain on a long thin path mixes slowly, because probability has to crawl from one end to the other; a chain on a well-connected graph (an expander) mixes in a handful of steps, because every region is a few hops from everywhere. The spectral gap of the transition matrix measures exactly this connectivity, and it turns the vague word forgetting into a number."
            : "有两幅图景可以帮助理解。长而细的路径上的链混合得很慢，因为概率必须从一头爬到另一头；连通性良好的图（扩张图）上的链几步就能混合，因为任何地方离其他地方都只有几跳。转移矩阵的谱隙恰好度量这种连通性，把“忘记”这个模糊的词变成了一个数。"}
        </p>
        <p>
          {en
            ? "The payoff is algorithmic. If a chain whose stationary distribution is the object we want (a uniformly random colouring, matching or lattice point) mixes in polynomial time, then running it gives an efficient sampler, and sampling in turn gives approximate counting."
            : "它的回报是算法性的。如果一条链的平稳分布正是我们想要的对象（均匀随机的着色、匹配或格点），并且在多项式时间内混合，那么直接运行这条链就得到高效的采样器，而采样又给出近似计数。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "A two-state chain, a deck of cards, and a cycle"
            : "两个状态的链、一副牌，以及一个圈"}
        </h2>
        <p>
          {en ? (
            <>
              Take two states with transition matrix <M>P</M> = [[0.8, 0.2],
              [0.3, 0.7]]. Balance requires <M>π</M>(1)·0.2 = <M>π</M>(2)·0.3,
              so <M>π</M> = (0.6, 0.4). The eigenvalues of <M>P</M> are 1 and
              0.8 + 0.7 − 1 = 0.5. Starting in state 1, the probability of being
              in state 1 after <M>t</M> steps is exactly 0.6 + 0.4·0.5
              <sup>t</sup>, so the distance to stationarity is 0.4·0.5
              <sup>t</sup>: it halves at every step, and the rate is the second
              eigenvalue.
            </>
          ) : (
            <>
              取两个状态，转移矩阵 <M>P</M> = [[0.8, 0.2], [0.3,
              0.7]]。细致平衡要求 <M>π</M>(1)·0.2 = <M>π</M>(2)·0.3，故 <M>π</M>{" "}
              = (0.6, 0.4)。<M>P</M> 的特征值是 1 和 0.8 + 0.7 − 1 = 0.5。从状态
              1 出发， <M>t</M> 步后仍在状态 1 的概率恰为 0.6 + 0.4·0.5
              <sup>t</sup>
              ，所以离平稳分布的距离是 0.4·0.5<sup>t</sup>
              ：每一步减半，衰减率就是第二特征值。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Now the deck. A riffle shuffle cuts the deck binomially and
              interleaves the two packets at random. Bayer and Diaconis proved
              that after <M>k</M> shuffles, a permutation made of <M>r</M>{" "}
              rising sequences has probability C(2<sup>k</sup> + <M>n</M> −{" "}
              <M>r</M>, <M>n</M>)/2<sup>kn</sup>. Summing the gap to 1/<M>n</M>!
              over all permutations gives the exact total variation distance.
              For <M>n</M> = {DECK} it is, for <M>k</M> = 1, …, 10:{" "}
              {riffle
                .slice(0, 10)
                .map((p) => p.tv.toFixed(3))
                .join(", ")}
              . Nothing happens until about 5 shuffles, then the distance
              collapses within a few more: the deck does not mix gradually but
              falls off a cliff, a phenomenon called <b>cutoff</b>. Seven
              shuffles leave a distance of {riffle[6].tv.toFixed(3)}, which is
              the origin of the famous rule of thumb.
            </>
          ) : (
            <>
              再看牌。鸽尾洗牌先把牌按二项分布切成两叠，再随机交错。Bayer 与
              Diaconis 证明：洗 <M>k</M> 次后，由 <M>r</M>{" "}
              个上升序列构成的排列，概率为 C(2<sup>k</sup> + <M>n</M> − <M>r</M>
              , <M>n</M>)/2<sup>kn</sup>。对所有排列求它与 1/<M>n</M>!
              之差，即得精确的全变差距离。对 <M>n</M> = {DECK}，<M>k</M> = 1, …,
              10 时依次为：
              {riffle
                .slice(0, 10)
                .map((p) => p.tv.toFixed(3))
                .join("、")}
              。前 5
              次几乎毫无进展，随后几次距离骤降：牌不是渐渐洗匀，而是像落下悬崖，这种现象叫做
              <b>截断现象</b>
              （cutoff）。洗 7 次时距离为 {riffle[6].tv.toFixed(3)}
              ，这就是那条著名经验法则的来源。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Exact total variation distance d(k) to the uniform order for a 52-card deck after k riffle shuffles. The distance stays near 1, then collapses between four and ten shuffles; the gold point is the classical seven."
              : "52 张牌洗 k 次鸽尾洗牌后，离均匀牌序的精确全变差距离 d(k)。距离长期停在 1 附近，在 4 到 10 次之间骤降；金色点是经典的 7 次。"
          }
        >
          <RiffleCurve en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              Finally, a walk on a cycle with <M>n</M> vertices that stays put
              with probability ½ and steps to each neighbour with probability ¼.
              Its eigenvalues are (1 + cos(2π<M>j</M>/<M>n</M>))/2, so the
              second one is λ₂ = (1 + cos(2π/<M>n</M>))/2 ≈ 1 − π²/<M>n</M>²:
              the gap is of order 1/<M>n</M>², and the walk needs about <M>n</M>
              ² steps to mix, the time for a random walk to cover distance{" "}
              <M>n</M>. Figure 2 compares the true distance from vertex 0
              (solid) with the spectral bound proved below (dashed), for{" "}
              <M>n</M> = 8 and 16.
            </>
          ) : (
            <>
              最后是 <M>n</M> 个顶点的圈上的游走：以 ½
              的概率原地不动，向每个邻居走的概率各为 ¼。它的特征值是 (1 + cos(2π
              <M>j</M>/<M>n</M>))/2，故第二特征值 λ₂ = (1 + cos(2π/<M>n</M>))/2
              ≈ 1 − π²/<M>n</M>²：谱隙的量级是 1/<M>n</M>²，游走大约需要{" "}
              <M>n</M>² 步才能混合，恰好是随机游走走出距离 <M>n</M>{" "}
              所需的时间。图 2 对比了从顶点 0
              出发的真实距离（实线）和下面要证明的谱界（虚线），取 <M>n</M> = 8
              与 16。
            </>
          )}
        </p>
        <Figure
          n={2}
          caption={
            en
              ? "Total variation distance of the lazy walk on the n-cycle, on a logarithmic scale. The curves are straight lines of slope log λ₂ in the long run; the dashed lines are the bound ½ λ₂ᵗ √(n − 1)."
              : "n-圈上懒惰游走的全变差距离，纵轴取对数。长时间后曲线是斜率为 log λ₂ 的直线；虚线是谱界 ½ λ₂ᵗ √(n − 1)。"
          }
        >
          <CycleCurves en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Mixing time and the spectral gap" : "混合时间与谱隙"}</h2>
        <p>
          {en ? (
            <>
              A chain on a finite state space Ω is a stochastic matrix <M>P</M>;{" "}
              <M>P</M>
              <sup>t</sup>(<M>x</M>, ·) is the law after <M>t</M> steps from{" "}
              <M>x</M>. A distribution <M>π</M> is <i>stationary</i> if{" "}
              <M>πP</M> = <M>π</M>. The chain is <i>reversible</i> if <M>π</M>(
              <M>x</M>)<M>P</M>(<M>x</M>, <M>y</M>) = <M>π</M>(<M>y</M>)<M>P</M>
              (<M>y</M>, <M>x</M>) for all <M>x</M>, <M>y</M>. If it is also{" "}
              <i>irreducible</i> and <i>aperiodic</i>, then <M>π</M> is unique
              and <M>P</M>
              <sup>t</sup>(<M>x</M>, ·) → <M>π</M> for every start <M>x</M>.
              Distance is measured in total variation:
            </>
          ) : (
            <>
              有限状态空间 Ω 上的链就是一个随机矩阵 <M>P</M>；<M>P</M>
              <sup>t</sup>(<M>x</M>, ·) 是从 <M>x</M> 出发 <M>t</M>{" "}
              步后的分布。若 <M>πP</M> = <M>π</M>， 称分布 <M>π</M> 为
              <i>平稳</i>分布。若对所有 <M>x</M>, <M>y</M> 有 <M>π</M>(<M>x</M>)
              <M>P</M>(<M>x</M>, <M>y</M>) = <M>π</M>(<M>y</M>)<M>P</M>(<M>y</M>
              , <M>x</M>
              )，称链是<i>可逆</i>的。若它同时<i>不可约</i>且<i>非周期</i>，则{" "}
              <M>π</M> 唯一，并且从任何出发点 <M>x</M> 都有 <M>P</M>
              <sup>t</sup>(<M>x</M>, ·) → <M>π</M>。距离用全变差度量：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`d(t) = \max_{x}\ \big\| P^t(x,\cdot) - \pi \big\|_{\mathrm{TV}}, \qquad \| \mu - \nu \|_{\mathrm{TV}} = \tfrac12 \sum_{y} |\mu(y) - \nu(y)|,`}
        />
        <MathFormula
          value={String.raw`t_{\mathrm{mix}}(\varepsilon) = \min\{\, t : d(t) \le \varepsilon \,\}.`}
        />
        <p>
          {en ? (
            <>
              A reversible <M>P</M> is self-adjoint with respect to the inner
              product ⟨<M>f</M>, <M>g</M>⟩<sub>π</sub> = Σ <M>π</M>(<M>x</M>)
              <M>f</M>(<M>x</M>)<M>g</M>(<M>x</M>), so it has real eigenvalues 1
              = λ₁ &gt; λ₂ ≥ … ≥ λ<sub>N</sub> ≥ −1. Write λ* = max(|λ₂|, |λ
              <sub>N</sub>|), the <i>absolute spectral gap</i> γ* = 1 − λ*, and
              the <i>relaxation time</i> <M>t</M>
              <sub>rel</sub> = 1/γ*. (A lazy chain, which stays put with
              probability ½, has no negative eigenvalues, so γ* is just 1 − λ₂.)
            </>
          ) : (
            <>
              可逆的 <M>P</M> 关于内积 ⟨<M>f</M>, <M>g</M>⟩<sub>π</sub> = Σ{" "}
              <M>π</M>(<M>x</M>)<M>f</M>(<M>x</M>)<M>g</M>(<M>x</M>)
              是自伴的，因此特征值都是实数：1 = λ₁ &gt; λ₂ ≥ … ≥ λ<sub>N</sub> ≥
              −1。记 λ* = max(|λ₂|, |λ<sub>N</sub>|)，称 γ* = 1 − λ* 为
              <i>绝对谱隙</i>，<M>t</M>
              <sub>rel</sub> = 1/γ* 为<i>松弛时间</i>。（每步以 ½
              概率原地不动的懒惰链没有负特征值，此时 γ* 就是 1 − λ₂。）
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Mixing time versus spectral gap"
              : "定理 · 混合时间与谱隙"
          }
        >
          <p>
            {en
              ? "Let P be reversible, irreducible and aperiodic with stationary distribution π, and let π_min = min π(x). For every 0 < ε < 1/2:"
              : "设 P 可逆、不可约、非周期，平稳分布为 π，记 π_min = min π(x)。对任意 0 < ε < 1/2："}
          </p>
          <MathFormula
            value={String.raw`(t_{\mathrm{rel}} - 1)\,\ln\frac{1}{2\varepsilon} \;\le\; t_{\mathrm{mix}}(\varepsilon) \;\le\; t_{\mathrm{rel}}\,\ln\frac{1}{\varepsilon\,\pi_{\min}}.`}
          />
          <p>
            {en
              ? "More precisely, d(t) is at most one half of the absolute gap's t-th power times the square root of 1/π_min − 1:"
              : "更精确地，d(t) 不超过绝对谱隙对应的 λ* 的 t 次幂乘以 √(1/π_min − 1) 的一半："}
          </p>
          <MathFormula
            value={String.raw`d(t) \;\le\; \tfrac12\,(\lambda_*)^{t}\,\sqrt{\frac{1}{\pi_{\min}} - 1}.`}
          />
        </Box>
        <p>
          {en
            ? "The mixing time is therefore pinned between two multiples of the relaxation time, up to the logarithm of the number of states: a few eigenvalues decide how long the walk takes to forget. The logarithm of 1/π_min is the price of a worst case over starting points and is typically only linear in the size of the input, since the state space is exponentially large."
            : "于是混合时间被夹在松弛时间的两个倍数之间，只差状态数的对数：几个特征值就决定了游走要多久才忘掉出发点。对数项 ln(1/π_min) 是最坏出发点的代价；因为状态空间一般是指数大的，这一项通常只是输入规模的线性函数。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Expanding in eigenfunctions" : "按特征函数展开"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Reversibility gives an orthonormal eigenbasis."
              : "可逆性给出一组正交归一的特征基。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Reversibility says exactly that ⟨<M>Pf</M>, <M>g</M>⟩
                <sub>π</sub> = ⟨<M>f</M>, <M>Pg</M>⟩<sub>π</sub>. By the
                spectral theorem there are real functions <M>f</M>₁ ≡ 1,{" "}
                <M>f</M>₂, …, <M>f</M>
                <sub>N</sub>, orthonormal in ⟨·,·⟩<sub>π</sub>, with <M>Pf</M>
                <sub>j</sub> = λ<sub>j</sub>
                <M>f</M>
                <sub>j</sub>.
              </>
            ) : (
              <>
                可逆性恰好说明 ⟨<M>Pf</M>, <M>g</M>⟩<sub>π</sub> = ⟨<M>f</M>,{" "}
                <M>Pg</M>⟩<sub>π</sub>。由谱定理，存在实函数 <M>f</M>₁ ≡ 1,{" "}
                <M>f</M>₂, …, <M>f</M>
                <sub>N</sub>，在 ⟨·,·⟩<sub>π</sub> 下正交归一，且 <M>Pf</M>
                <sub>j</sub> = λ<sub>j</sub>
                <M>f</M>
                <sub>j</sub>。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Write the t-step kernel as a sum over eigenvalues."
              : "把 t 步转移核写成对特征值的求和。"
          }
        >
          <p>
            {en
              ? "Expanding the indicator of y in the basis and applying P^t gives, for all x and y,"
              : "把 y 的示性函数在这组基下展开，再作用 P^t，得到对所有 x、y："}
          </p>
          <MathFormula
            value={String.raw`\frac{P^t(x,y)}{\pi(y)} \;=\; \sum_{j=1}^{N} \lambda_j^{\,t}\, f_j(x)\, f_j(y).`}
          />
          <p>
            {en ? (
              <>
                Take <M>t</M> = 0 and <M>y</M> = <M>x</M>: 1/<M>π</M>(<M>x</M>)
                = Σ<sub>j</sub> <M>f</M>
                <sub>j</sub>(<M>x</M>)². Since <M>f</M>₁ ≡ 1 contributes 1, the
                remaining terms satisfy Σ<sub>j≥2</sub> <M>f</M>
                <sub>j</sub>(<M>x</M>)² = 1/<M>π</M>(<M>x</M>) − 1.
              </>
            ) : (
              <>
                取 <M>t</M> = 0、<M>y</M> = <M>x</M>：1/<M>π</M>(<M>x</M>) = Σ
                <sub>j</sub> <M>f</M>
                <sub>j</sub>(<M>x</M>)²。<M>f</M>₁ ≡ 1 贡献 1，其余项满足 Σ
                <sub>j≥2</sub> <M>f</M>
                <sub>j</sub>(<M>x</M>)² = 1/<M>π</M>(<M>x</M>) − 1。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Total variation is at most half an L² norm (Cauchy–Schwarz)."
              : "全变差不超过 L² 范数的一半（Cauchy–Schwarz）。"
          }
        >
          <MathFormula
            value={String.raw`\big\|P^t(x,\cdot)-\pi\big\|_{\mathrm{TV}} = \tfrac12\sum_y \pi(y)\Big|\frac{P^t(x,y)}{\pi(y)}-1\Big| \;\le\; \tfrac12\Big(\sum_y \pi(y)\Big(\frac{P^t(x,y)}{\pi(y)}-1\Big)^{2}\Big)^{1/2}.`}
          />
          <p>
            {en
              ? "By step 2 and orthonormality, the squared norm on the right is Σ_{j≥2} λ_j^{2t} f_j(x)², because the j = 1 term cancels the −1."
              : "由第二步和正交性，右边的平方范数等于 Σ_{j≥2} λ_j^{2t} f_j(x)²，因为 j = 1 一项恰好抵消了 −1。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en ? "Upper bound: only λ* survives." : "上界：只剩 λ* 起作用。"
          }
        >
          <p>
            {en ? (
              <>
                Bounding |λ<sub>j</sub>| ≤ λ* for <M>j</M> ≥ 2 and using step 2,
                Σ<sub>j≥2</sub> λ<sub>j</sub>
                <sup>2t</sup> <M>f</M>
                <sub>j</sub>(<M>x</M>)² ≤ λ*<sup>2t</sup>(1/<M>π</M>(<M>x</M>) −
                1). Taking the square root, then the maximum over <M>x</M>,
                gives the displayed bound <M>d</M>(<M>t</M>) ≤ ½ λ*<sup>t</sup>
                √(1/π<sub>min</sub> − 1). Now λ*<sup>t</sup> ≤ e<sup>−γ*t</sup>.
                At <M>t</M> = <M>t</M>
                <sub>rel</sub> ln(1/(ε π<sub>min</sub>)) the bound is at most ½
                ε √π<sub>min</sub> ≤ ε, which is the right-hand inequality.
              </>
            ) : (
              <>
                对 <M>j</M> ≥ 2 用 |λ<sub>j</sub>| ≤ λ*，再用第二步，得 Σ
                <sub>j≥2</sub> λ<sub>j</sub>
                <sup>2t</sup> <M>f</M>
                <sub>j</sub>(<M>x</M>)² ≤ λ*<sup>2t</sup>(1/<M>π</M>(<M>x</M>) −
                1)。开方后对 <M>x</M> 取最大，就得到定理中的界 <M>d</M>(<M>t</M>
                ) ≤ ½ λ*<sup>t</sup>
                √(1/π<sub>min</sub> − 1)。又 λ*<sup>t</sup> ≤ e<sup>−γ*t</sup>
                。取 <M>t</M> = <M>t</M>
                <sub>rel</sub> ln(1/(ε π<sub>min</sub>))，右边至多为 ½ ε √π
                <sub>min</sub> ≤ ε，即右侧不等式。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "Lower bound: an eigenfunction cannot be forgotten faster than its eigenvalue."
              : "下界：特征函数忘得不会比它的特征值更快。"
          }
        >
          <p>
            {en ? (
              <>
                Let <M>f</M> be an eigenfunction with eigenvalue λ, |λ| = λ*, so
                that Σ <M>π</M>
                <M>f</M> = 0, and pick <M>x</M> with |<M>f</M>(<M>x</M>)| = ‖
                <M>f</M>‖<sub>∞</sub>. Then
              </>
            ) : (
              <>
                设 <M>f</M> 是特征值 λ 的特征函数，|λ| = λ*，因而 Σ <M>π</M>
                <M>f</M> = 0；再取 <M>x</M> 使 |<M>f</M>(<M>x</M>)| = ‖<M>f</M>‖
                <sub>∞</sub>。则
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\lambda_*^{\,t}\,\|f\|_\infty = |P^t f(x)| = \Big|\sum_y \big(P^t(x,y)-\pi(y)\big) f(y)\Big| \;\le\; 2\,d(t)\,\|f\|_\infty .`}
          />
          <p>
            {en ? (
              <>
                So λ*<sup>t</sup> ≤ 2<M>d</M>(<M>t</M>); at <M>t</M> = <M>t</M>
                <sub>mix</sub>(ε) this gives λ*<sup>t</sup> ≤ 2ε. Since ln(1/λ*)
                ≤ (1 − λ*)/λ* = 1/(<M>t</M>
                <sub>rel</sub> − 1), we get <M>t</M>
                <sub>mix</sub>(ε) ≥ (<M>t</M>
                <sub>rel</sub> − 1) ln(1/(2ε)).
              </>
            ) : (
              <>
                于是 λ*<sup>t</sup> ≤ 2<M>d</M>(<M>t</M>)；在 <M>t</M> ={" "}
                <M>t</M>
                <sub>mix</sub>(ε) 处得 λ*<sup>t</sup> ≤ 2ε。又 ln(1/λ*) ≤ (1 −
                λ*)/λ* = 1/(
                <M>t</M>
                <sub>rel</sub> − 1)，所以 <M>t</M>
                <sub>mix</sub>(ε) ≥ (<M>t</M>
                <sub>rel</sub> − 1) ln(1/(2ε))。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "6" : "六"}
          idea={en ? "Check against the cycle." : "用圈来核对。"}
        >
          <p>
            {en ? (
              <>
                For the lazy walk on the <M>n</M>-cycle, π is uniform, so π
                <sub>min</sub> = 1/<M>n</M> and λ₂ = (1 + cos(2π/<M>n</M>))/2.
                The theorem gives <M>d</M>(<M>t</M>) ≤ ½ λ₂<sup>t</sup> √(
                <M>n</M> − 1), the dashed curves of Figure 2. The true distance
                is smaller at first and runs parallel to the bound afterwards,
                as predicted by the lower-bound argument. Solving the inequality
                gives <M>t</M>
                <sub>mix</sub>(¼) = O(<M>n</M>² log <M>n</M>); the log is an
                artifact of the worst-case start, and the true answer is Θ(
                <M>n</M>²).
              </>
            ) : (
              <>
                对 <M>n</M>-圈上的懒惰游走，π 是均匀分布，π<sub>min</sub> = 1/
                <M>n</M>，λ₂ = (1 + cos(2π/<M>n</M>))/2。定理给出 <M>d</M>(
                <M>t</M>) ≤ ½ λ₂<sup>t</sup> √(
                <M>n</M> − 1)，即图 2
                中的虚线。真实距离起初更小，之后与谱界平行，正如下界论证所预言。解此不等式得{" "}
                <M>t</M>
                <sub>mix</sub>(¼) = O(<M>n</M>² log <M>n</M>)；多出的 log
                来自对最坏出发点的粗估，真实答案是 Θ(<M>n</M>²)。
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
            ? "Sampling proper q-colourings of a graph with maximum degree Δ: Glauber dynamics is conjectured to mix rapidly once q ≥ Δ + 2, but the best proven range, q above roughly 11Δ/6 (Vigoda 2000), has been lowered only by a tiny constant since."
            : "对最大度为 Δ 的图采样合法的 q-着色：猜想只要 q ≥ Δ + 2，Glauber 动力学就快速混合；但已证明的最好范围仍是 q 大于约 11Δ/6（Vigoda 2000），此后只被降低了极小的常数。"}
        </li>
        <li>
          {en
            ? "Cutoff: for which reversible chains does the distance drop abruptly, as for riffle shuffles? Peres conjectured that cutoff holds whenever the mixing time is much larger than the relaxation time. This is known for birth-and-death chains (Ding–Lubetzky–Peres 2010) but is open for many natural families, such as random walks on transitive graphs."
            : "截断现象：哪些可逆链的距离会像鸽尾洗牌那样骤降？Peres 猜想：只要混合时间远大于松弛时间，就出现截断。生灭链上已被证明（Ding–Lubetzky–Peres 2010），但对许多自然的链族，例如传递图上的随机游走，仍然未知。"}
        </li>
        <li>
          {en
            ? "Kannan–Lovász–Simonovits conjecture: the Cheeger constant of an isotropic log-concave density in dimension d is bounded below by a universal constant. It governs the mixing of random walks in convex bodies, which drive volume computation. The best known lower bound degrades only like 1/√(log d) (Klartag 2023), but the constant bound remains open."
            : "Kannan–Lovász–Simonovits 猜想：d 维各向同性对数凹密度的 Cheeger 常数有与维数无关的正下界。它支配凸体内随机游走的混合，进而决定体积计算的效率。已知最好的下界只按 1/√(log d) 衰减（Klartag 2023），常数下界仍未证明。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
