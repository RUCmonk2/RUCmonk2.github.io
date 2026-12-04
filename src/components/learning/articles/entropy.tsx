"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the figure and the worked example ─────────────────

/** Binary entropy h(p) in bits. */
const h = (p: number) =>
  p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));

/** Expected codeword length of a Huffman code: the sum of all merged weights. */
function huffmanLength(weights: number[]) {
  let pool = [...weights];
  let total = 0;
  while (pool.length > 1) {
    pool.sort((a, b) => a - b);
    const merged = pool[0] + pool[1];
    total += merged;
    pool = [merged, ...pool.slice(2)];
  }
  return total;
}

/** Bits per flip of the best (Huffman) code for blocks of n flips of a coin with Pr[1] = 0.1. */
const COIN = 0.1;
const blockRates = [1, 2, 3, 4].map((n) => {
  const weights: number[] = [];
  for (let mask = 0; mask < 1 << n; mask++) {
    let ones = 0;
    for (let i = 0; i < n; i++) if ((mask >> i) & 1) ones++;
    weights.push(COIN ** ones * (1 - COIN) ** (n - ones));
  }
  return { n, rate: huffmanLength(weights) / n };
});
const coinEntropy = h(COIN);

// Plot geometry for h(p).
const X0 = 70,
  X1 = 490,
  Y0 = 250,
  Y1 = 40;
const px = (p: number) => X0 + (X1 - X0) * p;
const py = (v: number) => Y0 - (Y0 - Y1) * v;
const curve = Array.from({ length: 201 }, (_, i) => i / 200)
  .map((p, i) => `${i ? "L" : "M"}${px(p).toFixed(1)},${py(h(p)).toFixed(1)}`)
  .join(" ");

function EntropyCurve({ en }: { en: boolean }) {
  const cx = px(COIN),
    cy = py(coinEntropy);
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
        {en ? "The binary entropy function h(p)" : "二元熵函数 h(p) 的图像"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[0, 0.5, 1].map((t) => (
        <g key={t}>
          <text
            x={px(t)}
            y={Y0 + 22}
            fontSize={14}
            textAnchor="middle"
            fill="var(--r-muted)"
          >
            {t}
          </text>
          <text
            x={X0 - 10}
            y={py(t) + 5}
            fontSize={14}
            textAnchor="end"
            fill="var(--r-muted)"
          >
            {t}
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
        p
      </text>
      <text
        x={X0 + 8}
        y={Y1 - 16}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        h(p)
      </text>
      <path d={curve} fill="none" stroke="var(--r-text)" strokeWidth={2} />
      <line
        x1={px(0.5)}
        y1={py(1)}
        x2={px(0.5)}
        y2={Y0}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <text
        x={px(0.5)}
        y={py(1) - 10}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-text)"
      >
        {en ? "fair coin: 1 bit" : "公平硬币：1 比特"}
      </text>
      <line
        x1={cx}
        y1={cy}
        x2={cx}
        y2={Y0}
        stroke="var(--r-gold)"
        strokeDasharray="4 4"
      />
      <line
        x1={X0}
        y1={cy}
        x2={cx}
        y2={cy}
        stroke="var(--r-gold)"
        strokeDasharray="4 4"
      />
      <circle cx={cx} cy={cy} r={5} fill="var(--r-gold)" />
      <text x={cx + 12} y={cy + 30} fontSize={14} fill="var(--r-gold)">
        {`h(0.1) ≈ ${coinEntropy.toFixed(3)}`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 信息论与编码", "Classic problem · Information & coding"],
  meta: [
    "约 20 分钟 · 前置：概率分布、对数、二叉树",
    "About 20 min · Needs: probability distributions, logarithms, binary trees",
  ],
  neighbours: [
    "prefix-codes",
    "error-correcting-codes",
    "information-complexity",
    "information",
  ],
  history: [
    [
      "1928",
      "Hartley 提出用可选消息数的对数来度量信息量。",
      "Hartley proposes measuring information by the logarithm of the number of possible messages.",
    ],
    [
      "1948",
      "Shannon 发表《通信的数学理论》，定义熵并证明信源编码定理与信道编码定理。",
      "Shannon publishes A Mathematical Theory of Communication, defining entropy and proving the source and channel coding theorems.",
    ],
    [
      "1949",
      "Kraft 在硕士论文中给出前缀码码长必须满足的不等式。",
      "Kraft, in his master's thesis, gives the inequality that prefix-code lengths must satisfy.",
    ],
    [
      "1952",
      "Huffman 给出构造最优前缀码的贪心算法。",
      "Huffman gives a greedy algorithm for optimal prefix codes.",
    ],
    [
      "1956",
      "McMillan 证明任何唯一可译码都满足同一不等式，熵下界因此对所有无损码成立。",
      "McMillan proves the same inequality for every uniquely decodable code, so the entropy bound holds for all lossless codes.",
    ],
    [
      "1977",
      "Ziv 与 Lempel 提出通用压缩算法，无需事先知道信源分布。",
      "Ziv and Lempel propose a universal compression algorithm that needs no prior knowledge of the source distribution.",
    ],
  ],
  papers: [
    [
      "1948",
      "C. E. Shannon. A mathematical theory of communication. Bell System Technical Journal 27.",
    ],
    [
      "1952",
      "D. A. Huffman. A method for the construction of minimum-redundancy codes. Proceedings of the IRE 40(9).",
    ],
    [
      "1956",
      "B. McMillan. Two inequalities implied by unique decipherability. IRE Transactions on Information Theory 2(4).",
    ],
    [
      "1991",
      "T. M. Cover, J. A. Thomas. Elements of Information Theory. Wiley, 1991.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A source emits symbols at random. If we must write them down in bits and
        later recover them exactly, how many bits per symbol do we need on
        average?
      </>
    ) : (
      <>
        信源随机地吐出符号。要把它们写成比特、事后还能一字不差地还原，平均每个符号至少要花多少比特？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en ? "Surprise, measured in yes/no questions" : "用是非题来量“意外”"}
        </h2>
        <p>
          {en ? (
            <>
              Guessing one of 8 equally likely cards takes exactly 3 yes/no
              questions: each answer halves the candidates. In general, an
              outcome of probability <M>p</M> is as surprising as one card out
              of 1/<M>p</M>, so it is worth log₂(1/<M>p</M>) bits.
            </>
          ) : (
            <>
              从 8 张等可能的牌里猜出一张，恰好要问 3
              个是非题：每个回答都把候选砍掉一半。一般地，概率为 <M>p</M>{" "}
              的结果，其意外程度相当于从 1/<M>p</M> 张牌里抽中一张，值 log₂(1/
              <M>p</M>) 比特。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The <b>entropy</b> of a source is this surprise averaged over its
              outcomes. Common outcomes are cheap, rare ones are expensive, and
              the average is what a good code pays per symbol. A coin that lands
              heads 90% of the time carries far less than one bit per flip,
              because most flips tell you nothing new.
            </>
          ) : (
            <>
              信源的<b>熵</b>
              就是这份意外在所有结果上的平均。常见结果便宜，罕见结果昂贵，平均值正是好编码每个符号要付的价钱。一枚
              90% 正面朝上的硬币，每抛一次带来的信息远少于 1
              比特，因为大多数时候结果早在意料之中。
            </>
          )}
        </p>
        <p>
          {en
            ? "Shannon's theorem makes this exact: no lossless code beats the entropy on average, and grouping symbols into long blocks gets arbitrarily close to it."
            : "Shannon 的定理把这句话变成了精确的数学：任何无损编码的平均码长都不低于熵；把符号打包成长块编码，又能任意接近熵。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Two sources, computed by hand" : "手算两个信源"}</h2>
        <p>
          {en ? (
            <>
              Tomorrow&apos;s weather is sunny, cloudy, rain or snow with
              probabilities 1/2, 1/4, 1/8, 1/8. Its entropy is ½·1 + ¼·2 + ⅛·3 +
              ⅛·3 = 1.75 bits. The code sunny → 0, cloudy → 10, rain → 110, snow
              → 111 has expected length exactly 1.75: each codeword length
              equals log₂(1/<M>p</M>), so the bound is met with equality.
            </>
          ) : (
            <>
              明天的天气为晴、阴、雨、雪，概率分别是 1/2、1/4、1/8、1/8。熵等于
              ½·1 + ¼·2 + ⅛·3 + ⅛·3 = 1.75 比特。编码 晴 → 0、阴 → 10、雨 →
              110、雪 → 111 的平均码长也恰好是 1.75：每个码字的长度都等于
              log₂(1/<M>p</M>)，下界被精确取到。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Now a biased coin with Pr[1] = 0.1. Any code for a single flip
              needs a whole bit, yet h(0.1) ≈ {coinEntropy.toFixed(3)}. Coding
              blocks of <M>n</M> flips with an optimal (Huffman) code gives, in
              bits per flip:{" "}
              {blockRates
                .map((b) => `n = ${b.n}: ${b.rate.toFixed(3)}`)
                .join("; ")}
              . The rate falls toward the entropy but never below it.
            </>
          ) : (
            <>
              再看一枚 Pr[1] = 0.1 的偏硬币。单独给每一次抛掷编码，至少要 1
              比特，可 h(0.1) ≈ {coinEntropy.toFixed(3)}。把 <M>n</M>{" "}
              次抛掷打成一块，用最优（Huffman）码编码，每次抛掷的平均比特数为：
              {blockRates
                .map((b) => `n = ${b.n}：${b.rate.toFixed(3)}`)
                .join("；")}
              。码率一路逼近熵，但从不低于它。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Binary entropy h(p) = p log₂(1/p) + (1 − p) log₂(1/(1 − p)). It peaks at one bit for a fair coin and drops to zero when the outcome is certain; the gold point is the coin above."
              : "二元熵 h(p) = p log₂(1/p) + (1 − p) log₂(1/(1 − p))。公平硬币时取最大值 1 比特，结果确定时降为 0；金色点就是上面那枚偏硬币。"
          }
        >
          <EntropyCurve en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en ? "Entropy and the source coding theorem" : "熵与信源编码定理"}
        </h2>
        <p>
          {en ? (
            <>
              Let <M>X</M> take values in a finite set with probabilities{" "}
              <M>p</M>(<M>x</M>). Its entropy, in bits, is
            </>
          ) : (
            <>
              设 <M>X</M> 取值于有限集合，取值 <M>x</M> 的概率为 <M>p</M>(
              <M>x</M>)。它的熵（以比特计）是
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`H(X) = \sum_{x} p(x)\,\log_2 \frac{1}{p(x)}, \qquad 0 \le H(X) \le \log_2 |\operatorname{supp}(X)|.`}
        />
        <p>
          {en ? (
            <>
              The upper bound is attained exactly by the uniform distribution.
              Entropy is additive for independent variables, and more generally
              obeys the chain rule <M>H</M>(<M>X</M>, <M>Y</M>) = <M>H</M>(
              <M>X</M>) + <M>H</M>(<M>Y</M> | <M>X</M>). A binary code assigns
              each <M>x</M> a bit string <M>C</M>(<M>x</M>) of length ℓ(<M>x</M>
              ); it is <i>uniquely decodable</i> if every concatenation of
              codewords can be parsed in only one way.
            </>
          ) : (
            <>
              上界恰在均匀分布时取到。独立变量的熵可以相加，一般地满足链式法则{" "}
              <M>H</M>(<M>X</M>, <M>Y</M>) = <M>H</M>(<M>X</M>) + <M>H</M>(
              <M>Y</M> | <M>X</M>)。二进制编码给每个 <M>x</M> 分配长为 ℓ(
              <M>x</M>) 的比特串 <M>C</M>(<M>x</M>
              )；若任意码字串联都只有一种拆法，就称它<i>唯一可译</i>。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Source coding (Shannon 1948)"
              : "定理 · 无损信源编码（Shannon 1948）"
          }
        >
          <p>
            {en
              ? "Every uniquely decodable code for X has expected length at least H(X), and some prefix code has expected length below H(X) + 1:"
              : "X 的任何唯一可译码，平均码长都不小于 H(X)；而且存在一个前缀码，平均码长小于 H(X) + 1："}
          </p>
          <MathFormula
            value={String.raw`H(X) \;\le\; L^{*}(X) \;<\; H(X) + 1, \qquad L^{*}(X) = \min_{C}\ \mathbb{E}\,\ell(X).`}
          />
          <p>
            {en
              ? "For n independent copies of X coded as one block, the optimal rate per symbol therefore converges to the entropy:"
              : "因此，把 n 个独立同分布的 X 当作一块来编码，每个符号的最优码率收敛到熵："}
          </p>
          <MathFormula
            value={String.raw`H(X) \;\le\; \frac{L^{*}(X_1,\dots,X_n)}{n} \;<\; H(X) + \frac{1}{n}.`}
          />
        </Box>
        <p>
          {en
            ? "Entropy is therefore not just a formula that looks reasonable: it is the exact price of lossless compression."
            : "所以熵不只是一个看起来合理的公式，它恰好是无损压缩的价格。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why entropy is both a floor and a target"
            : "为什么熵既是地板又是目标"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Gibbs' inequality: guessing the wrong distribution costs."
              : "Gibbs 不等式：用错分布要付代价。"
          }
          open
        >
          <p>
            {en
              ? "Let p be a distribution and q any non-negative weights with total at most 1. Using ln t ≤ t − 1, summed over the support of p:"
              : "设 p 是概率分布，q 是任意总和不超过 1 的非负权重。利用 ln t ≤ t − 1，在 p 的支撑上求和："}
          </p>
          <MathFormula
            value={String.raw`\sum_x p(x)\log_2\frac{q(x)}{p(x)} \;\le\; \frac{1}{\ln 2}\sum_x p(x)\Big(\frac{q(x)}{p(x)}-1\Big) \;=\; \frac{1}{\ln 2}\Big(\sum_x q(x) - 1\Big) \;\le\; 0.`}
          />
          <p>
            {en ? (
              <>
                Rearranged: <M>H</M>(<M>X</M>) ≤ Σ <M>p</M>(<M>x</M>) log₂(1/
                <M>q</M>(<M>x</M>)). Taking <M>q</M> uniform on the support of{" "}
                <M>X</M> already gives <M>H</M>(<M>X</M>) ≤ log₂ |supp <M>X</M>
                |.
              </>
            ) : (
              <>
                移项即得 <M>H</M>(<M>X</M>) ≤ Σ <M>p</M>(<M>x</M>) log₂(1/
                <M>q</M>(<M>x</M>
                ))。取 <M>q</M> 为 <M>X</M> 支撑上的均匀分布，立刻得到 <M>H</M>(
                <M>X</M>) ≤ log₂ |supp <M>X</M>|。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Lower bound: codeword lengths form such a q."
              : "下界：码长本身就是一个 q。"
          }
        >
          <p>
            {en ? (
              <>
                By the Kraft–McMillan inequality (proved in the prefix-codes
                article), the lengths of any uniquely decodable code satisfy Σ 2
                <sup>−ℓ(x)</sup> ≤ 1. Put <M>q</M>(<M>x</M>) = 2<sup>−ℓ(x)</sup>{" "}
                in step 1: <M>H</M>(<M>X</M>) ≤ Σ <M>p</M>(<M>x</M>)ℓ(<M>x</M>)
                = E ℓ(<M>X</M>).
              </>
            ) : (
              <>
                由 Kraft–McMillan
                不等式（证明见“前缀编码”一文），任何唯一可译码的码长满足 Σ 2
                <sup>−ℓ(x)</sup> ≤ 1。在第一步中令 <M>q</M>(<M>x</M>) = 2
                <sup>−ℓ(x)</sup>，就得到 <M>H</M>(<M>X</M>) ≤ Σ <M>p</M>(
                <M>x</M>)ℓ(<M>x</M>) = E ℓ(<M>X</M>)。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Upper bound: round log 1/p up."
              : "上界：把 log 1/p 向上取整。"
          }
        >
          <p>
            {en ? (
              <>
                Choose ℓ(<M>x</M>) = ⌈log₂(1/<M>p</M>(<M>x</M>))⌉. Then 2
                <sup>−ℓ(x)</sup> ≤ <M>p</M>(<M>x</M>), so the lengths satisfy
                Kraft&apos;s inequality and a prefix code with these lengths
                exists. Since ℓ(<M>x</M>) &lt; log₂(1/<M>p</M>(<M>x</M>)) + 1,
                averaging gives E ℓ(<M>X</M>) &lt; <M>H</M>(<M>X</M>) + 1.
              </>
            ) : (
              <>
                取 ℓ(<M>x</M>) = ⌈log₂(1/<M>p</M>(<M>x</M>))⌉。于是 2
                <sup>−ℓ(x)</sup> ≤ <M>p</M>(<M>x</M>)，码长满足 Kraft
                不等式，因而存在具有这些码长的前缀码。又因 ℓ(<M>x</M>) &lt;
                log₂(1/<M>p</M>(<M>x</M>)) + 1，取平均得 E ℓ(<M>X</M>) &lt;{" "}
                <M>H</M>(<M>X</M>) + 1。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Blocks spread the extra bit over n symbols."
              : "打包：多出的一比特摊到 n 个符号上。"
          }
        >
          <p>
            {en ? (
              <>
                For independent copies, the chain rule gives <M>H</M>(<M>X</M>
                <sub>1</sub>, …, <M>X</M>
                <sub>n</sub>) = <M>n</M>·<M>H</M>(<M>X</M>). Applying steps 2–3
                to the block as a single symbol, <M>nH</M> ≤ <M>L</M>* &lt;{" "}
                <M>nH</M> + 1; divide by <M>n</M>. The waste of at most one bit
                is paid once per block, not once per symbol. (Shannon&apos;s own
                route, via typical sequences, is omitted here; it gives the same
                rate.)
              </>
            ) : (
              <>
                对独立副本，链式法则给出 <M>H</M>(<M>X</M>
                <sub>1</sub>, …, <M>X</M>
                <sub>n</sub>) = <M>n</M>·<M>H</M>(<M>X</M>
                )。把整块当作一个符号套用第二、三步，得 <M>nH</M> ≤ <M>L</M>*
                &lt; <M>nH</M> + 1，再除以 <M>n</M>
                。至多一比特的浪费按块计，而不是按符号计。（Shannon
                原文借助典型序列的论证这里从略，它给出同样的码率。）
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
            ? "Which vectors of joint entropies are achievable by four random variables? The closure of this region is not polyhedral (Matúš 2007), and no full description is known."
            : "四个随机变量的各子集联合熵能取哪些值？这个区域的闭包不是多面体（Matúš 2007），完整刻画至今未知。"}
        </li>
        <li>
          {en
            ? "Shannon's zero-error capacity of the 7-cycle graph is still unknown, although that of the 5-cycle was settled by Lovász in 1979."
            : "7-圈图的 Shannon 零错误容量仍然未知，而 5-圈的值早在 1979 年已由 Lovász 确定。"}
        </li>
        <li>
          {en
            ? "Courtade–Kumar conjecture: among Boolean functions of a uniform input sent through a binary symmetric channel, does a dictator maximise the mutual information with the output?"
            : "Courtade–Kumar 猜想：均匀输入经过二元对称信道，在所有布尔函数中，是否单变量函数（独裁函数）与输出的互信息最大？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
