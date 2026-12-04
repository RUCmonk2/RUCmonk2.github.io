"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// The AND protocol "Alice sends x; if x = 1, Bob sends y", and its information cost
// under two input distributions. All numbers below are computed here.
type Point = { x: number; y: number; t: string; p: number };
const inputs: [number, number][] = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];
const transcript = (x: number, y: number) => (x === 0 ? "0" : `1${y}`);
const distributions: [string, number[]][] = [
  ["uniform", [1 / 4, 1 / 4, 1 / 4, 1 / 4]],
  ["no (1,1)", [1 / 3, 1 / 3, 1 / 3, 0]],
];
function entropy(points: Point[], key: (q: Point) => string) {
  const mass = new Map<string, number>();
  for (const q of points) mass.set(key(q), (mass.get(key(q)) ?? 0) + q.p);
  let h = 0;
  for (const m of mass.values()) if (m > 0) h -= m * Math.log2(m);
  return h;
}
// I(A; T | C) = H(A,C) + H(T,C) − H(A,T,C) − H(C)
function condInfo(
  points: Point[],
  a: (q: Point) => string,
  c: (q: Point) => string,
) {
  const t = (q: Point) => q.t;
  return (
    entropy(points, (q) => a(q) + "|" + c(q)) +
    entropy(points, (q) => t(q) + "|" + c(q)) -
    entropy(points, (q) => a(q) + "|" + t(q) + "|" + c(q)) -
    entropy(points, c)
  );
}
const stats = distributions.map(([name, weights]) => {
  const points: Point[] = inputs.map(([x, y], k) => ({
    x,
    y,
    t: transcript(x, y),
    p: weights[k],
  }));
  const ix = condInfo(
    points,
    (q) => String(q.x),
    (q) => String(q.y),
  );
  const iy = condInfo(
    points,
    (q) => String(q.y),
    (q) => String(q.x),
  );
  const len = points.reduce((s, q) => s + q.p * q.t.length, 0);
  return { name, weights, ix, iy, ic: ix + iy, len };
});
const f3 = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v).toFixed(3);
const frac = (v: number) => (v === 0 ? "0" : v === 0.25 ? "1/4" : "1/3");

function CostFigure({ en }: { en: boolean }) {
  const colX = [20, 150, 330, 450];
  const rowsTop = 64;
  const rowH = 28;
  const metrics: [string, (s: (typeof stats)[number]) => number][] = [
    ["I(X;Π|Y)", (s) => s.ix],
    ["I(Y;Π|X)", (s) => s.iy],
    [en ? "IC = sum" : "IC = 两者之和", (s) => s.ic],
    [en ? "E|Π| (bits)" : "E|Π|（比特）", (s) => s.len],
  ];
  return (
    <svg
      viewBox="0 0 540 320"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
      role="img"
      aria-label={
        en
          ? "Information cost of a protocol for AND under two distributions"
          : "AND 协议在两种分布下的信息代价"
      }
    >
      <g fontSize={14} fill="var(--r-muted)">
        <text x={colX[0]} y={36}>
          (x, y)
        </text>
        <text x={colX[1]} y={36}>
          {en ? "transcript Π" : "记录 Π"}
        </text>
        <text x={colX[2]} y={36} textAnchor="middle">
          {en ? "μ₁: uniform" : "μ₁：均匀"}
        </text>
        <text x={colX[3]} y={36} textAnchor="middle">
          {en ? "μ₂: no (1,1)" : "μ₂：无 (1,1)"}
        </text>
      </g>
      <line x1={14} y1={46} x2={526} y2={46} stroke="var(--r-line)" />
      {inputs.map(([x, y], k) => (
        <g key={k} fontSize={14} fill="var(--r-text)">
          <text x={colX[0]} y={rowsTop + k * rowH} fontFamily="var(--c-serif)">
            {`(${x}, ${y})`}
          </text>
          <text x={colX[1]} y={rowsTop + k * rowH} fontFamily="var(--c-serif)">
            {transcript(x, y)}
          </text>
          {stats.map((s, j) => (
            <text
              key={s.name}
              x={colX[2 + j]}
              y={rowsTop + k * rowH}
              textAnchor="middle"
              fill={s.weights[k] === 0 ? "var(--r-muted)" : "var(--r-text)"}
            >
              {frac(s.weights[k])}
            </text>
          ))}
        </g>
      ))}
      <line x1={14} y1={172} x2={526} y2={172} stroke="var(--r-line)" />
      {metrics.map(([label, get], k) => (
        <g key={label} fontSize={14}>
          <text
            x={colX[0]}
            y={198 + k * 30}
            fill={k === 2 ? "var(--r-gold)" : "var(--r-text)"}
          >
            {label}
          </text>
          {stats.map((s, j) => (
            <text
              key={s.name}
              x={colX[2 + j]}
              y={198 + k * 30}
              textAnchor="middle"
              fill={k === 2 ? "var(--r-gold)" : "var(--r-text)"}
            >
              {f3(get(s))}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
}

const [uni, nz] = stats;

const article: Article = {
  kicker: ["研究主线 · 信息论与编码", "Research line · Information & coding"],
  meta: [
    "约 30 分钟 · 前置：熵、条件互信息、通信协议",
    "About 30 min · Needs: entropy, conditional mutual information, communication protocols",
  ],
  neighbours: ["entropy", "index", "communication", "information"],
  history: [
    [
      "1948",
      "Shannon 创立信息论，用熵度量一条消息的平均长度下限。",
      "Shannon founds information theory; entropy bounds the average length of a message.",
    ],
    [
      "2001",
      "Chakrabarti、Shi、Wirth 与 Yao 引入信息复杂度，证明同时消息模型中的直和定理。",
      "Chakrabarti, Shi, Wirth and Yao introduce information complexity and prove a direct-sum theorem for simultaneous messages.",
    ],
    [
      "2002",
      "Bar-Yossef、Jayram、Kumar 与 Sivakumar 提出“信息统计”方法，用 AND 的信息量证明不交性的 Ω(n) 下界。",
      "Bar-Yossef, Jayram, Kumar and Sivakumar develop the information-statistics approach and derive the Ω(n) bound for disjointness from the information cost of AND.",
    ],
    [
      "2010",
      "Barak、Braverman、Chen 与 Rao 给出交互协议的压缩方法，并由此得到随机通信的直和结果。",
      "Barak, Braverman, Chen and Rao show how to compress interactive protocols and derive a direct-sum result for randomized communication.",
    ],
    [
      "2011",
      "Braverman 与 Rao 证明信息复杂度等于摊还通信复杂度。",
      "Braverman and Rao prove that information complexity equals amortized communication.",
    ],
    [
      "2013",
      "Braverman、Garg、Pankratov 与 Weinstein 算出不交性的精确常数：误差趋于 0 时约为 0.4827 n。",
      "Braverman, Garg, Pankratov and Weinstein find the exact constant for disjointness: about 0.4827 n as the error tends to 0.",
    ],
    [
      "2014",
      "Ganor、Kol 与 Raz 构造出信息与通信之间的指数分离。",
      "Ganor, Kol and Raz construct an exponential separation between information and communication.",
    ],
  ],
  papers: [
    [
      "2004",
      "Z. Bar-Yossef, T. S. Jayram, R. Kumar, D. Sivakumar. An information statistics approach to data stream and communication complexity. Journal of Computer and System Sciences 68(4), 2004.",
    ],
    [
      "2010",
      "B. Barak, M. Braverman, X. Chen, A. Rao. How to compress interactive communication. STOC, 2010.",
    ],
    [
      "2011",
      "M. Braverman, A. Rao. Information equals amortized communication. FOCS, 2011.",
    ],
    ["2012", "M. Braverman. Interactive information complexity. STOC, 2012."],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A conversation may be long yet reveal little. How many bits about their
        inputs do Alice and Bob really give away, and does that number control
        how much they must say?
      </>
    ) : (
      <>
        一段对话可能很长，却没透露多少东西。Alice 与 Bob
        到底泄露了多少关于各自输入的信息？这个量能否决定他们至少要说多少？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "Count what is learned, not what is said"
            : "数学到了什么，而不是说了什么"}
        </h2>
        <p>
          {en
            ? "Communication counts symbols on the wire. But a bit whose value the listener could already predict teaches nothing. Shannon's insight for one-way messages is that, over many repetitions, the cost per message approaches the entropy, the information actually conveyed."
            : "通信量数的是线路上传过的符号。可是一个听者早就猜得到的比特，什么也没教给他。Shannon 对单向消息的洞见是：重复很多次以后，每条消息的平均代价趋于熵，也就是真正传递的信息量。"}
        </p>
        <p>
          {en ? (
            <>
              <b>Information complexity</b> carries this to interaction. For
              inputs drawn from a distribution μ, it measures how much the
              transcript Π tells Bob about <M>X</M> beyond his own <M>Y</M>,
              plus how much it tells Alice about <M>Y</M> beyond <M>X</M>. It
              never exceeds the length of the conversation, and unlike length it
              adds up perfectly over independent copies of a problem.
            </>
          ) : (
            <>
              <b>信息复杂度</b>把这一想法推广到交互。输入按分布 μ
              抽取，它度量对话记录 Π 在 Bob 已知 <M>Y</M> 之外告诉了他多少关于{" "}
              <M>X</M>
              的信息，加上在 Alice 已知 <M>X</M> 之外告诉了她多少关于 <M>Y</M>{" "}
              的信息。它从不超过对话长度；而且与长度不同，它在独立副本上严格可加。
            </>
          )}
        </p>
        <p>
          {en
            ? "Additivity is the lever. To show that disjointness, an OR of n ANDs, needs Ω(n) bits, show that any protocol must leak a constant amount of information about each AND."
            : "可加性就是杠杆。要证明不交性（n 个 AND 的 OR）需要 Ω(n) 比特，只需证明任何协议都必须对每一个 AND 泄露常数量的信息。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Price one protocol for AND" : "给一个 AND 协议算账"}</h2>
        <p>
          {en ? (
            <>
              Alice sends <M>x</M>. If <M>x</M> = 0 the answer is 0 and they
              stop; otherwise Bob sends <M>y</M>. The figure computes both
              information terms under two distributions on (<M>x</M>, <M>y</M>
              ).
            </>
          ) : (
            <>
              Alice 发送 <M>x</M>。若 <M>x</M> = 0，答案为 0，对话结束；否则 Bob
              再发送 <M>y</M>。图中在两种分布下计算这两项信息量。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Under μ₁ the protocol reveals ${f3(uni.ic)} bits, as many as it sends on average. Under μ₂ it still sends ${f3(nz.len)} bits on average but reveals only ${f3(nz.ic)}: once x = 1, Bob's y must be 0, so his message teaches Alice nothing.`
              : `在 μ₁ 下，协议泄露 ${f3(uni.ic)} 比特，与平均发送量相同。在 μ₂ 下，平均仍要发送 ${f3(nz.len)} 比特，却只泄露 ${f3(nz.ic)} 比特：一旦 x = 1，Bob 的 y 必为 0，他的消息对 Alice 毫无新意。`
          }
        >
          <CostFigure en={en} />
        </Figure>
        <p>
          {en
            ? "Check one entry by hand. Under μ₂, given y = 0 the bit x is a fair coin and Π reveals it, worth 1 bit with probability 2/3; given y = 1, x is already 0. So I(X; Π | Y) = 2/3."
            : "手算一项核对：在 μ₂ 下，已知 y = 0 时 x 是一枚均匀硬币，Π 把它揭示出来，值 1 比特，这种情形概率为 2/3；已知 y = 1 时 x 必为 0。所以 I(X; Π | Y) = 2/3。"}
        </p>
        <p>
          {en
            ? "Distribution μ₂ is exactly the one that matters for disjointness: it never makes any AND true, so the other coordinates cannot give the answer away."
            : "分布 μ₂ 正是不交性问题需要的：它从不让 AND 为真，于是其他坐标不会把答案泄露出去。"}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Definition and the main theorem" : "定义与主定理"}</h2>
        <p>
          {en ? (
            <>
              Let (<M>X</M>, <M>Y</M>) ~ μ and let Π be the transcript of a
              protocol π, including its public random bits. Private coins are
              allowed. The (internal) information cost and the information
              complexity at error ε are
            </>
          ) : (
            <>
              设 (<M>X</M>, <M>Y</M>) ~ μ，Π 为协议 π
              的对话记录，公共随机数也算在记录里；允许使用私有随机数。（内部）信息代价，以及误差
              ε 下的信息复杂度定义为
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\mathrm{IC}_\mu(\pi) = I(X;\Pi\mid Y) + I(Y;\Pi\mid X), \qquad \mathrm{IC}_\mu(f,\varepsilon) = \inf_{\pi:\ \Pr_\mu[\pi \ne f]\le\varepsilon} \mathrm{IC}_\mu(\pi)`}
        />
        <p>
          {en ? (
            <>
              Write <M>f</M>
              <sup>n</sup> for <M>n</M> independent copies and D<sup>μⁿ</sup>
              <sub>ε</sub>(<M>f</M>
              <sup>n</sup>) for the cost of a deterministic protocol that, on
              inputs from μ<sup>n</sup>, answers <i>each</i> copy correctly with
              probability at least 1 − ε.
            </>
          ) : (
            <>
              记 <M>f</M>
              <sup>n</sup> 为 <M>n</M> 个独立副本，D<sup>μⁿ</sup>
              <sub>ε</sub>(<M>f</M>
              <sup>n</sup>) 为这样的确定性协议的代价：输入取自 μ<sup>n</sup>{" "}
              时，<i>每一个</i>副本都以至少 1 − ε 的概率答对。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en ? "Theorem · Braverman–Rao 2011" : "定理 · Braverman–Rao 2011"
          }
        >
          <MathFormula
            value={String.raw`\lim_{n\to\infty} \frac{D^{\mu^n}_{\varepsilon}(f^n)}{n} = \mathrm{IC}_\mu(f,\varepsilon) \qquad \text{for every } \varepsilon > 0`}
          />
        </Box>
        <p>
          {en
            ? "Information complexity is the exact per-copy price of solving many copies at once, just as entropy is the per-symbol price of compressing a long message."
            : "信息复杂度正是同时解许多副本时每个副本的确切价格，就像熵是压缩长消息时每个符号的确切价格。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "The lower half: information is additive"
            : "下界一半：信息可加"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={en ? "Information never exceeds length." : "信息不超过长度。"}
          open
        >
          <p>
            {en
              ? "Write Π = (R, M₁, …, M_c) with R the public coins. By the chain rule, I(X; Π | Y) = I(X; R | Y) + Σ_j I(X; M_j | Y, R, M_<j). The first term is 0 because R is independent of the inputs. If Bob sends M_j, it is a function of Y, R, M_<j and his private coins; conditioned on Y and the prefix, Bob's coins are independent of X (the prefix fixes a rectangle), so the term is 0. If Alice sends it, the term is at most H(M_j) ≤ 1. Hence I(X; Π | Y) is at most the number of Alice's bits, symmetrically for Bob, and IC_μ(π) ≤ c."
              : "写 Π = (R, M₁, …, M_c)，R 为公共随机数。由链式法则，I(X; Π | Y) = I(X; R | Y) + Σ_j I(X; M_j | Y, R, M_<j)。第一项为 0，因为 R 与输入独立。若 M_j 由 Bob 发出，它是 Y、R、M_<j 与他私有随机数的函数；在给定 Y 与前缀的条件下，Bob 的私有随机数与 X 独立（前缀确定了一块矩形），所以该项为 0。若由 Alice 发出，该项至多 H(M_j) ≤ 1。因此 I(X; Π | Y) 不超过 Alice 发出的比特数，Bob 那一项同理，合起来 IC_μ(π) ≤ c。"}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en ? "Embed one copy into n copies." : "把一个副本嵌进 n 个副本。"
          }
        >
          <p>
            {en
              ? "Let π solve fⁿ on μⁿ. To solve one copy (x, y) ~ μ: publicly pick a random i, set coordinate i to (x, y), and publicly sample X_j for j < i and Y_j for j > i. Alice privately samples X_j for j > i from μ given Y_j, Bob samples Y_j for j < i given X_j. Now the full input is distributed as μⁿ, so running π and reading copy i errs with probability ≤ ε. With the public part P = (i, X_<i, Y_>i), its information toward Bob is"
              : "设 π 在 μⁿ 上解 fⁿ。要解单个副本 (x, y) ~ μ：公开随机选 i，把第 i 个坐标设为 (x, y)，并公开抽取 j < i 的 X_j 与 j > i 的 Y_j。Alice 再按 μ 在给定 Y_j 的条件下私下抽取 j > i 的 X_j，Bob 按给定 X_j 私下抽取 j < i 的 Y_j。这样整个输入恰好服从 μⁿ，运行 π 并读出第 i 个答案，出错概率 ≤ ε。记公开部分为 P = (i, X_<i, Y_>i)，它对 Bob 泄露的信息为"}
          </p>
          <MathFormula
            value={String.raw`\mathbb{E}_i\, I(X_i;\Pi\mid X_{<i},Y_{\ge i}) \le \mathbb{E}_i\, I(X_i;\Pi\mid X_{<i},Y) = \frac{1}{n}\, I(X;\Pi\mid Y)`}
          />
          <p>
            {en
              ? "The inequality holds because X_i is independent of Y_<i given (X_<i, Y_≥i), so adding Y_<i to the condition cannot lower the information; the equality is the chain rule. Bob's side is symmetric, so IC_μ(f, ε) ≤ IC_{μⁿ}(π)/n."
              : "不等号成立，是因为给定 (X_<i, Y_≥i) 时 X_i 与 Y_<i 独立，把 Y_<i 加进条件不会让信息变少；等号是链式法则。Bob 那一项对称，所以 IC_μ(f, ε) ≤ IC_{μⁿ}(π)/n。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en ? "Combine, then the hard direction." : "合起来，再看难的方向。"
          }
        >
          <p>
            {en
              ? "Steps 1 and 2 give D^{μⁿ}_ε(fⁿ) ≥ n · IC_μ(f, ε), the lower half of the theorem. The matching upper half needs compression: Braverman and Rao simulate each message of π, run on many copies in parallel, with communication close to the information it reveals, using correlated sampling. That simulation is omitted here."
              : "第一、二步给出 D^{μⁿ}_ε(fⁿ) ≥ n · IC_μ(f, ε)，即定理的下界一半。相应的上界需要压缩：Braverman 与 Rao 让 π 在许多副本上并行运行，用相关采样模拟每一条消息，使通信量接近它泄露的信息。这一模拟此处从略。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={en ? "From AND to disjointness." : "从 AND 到不交性。"}
        >
          <p>
            {en
              ? "Disjointness asks whether some coordinate has xᵢ = yᵢ = 1. Embedding as in Step 2 with the other coordinates drawn from μ₂ makes them all 0 for AND, so the protocol must solve the AND at coordinate i. The catch: under μ₂ the constant answer 0 is always right, so its information cost can be zero. Bar-Yossef et al. fix this by demanding correctness on every input while measuring information under μ₂, written as a mixture of product distributions via an auxiliary variable. Under that measure AND costs a positive constant, so R(DISJ_n) = Ω(n). The constant analysis is omitted."
              : "不交性问的是是否存在坐标使 xᵢ = yᵢ = 1。按第二步嵌入，其余坐标取自 μ₂，它们的 AND 都是 0，于是协议必须解出第 i 个坐标上的 AND。难点在于：在 μ₂ 下常数答案 0 总是对的，信息代价可以为零。Bar-Yossef 等人的办法是：要求协议在每个输入上都正确，同时借助一个辅助变量把 μ₂ 写成乘积分布的混合，在其下度量信息。在这种度量下 AND 的代价是一个正常数，于是 R(DISJ_n) = Ω(n)。这个常数的分析从略。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "Interactive compression: can every protocol with information cost I and communication C be simulated with I · polylog(C) bits? Known simulations use about √(I·C) · polylog(C) or 2^O(I) bits."
            : "交互压缩：任何信息代价为 I、通信量为 C 的协议，能否用 I · polylog(C) 比特模拟？已知的模拟需要约 √(I·C) · polylog(C) 或 2^O(I) 比特。"}
        </li>
        <li>
          {en
            ? "In the number-on-forehead model every player sees almost all inputs, and the embedding of Step 2 breaks. Is there an information measure with a direct-sum theorem there?"
            : "在额头上的数（NOF）模型中，每个玩家几乎能看到全部输入，第二步的嵌入失效。那里是否存在一种满足直和定理的信息度量？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
