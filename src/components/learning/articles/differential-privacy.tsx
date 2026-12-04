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

/** Density of the Laplace distribution centred at c with scale b = 1/ε. */
const laplace = (x: number, c: number, eps: number) =>
  (eps / 2) * Math.exp(-eps * Math.abs(x - c));

const EPS = 1;
const COUNT_A = 100; // true count in database D
const COUNT_B = 101; // true count in a neighbouring database D′
const X_LO = 95,
  X_HI = 106;
const ratioRight = Math.exp(EPS); // density ratio for outputs ≥ 101
const ratioLeft = Math.exp(-EPS); // density ratio for outputs ≤ 100

// Randomized response with a fair coin: truth w.p. 3/4 on each answer.
const RR_P_SAME = 3 / 4;
const RR_EPS = Math.log(RR_P_SAME / (1 - RR_P_SAME)); // ln 3
const RR_N = 1000;
const RR_TRUE = 0.3;
const rrQ = 1 / 4 + RR_TRUE / 2; // Pr[an answer is "yes"]
const rrSdFraction = 2 * Math.sqrt((rrQ * (1 - rrQ)) / RR_N);
const rrSdCount = RR_N * rrSdFraction;

// Composition of k queries, each ε₀-private.
const EPS0 = 0.01;
const DELTA_PRIME = 1e-6;
const basicEps = (k: number) => k * EPS0;
const advancedEps = (k: number) =>
  EPS0 * Math.sqrt(2 * k * Math.log(1 / DELTA_PRIME)) +
  k * EPS0 * (Math.exp(EPS0) - 1);
const K_EXAMPLE = 1000;
let crossover = 1;
while (advancedEps(crossover) >= basicEps(crossover)) crossover++;

// Plot frame shared by both figures.
const X0 = 70,
  X1 = 490,
  Y0 = 250,
  Y1 = 40;

function LaplacePair({ en }: { en: boolean }) {
  const px = (x: number) => X0 + ((X1 - X0) * (x - X_LO)) / (X_HI - X_LO);
  const py = (v: number) => Y0 - (Y0 - Y1) * (v / 0.55);
  const xs = Array.from(
    { length: 221 },
    (_, i) => X_LO + (i * (X_HI - X_LO)) / 220,
  );
  const path = (c: number) =>
    xs
      .map(
        (x, i) =>
          `${i ? "L" : "M"}${px(x).toFixed(1)},${py(laplace(x, c, EPS)).toFixed(1)}`,
      )
      .join(" ");
  const probe = 103.5;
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
          ? "Laplace noise around two neighbouring counts"
          : "两个相邻计数值周围的 Laplace 噪声分布"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[96, 98, 100, 102, 104, 106].map((x) => (
        <text
          key={x}
          x={px(x)}
          y={Y0 + 22}
          fontSize={14}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {x}
        </text>
      ))}
      <text
        x={X1 + 8}
        y={Y0 + 5}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        z
      </text>
      <text
        x={X0 + 8}
        y={Y1 - 16}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        {en ? "output density" : "输出密度"}
      </text>
      <path
        d={path(COUNT_A)}
        fill="none"
        stroke="var(--r-text)"
        strokeWidth={2}
      />
      <path
        d={path(COUNT_B)}
        fill="none"
        stroke="var(--r-gold)"
        strokeWidth={2}
      />
      <line
        x1={px(probe)}
        y1={py(laplace(probe, COUNT_B, EPS))}
        x2={px(probe)}
        y2={Y0}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <circle
        cx={px(probe)}
        cy={py(laplace(probe, COUNT_A, EPS))}
        r={4}
        fill="var(--r-text)"
      />
      <circle
        cx={px(probe)}
        cy={py(laplace(probe, COUNT_B, EPS))}
        r={4}
        fill="var(--r-gold)"
      />
      <text
        x={px(probe) + 10}
        y={py(laplace(probe, COUNT_B, EPS)) - 16}
        fontSize={14}
        fill="var(--r-text)"
      >
        {`${(laplace(probe, COUNT_B, EPS) / laplace(probe, COUNT_A, EPS)).toFixed(3)} = e^ε`}
      </text>
      <text x={X0 + 10} y={Y1 + 10} fontSize={14} fill="var(--r-text)">
        {en ? `count ${COUNT_A}` : `计数 ${COUNT_A}`}
      </text>
      <text x={X0 + 10} y={Y1 + 28} fontSize={14} fill="var(--r-gold)">
        {en ? `count ${COUNT_B}` : `计数 ${COUNT_B}`}
      </text>
    </svg>
  );
}

function CompositionCurves({ en }: { en: boolean }) {
  const K_MAX = 2000;
  const E_MAX = basicEps(K_MAX);
  const px = (k: number) => X0 + ((X1 - X0) * k) / K_MAX;
  const py = (v: number) => Y0 - ((Y0 - Y1) * v) / E_MAX;
  const ks = Array.from({ length: 101 }, (_, i) => (i * K_MAX) / 100);
  const line = (f: (k: number) => number) =>
    ks
      .map(
        (k, i) => `${i ? "L" : "M"}${px(k).toFixed(1)},${py(f(k)).toFixed(1)}`,
      )
      .join(" ");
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
          ? "Total privacy loss of k queries: basic versus advanced composition"
          : "k 次查询的总隐私损失：基本组合与高级组合"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[0, 500, 1000, 1500, 2000].map((k) => (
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
      {[0, 10, 20].map((v) => (
        <text
          key={v}
          x={X0 - 10}
          y={py(v) + 5}
          fontSize={14}
          textAnchor="end"
          fill="var(--r-muted)"
        >
          {v}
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
        ε
      </text>
      <path
        d={line(basicEps)}
        fill="none"
        stroke="var(--r-text)"
        strokeWidth={2}
      />
      <path
        d={line(advancedEps)}
        fill="none"
        stroke="var(--r-gold)"
        strokeWidth={2}
      />
      <text
        x={px(1050)}
        y={py(basicEps(1050)) - 10}
        fontSize={14}
        fill="var(--r-text)"
      >
        {en ? "basic: kε₀" : "基本组合：kε₀"}
      </text>
      <text
        x={px(1050)}
        y={py(advancedEps(1050)) - 10}
        fontSize={14}
        fill="var(--r-gold)"
      >
        {en ? "advanced: ~ε₀√k" : "高级组合：约 ε₀√k"}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: [
    "经典问题 · 隐私与数据分析",
    "Classic problem · Privacy & data analysis",
  ],
  meta: [
    "约 22 分钟 · 前置：概率密度、期望、指数函数",
    "About 22 min · Needs: probability densities, expectation, the exponential function",
  ],
  neighbours: ["pac-learning", "entropy", "cryptography", "randomness"],
  history: [
    [
      "1965",
      "Warner 提出随机应答：受访者按硬币结果有时说假话，调查者仍能估计敏感问题的比例。",
      "Warner proposes randomized response: respondents sometimes lie according to a coin, yet the surveyor can still estimate the rate of a sensitive attribute.",
    ],
    [
      "2003",
      "Dinur 与 Nissim 证明：若对太多统计查询都给出足够准确的回答，就能重构出整个数据库。",
      "Dinur and Nissim show that answering too many statistical queries too accurately lets an attacker reconstruct the database.",
    ],
    [
      "2006",
      "Dwork、McSherry、Nissim 与 Smith 提出差分隐私的定义和 Laplace 机制。",
      "Dwork, McSherry, Nissim and Smith introduce the definition of differential privacy and the Laplace mechanism.",
    ],
    [
      "2007",
      "McSherry 与 Talwar 提出指数机制，把差分隐私用于任意离散的选择问题。",
      "McSherry and Talwar introduce the exponential mechanism, extending differential privacy to arbitrary discrete selection problems.",
    ],
    [
      "2010",
      "Dwork、Rothblum 与 Vadhan 证明高级组合定理：k 次查询的隐私损失约按 √k 而不是 k 增长。",
      "Dwork, Rothblum and Vadhan prove the advanced composition theorem: the privacy loss of k queries grows like √k rather than k.",
    ],
    [
      "2016",
      "Abadi 等人把噪声梯度下降（DP-SGD）与记账方法结合，训练有隐私保证的深度网络。",
      "Abadi and coauthors combine noisy gradient descent (DP-SGD) with privacy accounting to train deep networks with privacy guarantees.",
    ],
    [
      "2020",
      "美国人口普查局在 2020 年普查的发布中采用差分隐私。",
      "The US Census Bureau applies differential privacy to the 2020 Census releases.",
    ],
  ],
  papers: [
    [
      "1965",
      "S. L. Warner. Randomized response: a survey technique for eliminating evasive answer bias. Journal of the American Statistical Association 60(309).",
    ],
    [
      "2006",
      "C. Dwork, F. McSherry, K. Nissim, A. Smith. Calibrating noise to sensitivity in private data analysis. Theory of Cryptography Conference (TCC), LNCS 3876.",
    ],
    [
      "2007",
      "F. McSherry, K. Talwar. Mechanism design via differential privacy. IEEE Symposium on Foundations of Computer Science (FOCS).",
    ],
    [
      "2010",
      "C. Dwork, G. N. Rothblum, S. Vadhan. Boosting and differential privacy. IEEE Symposium on Foundations of Computer Science (FOCS).",
    ],
    [
      "2014",
      "C. Dwork, A. Roth. The algorithmic foundations of differential privacy. Foundations and Trends in Theoretical Computer Science 9(3–4).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        We want to publish a statistic about a population, such as an average, a
        count or a trained model. Can the answer be useful while the output
        barely depends on whether any one person is in the data?
      </>
    ) : (
      <>
        我们想发布一份关于人群的统计结果，比如均值、计数或者训练好的模型。能不能既保持有用，又让输出几乎不取决于任何一个人在不在数据里？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "A promise about your absence" : "关于“你不在场”的承诺"}</h2>
        <p>
          {en ? (
            <>
              Suppose a hospital publishes how many of its 1000 patients have a
              condition. If the count is exact, then comparing it before and
              after your record is added reveals your status, no matter how the
              data were anonymised. Removing names does not help, because
              auxiliary information (a second release, a public list) can be
              joined with it. Dinur and Nissim made this precise: too many
              accurate statistics always allow the data to be reconstructed.
            </>
          ) : (
            <>
              设某医院发布 1000
              名患者中有多少人患有某种疾病。若这个计数是精确的，对比加入你的记录前后的两次发布，就能知道你的情况，不管数据是否匿名化。去掉姓名没有用，因为辅助信息（另一次发布、一份公开名单）可以与之连接。Dinur
              与 Nissim
              把这一点说得很精确：回答太多过于准确的统计量，数据总能被重构出来。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>Differential privacy</b> turns the goal around. It does not try
              to hide what the data say about people in general (smoking causes
              cancer is a legitimate finding). It promises that{" "}
              <i>
                your decision to take part changes the output distribution only
                slightly
              </i>
              : run the algorithm on the data with your record, or on the data
              with it removed, and no observer can tell the two apart with much
              confidence. The randomness is the privacy: the algorithm must be
              noisy for this to be possible at all.
            </>
          ) : (
            <>
              <b>差分隐私</b>
              把目标反过来：它不试图隐藏数据对人群整体的结论（吸烟致癌是正当的发现），而是承诺
              <i>你是否参与只会让输出的分布发生很小的变化</i>
              ：对含有你的记录的数据和去掉它的数据分别运行算法，旁观者很难以较大把握区分两者。随机性本身就是隐私：算法必须带噪声，这件事才可能做到。
            </>
          )}
        </p>
        <p>
          {en
            ? "How much noise? Enough to hide the largest change one person can cause. A count changes by at most 1 when one record is added or removed, so noise on the scale of a few units suffices, however large the database is. An average over a million people hardly notices it; a statistic about a handful of people is drowned out. That is the whole trade-off between privacy and accuracy."
            : "要加多少噪声？刚好够掩盖一个人最多能造成的变化。增加或删去一条记录，计数至多改变 1，所以不论数据库多大，几个单位的噪声就足够。对一百万人的平均，这点噪声几乎看不见；对寥寥数人的统计，结果则被它淹没。隐私与准确性的全部权衡就在这里。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "A coin that lies, and a noisy count"
            : "会说谎的硬币与带噪声的计数"}
        </h2>
        <p>
          {en ? (
            <>
              <b>Randomized response.</b> Each person holds a secret bit (the
              answer to a sensitive question). To report it, flip a coin: on
              heads, answer truthfully; on tails, flip again and answer yes on
              heads and no on tails. Thus each person reports the truth with
              probability 3/4 and the opposite with probability 1/4. If the
              secret is yes, the report is yes with probability 3/4; if it is
              no, with probability 1/4. The ratio of these probabilities is 3,
              so no single report moves the odds of the secret by more than a
              factor 3 = e<sup>ε</sup> with ε = ln 3 ≈ {RR_EPS.toFixed(3)}.
            </>
          ) : (
            <>
              <b>随机应答。</b>
              每个人有一个秘密比特（对敏感问题的回答）。上报时先抛一次硬币：正面就如实回答；反面再抛一次，正面答“是”，反面答“否”。于是每个人以
              3/4 的概率报真话，1/4
              的概率报相反的答案。秘密为“是”时上报“是”的概率是
              3/4，秘密为“否”时是 1/4，两者之比为
              3，因此任何一份上报都不会让秘密的赔率改变超过 3 = e<sup>
                ε
              </sup>{" "}
              倍，其中 ε = ln 3 ≈ {RR_EPS.toFixed(3)}。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The surveyor still learns the population rate <M>p</M>. If a
              fraction <M>q</M> of the reports say yes, then <M>q</M> ≈ 1/4 +{" "}
              <M>p</M>/2, so the estimate is 2<M>q</M> − 1/2. With <M>n</M> ={" "}
              {RR_N} people and <M>p</M> = {RR_TRUE}, we expect <M>q</M> ={" "}
              {rrQ.toFixed(2)}, and the estimate has standard deviation 2√(
              <M>q</M>(1 − <M>q</M>)/<M>n</M>) ≈ {rrSdFraction.toFixed(3)},
              about {rrSdCount.toFixed(0)} people out of {RR_N}. Useful, but
              noisy.
            </>
          ) : (
            <>
              调查者仍然能得知人群中的比例 <M>p</M>。若上报中有比例 <M>q</M>{" "}
              说“是”，则 <M>q</M> ≈ 1/4 + <M>p</M>/2，估计值为 2<M>q</M> −
              1/2。取 <M>n</M> = {RR_N}、<M>p</M> = {RR_TRUE}，期望的 <M>q</M> ={" "}
              {rrQ.toFixed(2)}，估计的标准差为 2√(<M>q</M>(1 − <M>q</M>)/
              <M>n</M>) ≈ {rrSdFraction.toFixed(3)}，相当于 {RR_N} 人中的约{" "}
              {rrSdCount.toFixed(0)} 人。有用，但噪声不小。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>The Laplace mechanism.</b> If instead a trusted curator holds
              all the data, it can compute the exact count and add noise once.
              Draw <M>Y</M> from the Laplace distribution with density (ε/2)e
              <sup>
                −ε|<M>y</M>|
              </sup>{" "}
              and release count + <M>Y</M>. With ε = {EPS}, the error is of
              order 1 whatever the size of the database, against about{" "}
              {rrSdCount.toFixed(0)} for randomized response: trusting a curator
              buys an accuracy gap of about √<M>n</M>. Figure 1 shows the output
              densities for counts {COUNT_A} and {COUNT_B}. At every output the
              two densities differ by a factor of at most e<sup>ε</sup> ={" "}
              {ratioRight.toFixed(3)} (and at least {ratioLeft.toFixed(3)}),
              which is exactly the guarantee.
            </>
          ) : (
            <>
              <b>Laplace 机制。</b>
              如果由可信的管理者持有全部数据，它可以先算出精确计数，只加一次噪声：从密度为
              (ε/2)e
              <sup>
                −ε|<M>y</M>|
              </sup>{" "}
              的 Laplace 分布中抽取 <M>Y</M>，发布计数 + <M>Y</M>。取 ε ={EPS}
              ，不论数据库多大，误差都是 1 的量级；而随机应答的误差约为{" "}
              {rrSdCount.toFixed(0)}
              ：信任管理者换来了约 √<M>n</M> 倍的精度差距。图 1 画出计数为{" "}
              {COUNT_A} 与 {COUNT_B}{" "}
              时输出的密度。在每一个输出处，两个密度之比至多为 e<sup>ε</sup> ={" "}
              {ratioRight.toFixed(3)}
              （至少为 {ratioLeft.toFixed(3)}），这正是差分隐私的保证。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Output densities of the Laplace mechanism with ε = 1 on two neighbouring databases whose true counts are 100 and 101. The ratio of the densities never exceeds e = 2.718 in either direction; the marked output z = 103.5 shows the extreme ratio."
              : "ε = 1 的 Laplace 机制在两个相邻数据库（真实计数为 100 与 101）上的输出密度。两个密度之比在任何方向上都不超过 e = 2.718；标出的输出 z = 103.5 取到了最大比值。"
          }
        >
          <LaplacePair en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              <b>Many queries.</b> Every release spends privacy. If we answer{" "}
              <M>k</M> queries, each with ε₀ = {EPS0}, the guarantees add up to{" "}
              <M>k</M>ε₀: {K_EXAMPLE} queries cost{" "}
              {basicEps(K_EXAMPLE).toFixed(0)}. The advanced composition theorem
              below does better: with δ′ = 10<sup>−6</sup> the same {K_EXAMPLE}{" "}
              queries cost only {advancedEps(K_EXAMPLE).toFixed(2)}, at the
              price of a tiny failure probability. Figure 2 compares the two;
              the advanced bound is the smaller one from <M>k</M> = {crossover}{" "}
              on.
            </>
          ) : (
            <>
              <b>很多次查询。</b>每次发布都会消耗隐私。回答 <M>k</M>{" "}
              个查询，每个的 ε₀ = {EPS0}，保证按 <M>k</M>ε₀ 累加：{K_EXAMPLE}{" "}
              次查询耗费 {basicEps(K_EXAMPLE).toFixed(0)}
              。下面的高级组合定理做得更好：取 δ′ = 10<sup>−6</sup>，同样的{" "}
              {K_EXAMPLE} 次查询只耗费 {advancedEps(K_EXAMPLE).toFixed(2)}
              ，代价是一个极小的失败概率。图 2 对比了两者，从 <M>k</M> ={" "}
              {crossover} 起高级组合的界更小。
            </>
          )}
        </p>
        <Figure
          n={2}
          caption={
            en
              ? "Total ε after k queries of ε₀ = 0.01 each. Basic composition grows linearly; advanced composition (δ′ = 10⁻⁶) grows like the square root of k, plus a small linear term."
              : "每次 ε₀ = 0.01 的 k 次查询后的总 ε。基本组合线性增长；高级组合（δ′ = 10⁻⁶）按 k 的平方根增长，外加一个很小的线性项。"
          }
        >
          <CompositionCurves en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Definition, sensitivity and the Laplace mechanism"
            : "定义、敏感度与 Laplace 机制"}
        </h2>
        <p>
          {en ? (
            <>
              A database is a tuple <M>D</M> ∈ 𝒳<sup>n</sup>. Two databases are{" "}
              <i>neighbours</i>, written <M>D</M> ~ <M>D</M>′, if they differ in
              one record. A randomized algorithm <M>M</M> is{" "}
              <b>(ε, δ)-differentially private</b> if for all neighbours and all
              sets <M>S</M> of outputs
            </>
          ) : (
            <>
              数据库是一个元组 <M>D</M> ∈ 𝒳<sup>n</sup>
              。若两个数据库恰有一条记录不同，称它们为<i>相邻</i>
              数据库，记作 <M>D</M> ~ <M>D</M>′。随机算法 <M>M</M> 称为{" "}
              <b>(ε, δ)-差分隐私</b>的，如果对所有相邻的数据库和所有输出集合{" "}
              <M>S</M>：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\Pr[M(D)\in S] \;\le\; e^{\varepsilon}\,\Pr[M(D')\in S] + \delta .`}
        />
        <p>
          {en ? (
            <>
              With δ = 0 this is <i>pure</i> ε-differential privacy, and the
              condition is symmetric in <M>D</M> and <M>D</M>′. For small ε, e
              <sup>ε</sup> ≈ 1 + ε. For a query <M>f</M> with values in ℝ
              <sup>k</sup>, the (ℓ₁-)<i>sensitivity</i> is the largest change
              one record can cause:
            </>
          ) : (
            <>
              δ = 0 时称为<i>纯</i> ε-差分隐私，这个条件对 <M>D</M> 与 <M>D</M>′
              对称。ε 较小时 e<sup>ε</sup> ≈ 1 + ε。对取值于 ℝ<sup>k</sup>{" "}
              的查询 <M>f</M>，其(ℓ₁)<i>敏感度</i>
              是一条记录至多能造成的变化：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\Delta f \;=\; \max_{D \sim D'} \| f(D) - f(D') \|_1 .`}
        />
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Laplace mechanism (Dwork–McSherry–Nissim–Smith 2006)"
              : "定理 · Laplace 机制（Dwork–McSherry–Nissim–Smith 2006）"
          }
        >
          <p>
            {en
              ? "Let Y_1, …, Y_k be independent with density (ε/2Δ) exp(−ε|y|/Δ), where Δ = Δf. Then the mechanism below is ε-differentially private, and each coordinate has error exceeding t·Δ/ε with probability exactly e^{−t}:"
              : "设 Y_1, …, Y_k 独立，密度为 (ε/2Δ) exp(−ε|y|/Δ)，其中 Δ = Δf。则下面的机制是 ε-差分隐私的，并且每个坐标的误差超过 t·Δ/ε 的概率恰为 e^{−t}："}
          </p>
          <MathFormula
            value={String.raw`M(D) = f(D) + (Y_1,\dots,Y_k), \qquad \Pr\big[\,|Y_i| > t\,\Delta/\varepsilon\,\big] = e^{-t}.`}
          />
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Composition and post-processing"
              : "定理 · 组合与后处理"
          }
        >
          <p>
            {en
              ? "(a) Post-processing: if M is (ε, δ)-private then g∘M is too, for any (possibly randomized) g that does not look at D. (b) Basic composition: running k mechanisms, possibly chosen adaptively, with parameters (ε_i, δ_i), is (Σε_i, Σδ_i)-private. (c) Advanced composition: for all ε₀, δ′ > 0, the adaptive composition of k (ε₀, 0)-private mechanisms is (ε′, δ′)-private with"
              : "(a) 后处理：若 M 是 (ε, δ)-隐私的，则对任何不接触 D 的（可随机化的）g，g∘M 也是。(b) 基本组合：依次运行 k 个（可自适应选取的）参数为 (ε_i, δ_i) 的机制，整体是 (Σε_i, Σδ_i)-隐私的。(c) 高级组合：对任意 ε₀, δ′ > 0，k 个 (ε₀, 0)-隐私机制的自适应组合是 (ε′, δ′)-隐私的，其中"}
          </p>
          <MathFormula
            value={String.raw`\varepsilon' \;=\; \varepsilon_0\sqrt{2k\ln(1/\delta')} \;+\; k\,\varepsilon_0\,(e^{\varepsilon_0}-1).`}
          />
        </Box>
        <p>
          {en
            ? "Post-processing is why published statistics can be freely analysed, combined with other data or plotted without eroding the guarantee; composition is what makes privacy a budget that can be allocated across questions. Together with the Laplace mechanism, these three facts already support a large toolbox: histograms, means, and, via noisy gradient descent, machine learning."
            : "后处理意味着已发布的统计量可以随意分析、与其他数据合并或绘图，而不损害保证；组合则使隐私成为可以在各个问题之间分配的预算。有了 Laplace 机制，这三条事实已经撑起一整套工具：直方图、均值，以及通过噪声梯度下降实现的机器学习。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why the guarantee holds, and why noise is unavoidable"
            : "保证为何成立，噪声为何不可避免"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Laplace: compare densities, not sets."
              : "Laplace 机制：比较密度，而不是集合。"
          }
          open
        >
          <p>
            {en
              ? "Fix neighbours D ~ D′ and write p_D, p_{D′} for the output densities of M. At any point z, the ratio is a product over coordinates, and the triangle inequality bounds each factor:"
              : "取相邻的 D ~ D′，记 M 的输出密度为 p_D、p_{D′}。在任一点 z，比值是各坐标因子的乘积，三角不等式界定每个因子："}
          </p>
          <MathFormula
            value={String.raw`\frac{p_D(z)}{p_{D'}(z)} = \prod_{i=1}^{k} \exp\!\Big(\tfrac{\varepsilon}{\Delta}\big(|f_i(D')-z_i| - |f_i(D)-z_i|\big)\Big) \;\le\; \exp\!\Big(\tfrac{\varepsilon}{\Delta}\,\|f(D)-f(D')\|_1\Big) \;\le\; e^{\varepsilon}.`}
          />
          <p>
            {en
              ? "Integrating p_D ≤ e^ε p_{D′} over any set S gives Pr[M(D) ∈ S] ≤ e^ε Pr[M(D′) ∈ S]. The scale Δ/ε is exactly what makes the last inequality an equality at the worst-case pair, so less noise would break the guarantee."
              : "对任意集合 S 积分 p_D ≤ e^ε p_{D′}，得 Pr[M(D) ∈ S] ≤ e^ε Pr[M(D′) ∈ S]。尺度 Δ/ε 恰好使最后一个不等式在最坏的一对数据库上取等号，噪声再少，保证就不成立了。"}
          </p>
          <p>
            {en
              ? "Accuracy: the tail of a Laplace variable of scale b is Pr[|Y| > tb] = e^{−t}, so with probability 1 − β each coordinate has error at most (Δ/ε) ln(1/β)."
              : "精度：尺度为 b 的 Laplace 变量满足 Pr[|Y| > tb] = e^{−t}，所以以概率 1 − β，每个坐标的误差至多为 (Δ/ε) ln(1/β)。"}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Post-processing: functions of private outputs are private."
              : "后处理：对隐私输出作任何函数运算仍然隐私。"
          }
        >
          <p>
            {en
              ? "For a deterministic g and an output set T, Pr[g(M(D)) ∈ T] = Pr[M(D) ∈ g^{-1}(T)] ≤ e^ε Pr[M(D′) ∈ g^{-1}(T)] + δ = e^ε Pr[g(M(D′)) ∈ T] + δ. A randomized g is a mixture of deterministic ones, and the inequality survives averaging."
              : "对确定性的 g 和输出集合 T，Pr[g(M(D)) ∈ T] = Pr[M(D) ∈ g^{-1}(T)] ≤ e^ε Pr[M(D′) ∈ g^{-1}(T)] + δ = e^ε Pr[g(M(D′)) ∈ T] + δ。随机化的 g 是若干确定性函数的混合，不等式在取平均后依然成立。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Basic composition: densities of a transcript multiply."
              : "基本组合：整份记录的密度是各步密度的乘积。"
          }
        >
          <p>
            {en
              ? "Let the i-th mechanism, which may depend on earlier outputs a_1, …, a_{i−1}, have conditional density p_i(a_i | a_{<i}; D). The density of the whole transcript is the product of these. For pure privacy each factor changes by at most e^{ε_i} when D is replaced by D′, so the product changes by at most e^{Σε_i}. With δ > 0 the same argument runs on the event where every step stays within its ε_i-bound, whose complement has probability at most Σδ_i."
              : "第 i 个机制可能依赖之前的输出 a_1, …, a_{i−1}，其条件密度为 p_i(a_i | a_{<i}; D)，整份记录的密度是这些条件密度之积。对纯隐私，D 换成 D′ 时每个因子至多变化 e^{ε_i}，乘积至多变化 e^{Σε_i}。δ > 0 时，同样的论证在“每一步都落在 ε_i 范围内”的事件上进行，其补集的概率至多为 Σδ_i。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Advanced composition: a random walk of privacy losses."
              : "高级组合：隐私损失是一条随机游走。"
          }
        >
          <p>
            {en ? (
              <>
                Define the <i>privacy loss</i> of a transcript as <M>L</M> = ln(
                <M>p</M>
                <sub>D</sub>/<M>p</M>
                <sub>D′</sub>), a sum of <M>k</M> terms. Each term has absolute
                value at most ε₀ and, conditionally on the past, mean at most
                ε₀(e<sup>ε₀</sup> − 1) (a bound on the KL divergence between the
                two output distributions). The partial sums, minus their means,
                form a martingale with bounded increments, so by the
                Azuma–Hoeffding inequality <M>L</M> exceeds <M>k</M>ε₀(e
                <sup>ε₀</sup> − 1) + ε₀√(2<M>k</M> ln(1/δ′)) with probability at
                most δ′. On the complement, the transcript probability changes
                by at most e<sup>ε′</sup>; the failure event is paid for by δ′.
              </>
            ) : (
              <>
                把一份记录的<i>隐私损失</i>定义为 <M>L</M> = ln(<M>p</M>
                <sub>D</sub>/<M>p</M>
                <sub>D′</sub>)，它是 <M>k</M> 项之和。每一项的绝对值至多为
                ε₀，并且在给定过去的条件下均值至多为 ε₀(e<sup>ε₀</sup> −
                1)（这是两个输出分布的 KL
                散度的上界）。减去均值后，部分和构成增量有界的鞅，由
                Azuma–Hoeffding 不等式，<M>L</M> 超过 <M>k</M>ε₀(e<sup>ε₀</sup>{" "}
                − 1) + ε₀√(2<M>k</M> ln(1/δ′)) 的概率至多为
                δ′。在其补集上，记录的概率至多改变 e<sup>ε′</sup> 倍；失败事件由
                δ′ 承担。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "Why noise is needed: an exact-ish release can be inverted."
              : "为什么必须有噪声：足够准确的发布可以被反推。"
          }
        >
          <p>
            {en ? (
              <>
                Let the database be a secret bit string <M>d</M> ∈ {"{0,1}"}
                <sup>
                  <M>n</M>
                </sup>
                , and suppose a release <M>a</M>(<M>S</M>) answers every
                subset-sum query Σ<sub>i∈S</sub> <M>d</M>
                <sub>i</sub> within error <M>E</M>. An attacker outputs any{" "}
                <M>c</M> whose own subset sums are all within <M>E</M> of{" "}
                <M>a</M>; <M>d</M> itself is such a candidate, so one exists.
                Take <M>S</M> = {"{"}
                <M>i</M> : <M>c</M>
                <sub>i</sub> = 1, <M>d</M>
                <sub>i</sub> = 0{"}"}. The sum of <M>d</M> over <M>S</M> is 0,
                that of <M>c</M> is |<M>S</M>|, and both are within <M>E</M> of{" "}
                <M>a</M>(<M>S</M>), so |<M>S</M>| ≤ 2<M>E</M>. The same holds
                for the opposite set, so <M>c</M> and <M>d</M> differ in at most
                4<M>E</M> positions. Answering all 2
                <sup>
                  <M>n</M>
                </sup>{" "}
                subset queries with error o(<M>n</M>) therefore leaks almost the
                whole database. Dinur and Nissim strengthened this to
                polynomially many random queries with error o(√<M>n</M>);
                differentially private noise is calibrated to keep a release on
                the safe side of this line.
              </>
            ) : (
              <>
                设数据库是秘密比特串 <M>d</M> ∈ {"{0,1}"}
                <sup>
                  <M>n</M>
                </sup>
                ，某个发布 <M>a</M>(<M>S</M>) 对每个子集和查询 Σ<sub>i∈S</sub>{" "}
                <M>d</M>
                <sub>i</sub> 的回答误差不超过 <M>E</M>。攻击者输出任何一个{" "}
                <M>c</M>，只要它自己的子集和都与 <M>a</M> 相差不超过 <M>E</M>；
                <M>d</M> 本身就是这样的候选，所以 <M>c</M> 存在。取 <M>S</M> ={" "}
                {"{"}
                <M>i</M> : <M>c</M>
                <sub>i</sub> = 1, <M>d</M>
                <sub>i</sub> = 0{"}"}。<M>d</M> 在 <M>S</M> 上的和为 0，<M>c</M>{" "}
                的和为 |<M>S</M>|，两者都与 <M>a</M>(<M>S</M>) 相差不超过{" "}
                <M>E</M>，故 |<M>S</M>| ≤ 2<M>E</M>
                。对相反方向的集合同理，因此 <M>c</M> 与 <M>d</M> 至多在 4
                <M>E</M> 个位置上不同。以 o(
                <M>n</M>) 的误差回答全部 2
                <sup>
                  <M>n</M>
                </sup>{" "}
                个子集查询，就几乎泄露了整个数据库。Dinur 与 Nissim
                把它加强为：用多项式个随机查询、误差为 o(√
                <M>n</M>)
                就足够。差分隐私机制的噪声量正是为了落在这条界限安全的一侧。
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
            ? "Computational limits of private query release: under cryptographic assumptions (one-way functions), no efficient algorithm answers more than about n² arbitrary counting queries with differential privacy (Ullman 2013), while inefficient algorithms can answer exponentially many. Which structured query families admit efficient, near-optimal private algorithms is far from understood."
            : "隐私查询发布的计算极限：在密码学假设（单向函数存在）下，没有高效算法能以差分隐私回答超过约 n² 个任意计数查询（Ullman 2013），而低效算法可以回答指数多个。哪些有结构的查询族存在高效且接近最优的隐私算法，远未弄清。"}
        </li>
        <li>
          {en
            ? "Private learning: approximate-DP PAC learnability of a class is equivalent to finite Littlestone dimension (Alon–Livni–Malliaris–Moran 2019 and Bun–Livni–Moran 2020). The exact sample complexity as a function of the Littlestone dimension and of the accuracy parameters is not known."
            : "隐私学习：一个概念类能否在近似差分隐私下 PAC 学习，等价于它的 Littlestone 维有限（Alon–Livni–Malliaris–Moran 2019 与 Bun–Livni–Moran 2020）。样本复杂度作为 Littlestone 维和精度参数的函数，其精确形式未知。"}
        </li>
        <li>
          {en
            ? "Privacy of the final model: DP-SGD is analysed by counting every noisy step, yet only the last iterate is released. For convex smooth losses the loss does not keep growing with the number of steps; whether the same holds for general non-convex training is open."
            : "最终模型的隐私：DP-SGD 的分析把每一步噪声都计入，而实际发布的只是最后一次迭代。对凸且光滑的损失，隐私损失并不随步数无限增长；对一般的非凸训练是否同样成立，仍是未解之题。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
