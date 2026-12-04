"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data: one round of the 3-colouring protocol on a wheel graph ───

/** Hub 0 and a rim 1-2-3-4: eight edges. */
const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 1],
];
const COLOUR = [0, 1, 2, 1, 2];
const isProper = EDGES.every(([u, v]) => COLOUR[u] !== COLOUR[v]);
const SIGMA = [2, 0, 1];
const committed = COLOUR.map((c) => SIGMA[c]);
const CHALLENGE = 5;
const [CU, CV] = EDGES[CHALLENGE];
const LETTER = ["a", "b", "c"];

const PERMS = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];
/** Over all six relabelings, the pair opened on the challenged edge. */
const openedPairs = PERMS.map((s) => `${s[COLOUR[CU]]}${s[COLOUR[CV]]}`);
const distinctPairs = new Set(openedPairs).size;

/** K4 is not 3-colourable: the fewest monochromatic edges over all 81 colourings. */
const K4: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
];
let minBad = K4.length;
for (let code = 0; code < 81; code++) {
  const col = [0, 1, 2, 3].map((i) => Math.floor(code / 3 ** i) % 3);
  const bad = K4.filter(([u, v]) => col[u] === col[v]).length;
  if (bad < minBad) minBad = bad;
}
const caught = minBad / K4.length;
const survive = (rounds: number) => (1 - caught) ** rounds;
const roundsFor20 = Math.ceil((20 * Math.LN2) / -Math.log(1 - caught));

// Figure geometry.
const HUB = { x: 150, y: 150 };
const POS = [
  HUB,
  { x: 150, y: 50 },
  { x: 250, y: 150 },
  { x: 150, y: 250 },
  { x: 50, y: 150 },
];
const FILL = ["var(--r-gold)", "var(--r-accent)", "var(--r-muted)"];

function ColouringFigure({ en }: { en: boolean }) {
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
          ? "One round of the zero-knowledge protocol for 3-colouring"
          : "三着色零知识协议的一轮"}
      </title>
      {EDGES.map(([u, v], i) => (
        <line
          key={i}
          x1={POS[u].x}
          y1={POS[u].y}
          x2={POS[v].x}
          y2={POS[v].y}
          stroke={i === CHALLENGE ? "var(--r-gold)" : "var(--r-line)"}
          strokeWidth={i === CHALLENGE ? 4 : 1.5}
        />
      ))}
      {POS.map((p, i) => {
        const open = i === CU || i === CV;
        return (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r={22}
              fill={open ? FILL[committed[i]] : "var(--r-paper)"}
              fillOpacity={open ? 0.45 : 1}
              stroke={open ? "var(--r-text)" : "var(--r-line)"}
              strokeWidth={open ? 2 : 1.5}
              strokeDasharray={open ? undefined : "4 3"}
            />
            <text
              x={p.x}
              y={p.y + 6}
              fontSize={18}
              fontStyle="italic"
              textAnchor="middle"
              fill={open ? "var(--r-text)" : "var(--r-muted)"}
            >
              {open ? LETTER[committed[i]] : "?"}
            </text>
          </g>
        );
      })}
      {LETTER.map((l, i) => (
        <g key={l}>
          <circle
            cx={322}
            cy={50 + 30 * i}
            r={10}
            fill={FILL[i]}
            fillOpacity={0.45}
            stroke="var(--r-text)"
          />
          <text x={344} y={55 + 30 * i} fontSize={16} fill="var(--r-text)">
            {en ? `colour ${l}` : `颜色 ${l}`}
          </text>
        </g>
      ))}
      <text x={304} y={170} fontSize={15} fill="var(--r-text)">
        {en
          ? `shuffle: ${LETTER.map((l, i) => `${l}→${LETTER[SIGMA[i]]}`).join("  ")}`
          : `洗牌：${LETTER.map((l, i) => `${l}→${LETTER[SIGMA[i]]}`).join("  ")}`}
      </text>
      <text x={304} y={200} fontSize={15} fill="var(--r-gold)">
        {en ? "challenge: the gold edge" : "挑战：金色的边"}
      </text>
      <text x={304} y={230} fontSize={15} fill="var(--r-text)">
        {en
          ? `opened: ${LETTER[committed[CU]]} ≠ ${LETTER[committed[CV]]}, accept`
          : `打开：${LETTER[committed[CU]]} ≠ ${LETTER[committed[CV]]}，接受`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: [
    "经典问题 · 密码学与证明",
    "Classic problem · Cryptography & proofs",
  ],
  meta: [
    "约 25 分钟 · 前置：NP 与证明系统、概率、单向函数",
    "About 25 min · Needs: NP and proof systems, probability, one-way functions",
  ],
  neighbours: [
    "interactive-proofs",
    "one-way-functions",
    "pcp-theorem",
    "sat-completeness",
    "public-key",
  ],
  history: [
    [
      "1985",
      "Goldwasser、Micali 与 Rackoff 在 STOC 上定义交互证明系统与“知识复杂度”，零知识由此诞生；同年 Babai 独立提出 Arthur–Merlin 博弈。",
      "Goldwasser, Micali and Rackoff define interactive proofs and knowledge complexity at STOC, and zero knowledge is born; Babai independently introduces Arthur–Merlin games the same year.",
    ],
    [
      "1986",
      "Goldreich、Micali 与 Wigderson 在 FOCS 上证明：若单向函数存在，每个 NP 语言都有零知识证明；Fiat 与 Shamir 同年提出把交互身份证明转成签名的方法。",
      "Goldreich, Micali and Wigderson prove at FOCS that if one-way functions exist, every NP language has a zero-knowledge proof; Fiat and Shamir the same year show how to turn interactive identification into signatures.",
    ],
    [
      "1988",
      "Blum、Feldman 与 Micali 提出非交互零知识：双方共享一个公共随机串，证明者一次发出证明。",
      "Blum, Feldman and Micali introduce non-interactive zero knowledge: with a shared random string the prover sends a single proof.",
    ],
    [
      "1988",
      "Ben-Or、Goldreich、Goldwasser、Håstad、Kilian、Micali 与 Rogaway 证明：在单向函数假设下，凡是能用交互证明的语言，都能用零知识证明。",
      "Ben-Or, Goldreich, Goldwasser, Håstad, Kilian, Micali and Rogaway show that, given one-way functions, everything provable by an interactive proof is provable in zero knowledge.",
    ],
    [
      "1989",
      "Quisquater 等人用“阿里巴巴山洞”的故事向孩子解释零知识。",
      "Quisquater and co-authors explain zero knowledge to children through the Ali Baba cave story.",
    ],
    [
      "1992",
      "Kilian 利用可承诺的哈希树与 PCP 定理，得到证明长度很短的零知识论证。",
      "Kilian combines committing hash trees with the PCP theorem to obtain zero-knowledge arguments with very short proofs.",
    ],
    [
      "2013",
      "Gennaro、Gentry、Parno 与 Raykova 以及 Pinocchio 系统给出实用的简洁非交互论证（zk-SNARK），零知识证明开始进入实际系统。",
      "Gennaro, Gentry, Parno and Raykova, and the Pinocchio system, give practical succinct non-interactive arguments (zk-SNARKs), and zero-knowledge proofs begin to appear in deployed systems.",
    ],
  ],
  papers: [
    [
      "1988",
      "M. Blum, P. Feldman, S. Micali. Non-interactive zero-knowledge and its applications. STOC 1988.",
    ],
    [
      "1988",
      "M. Ben-Or, O. Goldreich, S. Goldwasser, J. Håstad, J. Kilian, S. Micali, P. Rogaway. Everything provable is provable in zero-knowledge. CRYPTO 1988.",
    ],
    [
      "1989",
      "S. Goldwasser, S. Micali, C. Rackoff. The knowledge complexity of interactive proof systems. SIAM Journal on Computing 18(1). (Conference version: STOC 1985.)",
    ],
    [
      "1991",
      "O. Goldreich, S. Micali, A. Wigderson. Proofs that yield nothing but their validity, or all languages in NP have zero-knowledge proof systems. Journal of the ACM 38(3). (Conference version: FOCS 1986.)",
    ],
    [
      "2001",
      "O. Goldreich. Foundations of Cryptography, Volume 1: Basic Tools. Cambridge University Press, 2001.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Can you convince a sceptic that you know a solution to a hard puzzle
        while giving away nothing about the solution, not even a single bit that
        they could not have produced by themselves?
      </>
    ) : (
      <>
        你能不能让一个怀疑者相信你知道某个难题的解，同时不泄露这个解的任何内容，连一个他自己造不出来的比特也不给？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "Proof by a cave with two exits" : "双出口山洞里的证明"}</h2>
        <p>
          {en ? (
            <>
              A circular cave has one entrance and, at the far end, a door that
              opens only with a secret word. Peggy claims to know the word;
              Victor will not pay for it until he is convinced. Peggy walks in
              and takes the left or right passage while Victor waits outside.
              Victor then walks to the fork and calls out which side she must
              come back from. If Peggy knows the word she can always oblige. If
              she does not, she can only oblige when she happened to pick the
              side Victor calls: half the time. After 20 rounds a bluffer
              survives with probability about one in a million.
            </>
          ) : (
            <>
              一个环形山洞只有一个入口，尽头有一扇要口令才能开的门。Peggy
              声称知道口令，Victor 要先信服才肯付钱。Victor 在洞外等着，Peggy
              走进去，随机选左边或右边的通道。随后 Victor
              走到岔路口，喊出她必须从哪一侧出来。若 Peggy
              知道口令，总能照办；否则，只有碰巧选对了那一侧才能照办，概率一半。20
              轮之后，骗子蒙混过关的概率约为百万分之一。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Victor learns nothing about the word. And he cannot even use a
              video of the whole exchange to convince a third person: he could
              have staged the same video with a friend who agreed beforehand
              which side to call. That is the essence of zero knowledge.
              Whatever Victor sees, he could have <b>simulated</b> without the
              secret, so seeing it cannot have taught him the secret.
            </>
          ) : (
            <>
              Victor
              对口令一无所知。他甚至不能拿整段录像去说服第三个人：他完全可以找个朋友事先约好喊哪一侧，演出一段一模一样的录像。这正是零知识的实质：Victor
              看到的一切，没有秘密他也能<b>模拟</b>
              出来，所以这些东西不可能告诉他秘密。
            </>
          )}
        </p>
        <p>
          {en
            ? "The cave is only a metaphor. The remarkable theorem is that the same trick works for every problem in NP, using nothing but the existence of one-way functions."
            : "山洞只是比喻。了不起的定理是：同样的把戏对 NP 中的每个问题都管用，所需的只是单向函数存在。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "A 3-colouring, shown through locked boxes"
            : "隔着上锁的盒子展示三着色"}
        </h2>
        <p>
          {en ? (
            <>
              The graph in Figure 1 has a hub joined to a 4-cycle: 5 vertices
              and {EDGES.length} edges. Peggy knows a proper 3-colouring{" "}
              {isProper ? "(no edge has equal endpoints)" : ""}. One round goes
              like this. (1) Peggy randomly renames the three colours, here{" "}
              {LETTER.map((l, i) => `${l}→${LETTER[SIGMA[i]]}`).join(", ")}, and
              locks the new colour of each vertex into its own box. (2) Victor
              picks one edge. (3) Peggy opens the two boxes at its ends, and
              Victor accepts if the colours differ. The two opened colours are
              all he ever sees.
            </>
          ) : (
            <>
              图 1 的图由一个中心点和一个 4 圈相连而成：5 个顶点、{EDGES.length}{" "}
              条边。Peggy 知道一个合法的三着色
              {isProper ? "（每条边两端颜色不同）" : ""}。一轮如下。（1）Peggy
              随机重命名三种颜色，这里是{" "}
              {LETTER.map((l, i) => `${l}→${LETTER[SIGMA[i]]}`).join("、")}
              ，并把每个顶点的新颜色锁进各自的盒子。（2）Victor
              选一条边。（3）Peggy 打开这条边两端的两个盒子，颜色不同则 Victor
              接受。他从头到尾只见到这两种颜色。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "One round on a wheel graph. All colours were renamed by a random shuffle before being locked away. Only the two endpoints of the gold edge are opened; the other three vertices stay hidden."
              : "轮形图上的一轮。所有颜色先被随机洗牌，再锁起来。只有金色边的两个端点被打开，其余三个顶点保持隐藏。"
          }
        >
          <ColouringFigure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              <b>Why Victor learns nothing.</b> Fix the edge Victor chose, with
              true colours {LETTER[COLOUR[CU]]} and {LETTER[COLOUR[CV]]}. Over
              the 6 equally likely shuffles the opened pair runs through{" "}
              {distinctPairs} different ordered pairs of distinct colours, each
              once. So Victor sees a uniformly random pair of different colours,
              a thing he could have drawn himself without any colouring at all.
            </>
          ) : (
            <>
              <b>为什么 Victor 一无所获。</b>固定 Victor
              选的边，它两端的真实颜色是 {LETTER[COLOUR[CU]]} 与{" "}
              {LETTER[COLOUR[CV]]}。在 6 种等可能的洗牌下，打开的颜色对恰好走遍{" "}
              {distinctPairs} 种互不相同的有序颜色对，每种一次。所以 Victor
              看到的是均匀随机的一对不同颜色，这种东西他自己抽就能抽出来，根本用不着着色。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>Why Peggy cannot bluff.</b> The complete graph <M>K</M>₄ has no
              3-colouring. Trying all 81 assignments, the best a cheater can do
              leaves {minBad} monochromatic edge out of {K4.length}, so Victor
              catches her with probability at least {minBad}/{K4.length} in each
              round, and she survives <M>N</M> rounds with probability at most
              (5/6)
              <sup>
                <M>N</M>
              </sup>
              : {survive(1).toFixed(3)} after 1 round, {survive(10).toFixed(3)}{" "}
              after 10, {survive(50).toFixed(5)} after 50. Getting below 2
              <sup>−20</sup> takes {roundsFor20} rounds. The boxes must be
              binding: once locked, Peggy cannot change what is inside after
              seeing the challenge.
            </>
          ) : (
            <>
              <b>为什么 Peggy 无法蒙混。</b>完全图 <M>K</M>₄ 没有三着色。把 81
              种赋色全部试一遍，骗子最好的情形也留下 {minBad} 条同色边（共{" "}
              {K4.length} 条），所以每一轮 Victor 至少以 {minBad}/{K4.length}{" "}
              的概率抓住她，她连续过 <M>N</M> 轮的概率至多是 (5/6)
              <sup>
                <M>N</M>
              </sup>
              ：1 轮后 {survive(1).toFixed(3)}，10 轮后 {survive(10).toFixed(3)}
              ，50 轮后 {survive(50).toFixed(5)}。要压到 2<sup>−20</sup>{" "}
              以下，需要 {roundsFor20} 轮。盒子必须“绑定”：一旦锁上，Peggy
              看到挑战之后就不能改里面的东西。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Zero-knowledge proof systems" : "零知识证明系统"}</h2>
        <p>
          {en ? (
            <>
              An <i>interactive proof system</i> for a language <M>L</M> is a
              pair of interactive machines (<M>P</M>, <M>V</M>), where <M>V</M>{" "}
              is probabilistic polynomial-time. <i>Completeness</i>: for{" "}
              <M>x</M> ∈ <M>L</M>, the honest <M>P</M> makes <M>V</M> accept
              with probability at least 2/3 (here, even 1). <i>Soundness</i>:
              for <M>x</M> ∉ <M>L</M>, no prover strategy, however powerful,
              makes <M>V</M> accept with probability above 1/3. For zero
              knowledge, let View(<M>x</M>) be everything a verifier <M>V</M>*
              sees: its random coins and all messages received.
            </>
          ) : (
            <>
              语言 <M>L</M> 的<i>交互证明系统</i>是一对交互机 (<M>P</M>,{" "}
              <M>V</M>)，其中 <M>V</M> 是概率多项式时间的。<i>完备性</i>：当{" "}
              <M>x</M> ∈ <M>L</M> 时，诚实的 <M>P</M> 使 <M>V</M> 以不低于 2/3
              的概率接受（本文的协议甚至是 1）。<i>可靠性</i>：当 <M>x</M> ∉{" "}
              <M>L</M> 时，不论证明者策略多强，都不能使 <M>V</M> 以高于 1/3
              的概率接受。谈零知识，需要记 View(<M>x</M>) 为验证者 <M>V</M>*
              所见的一切：它的随机比特与收到的所有消息。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Definition · Zero knowledge (GMR 1985)"
              : "定义 · 零知识（GMR 1985）"
          }
        >
          <p>
            {en
              ? "(P, V) is zero-knowledge for L if for every probabilistic polynomial-time verifier V* there is a probabilistic polynomial-time simulator S such that, for x in L,"
              : "(P, V) 对 L 是零知识的，若对每个概率多项式时间的验证者 V*，都有一个概率多项式时间的模拟器 S，使得对 x ∈ L"}
          </p>
          <MathFormula
            value={String.raw`\mathrm{View}_{V^*}^{P}(x) \;\approx\; S(x).`}
          />
          <p>
            {en
              ? "Here ≈ means identical distributions (perfect zero knowledge), statistical closeness (statistical), or indistinguishability by every polynomial-time test (computational)."
              : "这里的 ≈ 指分布完全相同（完美零知识）、统计距离可忽略（统计零知识），或任何多项式时间检验都无法区分（计算零知识）。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · NP is in zero knowledge (GMW 1986)"
              : "定理 · NP 都有零知识证明（GMW 1986）"
          }
        >
          <p>
            {en
              ? "If one-way functions exist, every language in NP has a computational zero-knowledge proof system in which the prover is efficient given an NP witness."
              : "若单向函数存在，则 NP 中每个语言都有计算零知识证明系统，且给定 NP 证据时证明者是高效的。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              Since 3-colouring is NP-complete, it suffices to give the protocol
              for it: a Karp reduction turns any instance and witness into a
              graph and a colouring. Later work pushed this much further: under
              the same assumption every language in IP, hence by Shamir&apos;s
              theorem every language in PSPACE, has a zero-knowledge proof
              (Ben-Or et al. 1988). Without any assumption the picture is
              different, because
            </>
          ) : (
            <>
              三着色是 NP 完全的，所以只需对它给出协议：Karp
              归约把任何实例及其证据变成一个图和一种着色。后续工作走得更远：在同一假设下，IP
              中每个语言，因而由 Shamir 定理，PSPACE
              中每个语言，都有零知识证明（Ben-Or 等
              1988）。不依赖任何假设时，情形就不同了，因为
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\mathsf{SZK} \subseteq \mathsf{AM} \cap \mathsf{coAM}`}
        />
        <p>
          {en
            ? "(Fortnow 1987; Aiello and Håstad 1991). So a statistical zero-knowledge proof for an NP-complete language would collapse the polynomial hierarchy; the GMW proofs are computational, and the commitments they use are only computationally hiding."
            : "（Fortnow 1987；Aiello 与 Håstad 1991）。因此若 NP 完全语言有统计零知识证明，多项式层级就会塌缩；GMW 的证明是计算零知识，用到的承诺也只有计算意义上的隐藏性。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why the 3-colouring protocol is zero-knowledge"
            : "三着色协议为什么是零知识"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Locked boxes: commitments from one-way functions."
              : "上锁的盒子：由单向函数得到承诺。"
          }
          open
        >
          <p>
            {en ? (
              <>
                A <i>commitment</i> hides a value yet fixes it. <b>Sketch</b> of
                Naor&apos;s construction: given a pseudorandom generator{" "}
                <M>G</M> from <M>n</M> to 3<M>n</M> bits (which exists if
                one-way functions do, by Håstad–Impagliazzo–Levin–Luby), Victor
                sends a random <M>ρ</M> ∈ {"{0,1}"}
                <sup>3n</sup>. To commit to a bit 0, Peggy sends <M>G</M>(
                <M>s</M>) for a random seed <M>s</M>; to commit to 1, she sends{" "}
                <M>G</M>(<M>s</M>) ⊕ <M>ρ</M>. Hiding holds because <M>G</M>(
                <M>s</M>) is pseudorandom, so the two cases look the same.
                Binding fails only if <M>ρ</M> equals <M>G</M>(<M>s</M>) ⊕{" "}
                <M>G</M>(<M>s</M>′) for some pair of seeds, at most 2
                <sup>2n</sup> values out of 2<sup>3n</sup>, hence with
                probability at most 2<sup>−n</sup> over <M>ρ</M>. A colour is
                committed by committing to its two bits.
              </>
            ) : (
              <>
                <i>承诺</i>
                既隐藏一个值，又把它定死。Naor 构造的<b>概要</b>：设 <M>G</M>{" "}
                是把 <M>n</M> 比特扩展到 3<M>n</M>{" "}
                比特的伪随机生成器（若单向函数存在，由
                Håstad–Impagliazzo–Levin–Luby 可得）。Victor 先发一个随机的{" "}
                <M>ρ</M> ∈ {"{0,1}"}
                <sup>3n</sup>。要承诺比特 0，Peggy 取随机种子 <M>s</M> 发送{" "}
                <M>G</M>(<M>s</M>)；要承诺 1，则发送 <M>G</M>(<M>s</M>) ⊕{" "}
                <M>ρ</M>。隐藏性来自 <M>G</M>(<M>s</M>)
                的伪随机性，两种情形看上去一样。只有当 <M>ρ</M>{" "}
                恰好等于某两个种子的 <M>G</M>(<M>s</M>) ⊕ <M>G</M>(<M>s</M>′)
                时绑定性才会失效，这样的值至多 2<sup>2n</sup> 个，占 2
                <sup>3n</sup> 的 2<sup>−n</sup>，所以对 <M>ρ</M>{" "}
                取概率，失效的概率至多是 2<sup>−n</sup>
                。一个颜色用它的两个比特承诺。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Completeness and soundness of one round."
              : "单轮的完备性与可靠性。"
          }
        >
          <p>
            {en ? (
              <>
                If the colouring is proper, a random renaming of colours is
                still proper, so every edge Victor picks shows two different
                colours: completeness is perfect. If the graph has <M>m</M>{" "}
                edges and is not 3-colourable, then, because the commitments are
                binding, the committed vertex colours form a fixed assignment
                before the challenge. Every assignment of three colours has some
                monochromatic edge, so Victor picks one with probability at
                least 1/<M>m</M> and rejects. After <M>N</M> independent
                sequential rounds the cheater survives with probability at most
                (1 − 1/<M>m</M>)<sup>N</sup> ≤ e<sup>−N/m</sup>. Taking <M>N</M>{" "}
                = <M>m</M>·<M>k</M> gives soundness error e<sup>−k</sup>.
              </>
            ) : (
              <>
                若着色合法，随机重命名后依然合法，Victor
                选中的每条边都显示两种不同的颜色：完备性是完美的。设图有{" "}
                <M>m</M>{" "}
                条边且不可三着色。由于承诺是绑定的，在挑战之前，各顶点被承诺的颜色就构成一个固定的赋色。三色的任何赋色都至少含一条同色边，所以
                Victor 至少以 1/<M>m</M> 的概率选中它并拒绝。独立地顺序重复{" "}
                <M>N</M> 轮后，骗子过关的概率至多是 (1 − 1/<M>m</M>)<sup>N</sup>{" "}
                ≤ e<sup>−N/m</sup>。取 <M>N</M> = <M>m</M>·<M>k</M>
                ，可靠性误差就是 e<sup>−k</sup>。
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\Big(1-\frac{1}{m}\Big)^{N} \le e^{-N/m}.`}
          />
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Zero knowledge by a simulator that guesses and rewinds (sketch)."
              : "零知识：会猜、会倒带的模拟器（概要）。"
          }
        >
          <p>
            {en ? (
              <>
                <b>Sketch.</b> Let <M>V</M>* be any efficient verifier, possibly
                choosing its edge by looking at the commitments. The simulator{" "}
                <M>S</M> repeats the following. It picks an edge (<M>u</M>,{" "}
                <M>v</M>) uniformly, gives <M>u</M> and <M>v</M> two random
                distinct colours and every other vertex some fixed colour, and
                commits to all of them. It runs <M>V</M>* on these commitments.
                If <M>V</M>* asks for exactly the edge (<M>u</M>, <M>v</M>), the
                simulator opens it and outputs the transcript. Otherwise it
                rewinds <M>V</M>* to its starting state and tries again with
                fresh randomness.
              </>
            ) : (
              <>
                <b>概要。</b>设 <M>V</M>*
                是任意高效验证者，它可以看了承诺再选边。模拟器 <M>S</M>{" "}
                反复做下面的事：均匀选一条边 (<M>u</M>, <M>v</M>)，给 <M>u</M>、
                <M>v</M>{" "}
                两个随机的不同颜色，其余顶点给某个固定颜色，把所有颜色都承诺出去，再让{" "}
                <M>V</M>* 在这些承诺上运行。若 <M>V</M>* 恰好要求边 (<M>u</M>,{" "}
                <M>v</M>)，就打开它并输出记录；否则把 <M>V</M>*{" "}
                倒带回起始状态，用新的随机数重来。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                The simulated commitments differ from the real ones only in
                hidden content, so by the hiding property <M>V</M>* cannot tell
                them apart, and the chance that it picks the guessed edge is
                within a negligible amount of 1/<M>m</M>. Hence <M>S</M>{" "}
                succeeds after about <M>m</M> attempts on average and runs in
                expected polynomial time (a standard further step makes it
                strictly polynomial). When it succeeds, the opened pair is a
                uniformly random pair of different colours, exactly as in the
                real interaction (see the hands-on section), and the unopened
                commitments are computationally indistinguishable from real
                ones.
              </>
            ) : (
              <>
                模拟出的承诺与真实承诺只在隐藏的内容上不同，由隐藏性，<M>V</M>*
                分辨不出，所以它选中所猜的那条边的概率与 1/<M>m</M>{" "}
                只差一个可忽略的量。于是 <M>S</M> 平均约 <M>m</M>{" "}
                次尝试就能成功，运行时间的期望是多项式的（标准的后续步骤可把它改成严格多项式时间）。成功时，打开的是均匀随机的一对不同颜色，与真实交互完全一样（见“动手”一节），而没打开的承诺与真实的计算上不可区分。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Repeating rounds keeps the proof zero-knowledge."
              : "重复多轮仍是零知识。"
          }
        >
          <p>
            {en ? (
              <>
                A single round has soundness error 1 − 1/<M>m</M>, so the
                protocol is repeated <M>m</M>·<M>k</M> times, each with fresh
                colour shuffles and fresh commitments. The simulator handles the
                rounds one after another, rewinding only within the current
                round, so the expected running time stays polynomial and the
                output is computationally indistinguishable from the real
                transcript. This holds for sequential repetition, as here.
                Running the rounds in parallel saves interaction but the same
                argument no longer applies: Goldreich and Krawczyk showed that,
                unless NP ⊆ BPP, the parallel version has no black-box
                simulator.
              </>
            ) : (
              <>
                单轮的可靠性误差是 1 − 1/<M>m</M>，所以协议要重复 <M>m</M>·
                <M>k</M>{" "}
                次，每轮用新的颜色洗牌和新的承诺。模拟器逐轮处理，只在当前这一轮内倒带，因此期望运行时间依旧是多项式，输出与真实记录计算上不可区分。这里的结论针对顺序重复。若把各轮并行进行，可以省下交互，但同样的论证不再适用：Goldreich
                与 Krawczyk 证明，除非 NP ⊆ BPP，并行版本不存在黑盒模拟器。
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
            ? "Are one-way functions necessary for zero knowledge? Ostrovsky and Wigderson (1993) showed that zero-knowledge proofs for a language outside BPP imply a weaker 'auxiliary-input' one-way function. Whether they imply a standard one-way function is open, so the converse of the GMW theorem is not yet established."
            : "零知识是否必须以单向函数为前提？Ostrovsky 与 Wigderson（1993）证明，BPP 之外的语言若有零知识证明，就能推出一种较弱的“带辅助输入”的单向函数。能否推出标准的单向函数仍未解决，所以 GMW 定理的逆命题还没有得到证明。"}
        </li>
        <li>
          {en
            ? "Is SZK equal to NISZK? The class of languages with statistical zero-knowledge proofs contains the class with non-interactive ones, and no equality or separation is known."
            : "SZK 是否等于 NISZK？有统计零知识证明的语言类包含有非交互统计零知识证明的语言类，两者相等或分离都没有证明。"}
        </li>
        <li>
          {en
            ? "Can succinct non-interactive arguments (SNARGs) for NP be built from standard, falsifiable assumptions? Gentry and Wichs (2011) showed that adaptively sound SNARGs cannot be proved secure by a black-box reduction to such an assumption, and all practical zk-SNARKs rest on stronger, non-falsifiable assumptions or on idealised hash functions. Which barriers can be bypassed is still being explored."
            : "能否从标准的、可证伪的假设出发，造出 NP 的简洁非交互论证（SNARG）？Gentry 与 Wichs（2011）证明，自适应可靠的 SNARG 无法通过对这类假设的黑盒归约来证明安全；而所有实用的 zk-SNARK 都依赖更强的、不可证伪的假设，或理想化的哈希函数。哪些障碍可以绕过，仍在探索之中。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
