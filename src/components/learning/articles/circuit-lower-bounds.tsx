"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the figure and the worked examples ────────────────

/** log2 of the number of circuits with s binary gates on n inputs: at most (16 (n+s)^2)^s. */
const logCircuits = (n: number, s: number) => s * (4 + 2 * Math.log2(n + s));

/** Smallest s whose circuit count can reach all 2^(2^n) functions (log2 count >= 2^n). */
function shannonSize(n: number) {
  const target = 2 ** n;
  let lo = 1,
    hi = 2 ** n;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (logCircuits(n, mid) >= target) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const shannonRows = [10, 16, 20, 30].map((n) => ({
  n,
  s: shannonSize(n),
  ref: 2 ** n / n,
}));
const N_FIG = 10;
const S_FIG = shannonSize(N_FIG);

/** Parity: every DNF term contained in the odd set must fix all n variables. */
function parityFacts(n: number) {
  const odd = (m: number) => {
    let c = 0;
    for (let i = 0; i < n; i++) c += (m >> i) & 1;
    return c % 2 === 1;
  };
  let oddPoints = 0;
  for (let m = 0; m < 1 << n; m++) if (odd(m)) oddPoints++;
  // A term assigns each variable to 0, 1 or "free"; code 0/1/2.
  let shortTerms = 0;
  const total = 3 ** n;
  for (let code = 0; code < total; code++) {
    let c = code,
      fixedMask = 0,
      fixedVal = 0,
      fixed = 0;
    for (let i = 0; i < n; i++) {
      const d = c % 3;
      c = Math.floor(c / 3);
      if (d < 2) {
        fixedMask |= 1 << i;
        fixedVal |= d << i;
        fixed++;
      }
    }
    if (fixed === n) continue;
    let allOdd = true;
    for (let m = 0; m < 1 << n && allOdd; m++)
      if ((m & fixedMask) === fixedVal && !odd(m)) allOdd = false;
    if (allOdd) shortTerms++;
  }
  return { n, oddPoints, shortTerms };
}
const parityRows = [1, 2, 3, 4, 5].map(parityFacts);

// Plot geometry for the counting figure.
const X0 = 70,
  X1 = 490,
  Y0 = 250,
  Y1 = 40;
const S_MAX = 110,
  V_MAX = 2000;
const px = (s: number) => X0 + ((X1 - X0) * s) / S_MAX;
const py = (v: number) => Y0 - ((Y0 - Y1) * v) / V_MAX;
const curve = Array.from({ length: S_MAX + 1 }, (_, s) => s)
  .map(
    (s, i) =>
      `${i ? "L" : "M"}${px(s).toFixed(1)},${py(logCircuits(N_FIG, s)).toFixed(1)}`,
  )
  .join(" ");

function CountingPlot({ en }: { en: boolean }) {
  const target = 2 ** N_FIG;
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
          ? "Counting circuits versus counting functions for n = 10"
          : "n = 10 时电路个数与函数个数的比较"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[0, 50, 100].map((t) => (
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
      {[0, 1000, 2000].map((t) => (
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
        x={X1 + 8}
        y={Y0 + 5}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        s
      </text>
      <text
        x={X0 + 8}
        y={Y1 - 16}
        fontSize={14}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        {en ? "log₂ of a count" : "计数的 log₂"}
      </text>
      <path d={curve} fill="none" stroke="var(--r-text)" strokeWidth={2} />
      <line
        x1={X0}
        y1={py(target)}
        x2={X1}
        y2={py(target)}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <text
        x={X1}
        y={py(target) - 8}
        fontSize={14}
        textAnchor="end"
        fill="var(--r-text)"
      >
        {en
          ? `all functions: log₂ = 2ⁿ = ${target}`
          : `全部函数：log₂ = 2ⁿ = ${target}`}
      </text>
      <line
        x1={px(S_FIG)}
        y1={py(target)}
        x2={px(S_FIG)}
        y2={Y0}
        stroke="var(--r-gold)"
        strokeDasharray="4 4"
      />
      <circle cx={px(S_FIG)} cy={py(target)} r={5} fill="var(--r-gold)" />
      <text x={px(S_FIG) + 10} y={Y0 - 10} fontSize={14} fill="var(--r-gold)">
        {`s = ${S_FIG}`}
      </text>
      <text
        x={px(60)}
        y={py(logCircuits(N_FIG, 100)) + 26}
        fontSize={14}
        fill="var(--r-text)"
      >
        {en ? "≤ log₂ #circuits" : "≤ log₂（电路个数）"}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 计算复杂性", "Classic problem · Complexity"],
  meta: [
    "约 25 分钟 · 前置：布尔函数、渐近记号、基本概率",
    "About 25 min · Needs: Boolean functions, asymptotic notation, basic probability",
  ],
  neighbours: [
    "p-vs-np",
    "sat-completeness",
    "boolean-fourier",
    "pseudorandom-functions",
    "one-way-functions",
  ],
  history: [
    [
      "1949",
      "Shannon 用计数论证说明：几乎所有 n 元布尔函数都需要约 2ⁿ/n 规模的电路。",
      "Shannon uses a counting argument to show that almost every n-bit Boolean function needs circuits of size about 2ⁿ/n.",
    ],
    [
      "1981",
      "Furst、Saxe 与 Sipser 证明奇偶函数不在常数深度的多项式规模电路中；Ajtai 随后独立得到同一结论。",
      "Furst, Saxe and Sipser prove that parity has no polynomial-size constant-depth circuits; Ajtai independently obtains the same result soon after.",
    ],
    [
      "1985",
      "Razborov 证明团问题的单调电路必须有超多项式规模；Andreev 同期对另一个 NP 函数得到类似结论。",
      "Razborov proves that monotone circuits for CLIQUE need superpolynomial size; Andreev obtains a similar result for another NP function at about the same time.",
    ],
    [
      "1986",
      "Håstad 的开关引理给出深度 d 的电路计算奇偶函数所需规模的几乎最优下界。",
      "Håstad's switching lemma gives almost tight size bounds for depth-d circuits computing parity.",
    ],
    [
      "1987",
      "Razborov 与 Smolensky 证明：模 p 计数不能被带模 q 门的常数深度电路计算（p、q 为不同素数幂）。",
      "Razborov and Smolensky show that counting modulo p cannot be done by constant-depth circuits with mod-q gates, for p and q powers of distinct primes.",
    ],
    [
      "1994",
      "Razborov 与 Rudich 提出“自然证明”，说明在密码学假设下这类证明无法分离 NP 与 P/poly。",
      "Razborov and Rudich introduce natural proofs and show that, under cryptographic assumptions, such proofs cannot separate NP from P/poly.",
    ],
    [
      "2011",
      "Williams 证明 NEXP 不含于 ACC⁰，首次由算法推出一般意义上的电路下界。",
      "Williams proves that NEXP is not contained in ACC⁰, the first circuit lower bound obtained by turning algorithms into lower bounds.",
    ],
  ],
  papers: [
    [
      "1949",
      "C. E. Shannon. The synthesis of two-terminal switching circuits. Bell System Technical Journal 28(1).",
    ],
    [
      "1984",
      "M. Furst, J. B. Saxe, M. Sipser. Parity, circuits, and the polynomial-time hierarchy. Mathematical Systems Theory 17(1).",
    ],
    [
      "1986",
      "J. Håstad. Almost optimal lower bounds for small depth circuits. Proceedings of STOC 1986.",
    ],
    [
      "1997",
      "A. A. Razborov, S. Rudich. Natural proofs. Journal of Computer and System Sciences 55(1).",
    ],
    [
      "2014",
      "R. Williams. Nonuniform ACC circuit lower bounds. Journal of the ACM 61(1).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Almost every Boolean function is brutally hard to compute with circuits,
        and yet nobody can exhibit one such function that we can write down. Why
        is proving hardness so much harder than finding it?
      </>
    ) : (
      <>
        几乎每个布尔函数都难以用电路高效计算，可没有人能写出一个具体的例子并证明它难。为什么证明“难”比找到“难”困难得多？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "Too many functions, too few small circuits"
            : "函数太多，小电路太少"}
        </h2>
        <p>
          {en ? (
            <>
              A <b>circuit</b> is a recipe: wires carry bits, gates (AND, OR,
              NOT, or any two-input operation) combine them, and its <b>size</b>{" "}
              is the number of gates. A function of <M>n</M> bits is just a
              table with 2
              <sup>
                <M>n</M>
              </sup>{" "}
              rows, so there are 2
              <sup>
                2
                <sup>
                  <M>n</M>
                </sup>
              </sup>{" "}
              of them. A circuit with <M>s</M> gates, on the other hand, is
              described by about <M>s</M> log <M>s</M> bits of choices. Small
              descriptions cannot name all the big tables: when <M>s</M> is much
              smaller than 2
              <sup>
                <M>n</M>
              </sup>
              /<M>n</M>, there are simply fewer circuits than functions.
            </>
          ) : (
            <>
              <b>电路</b>
              是一份配方：导线传递比特，门（与、或、非，或任意二元运算）把它们组合起来，
              <b>规模</b>
              就是门的个数。<M>n</M> 个比特的函数不过是一张有 2
              <sup>
                <M>n</M>
              </sup>{" "}
              行的表，所以这样的函数共有 2
              <sup>
                2
                <sup>
                  <M>n</M>
                </sup>
              </sup>{" "}
              个。而含 <M>s</M> 个门的电路，只需要大约 <M>s</M> log <M>s</M>{" "}
              比特的选择就能描述。短描述不可能命名所有的大表：当 <M>s</M> 远小于
              2
              <sup>
                <M>n</M>
              </sup>
              /<M>n</M> 时，电路就是比函数少。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              So hard functions exist in overwhelming numbers, and a random
              function is hard with probability almost one. The trouble is that
              this argument is a pigeonhole count: it points at the crowd
              without pointing at any individual. To show that SAT, or CLIQUE,
              or any function we can actually write down needs big circuits, we
              must look inside the circuit and find a reason it cannot be small.
              That is where every general technique has so far stalled.
            </>
          ) : (
            <>
              因此难函数不仅存在，而且多到压倒性的地步：随机一个函数几乎必然是难的。麻烦在于，这个论证是鸽笼式的计数，它指向“一大群”，却指不出其中任何一个。要证明
              SAT、团问题，或任何我们能具体写出的函数需要大电路，就必须钻进电路内部，找出它不可能很小的理由。至今所有通用技术都卡在了这里。
            </>
          )}
        </p>
        <p>
          {en
            ? "The stakes are high: if some function in NP needs superpolynomial circuits, then P ≠ NP. Circuit lower bounds are the non-uniform shadow of the biggest question in the field."
            : "赌注很大：只要 NP 中有一个函数需要超多项式规模的电路，就推出 P ≠ NP。电路下界是该领域最大问题在非一致模型中的影子。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Two counts you can verify" : "两个可以亲手验证的计数"}</h2>
        <p>
          {en ? (
            <>
              <b>Counting circuits.</b> Take circuits over all 16 two-input
              gates. Gate <M>i</M> chooses its operation (16 ways) and two
              earlier nodes to read from (at most (<M>n</M> + <M>s</M>)² ways),
              so at most (16(<M>n</M> + <M>s</M>)²)
              <sup>
                <M>s</M>
              </sup>{" "}
              circuits have <M>s</M> gates. Once log₂ of this number is below 2
              <sup>
                <M>n</M>
              </sup>
              , some function has no circuit that small. Computed from this
              formula, the least size that cannot yet be ruled out for the
              hardest function is{" "}
              {shannonRows
                .map(
                  (r) =>
                    `n = ${r.n}: ${r.s.toLocaleString("en-US")} (2ⁿ/n ≈ ${Math.round(r.ref).toLocaleString("en-US")})`,
                )
                .join("; ")}
              . Even for 10 variables, some function needs {S_FIG} gates, and
              the bound tracks 2
              <sup>
                <M>n</M>
              </sup>
              /<M>n</M> from there.
            </>
          ) : (
            <>
              <b>数电路。</b>
              考虑由全部 16 种二元门搭成的电路。第 <M>i</M> 个门要选一种运算（16
              种）和两个更早的节点作为输入（至多 (<M>n</M> + <M>s</M>)²
              种），所以含 <M>s</M> 个门的电路至多有 (16(
              <M>n</M> + <M>s</M>)²)
              <sup>
                <M>s</M>
              </sup>{" "}
              个。只要这个数的 log₂ 小于 2
              <sup>
                <M>n</M>
              </sup>
              ，就必有某个函数没有这么小的电路。按此公式算出，最难函数的规模下界依次为：
              {shannonRows
                .map(
                  (r) =>
                    `n = ${r.n}：${r.s.toLocaleString("en-US")}（2ⁿ/n ≈ ${Math.round(r.ref).toLocaleString("en-US")}）`,
                )
                .join("；")}
              。哪怕只有 10 个变量，也有函数至少需要 {S_FIG} 个门，此后下界与 2
              <sup>
                <M>n</M>
              </sup>
              /<M>n</M> 同阶。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `For n = 10, the curve is the upper bound s(4 + 2 log₂(n + s)) on log₂ of the number of s-gate circuits. It crosses the number of bits in a truth table, 2¹⁰ = 1024, at s = ${S_FIG} (gold): below that, circuits cannot name every function.`
              : `n = 10 时，曲线是含 s 个门的电路个数的 log₂ 上界 s(4 + 2 log₂(n + s))。它在 s = ${S_FIG} 处（金色）越过真值表的比特数 2¹⁰ = 1024：此前，电路数量不足以命名所有函数。`
          }
        >
          <CountingPlot en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              <b>A restricted model where the answer is exact.</b> Allow ANDs
              and ORs of unbounded fan-in, and ask for a depth-2 formula (a DNF)
              for parity of <M>n</M> bits. A term fixing only some of the
              variables always contains both an odd and an even input, so every
              term that implies parity must fix all <M>n</M> variables and
              covers a single input. Brute-force check over all 3
              <sup>
                <M>n</M>
              </sup>{" "}
              possible terms:{" "}
              {parityRows
                .map(
                  (r) =>
                    `n = ${r.n}: ${r.oddPoints} odd inputs, ${r.shortTerms} shorter terms inside them`,
                )
                .join("; ")}
              . So the DNF needs 2
              <sup>
                <M>n</M>−1
              </sup>{" "}
              terms, while <M>n</M> − 1 XOR gates of fan-in 2 compute the same
              function. Depth is what costs.
            </>
          ) : (
            <>
              <b>一个能算出精确答案的受限模型。</b>
              允许任意扇入的与门和或门，要求用深度为 2 的公式（DNF）计算{" "}
              <M>n</M>{" "}
              个比特的奇偶函数。只固定部分变量的项，必然同时包含奇数输入和偶数输入，因此凡是蕴含奇偶函数的项都必须固定全部
              <M>n</M> 个变量，且只覆盖一个输入。对全部 3
              <sup>
                <M>n</M>
              </sup>{" "}
              种项穷举检验：
              {parityRows
                .map(
                  (r) =>
                    `n = ${r.n}：奇输入 ${r.oddPoints} 个，包含于其中的较短项 ${r.shortTerms} 个`,
                )
                .join("；")}
              。所以这个 DNF 需要 2
              <sup>
                <M>n</M>−1
              </sup>{" "}
              个项，而 <M>n</M> − 1 个扇入为 2
              的异或门就能计算同一函数。代价来自深度。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Circuits, counting and the known lower bounds"
            : "电路、计数与已知的下界"}
        </h2>
        <p>
          {en ? (
            <>
              A <i>circuit</i> on <M>n</M> inputs is a directed acyclic graph
              whose sources are the variables <M>x</M>
              <sub>1</sub>, …, <M>x</M>
              <sub>
                <M>n</M>
              </sub>{" "}
              and constants, and whose other nodes are gates. Its size is the
              number of gates and its depth is the length of a longest path. The
              circuit complexity <M>C</M>(<M>f</M>) is the least size of a
              circuit over the two-input basis computing <M>f</M>. A family (
              <M>f</M>
              <sub>
                <M>n</M>
              </sub>
              ) lies in P/poly if <M>C</M>(<M>f</M>
              <sub>
                <M>n</M>
              </sub>
              ) is bounded by a polynomial in <M>n</M>. The class AC⁰ allows
              unbounded fan-in AND/OR gates but only constant depth and
              polynomial size.
            </>
          ) : (
            <>
              <i>电路</i>是有向无环图：源点是变量 <M>x</M>
              <sub>1</sub>, …, <M>x</M>
              <sub>
                <M>n</M>
              </sub>{" "}
              和常数，其余节点是门。规模是门的个数，深度是最长路径的长度。电路复杂度{" "}
              <M>C</M>(<M>f</M>) 是用二元门基计算 <M>f</M> 的最小电路规模。若{" "}
              <M>C</M>(<M>f</M>
              <sub>
                <M>n</M>
              </sub>
              ) 被 <M>n</M> 的某个多项式界住，就说函数族 (<M>f</M>
              <sub>
                <M>n</M>
              </sub>
              ) 属于 P/poly。类 AC⁰
              允许任意扇入的与、或门，但要求深度为常数、规模为多项式。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Counting bound (Shannon 1949, Lupanov 1958)"
              : "定理 · 计数下界（Shannon 1949，Lupanov 1958）"
          }
        >
          <p>
            {en
              ? "For all sufficiently large n (n ≥ 10 suffices), all but a doubly exponentially small fraction of n-bit Boolean functions are hard:"
              : "对所有足够大的 n（n ≥ 10 即可），除去双指数小的一小撮之外，所有 n 元布尔函数都是难的："}
          </p>
          <MathFormula
            value={String.raw`\Pr_{f}\Big[\, C(f) > \frac{2^n}{3n} \Big] \;\ge\; 1 - 2^{-2^n/3}.`}
          />
          <p>
            {en
              ? "This is tight up to a constant: Lupanov showed that every function has a circuit of size O(2^n/n), so"
              : "它在常数倍内是紧的：Lupanov 证明每个函数都有规模为 O(2^n/n) 的电路，因此"}
          </p>
          <MathFormula
            value={String.raw`\max_{f:\{0,1\}^n\to\{0,1\}} C(f) \;=\; \Theta\!\Big(\frac{2^n}{n}\Big).`}
          />
        </Box>
        <p>
          {en
            ? "Explicit functions are a different story. The following results are about restricted circuit models and are proved by looking inside the circuit."
            : "具体函数则是另一回事。下面的结果都针对受限电路模型，靠的是深入电路内部的分析。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Parity is not in AC⁰ (Furst–Saxe–Sipser, Ajtai, Yao, Håstad)"
              : "定理 · 奇偶函数不在 AC⁰ 中（Furst–Saxe–Sipser、Ajtai、Yao、Håstad）"
          }
        >
          <p>
            {en
              ? "Every depth-d circuit with unbounded fan-in AND/OR/NOT gates computing the parity of n bits has size"
              : "任何深度为 d、由任意扇入的与、或、非门搭成、计算 n 个比特奇偶的电路，规模至少为"}
          </p>
          <MathFormula
            value={String.raw`2^{\Omega\left(n^{1/(d-1)}\right)}.`}
          />
          <p>
            {en
              ? "In particular parity has no polynomial-size constant-depth circuits."
              : "特别地，奇偶函数没有多项式规模的常数深度电路。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              Two more landmarks. A <i>monotone</i> circuit uses only AND and OR
              (no negation); Razborov (1985) proved that monotone circuits for
              CLIQUE need superpolynomial size, and Alon and Boppana (1987)
              improved the bound to 2
              <sup>
                Ω((<M>n</M>/log <M>n</M>)<sup>1/3</sup>)
              </sup>
              . Smolensky and Razborov (1987) showed that adding mod-<M>q</M>{" "}
              gates to AC⁰ does not help count modulo a different prime <M>p</M>
              . Beyond such restricted classes the picture is thin: for an
              explicit function, the best bound on general circuits over the
              full two-input basis is about 3<M>n</M> (Blum 1984), nudged to 3.1
              <M>n</M> − <i>o</i>(<M>n</M>) by Li and Yang (2022).
            </>
          ) : (
            <>
              另外两个里程碑。<i>单调</i>
              电路只用与、或门（不含取反）：Razborov（1985）证明团问题的单调电路规模超多项式，Alon
              与 Boppana（1987）把下界改进到 2
              <sup>
                Ω((<M>n</M>/log <M>n</M>)<sup>1/3</sup>)
              </sup>
              。Smolensky 与 Razborov（1987）证明，给 AC⁰ 加上模 <M>q</M>{" "}
              门，仍不能计算模另一个素数 <M>p</M>{" "}
              的计数。除去这类受限模型，局面相当稀薄：对一般电路（完整二元门基），具体函数的最好下界约为
              3<M>n</M>（Blum 1984），Li 与 Yang（2022）将其推进到 3.1<M>n</M> −{" "}
              <i>o</i>(<M>n</M>)。
            </>
          )}
        </p>
        <p>
          {en
            ? "The natural-proofs barrier explains why the restricted-model techniques do not simply scale up. Think of a property Γ of truth tables, i.e. of functions."
            : "“自然证明”屏障解释了为什么受限模型中的技术不能直接放大。设 Γ 是真值表（即函数）的某种性质。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Definition and theorem · Natural proofs (Razborov–Rudich 1994)"
              : "定义与定理 · 自然证明（Razborov–Rudich 1994）"
          }
        >
          <p>
            {en
              ? "A natural proof against P/poly is a property Γ = (Γₙ) of n-bit functions with three features:"
              : "针对 P/poly 的自然证明，是 n 元函数的一个性质 Γ = (Γₙ)，满足三条："}
          </p>
          <MathFormula
            value={String.raw`\text{constructive: } f\in\Gamma_n \text{ is decidable in time } 2^{O(n)};\quad \text{large: } |\Gamma_n|\ge 2^{-O(n)}\cdot 2^{2^n};\quad \text{useful: } f_n\in\Gamma_n \Rightarrow (f_n)\notin \mathsf{P/poly}.`}
          />
          <p>
            {en
              ? "If there are pseudorandom function generators secure against circuits of size 2^{n^ε} for some ε > 0 (this follows from one-way functions with such hardness), then no natural proof against P/poly exists."
              : "若存在对规模 2^{n^ε}（某个 ε > 0）的电路都安全的伪随机函数生成器（子指数难度的单向函数即可推出），则不存在针对 P/poly 的自然证明。"}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>
          {en ? "Counting, switching and the barrier" : "计数、开关与屏障"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en ? "Count the circuits with s gates." : "数一数含 s 个门的电路。"
          }
          open
        >
          <p>
            {en
              ? "Pad every circuit with fewer gates by copy gates so that it has exactly s, and take the last gate as the output. Gate i picks one of 16 binary operations and two predecessors among the n inputs and the earlier gates, at most n + s choices each. Hence"
              : "含门数不足 s 的电路，可用复制门补足到恰好 s 个，并规定最后一个门为输出。第 i 个门从 16 种二元运算中选一种，再从 n 个输入和之前的门中选两个前驱，每个至多 n + s 种选法。于是"}
          </p>
          <MathFormula
            value={String.raw`\#\{\text{circuits with } s \text{ gates}\} \;\le\; \big(16\,(n+s)^2\big)^{s}.`}
          />
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Choose s = 2ⁿ/(3n) and compare."
              : "取 s = 2ⁿ/(3n)，与函数总数比较。"
          }
        >
          <p>
            {en ? (
              <>
                For <M>n</M> ≥ 10 we have <M>n</M> + <M>s</M> ≤ 2
                <sup>
                  <M>n</M>
                </sup>
                /(2<M>n</M>), so log₂(16(<M>n</M> + <M>s</M>)²) ≤ 2<M>n</M> + 2
                − 2 log₂ <M>n</M>. Multiplying by <M>s</M> = 2
                <sup>
                  <M>n</M>
                </sup>
                /(3<M>n</M>) gives at most (2/3)·2
                <sup>
                  <M>n</M>
                </sup>
                , because 2 − 2 log₂ <M>n</M> &lt; <M>n</M>. So fewer than 2
                <sup>
                  (2/3)2
                  <sup>
                    <M>n</M>
                  </sup>
                </sup>{" "}
                functions have circuits of size <M>s</M>; out of 2
                <sup>
                  2
                  <sup>
                    <M>n</M>
                  </sup>
                </sup>{" "}
                functions, the fraction is at most 2
                <sup>
                  −2
                  <sup>
                    <M>n</M>
                  </sup>
                  /3
                </sup>
                . Everything else needs more than <M>s</M> gates.
              </>
            ) : (
              <>
                当 <M>n</M> ≥ 10 时，<M>n</M> + <M>s</M> ≤ 2
                <sup>
                  <M>n</M>
                </sup>
                /(2<M>n</M>)，故 log₂(16(<M>n</M> + <M>s</M>)²) ≤ 2<M>n</M> + 2
                − 2 log₂ <M>n</M>。乘以 <M>s</M> = 2
                <sup>
                  <M>n</M>
                </sup>
                /(3<M>n</M>)，由于 2 − 2 log₂ <M>n</M> &lt; <M>n</M>
                ，结果至多是 (2/3)·2
                <sup>
                  <M>n</M>
                </sup>
                。所以规模不超过 <M>s</M> 的函数少于 2
                <sup>
                  (2/3)2
                  <sup>
                    <M>n</M>
                  </sup>
                </sup>{" "}
                个，占全部 2
                <sup>
                  2
                  <sup>
                    <M>n</M>
                  </sup>
                </sup>{" "}
                个函数的比例至多为 2
                <sup>
                  −2
                  <sup>
                    <M>n</M>
                  </sup>
                  /3
                </sup>
                。其余函数都需要超过 <M>s</M> 个门。
              </>
            )}
          </p>
          <p>
            {en
              ? "Notice what the proof does not give: the count is not constructive. It cannot tell us which functions are hard, and deciding whether a given truth table is hard is exactly the sort of question that natural proofs will turn out to resist."
              : "注意这个证明没有给出什么：计数不是构造性的，它说不出哪些函数是难的；而判定某张真值表是否“难”，恰是自然证明将要受阻的地方。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Parity versus AC⁰: the switching lemma."
              : "奇偶函数对 AC⁰：开关引理。"
          }
        >
          <p>
            {en ? (
              <>
                A random restriction ρ keeps each variable free with probability{" "}
                <M>p</M> and sets the rest to random constants. Håstad&apos;s
                switching lemma: if <M>F</M> is a DNF whose terms have width at
                most <M>t</M>, then
              </>
            ) : (
              <>
                随机限制 ρ 让每个变量以概率 <M>p</M>{" "}
                保持自由，其余变量取随机常数。Håstad 开关引理：若 <M>F</M>{" "}
                是各项宽度至多为 <M>t</M> 的 DNF，则
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\Pr_{\rho}\Big[\, \operatorname{DT}\big(F|_{\rho}\big) \ge k \Big] \;\le\; (C\,p\,t)^{k},`}
          />
          <p>
            {en ? (
              <>
                where DT is decision-tree depth and <M>C</M> is an absolute
                constant. With <M>p</M> about 1/<M>t</M> this says that, after
                restriction, a DNF is almost surely a shallow decision tree, and
                a shallow decision tree can be rewritten as a CNF of small
                width. Apply this to the bottom two layers of a depth-
                <M>d</M> circuit: they merge, and the depth drops by one at the
                price of fewer variables. After <M>d</M> − 2 rounds the circuit
                is a shallow decision tree on the surviving variables. But
                parity restricted to any set of free variables is still a parity
                (or its negation) of them, and parity of <M>m</M> variables
                needs decision-tree depth <M>m</M>. Balancing the parameters
                gives the size bound 2
                <sup>
                  Ω(<M>n</M>
                  <sup>
                    1/(<M>d</M>−1)
                  </sup>
                  )
                </sup>
                .
              </>
            ) : (
              <>
                其中 DT 表示决策树深度，<M>C</M> 是绝对常数。取 <M>p</M> 约为 1/
                <M>t</M>，这说的是：限制之后，DNF
                几乎必然化为浅决策树，而浅决策树又能改写成宽度很小的
                CNF。把它用在深度为 <M>d</M>{" "}
                的电路最底下两层上，这两层合并，深度减一，代价是变量变少。重复{" "}
                <M>d</M> − 2
                轮后，电路成为存活变量上的浅决策树。可奇偶函数限制到任意自由变量集合上，仍是这些变量的奇偶（或其取反），
                <M>m</M> 个变量的奇偶需要深度为 <M>m</M>{" "}
                的决策树。调好各轮参数，便得到规模下界 2
                <sup>
                  Ω(<M>n</M>
                  <sup>
                    1/(<M>d</M>−1)
                  </sup>
                  )
                </sup>
                。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "A natural proof would break pseudorandomness."
              : "自然证明会攻破伪随机性。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose Γ is a natural proof against P/poly, and let (<M>f</M>
                <sub>
                  <M>k</M>
                </sub>
                ) be a pseudorandom function family with key length <M>n</M>,
                secure against size 2
                <sup>
                  <M>n</M>
                  <sup>ε</sup>
                </sup>
                . Restrict its inputs to <M>m</M> = <M>n</M>
                <sup>ε/2</sup> bits, so each truth table has length 2
                <sup>
                  <M>m</M>
                </sup>
                . Each <M>f</M>
                <sub>
                  <M>k</M>
                </sub>{" "}
                has circuits of size polynomial in <M>n</M>, hence in <M>m</M>,
                so by usefulness it lies outside Γ. A truly random function lies
                in Γ with probability at least 2
                <sup>
                  −O(<M>m</M>)
                </sup>{" "}
                by largeness. Constructivity says that a test running in time 2
                <sup>
                  O(<M>m</M>)
                </sup>{" "}
                ≤ 2
                <sup>
                  <M>n</M>
                  <sup>ε</sup>
                </sup>{" "}
                tells the two apart with advantage 2
                <sup>
                  −O(<M>m</M>)
                </sup>
                . That is a distinguisher too efficient for the assumed
                security. Contradiction.
              </>
            ) : (
              <>
                设 Γ 是针对 P/poly 的自然证明，(<M>f</M>
                <sub>
                  <M>k</M>
                </sub>
                ) 是密钥长度为 <M>n</M>、对规模 2
                <sup>
                  <M>n</M>
                  <sup>ε</sup>
                </sup>{" "}
                的电路安全的伪随机函数族。把输入长度限制在 <M>m</M> = <M>n</M>
                <sup>ε/2</sup> 个比特，于是每张真值表长 2
                <sup>
                  <M>m</M>
                </sup>
                。每个 <M>f</M>
                <sub>
                  <M>k</M>
                </sub>{" "}
                都有规模为 <M>n</M> 的多项式（因而也是 <M>m</M>{" "}
                的多项式）的电路，由有用性，它不在 Γ
                中。真正随机的函数则由“大”性以至少 2
                <sup>
                  −O(<M>m</M>)
                </sup>{" "}
                的概率落在 Γ 中。再由构造性，一个运行时间 2
                <sup>
                  O(<M>m</M>)
                </sup>{" "}
                ≤ 2
                <sup>
                  <M>n</M>
                  <sup>ε</sup>
                </sup>{" "}
                的检验就能以 2
                <sup>
                  −O(<M>m</M>)
                </sup>{" "}
                的优势区分二者。这个区分器对假设的安全强度来说太高效了，矛盾。
              </>
            )}
          </p>
          <p>
            {en
              ? "The restricted-model proofs of step 3 are natural too, but against a class (AC⁰) too weak to contain pseudorandom functions, so they do not contradict anything. The barrier bites only when the target class is rich enough to hide cryptography."
              : "第三步这类受限模型中的证明同样是“自然”的，但它们针对的类（AC⁰）弱到装不下伪随机函数，所以并不矛盾。只有当目标类强到足以藏下密码学时，屏障才真正起作用。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "Beyond linear: no explicit function in NP is known to need general circuits of size even 4n. A superlinear lower bound over the full two-input basis would already be a breakthrough."
            : "突破线性：NP 中至今没有任何具体函数被证明需要规模达到 4n 的一般电路。在完整二元门基上得到超线性的下界，本身就是重大突破。"}
        </li>
        <li>
          {en
            ? "NP versus P/poly, and even NEXP versus P/poly, is open. The sharpest unconditional progress in this direction is Williams's NEXP ⊄ ACC⁰ (2011), strengthened to NQP by Murray and Williams (2018); whether NEXP ⊆ TC⁰ is still not ruled out."
            : "NP 与 P/poly，甚至 NEXP 与 P/poly 的关系都悬而未决。这一方向上最锋利的无条件结果是 Williams 的 NEXP ⊄ ACC⁰（2011），Murray 与 Williams（2018）将其加强到 NQP；NEXP ⊆ TC⁰ 至今未被排除。"}
        </li>
        <li>
          {en
            ? "Formula size: the best lower bound for an explicit function is about n³ (Håstad 1998, sharpened by Tal 2014), obtained from shrinkage under random restrictions. Whether this method can ever give n⁴ is unknown."
            : "公式规模：具体函数的最好下界约为 n³（Håstad 1998，Tal 2014 作了改进），来自随机限制下的收缩性质。这类方法能否推到 n⁴，目前未知。"}
        </li>
        <li>
          {en
            ? "Getting around natural proofs: which non-natural techniques (diagonalization already fails by relativization and algebrization) can prove superpolynomial circuit lower bounds for NP? Lower-bound methods that use the structure of a specific function rather than a property of most functions are the main hope."
            : "绕过自然证明：哪些“非自然”的技术能证明 NP 的超多项式电路下界？对角化已被相对化与代数化屏障拦下。利用具体函数的结构、而非“大多数函数都有”的性质，是目前主要的希望所在。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
