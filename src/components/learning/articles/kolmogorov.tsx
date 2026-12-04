"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── A toy description language whose complexity we can compute exactly ─────
//
// Programs are bit strings.
//   "0" + w                      prints w                      (literal)
//   "1" + r (4 bits) + w         prints w repeated r + 1 times (loop)
// For a string x, K_D(x) is the length of the shortest program printing x.
// We enumerate every program of length ≤ N + 1, so the table below is exact.

const N = 12;

function decode(p: string): string | null {
  if (p.length === 0) return null;
  if (p[0] === "0") return p.slice(1);
  if (p.length < 5) return null;
  const reps = parseInt(p.slice(1, 5), 2) + 1;
  return p.slice(5).repeat(reps);
}

const bestLength = new Map<string, number>();
for (let len = 1; len <= N + 1; len++) {
  for (let v = 0; v < 1 << len; v++) {
    const p = v.toString(2).padStart(len, "0");
    const out = decode(p);
    if (out !== null && out.length === N && !bestLength.has(out)) {
      bestLength.set(out, len);
    }
  }
}
const KD = (x: string) => bestLength.get(x) ?? Infinity;

/** cumulative[m] = number of strings of length N with K_D(x) ≤ m. */
const cumulative = Array.from({ length: N + 2 }, (_, m) => {
  let c = 0;
  bestLength.forEach((len) => {
    if (len <= m) c++;
  });
  return c;
});
const totalStrings = 1 << N;
const incompressible = totalStrings - cumulative[N - 1]; // K_D(x) ≥ N

const examples = [
  { x: "000000000000", zh: "全零", en: "all zeros" },
  { x: "010101010101", zh: "01 重复 6 次", en: "01 six times" },
  { x: "011011011011", zh: "011 重复 4 次", en: "011 four times" },
  { x: "011010011001", zh: "Thue–Morse 前 12 位", en: "Thue–Morse, 12 bits" },
  { x: "110100011101", zh: "任意一串", en: "an arbitrary string" },
].map((e) => ({ ...e, k: KD(e.x) }));

// ── Figure 1: counting strings against counting programs ───────────────────

function CountingFigure({ en }: { en: boolean }) {
  const X0 = 70,
    X1 = 490,
    Y0 = 250,
    Y1 = 40;
  const ms = Array.from({ length: N }, (_, i) => i + 2); // m = 2 … N + 1
  const yMax = N + 1;
  const px = (i: number) => X0 + 16 + ((X1 - X0 - 32) * i) / (ms.length - 1);
  const py = (v: number) => Y0 - ((Y0 - Y1) * v) / yMax;
  const bw = 20;
  const cap = ms
    .map(
      (m, i) =>
        `${i ? "L" : "M"}${px(i).toFixed(1)},${py(Math.min(m + 1, N)).toFixed(1)}`,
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
          ? "Strings of length 12 with a short description, against the number of short programs"
          : "长度为 12 的串中有短描述者的个数，与短程序个数的对比"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[0, 4, 8, 12].map((v) => (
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
      {ms.map((m, i) => (
        <text
          key={m}
          x={px(i)}
          y={Y0 + 20}
          fontSize={13}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {m}
        </text>
      ))}
      <text
        x={(X0 + X1) / 2}
        y={Y0 + 42}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-text)"
      >
        {en ? "program length m" : "程序长度 m"}
      </text>
      <text x={X0 + 8} y={Y1 - 16} fontSize={14} fill="var(--r-text)">
        {en
          ? "log₂ (number of strings x with K_D(x) ≤ m)"
          : "log₂（满足 K_D(x) ≤ m 的串 x 的个数）"}
      </text>
      {ms.map((m, i) => {
        const v = Math.log2(Math.max(1, cumulative[m]));
        return (
          <rect
            key={m}
            x={px(i) - bw / 2}
            y={py(v)}
            width={bw}
            height={Y0 - py(v)}
            fill="var(--r-text)"
            fillOpacity={0.55}
          />
        );
      })}
      <path
        d={cap}
        fill="none"
        stroke="var(--r-gold)"
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      <text
        x={px(1.6)}
        y={py(Math.min(5, N)) - 16}
        fontSize={14}
        fill="var(--r-gold)"
      >
        {en ? "at most 2^(m+1) programs" : "程序至多 2^(m+1) 个"}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: [
    "经典问题 · 信息与随机性",
    "Classic problem · Information & randomness",
  ],
  meta: [
    "约 22 分钟 · 前置：图灵机、停机问题、熵与前缀码",
    "About 22 min · Needs: Turing machines, the halting problem, entropy and prefix codes",
  ],
  neighbours: [
    "entropy",
    "prefix-codes",
    "halting-problem",
    "turing-machines",
    "randomness",
  ],
  history: [
    [
      "1964",
      "Solomonoff 在归纳推断的形式理论中，用最短程序的长度给假说赋予先验概率。",
      "Solomonoff, in his formal theory of inductive inference, uses lengths of programs to assign prior probabilities to hypotheses.",
    ],
    [
      "1965",
      "Kolmogorov 把一个对象的信息量定义为生成它的最短程序的长度；Chaitin 于 1966 年独立得到同一概念。",
      "Kolmogorov defines the information in an object as the length of its shortest generating program; Chaitin independently reaches the same notion in 1966.",
    ],
    [
      "1966",
      "Martin-Löf 以可计算的统计检验定义无穷序列的随机性。",
      "Martin-Löf defines randomness of infinite sequences through effective statistical tests.",
    ],
    [
      "1974",
      "Chaitin 证明：任何可靠的形式系统都无法证明“K(x) > L”这类断言中 L 超过某个常数的情形，由此给出不完备定理的新证明。",
      "Chaitin shows that no sound formal system can prove “K(x) > L” once L exceeds a fixed constant, giving a new route to incompleteness.",
    ],
    [
      "1975",
      "Chaitin（与 Levin、Gács 同期）引入前缀自由机器上的复杂度，使它与 Shannon 熵精确对应。",
      "Chaitin (with Levin and Gács around the same time) introduces complexity over prefix-free machines, matching Shannon entropy up to a constant.",
    ],
    [
      "2020",
      "Liu 与 Pass 证明：单向函数存在当且仅当有界时间的 Kolmogorov 复杂度在平均情形下“略微困难”。",
      "Liu and Pass prove that one-way functions exist if and only if time-bounded Kolmogorov complexity is mildly hard on average.",
    ],
  ],
  papers: [
    [
      "1965",
      "A. N. Kolmogorov. Three approaches to the quantitative definition of information. Problems of Information Transmission 1(1).",
    ],
    [
      "1966",
      "G. J. Chaitin. On the length of programs for computing finite binary sequences. Journal of the ACM 13(4).",
    ],
    [
      "1966",
      "P. Martin-Löf. The definition of random sequences. Information and Control 9(6).",
    ],
    [
      "1975",
      "G. J. Chaitin. A theory of program size formally identical to information theory. Journal of the ACM 22(3).",
    ],
    [
      "2019",
      "M. Li, P. Vitányi. An Introduction to Kolmogorov Complexity and Its Applications, 4th ed. Springer, 2019.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        The string 0000000000000000 is plainly not random; a string produced by
        a thousand fair coin flips plainly is. Can we say what the difference
        is, for one single string, without mentioning probabilities?
      </>
    ) : (
      <>
        全零的一长串显然不“随机”，抛一千次公平硬币得到的一串显然是。能否不提概率，只就这一个字符串本身，说清它们的区别在哪里？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "Random means: no shorter description"
            : "随机，就是没有更短的描述"}
        </h2>
        <p>
          {en ? (
            <>
              To tell a friend a string over the phone, you must describe it.
              &ldquo;A thousand zeros&rdquo; takes a few words; &ldquo;zero,
              one, one, zero, one, one, one, …&rdquo; for a coin-flip string
              takes a thousand. Kolmogorov turned this into a definition: the
              complexity <M>K</M>(<M>x</M>) is the length of the shortest
              program that prints <M>x</M> and stops. A string is <b>random</b>{" "}
              when even its best description is about as long as the string
              itself.
            </>
          ) : (
            <>
              要在电话里告诉朋友一个字符串，你得描述它。“一千个零”只要几个字；而一串抛硬币的结果——“零、一、一、零、一、一、一……”——要念上一千个数。Kolmogorov
              把这个直觉变成了定义：复杂度 <M>K</M>(<M>x</M>) 是输出 <M>x</M>{" "}
              后停机的最短程序的长度。当一个字符串最好的描述也和它自身一样长时，它就是
              <b>随机</b>的。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Two things make this more than a slogan. First, the choice of
              programming language hardly matters: any two universal languages
              differ by an additive constant, because each can contain an
              interpreter for the other. Second, a simple counting argument
              shows that random strings exist, and in fact that almost all
              strings are random.
            </>
          ) : (
            <>
              有两点使它不只是一句口号。其一，程序设计语言的选择几乎无关紧要：任意两种通用语言只差一个加性常数，因为每种语言里都能写出另一种语言的解释器。其二，一个简单的计数论证表明随机串确实存在，而且几乎所有的串都是随机的。
            </>
          )}
        </p>
        <p>
          {en
            ? "The catch is that nobody can tell which strings those are. K is not computable, and no formal system can certify that a long string is random."
            : "代价是：没有人能指出哪些串是随机的。K 不可计算，也没有任何形式系统能证明一个足够长的串是随机的。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "Counting descriptions in a toy language"
            : "在一门玩具语言里数描述"}
        </h2>
        <p>
          {en ? (
            <>
              A real universal language is too rich to enumerate, so take a
              miniature one, <M>D</M>. A program is a bit string. If it starts
              with 0, the rest is printed literally. If it starts with 1, the
              next four bits give a number <M>r</M> between 0 and 15 and the
              remaining bits <M>w</M> are printed <M>r</M> + 1 times. Define{" "}
              <M>K</M>
              <sub>
                <i>D</i>
              </sub>
              (<M>x</M>) as the length of the shortest <M>D</M>-program that
              prints <M>x</M>. We can compute it exactly for all {totalStrings}{" "}
              strings of length {N} by running every program of length at most{" "}
              {N + 1}.
            </>
          ) : (
            <>
              真正的通用语言太丰富，没法穷举，所以取一门迷你语言 <M>D</M>
              。程序是比特串：若以 0 开头，其余部分原样输出；若以 1
              开头，接下来四位给出 0 到 15 之间的数 <M>r</M>，余下的比特{" "}
              <M>w</M> 被输出 <M>r</M> + 1 遍。令 <M>K</M>
              <sub>
                <i>D</i>
              </sub>
              (<M>x</M>) 为输出 <M>x</M> 的最短 <M>D</M>
              -程序的长度。把长度不超过 {N +
                1} 的程序全部运行一遍，就能对全部 {totalStrings} 个长度为 {N}{" "}
              的串精确算出它。
            </>
          )}
        </p>
        <p>
          {en
            ? "Some values, computed by that enumeration:"
            : "枚举算出的几个值："}
        </p>
        <ul>
          {examples.map((e) => (
            <li key={e.x}>
              <code>{e.x}</code> ({en ? e.en : e.zh}){": "}
              <M>K</M>
              <sub>
                <i>D</i>
              </sub>{" "}
              = {e.k}
            </li>
          ))}
        </ul>
        <p>
          {en ? (
            <>
              The first three have a loop and are cheap. The last two cost{" "}
              {N + 1} bits, one more than their length, because the literal
              program needs its leading 0. Notice that the Thue–Morse string is
              not random at all: its <M>i</M>-th bit is the parity of the binary
              digits of <M>i</M>, and a short program in a real language prints
              its first <M>n</M> bits using about log₂ <M>n</M> + <M>c</M> bits.
              The toy language simply cannot express that rule. Kolmogorov
              complexity is always relative to a language; the invariance
              theorem below says that for universal languages the relativity
              disappears up to a constant.
            </>
          ) : (
            <>
              前三个串含循环，描述很便宜。后两个要花 {N + 1}{" "}
              比特，比自身还多一位，因为原样输出的程序要多带一个开头的 0。注意
              Thue–Morse 串一点也不随机：它第 <M>i</M> 位是 <M>i</M>{" "}
              的二进制数位之和的奇偶性，在真实语言里，一个短程序只用约 log₂{" "}
              <M>n</M> + <M>c</M> 比特就能输出它的前 <M>n</M>{" "}
              位。迷你语言只是表达不了这条规则。Kolmogorov
              复杂度总是相对于某门语言而言；下面的不变性定理说明，对通用语言，这种相对性最多差一个常数。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Now count. There are only {cumulative[N - 1]} strings of length{" "}
              {N} with <M>K</M>
              <sub>
                <i>D</i>
              </sub>{" "}
              &lt; {N}, out of {totalStrings}. So {incompressible} of them (
              {((100 * incompressible) / totalStrings).toFixed(1)}%) have no
              description shorter than themselves. For every language the same
              pigeonhole holds: programs shorter than {N} bits number at most 2
              <sup>{N}</sup> − 1, which is fewer than the 2<sup>{N}</sup>{" "}
              strings, so at least one string cannot be described more briefly
              than it is written. Figure 1 compares, for each bound <M>m</M>,
              the number of strings that <M>D</M> manages to describe with at
              most <M>m</M> bits with the number 2<sup>m+1</sup> − 1 of programs
              available.
            </>
          ) : (
            <>
              再来数一数。长度为 {N} 的 {totalStrings} 个串中，满足 <M>K</M>
              <sub>
                <i>D</i>
              </sub>{" "}
              &lt; {N} 的只有 {cumulative[N - 1]} 个。所以其中 {incompressible}{" "}
              个（
              {((100 * incompressible) / totalStrings).toFixed(1)}%
              ）没有比自己更短的描述。对任何语言，鸽笼原理都一样成立：短于 {N}{" "}
              比特的程序至多 2<sup>{N}</sup> − 1 个，比 2<sup>{N}</sup>{" "}
              个串少，所以至少有一个串的描述不可能比它本身更短。图 1 对每个界{" "}
              <M>m</M>，比较了 <M>D</M> 能用至多 <M>m</M>{" "}
              比特描述的串的个数，与可用程序的个数 2<sup>m+1</sup> − 1。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Bars: log₂ of the number of 12-bit strings that the toy language D can print with a program of at most m bits (computed by exhaustive enumeration). Dashed line: log₂ of the number of programs of length at most m, capped at the 12 bits needed to label every string. The bars stay far below the line until the literal programs of 13 bits appear."
              : "柱：玩具语言 D 能用不超过 m 比特的程序输出的 12 位串的个数取 log₂（穷举所得）。虚线：长度不超过 m 的程序个数取 log₂，并以给全部串编号所需的 12 比特为上限。直到 13 比特的原样输出程序出现之前，柱子都远低于虚线。"
          }
        >
          <CountingFigure en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Prefix complexity, invariance and incompressibility"
            : "前缀复杂度、不变性与不可压缩性"}
        </h2>
        <p>
          {en ? (
            <>
              Fix a universal <i>prefix-free</i> Turing machine <M>U</M>: its
              set of halting programs contains no program that is a proper
              prefix of another. The complexity of a binary string <M>x</M> is
            </>
          ) : (
            <>
              取定一台通用的<i>前缀自由</i>图灵机 <M>U</M>
              ：它的停机程序集合中，没有一个程序是另一个程序的真前缀。二进制串{" "}
              <M>x</M> 的复杂度是
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`K(x) \;=\; \min\{\, |p| \;:\; U(p) = x \,\}.`}
        />
        <p>
          {en ? (
            <>
              (The earlier &ldquo;plain&rdquo; version <M>C</M>(<M>x</M>),
              without the prefix condition, differs from <M>K</M> by at most{" "}
              <M>O</M>(log |<M>x</M>|). The prefix version is the one that
              matches entropy, because the set of programs is then a prefix
              code, as in the Kraft inequality.)
            </>
          ) : (
            <>
              （不要求前缀自由的“朴素”版本 <M>C</M>(<M>x</M>) 与 <M>K</M>{" "}
              至多相差 <M>O</M>(log |<M>x</M>
              |)。前缀版本才与熵对得上，因为此时程序集合本身是一个前缀码，可以套用
              Kraft 不等式。）
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Invariance and incompressibility"
              : "定理 · 不变性与不可压缩性"
          }
        >
          <p>
            {en
              ? "(a) For any two universal prefix-free machines U and V there is a constant c_{UV}, independent of x, with |K_U(x) − K_V(x)| ≤ c_{UV}. (b) K(x) ≤ |x| + 2 log₂|x| + O(1) for every x. (c) For all n and c:"
              : "(a) 对任意两台通用前缀自由机器 U 与 V，存在与 x 无关的常数 c_{UV}，使 |K_U(x) − K_V(x)| ≤ c_{UV}。(b) 对每个 x，K(x) ≤ |x| + 2 log₂|x| + O(1)。(c) 对所有 n 与 c："}
          </p>
          <MathFormula
            value={String.raw`\bigl|\{\, x \in \{0,1\}^{n} : K(x) < n - c \,\}\bigr| \;<\; 2^{\,n-c}.`}
          />
          <p>
            {en
              ? "In particular, for every n there is a string of length n with K(x) ≥ n, and all but a 2^{−c} fraction of strings of length n satisfy K(x) ≥ n − c."
              : "特别地，对每个 n 都有长为 n 的串满足 K(x) ≥ n；长为 n 的串里，只有不到 2^{−c} 的比例满足 K(x) < n − c。"}
          </p>
        </Box>
        <p>
          {en
            ? "A string with K(x) ≥ |x| − c for a small c is called c-incompressible. The next theorem says that the notion, although well defined, can never be decided."
            : "对较小的 c，满足 K(x) ≥ |x| − c 的串称为 c-不可压缩的。下一个定理说明，这个概念虽然定义清楚，却永远无法判定。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Uncomputability and incompleteness (Kolmogorov, Chaitin)"
              : "定理 · 不可计算性与不完备性（Kolmogorov、Chaitin）"
          }
        >
          <p>
            {en
              ? "(a) The function K is not computable, although it can be approximated from above: the set {(x, k) : K(x) ≤ k} is computably enumerable. (b) For every consistent, sound and computably axiomatised theory F there is a constant L_F such that F proves no statement “K(x) > L” with L > L_F."
              : "(a) 函数 K 不可计算，但可以从上方逼近：集合 {(x, k) : K(x) ≤ k} 是递归可枚举的。(b) 对每个一致、可靠且公理可计算地给出的理论 F，都存在常数 L_F，使 F 不能证明任何形如“K(x) > L”且 L > L_F 的断言。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              Part (b) is Chaitin&apos;s information-theoretic form of
              Gödel&apos;s incompleteness. Almost every long string satisfies K(
              <M>x</M>) &gt; L for its length, so such statements are mostly
              true, yet no value of L above the constant L_F can ever be
              certified.
            </>
          ) : (
            <>
              (b) 是 Gödel 不完备定理的 Chaitin
              式信息论版本。几乎每个足够长的串都满足 K(
              <M>x</M>) &gt; L，所以这类断言多半为真，然而能被证明的 L
              永远不会超过常数 L_F。
            </>
          )}
        </p>
        <p>
          {en
            ? "Kolmogorov complexity and Shannon entropy meet exactly. For a computable distribution p on strings:"
            : "Kolmogorov 复杂度与 Shannon 熵在这里严格相接。对字符串上的可计算分布 p："}
        </p>
        <MathFormula
          value={String.raw`H(p) \;\le\; \sum_{x} p(x)\,K(x) \;\le\; H(p) + K(p) + O(1).`}
        />
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Four short arguments" : "四个简短的论证"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en ? "Invariance: write an interpreter." : "不变性：写一个解释器。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Since <M>U</M> is universal, it can simulate <M>V</M>: there is
                a program <M>s</M> of some length <M>c</M>
                <sub>UV</sub> such that <M>U</M>(<M>s q</M>) = <M>V</M>(<M>q</M>
                ) for every <M>V</M>-program <M>q</M>. The concatenation{" "}
                <M>s q</M> can be parsed unambiguously because the machine is
                prefix-free: after <M>s</M>, the simulation of <M>V</M> decides
                where <M>q</M> ends. So a shortest <M>V</M>-program for <M>x</M>
                , prefixed by <M>s</M>, is a <M>U</M>-program: <M>K</M>
                <sub>U</sub>(<M>x</M>) ≤ <M>K</M>
                <sub>V</sub>(<M>x</M>) + <M>c</M>
                <sub>UV</sub>. Swap the roles for the other inequality.
              </>
            ) : (
              <>
                <M>U</M> 是通用的，所以能模拟 <M>V</M>：存在长度为 <M>c</M>
                <sub>UV</sub> 的程序 <M>s</M>，使得对每个 <M>V</M>-程序 <M>q</M>{" "}
                都有 <M>U</M>(<M>s q</M>) = <M>V</M>(<M>q</M>
                )。由于机器是前缀自由的，拼接 <M>
                  s q
                </M> 可以无歧义地拆开：读完 <M>s</M> 之后，对 <M>V</M>{" "}
                的模拟会自行判断 <M>q</M> 在哪里结束。于是，<M>x</M> 的最短{" "}
                <M>V</M>-程序前面加上 <M>s</M>
                ，就是一个 <M>U</M>-程序：<M>K</M>
                <sub>U</sub>(<M>x</M>) ≤ <M>K</M>
                <sub>V</sub>(<M>x</M>) + <M>c</M>
                <sub>UV</sub>。交换两者的角色，得到另一个方向的不等式。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={en ? "Counting: too few short programs." : "计数：短程序太少。"}
        >
          <p>
            {en ? (
              <>
                Every program prints at most one string, so the number of
                strings of length <M>n</M> with <M>K</M>(<M>x</M>) &lt; <M>n</M>{" "}
                − <M>c</M> is at most the number of programs shorter than{" "}
                <M>n</M> − <M>c</M>:
              </>
            ) : (
              <>
                每个程序至多输出一个串，所以长为 <M>n</M> 且满足 <M>K</M>(
                <M>x</M>) &lt; <M>n</M> − <M>c</M> 的串，不会多于长度小于{" "}
                <M>n</M> − <M>c</M> 的程序的个数：
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\sum_{\ell=0}^{n-c-1} 2^{\ell} \;=\; 2^{\,n-c} - 1 \;<\; 2^{\,n-c}.`}
          />
          <p>
            {en
              ? "Taking c = 0 gives a string with K(x) ≥ n; for general c the fraction of exceptions is below 2^(n−c) / 2^n = 2^(−c). The upper bound (b) comes from the other direction: print x literally after a self-delimiting encoding of its length, which costs |x| + 2 log₂|x| + O(1) bits."
              : "取 c = 0 即得存在满足 K(x) ≥ n 的串；对一般的 c，例外所占比例小于 2^{n−c} / 2^n = 2^{−c}。上界 (b) 来自另一个方向：先用自定界编码写下长度，再原样输出 x，共花 |x| + 2 log₂|x| + O(1) 比特。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Uncomputability: Berry's paradox as a program."
              : "不可计算性：把 Berry 悖论写成程序。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose <M>K</M> were computable. For each <M>m</M>, let{" "}
                <M>Q</M>
                <sub>m</sub> be the program: &ldquo;go through all strings in
                length-lexicographic order and print the first <M>x</M> with{" "}
                <M>K</M>(<M>x</M>) ≥ <M>m</M>&rdquo;. Such an <M>x</M> exists by
                step 2 (take <M>n</M> = <M>m</M>). The program <M>Q</M>
                <sub>m</sub> is a fixed piece of code plus the number <M>m</M>,
                so it has length at most 2 log₂ <M>m</M> + <M>c</M> for a
                constant <M>c</M> that does not depend on <M>m</M>. But <M>Q</M>
                <sub>m</sub> prints an <M>x</M> with <M>K</M>(<M>x</M>) ≥{" "}
                <M>m</M>, so <M>m</M> ≤ <M>K</M>(<M>x</M>) ≤ 2 log₂ <M>m</M> +{" "}
                <M>c</M>, false for large <M>m</M>. Hence <M>K</M> is not
                computable. It is approximable from above: run all programs in
                parallel and record the shortest one seen so far that prints{" "}
                <M>x</M>.
              </>
            ) : (
              <>
                假设 <M>K</M> 可计算。对每个 <M>m</M>，令 <M>Q</M>
                <sub>m</sub>{" "}
                为这样的程序：“按长度优先的字典序遍历所有串，输出第一个满足{" "}
                <M>K</M>(<M>x</M>) ≥ <M>m</M> 的 <M>x</M>”。由第二步（取{" "}
                <M>n</M> = <M>m</M>），这样的 <M>x</M> 存在。<M>Q</M>
                <sub>m</sub> 是一段固定代码加上数 <M>m</M>，所以长度至多为 2
                log₂ <M>m</M> + <M>c</M>，常数 <M>c</M> 不依赖于 <M>m</M>。但{" "}
                <M>Q</M>
                <sub>m</sub> 输出的 <M>x</M> 满足 <M>K</M>(<M>x</M>) ≥ <M>m</M>
                ，于是 <M>m</M> ≤ <M>K</M>(<M>x</M>) ≤ 2 log₂ <M>m</M> +{" "}
                <M>c</M>
                ，当 <M>m</M> 足够大时这是错的。所以 <M>K</M>{" "}
                不可计算。不过它可以从上方逼近：并行运行所有程序，记录目前见到的、输出{" "}
                <M>x</M> 的最短程序。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Incompleteness and entropy, in one paragraph each."
              : "不完备性与熵，各用一段说明。"
          }
        >
          <p>
            {en ? (
              <>
                <b>Incompleteness.</b> Given a theory <M>F</M> and a number{" "}
                <M>m</M>, a program can enumerate all proofs of <M>F</M> and
                print the first <M>x</M> for which it finds a proof of &ldquo;
                <M>K</M>(<M>x</M>) &gt; <M>m</M>&rdquo;. This program has length
                at most 2 log₂ <M>m</M> + <M>c</M>
                <sub>F</sub>. If <M>F</M> ever proved such a statement with{" "}
                <M>m</M> large enough that 2 log₂ <M>m</M> + <M>c</M>
                <sub>F</sub> &lt; <M>m</M>, then, <M>F</M> being sound, the
                printed <M>x</M> would have <M>K</M>(<M>x</M>) &gt; <M>m</M> and
                also <M>K</M>(<M>x</M>) ≤ 2 log₂ <M>m</M> + <M>c</M>
                <sub>F</sub> &lt; <M>m</M>, a contradiction. So <M>F</M> proves
                no such statement beyond that <M>m</M>.
              </>
            ) : (
              <>
                <b>不完备性。</b>给定理论 <M>F</M> 与数 <M>m</M>
                ，程序可以枚举 <M>F</M> 的全部证明，输出它第一个找到“<M>K</M>(
                <M>x</M>) &gt; <M>m</M>”的证明所对应的 <M>x</M>
                。这个程序的长度至多是 2 log₂ <M>m</M> + <M>c</M>
                <sub>F</sub>。若 <M>F</M> 曾对足够大的 <M>m</M>（使 2 log₂{" "}
                <M>m</M> + <M>c</M>
                <sub>F</sub> &lt; <M>m</M>）证明过这样的断言，则因 <M>F</M>{" "}
                可靠，输出的 <M>x</M> 既满足 <M>K</M>(<M>x</M>) &gt; <M>m</M>
                ，又满足 <M>K</M>(<M>x</M>) ≤ 2 log₂ <M>m</M> + <M>c</M>
                <sub>F</sub> &lt; <M>m</M>，矛盾。所以超过这个 <M>m</M> 之后，
                <M>F</M> 证明不了任何这样的断言。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                <b>Entropy.</b> The programs of a prefix-free machine form a
                prefix code, so by the Kraft inequality Σ 2<sup>−K(x)</sup> ≤ 1,
                and Gibbs&apos; inequality (step 1 in the entropy article) gives{" "}
                <M>H</M>(<M>p</M>) ≤ Σ <M>p</M>(<M>x</M>)<M>K</M>(<M>x</M>). For
                the upper bound, describe <M>p</M> (cost <M>K</M>(<M>p</M>)
                bits), then give <M>x</M> its Shannon–Fano codeword of length
                ⌈log₂ 1/<M>p</M>(<M>x</M>)⌉; averaging gives at most <M>H</M>(
                <M>p</M>) + <M>K</M>(<M>p</M>) + <M>O</M>(1).
              </>
            ) : (
              <>
                <b>熵。</b>前缀自由机器的程序构成前缀码，由 Kraft 不等式得 Σ 2
                <sup>−K(x)</sup> ≤ 1，再用 Gibbs
                不等式（见“熵”一文的第一步）即得 <M>H</M>(<M>p</M>) ≤ Σ <M>p</M>
                (<M>x</M>)<M>K</M>(<M>x</M>)。上界则是：先描述 <M>p</M>（花{" "}
                <M>K</M>(<M>p</M>) 比特），再给 <M>x</M> 一个长为 ⌈log₂ 1/
                <M>p</M>(<M>x</M>)⌉ 的 Shannon–Fano 码字；取平均至多为 <M>H</M>(
                <M>p</M>) + <M>K</M>(<M>p</M>) + <M>O</M>(1)。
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
            ? "One-way functions from Kolmogorov complexity. Liu and Pass (2020) showed that one-way functions exist if and only if the time-bounded complexity K^t is mildly hard on average for some polynomial t. Whether P ≠ NP alone yields one-way functions is the famous open question; this equivalence is the sharpest route to it, and it is unknown whether average-case hardness of K^t can be derived from worst-case assumptions."
            : "由 Kolmogorov 复杂度推出单向函数。Liu 与 Pass（2020）证明：单向函数存在，当且仅当某个多项式 t 下的有界时间复杂度 K^t 在平均情形下“略微困难”。仅凭 P ≠ NP 能否推出单向函数是著名的未解问题，这个等价性是目前最锋利的切入口；能否由最坏情形的假设推出 K^t 在平均情形下困难，仍然未知。"}
        </li>
        <li>
          {en
            ? "The minimum circuit size problem. Given the truth table of a Boolean function and a number s, is there a circuit of size at most s computing it? MCSP is in NP, but it is not known to be NP-complete, nor to be in P. It is the circuit analogue of K^t, and Hirahara proved NP-hardness for a variant with partially specified truth tables (FOCS 2022), but the full problem remains open."
            : "最小电路规模问题。给定一个布尔函数的真值表和数 s，是否存在规模不超过 s 的电路计算它？MCSP 属于 NP，但既不知道它是 NP 完全的，也不知道它在 P 中。它是 K^t 的电路版本；Hirahara 证明了真值表只部分给定的变体是 NP 难的（FOCS 2022），但完整问题仍未解决。"}
        </li>
        <li>
          {en
            ? "Power of the set of random strings. The set R of incompressible strings is not computable, yet Allender and coauthors showed that PSPACE ⊆ P^R and NEXP ⊆ NP^R. Characterising exactly which classes are efficiently reducible to R, and by how weak a reduction, is still being worked out."
            : "随机串集合的能力。不可压缩串的集合 R 不可计算，但 Allender 等人证明了 PSPACE ⊆ P^R 与 NEXP ⊆ NP^R。究竟哪些复杂度类能高效归约到 R、归约最弱能弱到什么程度，至今仍在研究之中。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
