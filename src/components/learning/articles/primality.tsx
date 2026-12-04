"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the worked examples and the figure ────────────────

const mulmod = (a: number, b: number, n: number) =>
  Number((BigInt(a) * BigInt(b)) % BigInt(n));

function powmod(a: number, e: number, n: number) {
  let result = 1;
  let base = a % n;
  let exp = e;
  while (exp > 0) {
    if (exp % 2 === 1) result = mulmod(result, base, n);
    base = mulmod(base, base, n);
    exp = Math.floor(exp / 2);
  }
  return result;
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** Write n - 1 = 2^s * d with d odd. */
function split(n: number) {
  let d = n - 1;
  let s = 0;
  while (d % 2 === 0) {
    d /= 2;
    s++;
  }
  return { s, d };
}

/** Number of bases a in 1..n-1 with a^(n-1) = 1 (mod n): the Fermat liars. */
function fermatLiars(n: number) {
  let count = 0;
  for (let a = 1; a < n; a++) if (powmod(a, n - 1, n) === 1) count++;
  return count;
}

/** Number of bases a in 1..n-1 that pass one round of Miller–Rabin: the strong liars. */
function strongLiars(n: number) {
  const { s, d } = split(n);
  let count = 0;
  for (let a = 1; a < n; a++) {
    let x = powmod(a, d, n);
    let pass = x === 1 || x === n - 1;
    for (let i = 1; i < s && !pass; i++) {
      x = mulmod(x, x, n);
      if (x === n - 1) pass = true;
    }
    if (pass) count++;
  }
  return count;
}

function factorise(n: number) {
  const parts: number[] = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    while (m % p === 0) {
      parts.push(p);
      m /= p;
    }
  }
  if (m > 1) parts.push(m);
  return parts.join("·");
}

// The Carmichael number 561 = 3·11·17 and the base 2.
const N561 = 561;
const { s: S561, d: D561 } = split(N561);
const chain561: number[] = [powmod(2, D561, N561)];
for (let i = 0; i < S561; i++) {
  chain561.push(mulmod(chain561[i], chain561[i], N561));
}
const rootOfOne = chain561[chain561.findIndex((x) => x === 1) - 1];
const factorA = gcd(rootOfOne - 1, N561);
const factorB = gcd(rootOfOne + 1, N561);
const units561 = fermatLiars(N561);

// Leading nonzero binomial coefficient of (x + 1)^n modulo n.
function firstBadBinomial(n: number) {
  let row = [1];
  for (let m = 1; m <= n; m++) {
    const next = [1];
    for (let k = 1; k < m; k++) next.push((row[k - 1] + row[k]) % n);
    next.push(1);
    row = next;
  }
  const k = row.findIndex((c, i) => i > 0 && i < n && c !== 0);
  return k < 0 ? null : { k, c: row[k] };
}
const binomialRows = [7, 9, 15, 21, 25, 35].map((n) => ({
  n,
  bad: firstBadBinomial(n),
}));

const liarRows = [15, 91, 561, 1105, 2465, 8911].map((n) => ({
  n,
  factors: factorise(n),
  fermat: fermatLiars(n) / (n - 1),
  strong: strongLiars(n) / (n - 1),
}));

// Plot geometry for the grouped bar chart.
const X0 = 60,
  X1 = 500,
  Y0 = 250,
  Y1 = 50;
const py = (v: number) => Y0 - (Y0 - Y1) * v;
const groupW = (X1 - X0) / liarRows.length;
const BAR = 26;

function LiarBars({ en }: { en: boolean }) {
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
          ? "Fraction of bases that fool the Fermat test and one round of Miller–Rabin"
          : "骗过 Fermat 检验与单轮 Miller–Rabin 的底数比例"}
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
      <text x={X0} y={26} fontSize={13} fill="var(--r-text)">
        {en ? "liars / (n − 1)" : "骗过的底数 / (n − 1)"}
      </text>
      <rect x={250} y={16} width={12} height={12} fill="var(--r-muted)" />
      <text x={268} y={27} fontSize={13} fill="var(--r-text)">
        {en ? "Fermat" : "Fermat 检验"}
      </text>
      <rect x={370} y={16} width={12} height={12} fill="var(--r-gold)" />
      <text x={388} y={27} fontSize={13} fill="var(--r-text)">
        Miller–Rabin
      </text>
      {liarRows.map((row, i) => {
        const cx = X0 + groupW * (i + 0.5);
        return (
          <g key={row.n}>
            <rect
              x={cx - BAR - 1}
              y={py(row.fermat)}
              width={BAR}
              height={Y0 - py(row.fermat)}
              fill="var(--r-muted)"
            />
            <rect
              x={cx + 1}
              y={py(row.strong)}
              width={BAR}
              height={Y0 - py(row.strong)}
              fill="var(--r-gold)"
            />
            <text
              x={cx - BAR / 2 - 1}
              y={py(row.fermat) - 5}
              fontSize={11}
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {row.fermat.toFixed(2)}
            </text>
            <text
              x={cx + BAR / 2 + 1}
              y={py(row.strong) - 5}
              fontSize={11}
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {row.strong.toFixed(2)}
            </text>
            <text
              x={cx}
              y={Y0 + 20}
              fontSize={14}
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {row.n}
            </text>
            <text
              x={cx}
              y={Y0 + 38}
              fontSize={11}
              textAnchor="middle"
              fill="var(--r-muted)"
            >
              {row.factors}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const article: Article = {
  kicker: [
    "经典问题 · 算法与随机性",
    "Classic problem · Algorithms & randomness",
  ],
  meta: [
    "约 25 分钟 · 前置：模运算、群的基本概念、多项式环",
    "About 25 min · Needs: modular arithmetic, basic group theory, polynomial rings",
  ],
  neighbours: [
    "derandomization",
    "pit",
    "public-key",
    "quantum-shor",
    "randomness",
  ],
  history: [
    [
      "1640",
      "Fermat 在信中陈述费马小定理：p 为素数、a 与 p 互素时，p 整除 aᵖ⁻¹ − 1。",
      "Fermat states in a letter his little theorem: if p is prime and a is coprime to p, then p divides a^(p−1) − 1.",
    ],
    [
      "1975",
      "Pratt 证明每个素数都有多项式长度的证书，即 PRIMES ∈ NP。",
      "Pratt proves that every prime has a polynomial-size certificate, so PRIMES ∈ NP.",
    ],
    [
      "1976",
      "Miller 给出在广义 Riemann 猜想下的确定性多项式时间素性检验，其平方根链的想法是 Miller–Rabin 的核心。",
      "Miller gives a deterministic polynomial-time primality test assuming the generalized Riemann hypothesis; its chain of square roots is the heart of Miller–Rabin.",
    ],
    [
      "1977",
      "Solovay 与 Strassen 发表单侧错误率至多 1/2 的随机素性检验，基于 Jacobi 符号。",
      "Solovay and Strassen publish a randomized primality test with one-sided error at most 1/2, based on the Jacobi symbol.",
    ],
    [
      "1980",
      "Rabin 把 Miller 的检验改造成无条件的随机算法；同年 Monier 独立得到错误率至多 1/4 的界。",
      "Rabin turns Miller's test into an unconditional randomized algorithm; in the same year Monier independently proves the error bound 1/4.",
    ],
    [
      "1994",
      "Alford、Granville 与 Pomerance 证明 Carmichael 数有无穷多个，Fermat 检验因此无法靠多试几个底数来修补。",
      "Alford, Granville and Pomerance prove that there are infinitely many Carmichael numbers, so the Fermat test cannot be rescued by trying more bases.",
    ],
    [
      "2002",
      "Agrawal、Kayal 与 Saxena 发布无条件的确定性多项式时间算法，证明 PRIMES ∈ P（正式发表于 2004）。",
      "Agrawal, Kayal and Saxena announce an unconditional deterministic polynomial-time algorithm, PRIMES ∈ P (published in 2004).",
    ],
  ],
  papers: [
    [
      "2004",
      "M. Agrawal, N. Kayal, N. Saxena. PRIMES is in P. Annals of Mathematics 160(2): 781–793.",
    ],
    [
      "1980",
      "M. O. Rabin. Probabilistic algorithm for testing primality. Journal of Number Theory 12(1): 128–138.",
    ],
    [
      "1976",
      "G. L. Miller. Riemann's hypothesis and tests for primality. Journal of Computer and System Sciences 13(3): 300–317.",
    ],
    [
      "1977",
      "R. Solovay, V. Strassen. A fast Monte-Carlo test for primality. SIAM Journal on Computing 6(1): 84–85.",
    ],
    [
      "1975",
      "V. R. Pratt. Every prime has a succinct certificate. SIAM Journal on Computing 4(3): 214–220.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Given an <M>n</M>-bit integer, is it prime? Fast tests exist that flip
        coins. Is the coin flipping really necessary?
      </>
    ) : (
      <>
        给定一个 <M>n</M> 比特的整数，它是不是素数？早有快速的检验靠掷硬币工作。
        这些硬币真的必不可少吗？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "A prime leaves fingerprints that composites cannot fake"
            : "素数留下的指纹，合数伪造不了"}
        </h2>
        <p>
          {en ? (
            <>
              Trial division is hopeless for a 2048-bit number: it needs about 2
              <sup>1024</sup> steps. Instead we look for a property that primes
              always have and that is cheap to check. Fermat&apos;s little
              theorem offers one: modulo a prime <M>p</M>, every <M>a</M> not
              divisible by <M>p</M> satisfies <M>a</M>
              <sup>p−1</sup> ≡ 1. Computing <M>a</M>
              <sup>n−1</sup> mod <M>n</M> takes only about log <M>n</M>{" "}
              multiplications, by repeated squaring. Most composites fail the
              check for most bases, but not all: the Carmichael numbers pass it
              for every base coprime to them.
            </>
          ) : (
            <>
              对 2048 比特的数做试除毫无希望，要走约 2<sup>1024</sup>{" "}
              步。我们转而寻找一条素数必然具备、又便于检验的性质。费马小定理就是一条：模素数{" "}
              <M>p</M> 时，每个不被 <M>p</M> 整除的 <M>a</M> 都满足 <M>a</M>
              <sup>p−1</sup> ≡ 1。用反复平方，计算 <M>a</M>
              <sup>n−1</sup> mod <M>n</M> 只需约 log <M>n</M>{" "}
              次乘法。多数合数对多数底数通不过这项检验，但并非全部：Carmichael
              数对每一个与它互素的底数都能通过。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Miller and Rabin strengthen the test by looking inside the
              computation. Modulo a prime, the only numbers whose square is 1
              are 1 and −1. So if the chain <M>a</M>
              <sup>d</sup>, <M>a</M>
              <sup>2d</sup>, <M>a</M>
              <sup>4d</sup>, … ever squares a number other than ±1 to 1, that
              number is a &ldquo;nontrivial square root of 1&rdquo; and <M>n</M>{" "}
              is certainly composite. For a composite <M>n</M> a random base
              exposes such a root with probability at least 3/4.
            </>
          ) : (
            <>
              Miller 与 Rabin 的办法是看进计算内部。模素数时，平方等于 1
              的数只有 1 与 −1。所以只要链 <M>a</M>
              <sup>d</sup>、<M>a</M>
              <sup>2d</sup>、<M>a</M>
              <sup>4d</sup>、… 里出现了一个不是 ±1 却平方为 1 的数，它就是 1
              的“非平凡平方根”，<M>n</M> 必是合数。对合数 <M>n</M>
              ，随机选一个底数，至少以 3/4 的概率暴露出这样的根。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Removing the coins took a different idea. Over a prime <M>n</M>, (
              <M>x</M> + <M>a</M>)<sup>n</sup> and <M>x</M>
              <sup>n</sup> + <M>a</M> are the same polynomial, because every
              middle binomial coefficient is divisible by <M>n</M>. That is an
              exact characterization of primes, but the polynomial has <M>n</M>{" "}
              coefficients. The AKS algorithm checks the identity only modulo a
              tiny polynomial <M>x</M>
              <sup>r</sup> − 1, for a few values of <M>a</M>, and proves that
              this much is already enough. Checking a polynomial identity at a
              few places is exactly the move of polynomial identity testing, but
              here the places are chosen by a deterministic argument.
            </>
          ) : (
            <>
              去掉硬币要靠另一个想法。当 <M>n</M> 为素数时，(<M>x</M> + <M>a</M>
              )<sup>n</sup> 与 <M>x</M>
              <sup>n</sup> + <M>a</M> 是同一个多项式，因为中间的二项式系数都被{" "}
              <M>n</M> 整除。这精确地刻画了素数，可惜多项式有 <M>n</M>{" "}
              个系数。AKS 算法只在一个很小的多项式 <M>x</M>
              <sup>r</sup> − 1 之下、对少数几个 <M>a</M>{" "}
              检验这个恒等式，并证明这已经足够。在少数几处检验多项式恒等式，正是多项式恒等检验的套路，只是这里检验点由确定性的论证选出，而不是随机抽取。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "Fooling Fermat, catching it with a square root"
            : "骗过 Fermat，再用平方根抓住它"}
        </h2>
        <p>
          {en ? (
            <>
              Take <M>n</M> = {N561} = {factorise(N561)}, the smallest
              Carmichael number. Every one of the {units561} bases coprime to{" "}
              {N561} satisfies <M>a</M>
              <sup>560</sup> ≡ 1, so the Fermat test accepts them all.
              Miller–Rabin writes 560 = 2<sup>{S561}</sup>·{D561} and, for{" "}
              <M>a</M> = 2, computes the chain 2<sup>{D561}</sup>, 2
              <sup>2·{D561}</sup>, …, 2<sup>560</sup> modulo {N561}:{" "}
              <b>{chain561.join(" → ")}</b>.
            </>
          ) : (
            <>
              取 <M>n</M> = {N561} = {factorise(N561)}，最小的 Carmichael 数。与{" "}
              {N561} 互素的 {units561} 个底数都满足 <M>a</M>
              <sup>560</sup> ≡ 1，Fermat 检验全部放行。Miller–Rabin 把 560 写成
              2<sup>{S561}</sup>·{D561}，对 <M>a</M> = 2 依次算出 2
              <sup>{D561}</sup>
              、2
              <sup>2·{D561}</sup>、…、2<sup>560</sup> 模 {N561} 的值：
              <b>{chain561.join(" → ")}</b>。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The chain reaches 1 for the first time at a number that is neither
              1 nor {N561 - 1}: {rootOfOne}² ≡ 1 (mod {N561}). So {rootOfOne} is
              a nontrivial square root of 1 and {N561} is composite. Better
              still, {N561} divides ({rootOfOne} − 1)({rootOfOne} + 1) without
              dividing either factor, so gcd({rootOfOne} − 1, {N561}) ={" "}
              {factorA} and gcd({rootOfOne} + 1, {N561}) = {factorB} are proper
              divisors. The test was not just fooled less often, it handed us a
              factorization.
            </>
          ) : (
            <>
              链第一次到达 1 时，前一项既不是 1 也不是 {N561 - 1}：{rootOfOne}²
              ≡ 1（mod {N561}）。于是 {rootOfOne} 是 1 的非平凡平方根，{N561}{" "}
              是合数。还不止如此：{N561} 整除 ({rootOfOne} − 1)({rootOfOne} + 1)
              却不整除其中任何一个因子，所以 gcd({rootOfOne} − 1, {N561}) ={" "}
              {factorA} 与 gcd({rootOfOne} + 1, {N561}) = {factorB}{" "}
              都是真因子。检验不仅被骗得更少，还顺手给出了一个分解。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Figure 1 counts, for six composites, the bases in 1, …, <M>n</M> −
              1 that fool each test. The Fermat test is fooled by a growing
              share of bases on the Carmichael numbers (up to{" "}
              {liarRows[liarRows.length - 1].fermat.toFixed(2)} for{" "}
              {liarRows[liarRows.length - 1].n}), while one round of
              Miller–Rabin never exceeds 1/4, as the theorem below promises.
            </>
          ) : (
            <>
              图 1 对六个合数统计了 1, …, <M>n</M> − 1 中骗过各项检验的底数。在
              Carmichael 数上，Fermat 检验被骗的底数比例越来越高（
              {liarRows[liarRows.length - 1].n} 时达到{" "}
              {liarRows[liarRows.length - 1].fermat.toFixed(2)}），而单轮
              Miller–Rabin 始终不超过 1/4，正如下面的定理所保证的。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Fraction of bases a in {1, …, n − 1} that make a composite n look prime. Grey: Fermat test a^(n−1) ≡ 1. Gold: one round of Miller–Rabin. Each composite is labelled with its factorization; the last four are Carmichael numbers."
              : "合数 n 被误判为素数时的底数比例（底数取 {1, …, n − 1}）。灰色：Fermat 检验 a^(n−1) ≡ 1；金色：单轮 Miller–Rabin。每个合数下标出了它的分解；后四个都是 Carmichael 数。"
          }
        >
          <LiarBars en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              Now the polynomial route. Expand (<M>x</M> + 1)<sup>n</sup> modulo{" "}
              <M>n</M> and look for the first coefficient that does not vanish.
              For <M>n</M> = {binomialRows[0].n} there is none. For the
              composites it appears quickly:{" "}
              {binomialRows
                .filter((r) => r.bad)
                .map((r) => `n = ${r.n}: C(${r.n}, ${r.bad!.k}) ≡ ${r.bad!.c}`)
                .join("; ")}
              . A composite is exposed by a single stubborn coefficient, but a
              prime has to pass for all <M>n</M> − 1 of them, which is why AKS
              needs the reduction modulo <M>x</M>
              <sup>r</sup> − 1.
            </>
          ) : (
            <>
              再看多项式的路线。把 (<M>x</M> + 1)<sup>n</sup> 展开后模 <M>n</M>
              ，找第一个不为零的系数。<M>n</M> = {binomialRows[0].n}{" "}
              时一个也没有；合数则很快出现：
              {binomialRows
                .filter((r) => r.bad)
                .map((r) => `n = ${r.n}：C(${r.n}, ${r.bad!.k}) ≡ ${r.bad!.c}`)
                .join("；")}
              。合数只需一个顽固的系数就会露馅，而素数必须让全部 <M>n</M> − 1
              个系数都过关，这就是 AKS 要再模 <M>x</M>
              <sup>r</sup> − 1 的原因。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>
          {en ? "Strong witnesses and the AKS identity" : "强证人与 AKS 恒等式"}
        </h2>
        <p>
          {en ? (
            <>
              The language PRIMES consists of the binary encodings of primes; an
              input of length <M>m</M> = ⌈log₂ <M>n</M>⌉ must be decided in time
              polynomial in <M>m</M>. Let <M>n</M> be odd and write <M>n</M> − 1
              = 2<sup>s</sup>
              <M>d</M> with <M>d</M> odd. A base <M>a</M> with 1 ≤ <M>a</M> ≤{" "}
              <M>n</M> − 1 is a <i>strong liar</i> for <M>n</M> if
            </>
          ) : (
            <>
              语言 PRIMES 由全体素数的二进制编码组成；长度为 <M>m</M> = ⌈log₂{" "}
              <M>n</M>⌉ 的输入，必须在关于 <M>m</M> 的多项式时间内判定。设{" "}
              <M>n</M> 为奇数，写 <M>n</M> − 1 = 2<sup>s</sup>
              <M>d</M>，其中 <M>d</M> 为奇数。若 1 ≤ <M>a</M> ≤ <M>n</M> − 1
              满足下面两式之一，则称 <M>a</M> 是 <M>n</M> 的<i>强伪证</i>：
            </>
          )}
        </p>
        <MathFormula value={String.raw`a^{d} \equiv 1 \pmod n,`} />
        <MathFormula
          value={String.raw`a^{2^{i} d} \equiv -1 \pmod n \ \text{ for some } 0 \le i < s.`}
        />
        <p>
          {en ? (
            <>
              Any other base is a <i>strong witness</i> that <M>n</M> is
              composite. A Miller–Rabin round picks a uniform base and accepts
              exactly when it is a strong liar. A <i>Fermat liar</i> only has to
              satisfy <M>a</M>
              <sup>n−1</sup> ≡ 1 (mod <M>n</M>), and every strong liar is a
              Fermat liar.
            </>
          ) : (
            <>
              其余的底数是 <M>n</M> 为合数的<i>强证人</i>。一轮 Miller–Rabin
              均匀选取一个底数，当且仅当它是强伪证时接受。<i>Fermat 伪证</i>
              只需满足 <M>a</M>
              <sup>n−1</sup> ≡ 1（mod <M>n</M>），强伪证必是 Fermat 伪证。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Miller–Rabin (Rabin 1980, Monier 1980)"
              : "定理 · Miller–Rabin（Rabin 1980、Monier 1980）"
          }
        >
          <p>
            {en
              ? "If n is an odd prime, every base is a strong liar. If n > 9 is an odd composite, at most φ(n)/4 of the bases 1, …, n − 1 are strong liars. Hence k independent rounds accept a composite with probability at most"
              : "若 n 是奇素数，则每个底数都是强伪证。若 n > 9 是奇合数，则 1, …, n − 1 中至多 φ(n)/4 个底数是强伪证。因此 k 轮独立检验接受合数的概率至多为"}
          </p>
          <MathFormula value={String.raw`\Pr[\text{accept}] \le 4^{-k}.`} />
          <p>
            {en
              ? "In particular PRIMES ∈ co-RP. Under the generalized Riemann hypothesis, testing all bases a ≤ 2(ln n)² is already a deterministic test (Miller 1976; the constant 2 is due to Bach 1990)."
              : "特别地，PRIMES ∈ co-RP。在广义 Riemann 猜想下，只需检验全部 a ≤ 2(ln n)² 的底数，就得到确定性检验（Miller 1976；常数 2 来自 Bach 1990）。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · AKS (Agrawal–Kayal–Saxena 2002)"
              : "定理 · AKS（Agrawal–Kayal–Saxena 2002）"
          }
        >
          <p>
            {en ? (
              <>
                PRIMES ∈ P. The algorithm rests on the following criterion. For{" "}
                <M>n</M> ≥ 2 and <M>a</M> coprime to <M>n</M>, the integer{" "}
                <M>n</M> is prime if and only if, in the polynomial ring over
                the integers mod <M>n</M>,
              </>
            ) : (
              <>
                PRIMES ∈ P。算法建立在下面的判据上：对 <M>n</M> ≥ 2 与和{" "}
                <M>n</M> 互素的 <M>a</M>，<M>n</M> 是素数当且仅当在模 <M>n</M>{" "}
                整数系数的多项式环中
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`(x + a)^{n} \equiv x^{n} + a \pmod n.`}
          />
          <p>
            {en
              ? "The test below checks this modulo x^r − 1 for a short list of a and runs in time"
              : "下面的算法只在模 x^r − 1 下对少数几个 a 检验该式，运行时间为"}
          </p>
          <MathFormula
            value={String.raw`\tilde{O}\!\left(\log^{21/2} n\right).`}
          />
          <p>
            {en
              ? "Later refinements (Lenstra–Pomerance) bring this to Õ(log⁶ n); the gap to a single Miller–Rabin round, Õ(log² n), remains large."
              : "后续改进（Lenstra–Pomerance）把它降到 Õ(log⁶ n)；与单轮 Miller–Rabin 的 Õ(log² n) 相比仍差得很远。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              The algorithm, for input <M>n</M> ≥ 2: (1) if <M>n</M> = <M>b</M>
              <sup>k</sup> for some <M>k</M> &gt; 1, output composite; (2) find
              the smallest <M>r</M> with ord<sub>r</sub>(<M>n</M>) &gt; log₂²{" "}
              <M>n</M>; (3) if some <M>a</M> ≤ <M>r</M> has 1 &lt; gcd(
              <M>a</M>, <M>n</M>) &lt; <M>n</M>, output composite; (4) if{" "}
              <M>n</M> ≤ <M>r</M>, output prime; (5) for every <M>a</M> from 1
              to ℓ = ⌊√φ(<M>r</M>)·log₂ <M>n</M>⌋, if (<M>x</M> + <M>a</M>)
              <sup>n</sup> ≢ <M>x</M>
              <sup>n</sup> + <M>a</M> modulo (<M>x</M>
              <sup>r</sup> − 1, <M>n</M>), output composite; (6) otherwise
              output prime.
            </>
          ) : (
            <>
              算法的输入为 <M>n</M> ≥ 2：（1）若 <M>n</M> = <M>b</M>
              <sup>k</sup>（<M>k</M> &gt; 1），输出合数；（2）找最小的 <M>r</M>
              ，使 ord<sub>r</sub>(<M>n</M>) &gt; log₂² <M>n</M>；（3）若存在{" "}
              <M>a</M> ≤ <M>r</M> 使 1 &lt; gcd(<M>a</M>, <M>n</M>) &lt;{" "}
              <M>n</M>
              ，输出合数；（4）若 <M>n</M> ≤ <M>r</M>，输出素数；（5）对{" "}
              <M>a</M> 从 1 到 ℓ = ⌊√φ(<M>r</M>)·log₂ <M>n</M>⌋，若在模 (
              <M>x</M>
              <sup>r</sup> − 1, <M>n</M>) 下 (<M>x</M> + <M>a</M>)<sup>n</sup> ≢{" "}
              <M>x</M>
              <sup>n</sup> + <M>a</M>，输出合数；（6）否则输出素数。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why the tests work: a proof for Miller–Rabin and a sketch for AKS"
            : "检验为何有效：Miller–Rabin 的证明与 AKS 的概要"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Primes pass; strong liars are Fermat liars."
              : "素数全部通过；强伪证必是 Fermat 伪证。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Let <M>n</M> be an odd prime and 1 ≤ <M>a</M> ≤ <M>n</M> − 1. By
                Fermat, <M>a</M>
                <sup>
                  2<sup>s</sup>d
                </sup>{" "}
                ≡ 1. Walk back along the chain of square roots: in the field ℤ
                <sub>n</sub>, <M>y</M>² = 1 forces <M>y</M> = ±1. So either
                every term of the chain equals 1, or the last term before the
                first 1 is −1; this is exactly the strong-liar condition.
                Conversely, suppose <M>a</M> is a strong liar for any odd{" "}
                <M>n</M>. If <M>a</M>
                <sup>d</sup> ≡ 1 or <M>a</M>
                <sup>
                  2<sup>i</sup>d
                </sup>{" "}
                ≡ −1 with <M>i</M> &lt; <M>s</M>, squaring up to exponent 2
                <sup>s</sup>
                <M>d</M> = <M>n</M> − 1 gives <M>a</M>
                <sup>n−1</sup> ≡ 1.
              </>
            ) : (
              <>
                设 <M>n</M> 为奇素数，1 ≤ <M>a</M> ≤ <M>n</M> − 1。由 Fermat，
                <M>a</M>
                <sup>
                  2<sup>s</sup>d
                </sup>{" "}
                ≡ 1。沿着平方根链往回走：在域 ℤ<sub>n</sub> 中，<M>y</M>² = 1
                迫使 <M>y</M> = ±1。所以链上要么每项都是 1，要么第一个 1
                之前的那一项是 −1，这正是强伪证的条件。反过来，对任意奇数{" "}
                <M>n</M>，若 <M>a</M> 是强伪证，即 <M>a</M>
                <sup>d</sup> ≡ 1，或某个 <M>i</M> &lt; <M>s</M> 使 <M>a</M>
                <sup>
                  2<sup>i</sup>d
                </sup>{" "}
                ≡ −1，那么继续平方到指数 2<sup>s</sup>
                <M>d</M> = <M>n</M> − 1，得 <M>a</M>
                <sup>n−1</sup> ≡ 1。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "If some unit fails Fermat, the liars sit in a proper subgroup."
              : "若有单位元通不过 Fermat，伪证落在一个真子群里。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose some base coprime to <M>n</M> has <M>a</M>
                <sup>n−1</sup> ≢ 1. The Fermat liars form a subgroup of the unit
                group ℤ<sub>n</sub>
                <sup>*</sup>, since the condition is closed under products and
                inverses, and that subgroup is proper. By Lagrange its index is
                at least 2, so at most half of the units, and hence at most half
                of the bases in 1, …, <M>n</M> − 1 (non-units never pass), are
                Fermat liars. Strong liars are among them.
              </>
            ) : (
              <>
                假设某个与 <M>n</M> 互素的底数满足 <M>a</M>
                <sup>n−1</sup> ≢ 1。Fermat 伪证对乘积与逆元封闭，构成单位群 ℤ
                <sub>n</sub>
                <sup>*</sup> 的子群，并且是真子群。由 Lagrange
                定理它的指数至少为
                2，因而至多一半的单位元、也就至多一半的底数（非单位元永远通不过）是
                Fermat 伪证，强伪证包含其中。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Carmichael case: use the Chinese remainder theorem to build a subgroup."
              : "Carmichael 的情形：用中国剩余定理造一个子群。"
          }
        >
          <p>
            {en ? (
              <>
                Otherwise every unit is a Fermat liar. Then <M>n</M> is
                squarefree: if <M>p</M>
                <sup>2</sup> divides <M>n</M>, the unit group modulo the full
                power of <M>p</M> contains an element of order <M>p</M>, whose (
                <M>n</M> − 1)-th power is not 1 because <M>p</M> does not divide{" "}
                <M>n</M> − 1. And <M>n</M> is not a prime, so it has at least
                two distinct prime factors <M>p</M>
                <sub>1</sub> and <M>p</M>
                <sub>2</sub> (such <M>n</M> are the Carmichael numbers). Let{" "}
                <M>j</M> be the largest exponent such that some unit has{" "}
                <M>a</M>
                <sup>
                  2<sup>j</sup>d
                </sup>{" "}
                ≡ −1 (mod <M>n</M>); it exists since <M>a</M> = −1 gives{" "}
                <M>j</M> = 0, and <M>j</M> &lt; <M>s</M> because <M>a</M>
                <sup>n−1</sup> ≡ 1 for all units. Put <M>L</M> = {"{"}
                <M>a</M> : <M>a</M>
                <sup>
                  2<sup>j</sup>d
                </sup>{" "}
                ≡ ±1 (mod <M>n</M>){"}"}, a subgroup of the units. Every strong
                liar lies in <M>L</M>: if <M>a</M>
                <sup>d</sup> ≡ 1 raise to 2<sup>j</sup>; if <M>a</M>
                <sup>
                  2<sup>i</sup>d
                </sup>{" "}
                ≡ −1 then <M>i</M> ≤ <M>j</M> by maximality, and raising to 2
                <sup>j−i</sup> gives ±1.
              </>
            ) : (
              <>
                否则每个单位元都是 Fermat 伪证。这时 <M>n</M> 无平方因子：若{" "}
                <M>p</M>
                <sup>2</sup> 整除 <M>n</M>，则模 <M>p</M>
                的完整幂次的单位群含有一个 <M>p</M> 阶元，其 (<M>n</M> − 1)
                次幂不为 1，因为 <M>p</M> 不整除 <M>n</M> − 1。又 <M>n</M>{" "}
                不是素数，所以它至少有两个不同的素因子 <M>p</M>
                <sub>1</sub> 与 <M>p</M>
                <sub>2</sub>（这样的 <M>n</M> 就是 Carmichael 数）。 设 <M>j</M>{" "}
                是使某个单位元满足 <M>a</M>
                <sup>
                  2<sup>j</sup>d
                </sup>{" "}
                ≡ −1（mod <M>n</M>）的最大指数；取 <M>a</M> = −1 知 <M>j</M> ≥ 0
                存在，又因所有单位元都有 <M>a</M>
                <sup>n−1</sup> ≡ 1，故 <M>j</M> &lt; <M>s</M>。令 <M>L</M> ={" "}
                {"{"}
                <M>a</M> : <M>a</M>
                <sup>
                  2<sup>j</sup>d
                </sup>{" "}
                ≡ ±1（mod <M>n</M>）{"}"}，它是单位群的子群。每个强伪证都在{" "}
                <M>L</M> 中：若 <M>a</M>
                <sup>d</sup> ≡ 1，两边取 2<sup>j</sup> 次方；若 <M>a</M>
                <sup>
                  2<sup>i</sup>d
                </sup>{" "}
                ≡ −1，则由 <M>j</M> 的最大性有 <M>i</M> ≤ <M>j</M>，取 2
                <sup>j−i</sup> 次方得 ±1。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                <M>L</M> is proper: by the Chinese remainder theorem pick{" "}
                <M>a</M> ≡ −1 modulo <M>p</M>
                <sub>1</sub> and <M>a</M> ≡ 1 modulo <M>p</M>
                <sub>2</sub>. Then <M>a</M>
                <sup>
                  2<sup>j</sup>d
                </sup>{" "}
                is −1 modulo <M>p</M>
                <sub>1</sub> and 1 modulo <M>p</M>
                <sub>2</sub>, so it is neither 1 nor −1 modulo <M>n</M>. A
                proper subgroup has at most half the units, giving error at most
                1/2 per round. (The sharper bound φ(<M>n</M>)/4 for <M>n</M>{" "}
                &gt; 9 needs a finer count of the same kind and is quoted from
                Rabin and Monier.) This is a complete proof of the 1/2 bound;{" "}
                <b>the 1/4 refinement is cited, not proved here.</b>
              </>
            ) : (
              <>
                <M>L</M> 是真子群：由中国剩余定理取 <M>a</M> ≡ −1（mod <M>p</M>
                <sub>1</sub>）、<M>a</M> ≡ 1（mod <M>p</M>
                <sub>2</sub>）。那么 <M>a</M>
                <sup>
                  2<sup>j</sup>d
                </sup>{" "}
                模 <M>p</M>
                <sub>1</sub> 为 −1、模 <M>p</M>
                <sub>2</sub> 为 1，因而模 <M>n</M> 既不是 1 也不是
                −1。真子群至多占一半单位元，所以每轮错误率至多 1/2。（当{" "}
                <M>n</M> &gt; 9 时更强的 φ(<M>n</M>)/4
                界需要同类的更细致计数，这里引自 Rabin 与 Monier。）以上是 1/2
                界的完整证明，<b>1/4 的加强只是引用，未在此证明。</b>
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "AKS (sketch): primes pass, because binomials vanish."
              : "AKS（概要）：素数通过，因为二项式系数消失。"
          }
        >
          <p>
            {en ? (
              <>
                If <M>n</M> = <M>p</M> is prime, then <M>p</M> divides C(
                <M>p</M>, <M>k</M>) for 0 &lt; <M>k</M> &lt; <M>p</M>, so (
                <M>x</M> + <M>a</M>)<sup>p</sup> ≡ <M>x</M>
                <sup>p</sup> + <M>a</M>
                <sup>p</sup> ≡ <M>x</M>
                <sup>p</sup> + <M>a</M> by Fermat. Reducing modulo <M>x</M>
                <sup>r</sup> − 1 preserves congruences, so a prime reaches step
                (6) or exits at step (4). Steps (1) and (3) never reject a
                prime. The ordinary running-time estimate: a short argument with
                lcm(1, …, <M>m</M>) ≥ 2<sup>m</sup> shows that the <M>r</M> in
                step (2) is at most about log⁵ <M>n</M>, i.e. polylogarithmic,
                and step (5) then does polylogarithmically many polynomial
                multiplications, each on polynomials of degree below <M>r</M>.
              </>
            ) : (
              <>
                若 <M>n</M> = <M>p</M> 为素数，则 <M>p</M> 整除 C(<M>p</M>,{" "}
                <M>k</M>)（0 &lt; <M>k</M> &lt; <M>p</M>），于是 (<M>x</M> +{" "}
                <M>a</M>)<sup>p</sup> ≡ <M>x</M>
                <sup>p</sup> + <M>a</M>
                <sup>p</sup> ≡ <M>x</M>
                <sup>p</sup> + <M>a</M>（后一步用 Fermat）。模 <M>x</M>
                <sup>r</sup> − 1
                约化保持同余式，所以素数要么在第（4）步退出，要么走到第（6）步；第（1）与（3）步从不拒绝素数。运行时间的估计：利用
                lcm(1, …, <M>m</M>) ≥ 2<sup>m</sup>{" "}
                的一个简短论证可知，第（2）步的 <M>r</M> 至多约为 log⁵ <M>n</M>
                ，是对数的多项式，于是第（5）步只做多项式对数次、次数小于{" "}
                <M>r</M> 的多项式乘法。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "AKS (sketch): a composite that passes would force a group to be both large and small."
              : "AKS（概要）：通过检验的合数会迫使一个群既大又小。"
          }
        >
          <p>
            {en ? (
              <>
                This is only an outline. Suppose <M>n</M> passes all steps, and
                let <M>p</M> be a prime factor of <M>n</M> with <M>p</M> &gt;{" "}
                <M>r</M> (steps 3 and 4 ensure it exists). Call <M>m</M>{" "}
                <i>introspective</i> for a polynomial <M>f</M> if <M>f</M>(
                <M>x</M>)<sup>m</sup> ≡ <M>f</M>(<M>x</M>
                <sup>m</sup>) modulo (<M>x</M>
                <sup>r</sup> − 1, <M>p</M>). The passed tests say that both{" "}
                <M>n</M> and <M>p</M> (hence also <M>n</M>/<M>p</M>) are
                introspective for every <M>x</M> + <M>a</M> with <M>a</M> ≤ ℓ,
                and introspective numbers are closed under multiplication. Let{" "}
                <M>t</M> be the size of the subgroup of ℤ<sub>r</sub>
                <sup>*</sup> generated by <M>n</M> and <M>p</M>; then <M>t</M>{" "}
                &gt; log₂² <M>n</M>.
              </>
            ) : (
              <>
                下面只是提纲。设 <M>n</M> 通过了所有步骤，<M>p</M> 是 <M>n</M>{" "}
                的一个素因子且 <M>p</M> &gt; <M>r</M>
                （第（3）（4）步保证它存在）。若 <M>f</M>(<M>x</M>)<sup>m</sup>{" "}
                ≡ <M>f</M>(<M>x</M>
                <sup>m</sup>) 模 (<M>x</M>
                <sup>r</sup> − 1, <M>p</M>) 成立，就称 <M>m</M> 对多项式{" "}
                <M>f</M> 是<i>内省的</i>。通过的检验表明 <M>n</M> 与 <M>p</M>
                （从而 <M>n</M>/<M>p</M>）对每个 <M>x</M> + <M>a</M>（<M>a</M> ≤
                ℓ）都是内省的，且内省数对乘法封闭。设 <M>t</M> 为 ℤ<sub>r</sub>
                <sup>*</sup> 中由 <M>n</M> 与 <M>p</M> 生成的子群的大小，则{" "}
                <M>t</M> &gt; log₂² <M>n</M>。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                Let <M>G</M> be the group generated by the elements <M>x</M> +{" "}
                <M>a</M> (1 ≤ <M>a</M> ≤ ℓ) in the field 𝔽<sub>p</sub>[<M>x</M>]
                / <M>h</M>, where <M>h</M> is an irreducible factor of the{" "}
                <M>r</M>-th cyclotomic polynomial. A counting argument over
                products of distinct <M>x</M> + <M>a</M> of low degree gives a
                lower bound |<M>G</M>| &gt; <M>n</M>
                <sup>√t</sup>. On the other hand, among the (⌊√t⌋ + 1)² numbers{" "}
                (<M>n</M>/<M>p</M>)<sup>i</sup>
                <M>p</M>
                <sup>j</sup> two are congruent modulo <M>r</M>, and every
                element of <M>G</M> is then a root of a nonzero polynomial of
                degree at most <M>n</M>
                <sup>√t</sup> unless <M>n</M> is a power of <M>p</M>. So{" "}
                <M>n</M> = <M>p</M>
                <sup>k</sup>, and step (1) forces <M>k</M> = 1: <M>n</M> is
                prime. The full argument, with all the details, is in the Annals
                paper.
              </>
            ) : (
              <>
                设 <M>G</M> 是域 𝔽<sub>p</sub>[<M>x</M>] / <M>h</M> 中由元素{" "}
                <M>x</M> + <M>a</M>（1 ≤ <M>a</M> ≤ ℓ）生成的群，其中 <M>h</M>{" "}
                是第 <M>r</M> 个分圆多项式的一个不可约因子。对互不相同的低次乘积{" "}
                <M>x</M> + <M>a</M> 做一次计数，得到下界 |<M>G</M>| &gt;{" "}
                <M>n</M>
                <sup>√t</sup>。另一方面，(⌊√t⌋ + 1)² 个数 (<M>n</M>/<M>p</M>)
                <sup>i</sup>
                <M>p</M>
                <sup>j</sup> 中必有两个模 <M>r</M> 同余，于是除非 <M>n</M> 是{" "}
                <M>p</M> 的幂，<M>G</M> 的每个元素都是某个次数至多为 <M>n</M>
                <sup>√t</sup> 的非零多项式的根，从而 |<M>G</M>| 不超过 <M>n</M>
                <sup>√t</sup>，与下界矛盾。所以 <M>n</M> = <M>p</M>
                <sup>k</sup>，再由第（1）步得 <M>k</M> = 1：<M>n</M>{" "}
                是素数。完整论证与全部细节见 Annals 论文。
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
            ? "Is there an unconditional deterministic primality test that is as fast as Miller–Rabin, say Õ(log² n)? The best proven deterministic bound is about Õ(log⁶ n) (Lenstra–Pomerance); a conjecture of Bhattacharjee and Pandey would give Õ(log³ n), but a heuristic of Lenstra and Pomerance suggests that conjecture is false in its original form."
            : "有没有与 Miller–Rabin 速度相当的无条件确定性素性检验，比如 Õ(log² n)？已证明的最好确定性界约为 Õ(log⁶ n)（Lenstra–Pomerance）；Bhattacharjee 与 Pandey 的一个猜想能给出 Õ(log³ n)，但 Lenstra 与 Pomerance 的启发式论证暗示，该猜想的原始形式可能并不成立。"}
        </li>
        <li>
          {en
            ? "Can an n-bit prime be found deterministically in time polynomial in n? Testing is easy, but search is not: scanning an interval works only if short intervals contain primes. Unconditionally the best known gaps (Baker–Harman–Pintz, about x^0.525) give exponential time; Cramér's conjecture on prime gaps would give polynomial time."
            : "能否在关于 n 的多项式时间内确定性地找出一个 n 比特素数？检验容易，寻找却不然：扫描一个区间要求短区间里一定有素数。无条件已知的最好素数间隙（Baker–Harman–Pintz，约 x^0.525）只给出指数时间；Cramér 的素数间隙猜想则能给出多项式时间。"}
        </li>
        <li>
          {en
            ? "Primality is easy; factoring is not known to be. No classical polynomial-time factoring algorithm is known, while Shor's quantum algorithm factors in polynomial time. Whether factoring is in P, or in BPP, is open, and much of public-key cryptography rests on the belief that it is not."
            : "素性检验容易，分解却没有已知的易算法。目前没有经典的多项式时间分解算法，而 Shor 的量子算法可以在多项式时间内分解。分解是否属于 P 或 BPP 仍未解决，大量公钥密码正建立在“它不属于”的信念之上。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
