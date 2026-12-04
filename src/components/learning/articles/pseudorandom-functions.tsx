"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the toy GGM tree ──────────────────────────────────

/**
 * A toy length-doubling map from 8-bit seeds to a pair of 8-bit seeds.
 * It is only a scrambler used to make the tree concrete; it is NOT a secure
 * pseudorandom generator (an 8-bit seed can be searched exhaustively).
 */
function toyG(s: number): [number, number] {
  let z = (Math.imul(s ^ 0xa5, 0x9e3779b1) + 0x7f4a7c15) >>> 0;
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
  z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
  z = (z ^ (z >>> 16)) >>> 0;
  return [(z >>> 4) & 255, (z >>> 16) & 255];
}

const DEPTH = 3;
const KEY = 0x6b;
const hex = (v: number) => v.toString(16).toUpperCase().padStart(2, "0");
const bits = (v: number, len: number) => v.toString(2).padStart(len, "0");

/** Seed at the node reached from the root along the first `level` bits of `prefix`. */
function nodeValue(level: number, prefix: number) {
  let s = KEY;
  for (let j = level - 1; j >= 0; j--) s = toyG(s)[(prefix >> j) & 1];
  return s;
}

const leaves = Array.from({ length: 1 << DEPTH }, (_, x) =>
  nodeValue(DEPTH, x),
);
const QUERIES = [0b101, 0b100];
const pathValues = Array.from({ length: DEPTH + 1 }, (_, l) =>
  nodeValue(l, QUERIES[0] >> (DEPTH - l)),
);

/** Nodes on the root-to-leaf paths of the queries, keyed "level:prefix". */
const touched = new Set<string>();
for (const x of QUERIES)
  for (let l = 0; l <= DEPTH; l++) touched.add(`${l}:${x >> (DEPTH - l)}`);
const touchedNodes = touched.size;
const gCalls = [...touched].filter(
  (k) => Number(k.split(":")[0]) < DEPTH,
).length;
const totalNodes = 2 ** (DEPTH + 1) - 1;

// Tree geometry.
const LEAF_X0 = 50;
const LEAF_DX = 60;
const levelY = [30, 95, 160, 225];
const nodeX = (l: number, i: number) => {
  const span = 1 << (DEPTH - l);
  return LEAF_X0 + LEAF_DX * (i * span + (span - 1) / 2);
};

function GgmTree({ en }: { en: boolean }) {
  const nodes: { l: number; i: number }[] = [];
  for (let l = 0; l <= DEPTH; l++)
    for (let i = 0; i < 1 << l; i++) nodes.push({ l, i });
  return (
    <svg
      viewBox="0 0 520 275"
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
          ? "A depth-3 GGM tree with the paths of two queries highlighted"
          : "深度为 3 的 GGM 树，两次查询的路径被高亮"}
      </title>
      {nodes
        .filter(({ l }) => l < DEPTH)
        .flatMap(({ l, i }) =>
          [0, 1].map((b) => {
            const c = 2 * i + b;
            const x1 = nodeX(l, i),
              y1 = levelY[l] + 11,
              x2 = nodeX(l + 1, c),
              y2 = levelY[l + 1] - 11;
            const hot =
              touched.has(`${l}:${i}`) && touched.has(`${l + 1}:${c}`);
            return (
              <g key={`e${l}-${c}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={hot ? "var(--r-gold)" : "var(--r-line)"}
                  strokeWidth={hot ? 2 : 1}
                />
                <text
                  x={(x1 + x2) / 2 + (b ? 10 : -10)}
                  y={(y1 + y2) / 2 + 4}
                  fontSize={12}
                  textAnchor="middle"
                  fill="var(--r-muted)"
                >
                  {b}
                </text>
              </g>
            );
          }),
        )}
      {nodes.map(({ l, i }) => {
        const hot = touched.has(`${l}:${i}`);
        return (
          <g key={`n${l}-${i}`}>
            <rect
              x={nodeX(l, i) - 18}
              y={levelY[l] - 11}
              width={36}
              height={22}
              rx={4}
              fill="none"
              stroke={hot ? "var(--r-gold)" : "var(--r-line)"}
              strokeWidth={hot ? 2 : 1}
            />
            <text
              x={nodeX(l, i)}
              y={levelY[l] + 5}
              fontSize={13}
              textAnchor="middle"
              fill={hot ? "var(--r-gold)" : "var(--r-muted)"}
            >
              {hex(nodeValue(l, i))}
            </text>
          </g>
        );
      })}
      {leaves.map((_, x) => (
        <text
          key={`b${x}`}
          x={nodeX(DEPTH, x)}
          y={levelY[DEPTH] + 34}
          fontSize={13}
          textAnchor="middle"
          fill={QUERIES.includes(x) ? "var(--r-gold)" : "var(--r-text)"}
        >
          {bits(x, DEPTH)}
        </text>
      ))}
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 密码学", "Classic problem · Cryptography"],
  meta: [
    "约 25 分钟 · 前置：伪随机生成器与单向函数的概念、概率、混合论证",
    "About 25 min · Needs: pseudorandom generators and one-way functions, probability, hybrid arguments",
  ],
  neighbours: [
    "one-way-functions",
    "derandomization",
    "lattice-crypto",
    "public-key",
    "randomness",
  ],
  history: [
    [
      "1982",
      "Yao、Blum 与 Micali 把“伪随机”定义为对有限算力的观察者不可区分，并在困难性假设下构造了伪随机比特生成器。",
      "Yao, and Blum and Micali, define pseudorandomness as indistinguishability for computationally bounded observers and build pseudorandom bit generators from hardness assumptions.",
    ],
    [
      "1984",
      "Goldreich、Goldwasser 与 Micali 在 FOCS 上提出：用长度加倍的生成器搭一棵二叉树，得到伪随机函数（期刊版 1986）。",
      "Goldreich, Goldwasser and Micali present at FOCS the binary-tree construction of pseudorandom functions from a length-doubling generator (journal version 1986).",
    ],
    [
      "1988",
      "Luby 与 Rackoff 证明：三轮 Feistel 结构把伪随机函数变成伪随机置换，为分组密码提供了理论依据。",
      "Luby and Rackoff prove that a three-round Feistel network turns a pseudorandom function into a pseudorandom permutation, giving block ciphers a theoretical footing.",
    ],
    [
      "1989",
      "Impagliazzo、Levin 与 Luby 以及 Håstad 证明：任意单向函数都能给出伪随机生成器；于是单向函数存在当且仅当伪随机函数存在。",
      "Impagliazzo, Levin and Luby, and Håstad, show that any one-way function yields a pseudorandom generator; hence one-way functions exist if and only if pseudorandom functions do.",
    ],
    [
      "1994",
      "Razborov 与 Rudich 发表“自然证明”：若存在能抵抗亚指数时间区分者的伪随机函数，则一大类电路下界的证明套路无法证明 NP 没有多项式大小的电路。",
      "Razborov and Rudich present natural proofs: if pseudorandom functions secure against subexponential-time distinguishers exist, a broad class of circuit-lower-bound techniques cannot show that NP lacks polynomial-size circuits.",
    ],
    [
      "1997",
      "Naor 与 Reingold 在分解或 DDH 困难的假设下，给出可在常数深度阈值电路（TC⁰）中计算的伪随机函数，不再需要逐位串行的树。",
      "Naor and Reingold give pseudorandom functions computable in constant-depth threshold circuits (TC⁰) under factoring or DDH hardness, avoiding the sequential tree.",
    ],
    [
      "2012",
      "Banerjee、Peikert 与 Rosen 基于带误差学习（LWE）构造并行的伪随机函数。",
      "Banerjee, Peikert and Rosen build parallel pseudorandom functions from learning with errors (LWE).",
    ],
  ],
  papers: [
    [
      "1986",
      "O. Goldreich, S. Goldwasser, S. Micali. How to construct random functions. Journal of the ACM 33(4).",
    ],
    [
      "1988",
      "M. Luby, C. Rackoff. How to construct pseudorandom permutations from pseudorandom functions. SIAM Journal on Computing 17(2).",
    ],
    [
      "1997",
      "A. A. Razborov, S. Rudich. Natural proofs. Journal of Computer and System Sciences 55(1).",
    ],
    [
      "1999",
      "J. Håstad, R. Impagliazzo, L. A. Levin, M. Luby. A pseudorandom generator from any one-way function. SIAM Journal on Computing 28(4).",
    ],
    [
      "2004",
      "M. Naor, O. Reingold. Number-theoretic constructions of efficient pseudo-random functions. Journal of the ACM 51(2).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A truly random function on 128-bit inputs is a table with 2
        <sup>128</sup> entries, far too large to store or even to write down.
        Can a short secret key make a function that anyone with limited
        computing power would mistake for that table?
      </>
    ) : (
      <>
        在 128 位输入上真正随机的函数是一张有 2<sup>128</sup>{" "}
        项的表，既存不下，也写不完。能否用一把短密钥造出一个函数，让算力有限的观察者把它当成那张表？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en ? "A random book with 2^128 pages" : "一本有 2^128 页的随机之书"}
        </h2>
        <p>
          {en ? (
            <>
              Imagine a book with 2<sup>128</sup> pages, each filled with fresh
              random bits. To read page <M>x</M> you ask a librarian. The book
              cannot exist, but the <i>behaviour</i> of the librarian is easy to
              describe: a first request for a page gets a new random answer, a
              repeated request gets the same answer. This is a{" "}
              <b>random function</b>, the idealised object of cryptography.
            </>
          ) : (
            <>
              想象一本有 2<sup>128</sup> 页的书，每页都是全新的随机比特。想读第{" "}
              <M>x</M> 页，就去问图书管理员。这本书根本造不出来，但管理员的
              <i>行为</i>
              很容易描述：第一次被问到的页给出新的随机答案，重复被问到的页给出同样的答案。这就是
              <b>随机函数</b>，密码学里的理想对象。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              A <b>pseudorandom function</b> (PRF) is a librarian who carries
              only a 128-bit key and computes any page on demand, yet cannot be
              told apart from the real thing by anyone who asks a feasible
              number of questions. The trick is to build the book as a tree. A
              pseudorandom generator stretches one secret seed into two seeds
              that look random; the left one starts the pages whose address
              begins with 0, the right one those that begin with 1. Repeat for
              each address bit and the reader walks down a single path, never
              visiting the other 2<sup>128</sup> leaves.
            </>
          ) : (
            <>
              <b>伪随机函数</b>（PRF）是这样一位管理员：他身上只带一把 128
              位的密钥，随时现算任何一页；而任何只能问可行次数问题的人，都分不清他和真正的书。办法是把书搭成一棵树。伪随机生成器把一个秘密种子拉长成两个看起来随机的种子：左边的种子管地址以
              0 开头的页，右边的管以 1
              开头的页。地址的每一位都这样重复一次，读者只沿一条路径往下走，永远不会碰到另外的
              2<sup>128</sup> 个叶子。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Why bother? A generator gives one long string to be read once. A
              function gives <i>random access</i>: two parties sharing a short
              key behave as if they shared an astronomically large table of
              random bits. Encrypting message <M>m</M> as (<M>r</M>, F
              <sub>
                <M>k</M>
              </sub>
              (<M>r</M>) ⊕ <M>m</M>) for a fresh random <M>r</M>, and
              authenticating messages with a tag F
              <sub>
                <M>k</M>
              </sub>
              (<M>m</M>), are the two textbook uses.
            </>
          ) : (
            <>
              为什么要费这个事？生成器给出一条只读一遍的长串，而函数提供
              <i>随机访问</i>
              ：共享一把短密钥的双方，就像共享了一张天文数字大小的随机比特表。对新鲜随机数{" "}
              <M>r</M> 把消息 <M>m</M> 加密成 (<M>r</M>, F
              <sub>
                <M>k</M>
              </sub>
              (<M>r</M>) ⊕ <M>m</M>)，以及用标签 F
              <sub>
                <M>k</M>
              </sub>
              (<M>m</M>) 认证消息，是两个教科书式的用法。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en ? "Walking a depth-3 tree by hand" : "手走一棵深度为 3 的树"}
        </h2>
        <p>
          {en ? (
            <>
              Take 8-bit seeds and inputs of <M>n</M> = {DEPTH} bits. Let G(
              <M>s</M>) = (G<sub>0</sub>(<M>s</M>), G<sub>1</sub>(<M>s</M>)) be
              a fixed scrambling map from one 8-bit seed to two. (Ours is only a
              toy: an 8-bit seed can be searched exhaustively, so it is not a
              secure generator. It just lets us follow the mechanics.) With key{" "}
              <M>k</M> = {hex(KEY)} the root of the tree holds <M>k</M>, and the
              table F<sub>k</sub>(000), …, F<sub>k</sub>(111) is{" "}
              {leaves.map(hex).join(", ")}.
            </>
          ) : (
            <>
              取 8 位的种子，输入长 <M>n</M> = {DEPTH} 位。令 G(<M>s</M>) = (G
              <sub>0</sub>(<M>s</M>), G<sub>1</sub>(<M>s</M>)) 是一个固定的 8
              位到两个 8 位的打乱映射。（我们的只是玩具：8
              位种子可以穷举，所以它不是安全的生成器，只用来看清机制。）取密钥{" "}
              <M>k</M> = {hex(KEY)}，树根存放 <M>k</M>，表 F<sub>k</sub>
              (000)、…、F
              <sub>k</sub>(111) 依次为 {leaves.map(hex).join("、")}。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              To evaluate F<sub>k</sub>(101) we read the input bits from left to
              right: apply G<sub>1</sub> to the key, then G<sub>0</sub>, then G
              <sub>1</sub>. The seeds along the way are{" "}
              {pathValues.map(hex).join(" → ")}, and the last one is the answer.
              Now ask for F<sub>k</sub>(100): it shares the first two steps, so
              only the last differs. Together the two queries touched{" "}
              {touchedNodes} of the {totalNodes} nodes and needed only {gCalls}{" "}
              calls to G.
            </>
          ) : (
            <>
              计算 F<sub>k</sub>(101)，要从左到右读输入位：先对密钥用 G
              <sub>1</sub>，再用 G<sub>0</sub>，再用 G<sub>1</sub>
              。途中的种子依次是 {pathValues.map(hex).join(" → ")}
              ，最后一个就是答案。再问 F<sub>k</sub>
              (100)：前两步完全相同，只有最后一步不同。两次查询一共碰了树上{" "}
              {totalNodes} 个结点中的 {touchedNodes} 个，只调用了 {gCalls} 次
              G。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Scale up to <M>n</M> = 128. The tree has 2<sup>129</sup> − 1 nodes
              and no one will ever see more than a vanishing fraction of them: a
              distinguisher asking <M>q</M> questions touches at most 128
              <M>q</M> nodes. That is exactly why a short key can stand in for
              an exponential table, and it is the heart of the security proof
              below.
            </>
          ) : (
            <>
              放大到 <M>n</M> = 128：树有 2<sup>129</sup> − 1
              个结点，任何人能看到的都只是微不足道的一小部分：问 <M>q</M>{" "}
              个问题的区分者至多碰到 128<M>q</M>{" "}
              个结点。这正是短密钥能顶替指数大小的表的原因，也是下面安全性证明的核心。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `The GGM tree of the toy generator, depth ${DEPTH}. Each node holds an 8-bit seed in hexadecimal; the edge labelled b applies G_b. Gold marks the nodes visited by the queries 101 and 100. The leaves, labelled by the input, form the table of F_k.`
              : `玩具生成器的 GGM 树，深度 ${DEPTH}。每个结点存一个十六进制的 8 位种子；标 b 的边表示作用 G_b。金色是查询 101 与 100 所经过的结点。叶子按输入标注，构成 F_k 的函数表。`
          }
        >
          <GgmTree en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en ? "PRGs, PRFs and the GGM theorem" : "PRG、PRF 与 GGM 定理"}
        </h2>
        <p>
          {en ? (
            <>
              A function is <i>negligible</i> if it is smaller than 1/poly(
              <M>n</M>) for every polynomial. A polynomial-time map <M>G</M>:{" "}
              {"{0,1}"}
              <sup>
                <M>n</M>
              </sup>{" "}
              → {"{0,1}"}
              <sup>
                2<M>n</M>
              </sup>{" "}
              is a <b>pseudorandom generator</b> (PRG) if every probabilistic
              polynomial-time distinguisher <M>D</M> has negligible advantage:
            </>
          ) : (
            <>
              若一个函数对每个多项式都小于 1/poly(<M>n</M>)，称它<i>可忽略</i>
              。多项式时间映射 <M>G</M>：{"{0,1}"}
              <sup>
                <M>n</M>
              </sup>{" "}
              → {"{0,1}"}
              <sup>
                2<M>n</M>
              </sup>{" "}
              是<b>伪随机生成器</b>（PRG），若每个概率多项式时间的区分者{" "}
              <M>D</M> 的优势都可忽略：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\bigl|\Pr[D(G(U_n))=1]-\Pr[D(U_{2n})=1]\bigr|\le \mathrm{negl}(n).`}
        />
        <p>
          {en ? (
            <>
              Here <M>U</M>
              <sub>
                <M>m</M>
              </sub>{" "}
              is the uniform distribution on <M>m</M>-bit strings. A family{" "}
              {"{"}F<sub>k</sub>
              {"}"} of functions {"{0,1}"}
              <sup>
                <M>n</M>
              </sup>{" "}
              → {"{0,1}"}
              <sup>
                <M>n</M>
              </sup>
              , indexed by keys <M>k</M> ∈ {"{0,1}"}
              <sup>
                <M>n</M>
              </sup>{" "}
              and computable in polynomial time given <M>k</M>, is a{" "}
              <b>pseudorandom function family</b> if every probabilistic
              polynomial-time oracle machine <M>D</M> cannot tell F
              <sub>
                <M>k</M>
              </sub>{" "}
              (for random <M>k</M>) from a uniformly random function <M>R</M>:
            </>
          ) : (
            <>
              这里 <M>U</M>
              <sub>
                <M>m</M>
              </sub>{" "}
              表示 <M>m</M> 位串上的均匀分布。函数族 {"{"}F<sub>k</sub>
              {"}"}，F<sub>k</sub>：{"{0,1}"}
              <sup>
                <M>n</M>
              </sup>{" "}
              → {"{0,1}"}
              <sup>
                <M>n</M>
              </sup>
              ，密钥 <M>k</M> ∈ {"{0,1}"}
              <sup>
                <M>n</M>
              </sup>
              ，已知 <M>k</M>{" "}
              时可在多项式时间内计算。若每个概率多项式时间的预言机算法 <M>D</M>{" "}
              都无法区分随机密钥下的 F
              <sub>
                <M>k</M>
              </sub>{" "}
              与均匀随机的函数 <M>R</M>，它就是<b>伪随机函数族</b>：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\Bigl|\Pr[D^{F_k}(1^n)=1]-\Pr[D^{R}(1^n)=1]\Bigr|\le \mathrm{negl}(n).`}
        />
        <p>
          {en ? (
            <>
              Write <M>G</M>(<M>s</M>) = <M>G</M>
              <sub>0</sub>(<M>s</M>) ‖ <M>G</M>
              <sub>1</sub>(<M>s</M>) with both halves of length <M>n</M>. The{" "}
              <b>GGM construction</b> is
            </>
          ) : (
            <>
              记 <M>G</M>(<M>s</M>) = <M>G</M>
              <sub>0</sub>(<M>s</M>) ‖ <M>G</M>
              <sub>1</sub>(<M>s</M>)，两半各长 <M>n</M>。<b>GGM 构造</b>是
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`F_k(x_1x_2\cdots x_n)=G_{x_n}\bigl(\cdots G_{x_2}(G_{x_1}(k))\cdots\bigr).`}
        />
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · PRG gives PRF (Goldreich–Goldwasser–Micali 1984)"
              : "定理 · 由 PRG 得到 PRF（Goldreich–Goldwasser–Micali 1984）"
          }
        >
          <p>
            {en
              ? "If G is a pseudorandom generator, then {F_k} is a pseudorandom function family. Quantitatively, if a distinguisher D runs in time t, makes at most q oracle queries and has advantage ε against F, then some distinguisher D′ against G, running in time t plus O(nq) evaluations of G, has advantage at least ε/(nq):"
              : "若 G 是伪随机生成器，则 {F_k} 是伪随机函数族。定量地说：若区分者 D 运行时间为 t，至多作 q 次预言机查询，对 F 的优势为 ε，则存在针对 G 的区分者 D′，运行时间为 t 加上 O(nq) 次 G 的计算，优势至少为 ε/(nq)："}
          </p>
          <MathFormula
            value={String.raw`\mathrm{Adv}_{G}(D')\;\ge\;\frac{\mathrm{Adv}_{F}(D)}{n\,q}.`}
          />
        </Box>
        <p>
          {en ? (
            <>
              Since <i>t</i> and <M>q</M> are polynomial, a negligible advantage
              for <M>G</M> forces a negligible one for <M>F</M>. Conversely,
              querying a PRF at two fixed points, <M>G</M>(<M>k</M>) = F
              <sub>
                <M>k</M>
              </sub>
              (0…0) ‖ F
              <sub>
                <M>k</M>
              </sub>
              (0…01), gives a PRG. Combined with the theorem of Håstad,
              Impagliazzo, Levin and Luby (any one-way function yields a PRG),
              the three notions are equivalent in existence: one-way functions,
              PRGs and PRFs exist together or not at all. Luby and Rackoff add a
              fourth: three Feistel rounds with PRFs as round functions give a
              pseudorandom <i>permutation</i>, the model of a block cipher.
            </>
          ) : (
            <>
              <i>t</i> 与 <M>q</M> 都是多项式，所以 <M>G</M> 的优势可忽略就迫使{" "}
              <M>F</M> 的优势可忽略。反过来，在两个固定点上询问 PRF，<M>G</M>(
              <M>k</M>) = F
              <sub>
                <M>k</M>
              </sub>
              (0…0) ‖ F
              <sub>
                <M>k</M>
              </sub>
              (0…01)，就得到一个 PRG。再加上 Håstad、Impagliazzo、Levin 与 Luby
              的定理（任意单向函数给出
              PRG），三者的存在性等价：单向函数、PRG、PRF
              要么一起存在，要么都不存在。Luby 与 Rackoff 又添了第四个：以 PRF
              作轮函数的三轮 Feistel 结构给出伪随机<i>置换</i>
              ，即分组密码的模型。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Proof: a hybrid argument down the tree"
            : "证明：沿着树做混合论证"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Interpolate between F_k and a random function, one tree level at a time."
              : "一层一层地在 F_k 与随机函数之间插值。"
          }
          open
        >
          <p>
            {en ? (
              <>
                For <M>i</M> = 0, …, <M>n</M> let the oracle <M>H</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                work as follows. It holds a uniformly random function <M>f</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                from <M>i</M>-bit strings to <M>n</M>-bit seeds (sampled lazily:
                a value is drawn the first time it is needed). On query <M>x</M>{" "}
                it takes the seed <M>f</M>
                <sub>
                  <M>i</M>
                </sub>
                (<M>x</M>
                <sub>1</sub>…<M>x</M>
                <sub>
                  <M>i</M>
                </sub>
                ) and applies the remaining GGM steps G
                <sub>
                  <M>x</M>
                  <sub>
                    <M>i</M>+1
                  </sub>
                </sub>
                , …, G
                <sub>
                  <M>x</M>
                  <sub>
                    <M>n</M>
                  </sub>
                </sub>
                . So <M>H</M>
                <sub>0</sub> is F<sub>k</sub> with a uniform key, because{" "}
                <M>f</M>
                <sub>0</sub> is one random seed, and <M>H</M>
                <sub>
                  <M>n</M>
                </sub>{" "}
                is a uniformly random function. Hence the advantage ε of{" "}
                <M>D</M> is |Pr[<M>D</M>
                <sup>
                  <M>H</M>
                  <sub>0</sub>
                </sup>
                = 1] − Pr[<M>D</M>
                <sup>
                  <M>H</M>
                  <sub>
                    <M>n</M>
                  </sub>
                </sup>{" "}
                = 1]|.
              </>
            ) : (
              <>
                对 <M>i</M> = 0、…、<M>n</M>，令预言机 <M>H</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                这样工作：它持有一个从 <M>i</M> 位串到 <M>n</M>{" "}
                位种子的均匀随机函数 <M>f</M>
                <sub>
                  <M>i</M>
                </sub>
                （惰性采样：第一次用到某个值时才随机抽取）。收到查询 <M>x</M>{" "}
                时，取种子 <M>f</M>
                <sub>
                  <M>i</M>
                </sub>
                (<M>x</M>
                <sub>1</sub>…<M>x</M>
                <sub>
                  <M>i</M>
                </sub>
                )，再依次作用剩下的 GGM 步骤 G
                <sub>
                  <M>x</M>
                  <sub>
                    <M>i</M>+1
                  </sub>
                </sub>
                、…、G
                <sub>
                  <M>x</M>
                  <sub>
                    <M>n</M>
                  </sub>
                </sub>
                。于是 <M>H</M>
                <sub>0</sub> 就是密钥均匀随机的 F<sub>k</sub>（因为 <M>f</M>
                <sub>0</sub> 只是一个随机种子），而 <M>H</M>
                <sub>
                  <M>n</M>
                </sub>{" "}
                是均匀随机函数。所以 <M>D</M> 的优势 ε = |Pr[<M>D</M>
                <sup>
                  <M>H</M>
                  <sub>0</sub>
                </sup>
                = 1] − Pr[<M>D</M>
                <sup>
                  <M>H</M>
                  <sub>
                    <M>n</M>
                  </sub>
                </sup>{" "}
                = 1]|。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Neighbouring hybrids differ only by swapping G(U_n) for U_2n, at most q times."
              : "相邻的混合只在于把 G(U_n) 换成 U_2n，至多换 q 处。"
          }
        >
          <p>
            {en ? (
              <>
                Compare <M>H</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                and <M>H</M>
                <sub>
                  <M>i</M>+1
                </sub>
                . In <M>H</M>
                <sub>
                  <M>i</M>
                </sub>
                , the two child seeds of an <M>i</M>-bit prefix <M>p</M> are G(
                <M>s</M>
                <sub>
                  <M>p</M>
                </sub>
                ) for a fresh uniform seed <M>s</M>
                <sub>
                  <M>p</M>
                </sub>
                ; in <M>H</M>
                <sub>
                  <M>i</M>+1
                </sub>{" "}
                they are a fresh uniform pair in {"{0,1}"}
                <sup>
                  2<M>n</M>
                </sup>
                . Everything below the children is computed identically. Because{" "}
                <M>D</M> asks at most <M>q</M> queries, at most <M>q</M>{" "}
                distinct prefixes of length <M>i</M> ever occur. So define{" "}
                <M>H</M>
                <sub>
                  <M>i</M>,<M>j</M>
                </sub>
                : the first <M>j</M> distinct prefixes (in order of first
                appearance, which may depend on earlier answers) get a uniform
                pair, all later prefixes get G of a fresh seed. Then <M>H</M>
                <sub>
                  <M>i</M>,0
                </sub>{" "}
                = <M>H</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                and <M>H</M>
                <sub>
                  <M>i</M>,<M>q</M>
                </sub>{" "}
                = <M>H</M>
                <sub>
                  <M>i</M>+1
                </sub>
                .
              </>
            ) : (
              <>
                比较 <M>H</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                与 <M>H</M>
                <sub>
                  <M>i</M>+1
                </sub>
                。在 <M>H</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                中，长为 <M>i</M> 的前缀 <M>p</M> 的两个子种子是 G(<M>s</M>
                <sub>
                  <M>p</M>
                </sub>
                )，其中 <M>s</M>
                <sub>
                  <M>p</M>
                </sub>{" "}
                是新抽取的均匀种子；在 <M>H</M>
                <sub>
                  <M>i</M>+1
                </sub>{" "}
                中，它们是 {"{0,1}"}
                <sup>
                  2<M>n</M>
                </sup>{" "}
                中新抽取的均匀二元组。子种子以下的计算完全一样。由于 <M>D</M>{" "}
                至多查询 <M>q</M> 次，长为 <M>i</M> 的不同前缀至多出现 <M>q</M>{" "}
                个。于是定义 <M>H</M>
                <sub>
                  <M>i</M>,<M>j</M>
                </sub>
                ：前 <M>j</M>{" "}
                个不同前缀（按首次出现的顺序，该顺序可以依赖之前的回答）取均匀二元组，之后的前缀取新种子的
                G 值。则 <M>H</M>
                <sub>
                  <M>i</M>,0
                </sub>{" "}
                = <M>H</M>
                <sub>
                  <M>i</M>
                </sub>
                ，<M>H</M>
                <sub>
                  <M>i</M>,<M>q</M>
                </sub>{" "}
                = <M>H</M>
                <sub>
                  <M>i</M>+1
                </sub>
                。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "A random guess of (i, j) turns D into a distinguisher for G."
              : "随机猜 (i, j)，把 D 变成针对 G 的区分者。"
          }
        >
          <p>
            {en ? (
              <>
                Build <M>D</M>′ with input <M>y</M> ∈ {"{0,1}"}
                <sup>
                  2<M>n</M>
                </sup>
                . It picks <M>i</M> ∈ {"{0,…,"}
                <M>n</M>−1{"}"} and <M>j</M> ∈ {"{1,…,"}
                <M>q</M>
                {"}"} uniformly and runs <M>D</M>, answering each oracle query
                by a lazy simulation of <M>H</M>
                <sub>
                  <M>i</M>,<M>j</M>−1
                </sub>
                , except that the <M>j</M>-th distinct prefix of length <M>i</M>{" "}
                receives <M>y</M> as its pair of child seeds. It outputs what{" "}
                <M>D</M> outputs. If <M>y</M> = G(<M>U</M>
                <sub>
                  <M>n</M>
                </sub>
                ) the simulation is exactly <M>H</M>
                <sub>
                  <M>i</M>,<M>j</M>−1
                </sub>
                ; if <M>y</M> is uniform it is exactly <M>H</M>
                <sub>
                  <M>i</M>,<M>j</M>
                </sub>
                . Hence
              </>
            ) : (
              <>
                构造输入为 <M>y</M> ∈ {"{0,1}"}
                <sup>
                  2<M>n</M>
                </sup>{" "}
                的 <M>D</M>′。它均匀随机选 <M>i</M> ∈ {"{0,…,"}
                <M>n</M>−1{"}"} 与 <M>j</M> ∈ {"{1,…,"}
                <M>q</M>
                {"}"}，运行 <M>D</M>，用对 <M>H</M>
                <sub>
                  <M>i</M>,<M>j</M>−1
                </sub>{" "}
                的惰性模拟回答每个查询，只是长为 <M>i</M> 的第 <M>j</M>{" "}
                个不同前缀把 <M>y</M> 当作自己的一对子种子。最后输出 <M>D</M>{" "}
                的输出。若 <M>y</M> = G(<M>U</M>
                <sub>
                  <M>n</M>
                </sub>
                )，模拟恰为 <M>H</M>
                <sub>
                  <M>i</M>,<M>j</M>−1
                </sub>
                ；若 <M>y</M> 均匀随机，则恰为 <M>H</M>
                <sub>
                  <M>i</M>,<M>j</M>
                </sub>
                。因此
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\Pr[D'(G(U_n))=1]-\Pr[D'(U_{2n})=1]=\frac{1}{nq}\sum_{i,j}\bigl(p_{i,j-1}-p_{i,j}\bigr),`}
          />
          <p>
            {en ? (
              <>
                where <M>p</M>
                <sub>
                  <M>i</M>,<M>j</M>
                </sub>{" "}
                = Pr[<M>D</M> outputs 1 on <M>H</M>
                <sub>
                  <M>i</M>,<M>j</M>
                </sub>
                ]. The sum telescopes in <M>j</M> and then in <M>i</M> to{" "}
                <M>p</M>
                <sub>0,0</sub> − <M>p</M>
                <sub>
                  <M>n</M>−1,<M>q</M>
                </sub>{" "}
                = Pr[<M>D</M>
                <sup>
                  <M>H</M>
                  <sub>0</sub>
                </sup>
                = 1] − Pr[<M>D</M>
                <sup>
                  <M>H</M>
                  <sub>
                    <M>n</M>
                  </sub>
                </sup>{" "}
                = 1], whose absolute value is ε. So <M>D</M>′ has advantage
                exactly ε/(<M>nq</M>).
              </>
            ) : (
              <>
                其中 <M>p</M>
                <sub>
                  <M>i</M>,<M>j</M>
                </sub>{" "}
                = Pr[<M>D</M> 在 <M>H</M>
                <sub>
                  <M>i</M>,<M>j</M>
                </sub>{" "}
                上输出 1]。该和先对 <M>j</M>、再对 <M>i</M> 伸缩，化为 <M>p</M>
                <sub>0,0</sub> − <M>p</M>
                <sub>
                  <M>n</M>−1,<M>q</M>
                </sub>{" "}
                = Pr[<M>D</M>
                <sup>
                  <M>H</M>
                  <sub>0</sub>
                </sup>
                = 1] − Pr[<M>D</M>
                <sup>
                  <M>H</M>
                  <sub>
                    <M>n</M>
                  </sub>
                </sup>{" "}
                = 1]，其绝对值就是 ε。所以 <M>D</M>′ 的优势恰为 ε/(<M>nq</M>)。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={en ? "Cost and conclusion." : "代价与结论。"}
        >
          <p>
            {en ? (
              <>
                The simulation touches at most <M>q</M> root-to-leaf paths, so{" "}
                <M>D</M>′ runs in time that of <M>D</M> plus O(<M>nq</M>)
                evaluations of G and some bookkeeping. If <M>D</M> were a
                polynomial-time distinguisher with non-negligible ε, then{" "}
                <M>D</M>′ would be a polynomial-time distinguisher for G with
                advantage at least ε/(<M>nq</M>), also non-negligible,
                contradicting the security of G. The argument never needed the
                exponentially many leaves that were not queried; that is the
                whole reason a tree of exponential size is harmless.
              </>
            ) : (
              <>
                模拟至多触及 <M>q</M> 条根到叶的路径，所以 <M>D</M>′
                的运行时间是 <M>D</M> 的时间加上 O(<M>nq</M>) 次 G
                的计算与一些记账开销。若 <M>D</M> 是多项式时间的区分者且 ε
                不可忽略，则 <M>D</M>′ 是针对 G 的多项式时间区分者，优势至少为
                ε/(
                <M>nq</M>)，同样不可忽略，与 G
                的安全性矛盾。整个论证从来不需要那些没被查询的指数多个叶子；一棵指数大小的树因此无害。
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
            ? "Parallel PRFs from general assumptions. GGM needs n sequential calls to the generator. Number-theoretic (factoring, DDH) and lattice (LWE) assumptions give PRFs of low depth, but no generic construction of a shallow PRF from an arbitrary one-way function or PRG is known."
            : "从一般假设得到并行的 PRF。GGM 需要依次调用生成器 n 次。基于数论（分解、DDH）与格（LWE）假设可以得到低深度的 PRF，但还没有人从任意单向函数或 PRG 一般地构造出浅层 PRF。"}
        </li>
        <li>
          {en
            ? "How simple can a PRF be? Linial, Mansour and Nisan showed that functions in AC⁰ are learnable in quasi-polynomial time from random examples, so AC⁰ has no PRF secure against quasi-polynomial-time distinguishers, while TC⁰ does (Naor–Reingold). Candidates in between, mixing parities and mod-3 sums, have been proposed, but none is known to follow from a standard assumption."
            : "PRF 可以简单到什么程度？Linial、Mansour 与 Nisan 证明 AC⁰ 中的函数可以用随机样本在拟多项式时间内学会，所以 AC⁰ 中没有能抵抗拟多项式时间区分者的 PRF；而 TC⁰ 中有（Naor–Reingold）。介于两者之间、混合奇偶与模 3 求和的候选构造已被提出，但还没有一个能从标准假设推出。"}
        </li>
        <li>
          {en
            ? "Natural proofs. If PRFs secure against subexponential-time distinguishers exist in a circuit class, no natural proof can show that the class fails to contain some function in NP. Finding circuit lower bounds that escape this barrier, or exhibiting genuinely stronger consequences of PRFs, remains central to understanding why P ≠ NP is hard to prove."
            : "自然证明。若某电路类中存在能抵抗亚指数时间区分者的 PRF，则不可能有自然证明说明这个类不含 NP 中的某个函数。找到绕开这道障碍的电路下界，或者挖出 PRF 更强的推论，仍是理解 P ≠ NP 为何难证的关键。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
