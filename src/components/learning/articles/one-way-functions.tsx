"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Toy discrete exponentiation x ↦ 5^x mod 23, computed at module level ─

const P = 23,
  G = 5;
const powMod = (b: number, e: number, m: number) => {
  let r = 1,
    base = b % m;
  for (let k = e; k > 0; k >>= 1) {
    if (k & 1) r = (r * base) % m;
    base = (base * base) % m;
  }
  return r;
};
const table = Array.from({ length: P - 1 }, (_, x) => powMod(G, x, P));

// Square-and-multiply for G^EXP: the repeated squares and the ones the binary digits pick.
const EXP = 13;
const squares: { k: number; v: number; used: boolean }[] = [];
for (let k = 1, v = G % P; k <= EXP; k *= 2, v = (v * v) % P)
  squares.push({ k, v, used: (EXP & k) !== 0 });
const forward = powMod(G, EXP, P);

// Inversion has no such shortcut here: scan the table.
const TARGET = 7;
const preimage = table.indexOf(TARGET);

function DiscreteLogFigure({ en }: { en: boolean }) {
  const X0 = 60,
    X1 = 500,
    Y0 = 260,
    Y1 = 30;
  const sx = (x: number) => X0 + ((X1 - X0) * x) / (P - 2);
  const sy = (y: number) => Y0 - ((Y0 - Y1) * y) / (P - 1);
  return (
    <svg
      viewBox="0 0 540 300"
      role="img"
      fontFamily="var(--c-serif)"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
    >
      <title>{en ? "Scatter plot of 5^x mod 23" : "5^x mod 23 的散点图"}</title>
      <line x1={X0} y1={Y0} x2={X1 + 10} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[0, 7, 14, 21].map((t) => (
        <text
          key={`x${t}`}
          x={sx(t)}
          y={Y0 + 22}
          fontSize={14}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {t}
        </text>
      ))}
      {[1, 11, 22].map((t) => (
        <text
          key={`y${t}`}
          x={X0 - 10}
          y={sy(t) + 5}
          fontSize={14}
          textAnchor="end"
          fill="var(--r-muted)"
        >
          {t}
        </text>
      ))}
      <text
        x={X1 + 16}
        y={Y0 + 5}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        x
      </text>
      <text x={X0 + 8} y={Y1 - 14} fontSize={15} fill="var(--r-text)">
        {`${G}^x mod ${P}`}
      </text>
      {table.map((y, x) => {
        const hot = x === EXP || x === preimage;
        return (
          <circle
            key={x}
            cx={sx(x)}
            cy={sy(y)}
            r={hot ? 6 : 4}
            fill={
              x === EXP
                ? "var(--r-gold)"
                : x === preimage
                  ? "var(--r-accent)"
                  : "var(--r-text)"
            }
          />
        );
      })}
      <text
        x={sx(EXP) - 10}
        y={sy(forward) - 12}
        fontSize={14}
        textAnchor="end"
        fill="var(--r-gold)"
      >
        {`(${EXP}, ${forward})`}
      </text>
      <text
        x={sx(preimage) + 10}
        y={sy(TARGET) + 22}
        fontSize={14}
        fill="var(--r-accent)"
      >
        {`(${preimage}, ${TARGET})`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["研究主线 · 密码学", "Research line · Cryptography"],
  meta: [
    "约 25 分钟 · 前置：概率、多项式时间、模运算",
    "About 25 min · Needs: probability, polynomial time, modular arithmetic",
  ],
  neighbours: [
    "pseudorandom-functions",
    "public-key",
    "zero-knowledge",
    "p-vs-np",
    "cryptography",
  ],
  history: [
    [
      "1976",
      "Diffie 与 Hellman 在《密码学的新方向》中把单向函数和陷门单向函数摆在公钥密码的核心位置。",
      "Diffie and Hellman, in New Directions in Cryptography, put one-way and trapdoor one-way functions at the heart of public-key cryptography.",
    ],
    [
      "1982",
      "Yao 证明弱单向函数可以放大为强单向函数，并由单向置换构造伪随机生成器。",
      "Yao shows weak one-way functions can be amplified into strong ones, and builds pseudorandom generators from one-way permutations.",
    ],
    [
      "1987",
      "Levin 构造“通用单向函数”：只要存在任何单向函数，它就是单向的。",
      "Levin constructs a universal one-way function: it is one-way as soon as any one-way function exists.",
    ],
    [
      "1989",
      "Goldreich 与 Levin 证明每个单向函数都带有硬核位 ⟨x, r⟩。",
      "Goldreich and Levin show every one-way function has the hard-core bit ⟨x, r⟩.",
    ],
    [
      "1989",
      "Impagliazzo 与 Luby 证明许多密码原语都蕴含单向函数，单向函数因此是最小假设。",
      "Impagliazzo and Luby show many cryptographic primitives imply one-way functions, making them the minimal assumption.",
    ],
    [
      "1999",
      "Håstad、Impagliazzo、Levin 与 Luby 的期刊论文证明：任何单向函数都能造出伪随机生成器。",
      "The journal paper of Håstad, Impagliazzo, Levin and Luby proves that any one-way function yields a pseudorandom generator.",
    ],
    [
      "2020",
      "Liu 与 Pass 证明单向函数存在当且仅当时间受限 Kolmogorov 复杂度在平均意义下轻度困难。",
      "Liu and Pass prove one-way functions exist iff time-bounded Kolmogorov complexity is mildly hard on average.",
    ],
  ],
  papers: [
    ["1982", "A. C. Yao. Theory and applications of trapdoor functions. FOCS."],
    [
      "1987",
      "L. A. Levin. One-way functions and pseudorandom generators. Combinatorica 7(4).",
    ],
    [
      "1989",
      "O. Goldreich, L. A. Levin. A hard-core predicate for all one-way functions. STOC.",
    ],
    [
      "1999",
      "J. Håstad, R. Impagliazzo, L. A. Levin, M. Luby. A pseudorandom generator from any one-way function. SIAM Journal on Computing 28(4).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Is there a function that anyone can evaluate quickly, yet nobody can run
        backwards, not even on a random output, except with negligible luck?
      </>
    ) : (
      <>
        有没有这样的函数：谁都能很快算出它的值，却没人能把它倒推回去，哪怕只是对随机输出，成功的概率也小得可以忽略？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "Easy to mix, hard to unmix" : "容易搅匀，难以分开"}</h2>
        <p>
          {en ? (
            <>
              Stir a drop of ink into water: a few seconds forward, practically
              forever backward. A <b>one-way function</b> is the computational
              version. Computing <M>f</M>(<M>x</M>) is fast, but given <M>y</M>{" "}
              = <M>f</M>(<M>x</M>) for a random <M>x</M>, every efficient
              algorithm fails to find <i>any</i> preimage, except with
              negligible probability.
            </>
          ) : (
            <>
              往水里滴一滴墨水：搅匀只要几秒，分开几乎永远做不到。
              <b>单向函数</b>
              是它的计算版本：算 <M>f</M>(<M>x</M>) 很快；可是对随机的 <M>x</M>
              ，给出 <M>y</M> = <M>f</M>(<M>x</M>)，任何高效算法都找不到
              <i>任意一个</i>原像，除非运气好到可以忽略。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The definition is deliberately average-case. It is not enough that
              some hard <M>y</M> exists, as NP-hardness would give; a key is
              chosen at random, so inversion must fail on typical outputs. That
              is why one-way functions are a stronger hypothesis than P ≠ NP.
            </>
          ) : (
            <>
              这个定义刻意是平均情形的。只存在个别难倒推的 <M>y</M> 还不够（NP
              困难性只保证这一点）；密钥是随机挑的，所以必须在典型输出上倒推失败。这正是单向函数比
              P ≠ NP 更强的原因。
            </>
          )}
        </p>
        <p>
          {en
            ? "Remarkably, this single asymmetry is enough to build pseudorandom generators, pseudorandom functions, private-key encryption, signatures and commitments. Conversely, each of these yields a one-way function. Most of symmetric cryptography stands or falls with it."
            : "神奇的是，单凭这一点不对称，就能造出伪随机生成器、伪随机函数、对称加密、数字签名和承诺方案；反过来，这些原语中的每一个都能造出单向函数。对称密码学的大半，与它同生共死。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "Exponentiate fast, take logarithms slowly"
            : "求幂很快，求对数很慢"}
        </h2>
        <p>
          {en ? (
            <>
              Take the prime <M>p</M> = {P} and <M>g</M> = {G}, which generates
              every nonzero residue. To compute {G}
              <sup>{EXP}</sup> mod {P}, square repeatedly:{" "}
              {squares.map((s) => `${G}^${s.k} ≡ ${s.v}`).join(", ")}. Since{" "}
              {EXP} ={" "}
              {squares
                .filter((s) => s.used)
                .map((s) => s.k)
                .reverse()
                .join(" + ")}
              , multiply the chosen squares to get {G}
              <sup>{EXP}</sup> ≡ {forward}. For an <M>n</M>-bit exponent this
              takes at most 2<M>n</M> multiplications.
            </>
          ) : (
            <>
              取素数 <M>p</M> = {P}，<M>g</M> = {G}
              （它能生成所有非零剩余）。计算 {G}
              <sup>{EXP}</sup> mod {P} 时反复平方：
              {squares.map((s) => `${G}^${s.k} ≡ ${s.v}`).join("，")}。因为{" "}
              {EXP} ={" "}
              {squares
                .filter((s) => s.used)
                .map((s) => s.k)
                .reverse()
                .join(" + ")}
              ，把选中的平方乘起来得 {G}
              <sup>{EXP}</sup> ≡ {forward}。指数有 <M>n</M> 位时，最多做 2
              <M>n</M> 次乘法。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Now go backwards: which <M>x</M> has {G}
              <sup>x</sup> ≡ {TARGET}? The plot below shows no pattern to
              follow, and here we simply scan to find <M>x</M> = {preimage}. For
              a 2048-bit prime the best known classical algorithms are
              subexponential yet still far beyond reach. Nobody has proved that
              no fast method exists, and Shor&apos;s quantum algorithm would
              find one, so discrete exponentiation is a <i>candidate</i> one-way
              function, not a proven one.
            </>
          ) : (
            <>
              现在反过来：哪个 <M>x</M> 满足 {G}
              <sup>x</sup> ≡ {TARGET}
              ？下图看不出可循的规律，这里只能逐个扫描，找到 <M>x</M> ={" "}
              {preimage}。对 2048
              位的素数，已知最好的经典算法虽是次指数的，却仍远不可及。但没有人证明快速方法不存在，而
              Shor 的量子算法确实能快速求解，所以离散指数只是单向函数的
              <i>候选</i>，并未得到证明。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `x ↦ ${G}^x mod ${P} for x = 0, …, ${P - 2}. Gold: the forward computation above; accent: the preimage of ${TARGET} found by search. The values look scattered, and that is the hope behind the assumption.`
              : `x ↦ ${G}^x mod ${P}，x = 0, …, ${P - 2}。金色是上面正向算出的点，强调色是靠搜索找到的 ${TARGET} 的原像。取值看起来杂乱无章，这正是该假设背后的期望。`
          }
        >
          <DiscreteLogFigure en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Definition and the hard-core bit" : "定义与硬核位"}</h2>
        <p>
          {en ? (
            <>
              A function ε(<M>n</M>) is <i>negligible</i> if it is eventually
              below 1/<M>n</M>
              <sup>c</sup> for every constant <M>c</M>. A function <M>f</M> :{" "}
              {"{0,1}"}* → {"{0,1}"}* computable in polynomial time is{" "}
              <i>one-way</i> if for every probabilistic polynomial-time
              algorithm <M>A</M> there is a negligible ε with
            </>
          ) : (
            <>
              若函数 ε(<M>n</M>) 对每个常数 <M>c</M> 最终都小于 1/<M>n</M>
              <sup>c</sup>，称它<i>可忽略</i>。多项式时间可计算的函数 <M>f</M> :{" "}
              {"{0,1}"}* → {"{0,1}"}* 称为<i>单向</i>
              的，如果对每个概率多项式时间算法 <M>A</M>，都有可忽略的 ε 使得
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\Pr_{x \leftarrow \{0,1\}^n}\Big[\, f\big(A(1^n, f(x))\big) = f(x) \,\Big] \;\le\; \varepsilon(n) \quad \text{for all } n.`}
        />
        <p>
          {en
            ? "Hardness to invert does not mean every bit of x is hidden: f(x) may leak half of x. The Goldreich–Levin theorem extracts one bit that is provably as hard to guess as inverting."
            : "难以求逆并不意味着 x 的每一位都被藏住：f(x) 完全可能泄露 x 的一半。Goldreich–Levin 定理找出了一位，可以证明猜它和求逆一样难。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Goldreich–Levin 1989"
              : "定理 · Goldreich–Levin 1989"
          }
        >
          <p>
            {en
              ? "If f is one-way, then for every probabilistic polynomial-time A, with x, r uniform in {0,1}ⁿ,"
              : "若 f 是单向函数，则对每个概率多项式时间算法 A，当 x、r 在 {0,1}ⁿ 中均匀随机时，"}
          </p>
          <MathFormula
            value={String.raw`\Pr_{x,r}\Big[A\big(f(x), r\big) = \langle x, r\rangle\Big] \;\le\; \frac12 + \operatorname{negl}(n), \qquad \langle x,r\rangle = \sum_{i=1}^{n} x_i r_i \bmod 2.`}
          />
        </Box>
        <Box
          kind="lemma"
          title={en ? "What follows from it" : "由此推出的结论"}
        >
          <p>
            {en
              ? "One-way functions exist ⇔ pseudorandom generators exist (HILL 1999) ⇔ pseudorandom functions exist (Goldreich–Goldwasser–Micali) ⇔ digital signature schemes exist (Rompel 1990). And if P = NP, no one-way function exists."
              : "单向函数存在 ⇔ 伪随机生成器存在（HILL 1999）⇔ 伪随机函数存在（Goldreich–Goldwasser–Micali）⇔ 数字签名方案存在（Rompel 1990）。而若 P = NP，则单向函数不存在。"}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "From a bit-guesser to an inverter" : "从猜一位到求逆"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "If P = NP, every f can be inverted."
              : "若 P = NP，每个 f 都能求逆。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Given <M>y</M> and a prefix <M>u</M>, the question &quot;is
                there <M>w</M> with |<M>uw</M>| = <M>n</M> and <M>f</M>(
                <M>uw</M>) = <M>y</M>?&quot; is in NP: the witness is <M>w</M>.
                If P = NP we answer it in polynomial time and fix the preimage
                one bit at a time, trying <M>u</M>0 and otherwise <M>u</M>1.
                After <M>n</M> rounds we hold a preimage. So one-way functions
                require P ≠ NP; the converse is unknown.
              </>
            ) : (
              <>
                给定 <M>y</M> 和前缀 <M>u</M>，问题“是否存在 <M>w</M> 使 |
                <M>uw</M>| = <M>n</M> 且 <M>f</M>(<M>uw</M>) = <M>y</M>”属于
                NP，证书就是 <M>w</M>。若 P =
                NP，就能在多项式时间内回答它，再逐位确定原像：先试 <M>u</M>
                0，不行就取 <M>u</M>1。<M>n</M>{" "}
                轮后得到一个原像。所以单向函数的存在要求 P ≠ NP；反方向未知。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "A good predictor is good on many x."
              : "好的预测器在许多 x 上都好。"
          }
        >
          <p>
            {en ? (
              <>
                We prove Goldreich–Levin in the easier regime: suppose <M>A</M>{" "}
                guesses ⟨<M>x</M>, <M>r</M>⟩ with probability at least 3/4 + ε.
                Call <M>x</M> <i>good</i> if Pr
                <sub>r</sub>[<M>A</M> correct] ≥ 3/4 + ε/2. At least an ε/2
                fraction of <M>x</M> are good: otherwise the overall success
                would be below ε/2 · 1 + 1 · (3/4 + ε/2) = 3/4 + ε.
              </>
            ) : (
              <>
                先在较容易的情形下证明 Goldreich–Levin：设 <M>A</M> 猜中 ⟨
                <M>x</M>, <M>r</M>⟩ 的概率至少是 3/4 + ε。若 Pr<sub>r</sub>[
                <M>A</M> 猜中] ≥ 3/4 + ε/2，称 <M>x</M> 为<i>好的</i>。好的{" "}
                <M>x</M> 至少占 ε/2：否则总成功率将小于 ε/2 · 1 + 1 · (3/4 +
                ε/2) = 3/4 + ε。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Two random queries recover one bit."
              : "两次随机询问还原一位。"
          }
        >
          <p>
            {en ? (
              <>
                Fix a good <M>x</M> and a position <M>i</M>. Pick <M>r</M> at
                random and output <M>A</M>(<M>f</M>(<M>x</M>), <M>r</M>) ⊕{" "}
                <M>A</M>(<M>f</M>(<M>x</M>), <M>r</M> ⊕ <M>e</M>
                <sub>i</sub>). Each query point is uniformly distributed, so
                each answer is wrong with probability at most 1/4 − ε/2, and
                both are right with probability at least 1/2 + ε. When both are
                right the output is ⟨<M>x</M>, <M>r</M>⟩ ⊕ ⟨<M>x</M>, <M>r</M> ⊕{" "}
                <M>e</M>
                <sub>i</sub>⟩ = <M>x</M>
                <sub>i</sub>, by linearity of the inner product.
              </>
            ) : (
              <>
                固定一个好的 <M>x</M> 和位置 <M>i</M>。随机取 <M>r</M>，输出{" "}
                <M>A</M>(<M>f</M>(<M>x</M>), <M>r</M>) ⊕ <M>A</M>(<M>f</M>(
                <M>x</M>), <M>r</M> ⊕ <M>e</M>
                <sub>i</sub>
                )。两个询问点各自都是均匀分布的，所以每个回答出错的概率至多 1/4
                − ε/2，两者同时正确的概率至少 1/2 +
                ε。两者都对时，由内积的线性，输出恰为 ⟨<M>x</M>, <M>r</M>⟩ ⊕ ⟨
                <M>x</M>, <M>r</M> ⊕ <M>e</M>
                <sub>i</sub>⟩ = <M>x</M>
                <sub>i</sub>。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Majority vote, union bound, contradiction."
              : "多数表决、并集界、矛盾。"
          }
        >
          <p>
            {en ? (
              <>
                Repeat step 3 with <M>t</M> = ⌈ln(2<M>n</M>)/(2ε²)⌉ independent{" "}
                <M>r</M> and take the majority. By the Chernoff–Hoeffding bound
                each bit is wrong with probability at most 1/(2<M>n</M>), so all{" "}
                <M>n</M> bits are right with probability at least 1/2. The
                inverter therefore succeeds with probability at least ε/4 in
                polynomial time, which is non-negligible whenever ε is,
                contradicting one-wayness. The full theorem (success 1/2 + ε)
                needs one more idea omitted here: instead of querying <M>A</M>{" "}
                at <M>r</M>, guess ⟨<M>x</M>, <M>s</M>
                <sub>j</sub>⟩ for O(log(<M>n</M>/ε)) random seeds, combine the
                seeds into many pairwise-independent <M>r</M> with known inner
                products, and replace Chernoff by Chebyshev.
              </>
            ) : (
              <>
                用 <M>t</M> = ⌈ln(2<M>n</M>)/(2ε²)⌉ 个独立的 <M>r</M>{" "}
                重复第三步，取多数。由 Chernoff–Hoeffding
                界，每一位出错的概率至多 1/(2<M>n</M>)，于是 <M>n</M>{" "}
                位全对的概率至少 1/2。这样得到的求逆算法在多项式时间内以至少 ε/4
                的概率成功；只要 ε 不可忽略，这就与单向性矛盾。完整定理（成功率
                1/2 + ε）还需要一个这里省略的想法：不再在 <M>r</M> 处询问{" "}
                <M>A</M>，而是对 O(log(<M>n</M>
                /ε)) 个随机种子 <M>s</M>
                <sub>j</sub> 猜出 ⟨<M>x</M>, <M>s</M>
                <sub>j</sub>⟩，由种子组合出大量两两独立、内积已知的 <M>r</M>
                ，并用 Chebyshev 不等式代替 Chernoff 界。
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
            ? "Do one-way functions exist at all? A proof would separate P from NP, and even P ≠ NP is not known to imply them."
            : "单向函数究竟是否存在？证明它存在就能分开 P 与 NP，而即使 P ≠ NP 也不知道能否推出它。"}
        </li>
        <li>
          {en
            ? "Can one-way functions be built from worst-case hardness, e.g. NP ⊄ BPP? Known results rule out only restricted (black-box, non-adaptive) reductions."
            : "能否从最坏情形困难性（如 NP ⊄ BPP）构造单向函数？已知结果只排除了受限的（黑盒、非自适应）归约。"}
        </li>
        <li>
          {en
            ? "Do one-way functions imply public-key encryption? Impagliazzo and Rudich (1989) ruled out black-box constructions; non-black-box ones remain open."
            : "单向函数能否推出公钥加密？Impagliazzo 与 Rudich（1989）排除了黑盒构造，非黑盒构造仍是开放的。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
