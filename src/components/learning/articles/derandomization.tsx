"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// Max cut by the method of conditional expectations on a 6-vertex, 9-edge graph, run at module load.
const pos: [number, number][] = [
  [55, 150],
  [108, 59],
  [108, 241],
  [212, 59],
  [212, 241],
  [265, 150],
];
const edges: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 3],
  [2, 4],
  [3, 4],
  [3, 5],
  [4, 5],
  [2, 3],
];
const m = edges.length;
const side = Array<number>(pos.length).fill(-1);
// E[cut | sides fixed so far]: decided edges count 0 or 1, undecided ones 1/2.
const conditional = () =>
  edges.reduce(
    (s, [u, v]) =>
      s + (side[u] < 0 || side[v] < 0 ? 0.5 : side[u] !== side[v] ? 1 : 0),
    0,
  );
const start = conditional();
const trace = pos.map((_, v) => {
  side[v] = 0;
  const e0 = conditional();
  side[v] = 1;
  const e1 = conditional();
  side[v] = e1 > e0 ? 1 : 0;
  return { e0, e1, pick: side[v] };
});
const finalSides = [...side];
const cutSize = edges.filter(
  ([u, v]) => finalSides[u] !== finalSides[v],
).length;
let optimum = 0;
for (let mask = 0; mask < 1 << pos.length; mask++)
  optimum = Math.max(
    optimum,
    edges.filter(([u, v]) => ((mask >> u) & 1) !== ((mask >> v) & 1)).length,
  );

function CutFigure({ en }: { en: boolean }) {
  const cols = [335, 400, 460, 515];
  return (
    <svg
      viewBox="0 0 540 320"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
      fontFamily="var(--c-serif)"
      role="img"
      aria-label={
        en
          ? "Greedy max cut by conditional expectations, with its trace"
          : "条件期望法求割的过程与结果"
      }
    >
      {edges.map(([u, v], i) => {
        const cut = finalSides[u] !== finalSides[v];
        return (
          <line
            key={i}
            x1={pos[u][0]}
            y1={pos[u][1]}
            x2={pos[v][0]}
            y2={pos[v][1]}
            stroke={cut ? "var(--r-gold)" : "var(--r-muted)"}
            strokeWidth={cut ? 3 : 1.4}
            strokeDasharray={cut ? undefined : "5 4"}
          />
        );
      })}
      {pos.map(([x, y], i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={y}
            r={17}
            fill={finalSides[i] ? "var(--r-text)" : "var(--r-paper)"}
            stroke="var(--r-text)"
            strokeWidth={1.4}
          />
          <text
            x={x}
            y={y + 5}
            fontSize={15}
            textAnchor="middle"
            fill={finalSides[i] ? "var(--r-paper)" : "var(--r-text)"}
          >
            {i + 1}
          </text>
        </g>
      ))}
      <g fontSize={14} textAnchor="middle" fill="var(--r-text)">
        {(en
          ? ["vertex", "→ A", "→ B", "pick"]
          : ["顶点", "放 A", "放 B", "选择"]
        ).map((h, j) => (
          <text key={h} x={cols[j]} y={40} fill="var(--r-muted)">
            {h}
          </text>
        ))}
        {trace.map(({ e0, e1, pick }, i) => (
          <g key={i}>
            <text x={cols[0]} y={72 + 28 * i}>
              {i + 1}
            </text>
            <text
              x={cols[1]}
              y={72 + 28 * i}
              fill={pick === 0 ? "var(--r-text)" : "var(--r-muted)"}
              fontWeight={pick === 0 ? 700 : 400}
            >
              {e0}
            </text>
            <text
              x={cols[2]}
              y={72 + 28 * i}
              fill={pick === 1 ? "var(--r-text)" : "var(--r-muted)"}
              fontWeight={pick === 1 ? 700 : 400}
            >
              {e1}
            </text>
            <text x={cols[3]} y={72 + 28 * i}>
              {pick ? "B" : "A"}
            </text>
          </g>
        ))}
      </g>
      <text x={300} y={262} fontSize={14} fill="var(--r-text)">
        {en ? `start: E = m/2 = ${start}` : `开始：E = m/2 = ${start}`}
      </text>
      <text x={300} y={290} fontSize={14} fill="var(--r-text)">
        {en
          ? `end: cut = ${cutSize} (optimum ${optimum})`
          : `结束：割 = ${cutSize}（最优 ${optimum}）`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 随机化与伪随机性", "Classic problem · Randomness"],
  meta: [
    "约 20 分钟 · 前置：期望的线性性、图",
    "About 20 min · Needs: linearity of expectation, graphs",
  ],
  neighbours: ["pit", "primality", "expanders", "randomness"],
  history: [
    [
      "1947",
      "Erdős 用随机图证明 Ramsey 数的指数下界，概率方法由此成形。",
      "Erdős proves an exponential lower bound on Ramsey numbers with random graphs, launching the probabilistic method.",
    ],
    [
      "1973",
      "Erdős 与 Selfridge 用一个势函数分析位置博弈，这正是条件期望法的思路。",
      "Erdős and Selfridge analyse positional games with a potential function, the idea behind conditional expectations.",
    ],
    [
      "1986",
      "Luby 以及 Alon、Babai 与 Itai 用两两独立的小样本空间，把极大独立集的随机并行算法去随机化。",
      "Luby, and Alon, Babai and Itai, derandomize parallel maximal independent set algorithms with small pairwise-independent sample spaces.",
    ],
    [
      "1988",
      "Raghavan 提出悲观估计量，让条件期望法适用于无法精确计算条件概率的情形。",
      "Raghavan introduces pessimistic estimators, extending the method to cases where conditional probabilities cannot be computed exactly.",
    ],
    [
      "1997",
      "Impagliazzo 与 Wigderson：若 E 需要指数规模电路，则 P = BPP。",
      "Impagliazzo and Wigderson: if E requires exponential-size circuits, then P = BPP.",
    ],
    [
      "2005",
      "Reingold 借助扩张图证明无向图连通性可在对数空间内确定性判定（SL = L）。",
      "Reingold uses expanders to decide undirected connectivity in deterministic log space (SL = L).",
    ],
  ],
  papers: [
    [
      "1986",
      "M. Luby. A simple parallel algorithm for the maximal independent set problem. SIAM Journal on Computing, 1986.",
    ],
    [
      "1988",
      "P. Raghavan. Probabilistic construction of deterministic algorithms: approximating packing integer programs. Journal of Computer and System Sciences, 1988.",
    ],
    ["1992", "N. Alon, J. H. Spencer. The Probabilistic Method. Wiley, 1992."],
    [
      "1997",
      "R. Impagliazzo, A. Wigderson. P = BPP if E requires exponential circuits: derandomizing the XOR lemma. STOC, 1997.",
    ],
  ],
  body: (en) => ({
    lede: en
      ? "A random split of the vertices cuts half the edges on average. Can we find such a cut without rolling any dice?"
      : "把顶点随机分成两组，平均能切断一半的边。不掷骰子，能否也找到这样的割？",
    intuition: (
      <>
        <h2>{en ? "Follow the better half" : "每一步都走向更好的那一半"}</h2>
        <p>
          {en ? (
            <>
              Colour each vertex of a graph A or B by a fair coin. An edge is
              cut when its ends differ, which happens with probability 1/2, so
              by linearity of expectation the expected number of cut edges is{" "}
              <M>m</M>/2. Some outcome must reach the average: every graph has a
              cut with at least <M>m</M>/2 edges.
            </>
          ) : (
            <>
              给图的每个顶点掷一枚公平硬币，涂成 A 或
              B。一条边两端颜色不同就被切断，概率为
              1/2，于是由期望的线性性，被切断的边数期望为 <M>m</M>
              /2。总有某个结果不低于平均值：每个图都有一个至少切断 <M>m</M>/2
              条边的割。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              That argument proves existence but points at nothing. The{" "}
              <b>method of conditional expectations</b> turns it into an
              algorithm. Decide the vertices one at a time. Before each
              decision, the expected cut given the choices so far is the average
              of the two expectations obtained by fixing the next vertex to A or
              to B. An average cannot exceed both of its parts, so one of the
              two choices keeps the expectation from dropping.
            </>
          ) : (
            <>
              这个论证只说明存在，没有指出是哪一个。<b>条件期望法</b>
              把它变成算法：逐个决定顶点。每次决定前，“在已有选择下割的期望”恰好是“下一个点放
              A”与“放
              B”两种条件期望的平均。平均值不会同时大于两者，所以总有一种选择能让期望不下降。
            </>
          )}
        </p>
        <p>
          {en
            ? "After the last vertex nothing is random any more, and the expectation is simply the size of the cut we built, still at least m/2. Randomness was used only in the analysis, never in the algorithm."
            : "最后一个点定下后，已经没有随机性，期望就是构造出来的割的大小，仍然不小于 m/2。随机性只出现在分析里，算法本身从不掷硬币。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Run it on six vertices" : "在六个点上跑一遍"}</h2>
        <p>
          {en ? (
            <>
              The graph below has <M>m</M> = {m} edges, so we start from an
              expectation of {start}. For an edge whose ends are both decided we
              count 0 or 1; for any other edge we count 1/2. Decide vertices 1
              to 6 in order and, for each, compute both conditional expectations
              and keep the larger (ties go to A). The bold number in each row is
              the one kept; it never drops below {start}.
            </>
          ) : (
            <>
              下图有 <M>m</M> = {m} 条边，所以起点的期望是 {start}
              。两端都已决定的边计 0 或 1，其余的边计 1/2。按编号依次决定顶点 1
              到 6，每次算出两种条件期望，留下较大者（相等时放
              A）。每行加粗的是被保留的值，它从不低于 {start}。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Paper vertices are side A, ink vertices side B; gold edges are cut. The result has ${cutSize} ≥ ${start} cut edges; the best possible here is ${optimum}.`
              : `浅色顶点在 A 侧，深色在 B 侧；金色边被切断。结果切断 ${cutSize} ≥ ${start} 条边；此图的最优值是 ${optimum}。`
          }
        >
          <CutFigure en={en} />
        </Figure>
        <p>
          {en
            ? "Look at what the rule does: placing a vertex changes only its edges to already-decided neighbours, from 1/2 to 0 or 1. So the rule is just: put each vertex on the side opposite the majority of its decided neighbours. A familiar greedy algorithm, now with a proof."
            : "看看这条规则实际在做什么：放下一个点，只会把它与已决定邻居之间的边从 1/2 变为 0 或 1。所以规则就是：把每个点放到与“已决定邻居中的多数”相反的一侧。这是一个熟悉的贪心算法，现在有了证明。"}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "The method in general" : "一般形式"}</h2>
        <p>
          {en ? (
            <>
              Let <M>X</M>
              <sub>1</sub>, …, <M>X</M>
              <sub>n</sub> be independent random bits and <M>F</M> = <M>f</M>(
              <M>X</M>
              <sub>1</sub>, …, <M>X</M>
              <sub>n</sub>) a quantity we want to make large, with E[<M>F</M>] ≥
              μ.
            </>
          ) : (
            <>
              设 <M>X</M>
              <sub>1</sub>, …, <M>X</M>
              <sub>n</sub> 为相互独立的随机比特，<M>F</M> = <M>f</M>(<M>X</M>
              <sub>1</sub>, …, <M>X</M>
              <sub>n</sub>) 是希望尽量大的量，且 E[<M>F</M>] ≥ μ。
            </>
          )}
        </p>
        <Box
          kind="lemma"
          title={en ? "Lemma · conditional expectations" : "引理 · 条件期望法"}
        >
          <p>
            {en
              ? "If, for every k and every b₁, …, b_k ∈ {0, 1}, the value E[F | X₁ = b₁, …, X_k = b_k] can be computed in polynomial time, then a deterministic polynomial-time algorithm finds x ∈ {0, 1}ⁿ with f(x) ≥ μ."
              : "若对每个 k 与任意 b₁, …, b_k ∈ {0, 1}，条件期望 E[F | X₁ = b₁, …, X_k = b_k] 都能在多项式时间内算出，则存在确定性多项式时间算法，找到 x ∈ {0, 1}ⁿ 使 f(x) ≥ μ。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={
            en ? "Theorem · cuts and satisfiability" : "定理 · 割与可满足性"
          }
        >
          <p>
            {en
              ? "Every graph with m edges has a cut of size at least m/2, found deterministically in O(n + m) time. Every 3-CNF formula whose clauses each have three distinct variables has an assignment satisfying at least 7/8 of its clauses, found deterministically in polynomial time."
              : "每个有 m 条边的图都有大小至少 m/2 的割，可在 O(n + m) 时间内确定性地找到。若 3-CNF 公式的每个子句恰含三个不同变量，则存在满足至少 7/8 子句的赋值，也可在多项式时间内确定性地找到。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              The 7/8 is tight in a strong sense: Håstad proved that satisfying
              a 7/8 + ε fraction of the clauses of satisfiable instances is
              NP-hard. Derandomization at large asks whether every randomized
              algorithm can be replaced in this way. The best-known conditional
              answer:
            </>
          ) : (
            <>
              7/8 在很强的意义下是紧的：Håstad 证明，对可满足的实例，满足 7/8 +
              ε 比例的子句是 NP
              难的。更一般的去随机化问的是：是否每个随机算法都能这样被替换？最著名的条件性回答是：
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Impagliazzo–Wigderson 1997"
              : "定理 · Impagliazzo–Wigderson 1997"
          }
        >
          <MathFormula
            value={String.raw`\exists L\in \mathsf{E}=\mathsf{DTIME}(2^{O(n)}) \text{ needing circuits of size } 2^{\Omega(n)} \;\Longrightarrow\; \mathsf{P}=\mathsf{BPP}.`}
          />
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Why the method works" : "为什么这个方法可行"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={en ? "The expectation is m/2." : "期望是 m/2。"}
          open
        >
          <p>
            {en
              ? "Write the cut size as a sum of indicators, one per edge. Each is 1 with probability 1/2, and expectation is linear, so E[cut] = m/2 without any independence between edges."
              : "把割的大小写成每条边一个指示变量之和。每个指示变量取 1 的概率是 1/2，期望是线性的，所以 E[割] = m/2，不需要各边之间独立。"}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "One of the two branches is at least the average."
              : "两个分支中总有一个不低于平均。"
          }
        >
          <p>
            {en
              ? "Since X_{k+1} is a fair coin independent of the earlier bits,"
              : "由于 X_{k+1} 是独立于前面比特的公平硬币，"}
          </p>
          <MathFormula
            value={String.raw`\mathbb{E}[F \mid b_1..b_k] = \tfrac12\,\mathbb{E}[F \mid b_1..b_k,0] + \tfrac12\,\mathbb{E}[F \mid b_1..b_k,1] \le \max_{b\in\{0,1\}} \mathbb{E}[F \mid b_1..b_k,b].`}
          />
          <p>
            {en
              ? "Choosing the maximizing b keeps the conditional expectation at least μ at every step; after n steps it equals f(b₁, …, bₙ). Each step needs two evaluations, so 2n evaluations in all: this proves the lemma."
              : "每步选使之最大的 b，条件期望始终不小于 μ；n 步之后它就等于 f(b₁, …, bₙ)。每步要算两次，共 2n 次，引理得证。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "For cuts, conditional expectations are easy to count."
              : "对割来说，条件期望很好算。"
          }
        >
          <p>
            {en
              ? "Given the sides of some vertices, the conditional expectation is (number of decided edges that are cut) + ½ (number of undecided edges). Placing vertex v changes only the terms for edges from v to decided neighbours, so comparing the two branches costs O(deg v), and the whole run costs O(n + m). For 3-CNF, a clause with j unassigned literals and none true is satisfied with probability 1 − 2^{−j}, which is equally easy to update."
              : "已知部分顶点的位置时，条件期望 =（两端已定且被切断的边数）+ ½（未定的边数）。放下顶点 v 只会改变 v 与已定邻居之间那些边的项，所以比较两个分支只需 O(deg v)，全程 O(n + m)。对 3-CNF，若一个子句尚无为真的文字、还有 j 个文字未赋值，它被满足的概率是 1 − 2^{−j}，同样容易更新。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "A second route: a small sample space."
              : "另一条路：缩小样本空间。"
          }
        >
          <p>
            {en ? (
              <>
                Step 1 used only that each edge&apos;s two endpoints get
                different bits with probability 1/2. Give the vertices distinct
                labels ℓ(<M>v</M>) ∈ {"{0, 1}"}
                <sup>k</sup>, <M>k</M> = ⌈log<sub>2</sub> <M>n</M>⌉, pick a seed{" "}
                <M>a</M> ∈ {"{0, 1}"}
                <sup>k</sup>, and set <M>x</M>
                <sub>v</sub> = ⟨<M>a</M>, ℓ(<M>v</M>)⟩ mod 2. For <M>u</M> ≠{" "}
                <M>v</M>, <M>x</M>
                <sub>u</sub> ⊕ <M>x</M>
                <sub>v</sub> = ⟨<M>a</M>, ℓ(<M>u</M>) ⊕ ℓ(<M>v</M>)⟩ is a
                uniform bit because ℓ(<M>u</M>) ⊕ ℓ(<M>v</M>) ≠ 0. So the
                expectation is still <M>m</M>/2, and trying all 2<sup>k</sup>{" "}
                &lt; 2<M>n</M> seeds finds a cut of size at least <M>m</M>/2.
                This pairwise-independent trick is what Luby and Alon–Babai–Itai
                used.
              </>
            ) : (
              <>
                第一步只用到：每条边的两个端点以 1/2
                的概率得到不同的比特。给顶点分配互不相同的标签 ℓ(<M>v</M>) ∈{" "}
                {"{0, 1}"}
                <sup>k</sup>，<M>k</M> = ⌈log<sub>2</sub> <M>n</M>⌉，取种子{" "}
                <M>a</M> ∈ {"{0, 1}"}
                <sup>k</sup>，令 <M>x</M>
                <sub>v</sub> = ⟨<M>a</M>, ℓ(<M>v</M>)⟩ mod 2。对 <M>u</M> ≠{" "}
                <M>v</M>，<M>x</M>
                <sub>u</sub> ⊕ <M>x</M>
                <sub>v</sub> = ⟨<M>a</M>, ℓ(<M>u</M>) ⊕ ℓ(<M>v</M>)⟩，由于 ℓ(
                <M>u</M>) ⊕ ℓ(<M>v</M>) ≠ 0，这是一个均匀比特。于是期望仍是{" "}
                <M>m</M>/2，试遍全部 2<sup>k</sup> &lt; 2<M>n</M>{" "}
                个种子，必能找到至少 <M>m</M>/2 的割。Luby 以及 Alon–Babai–Itai
                用的正是这种两两独立的技巧。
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
            ? "Is P = BPP? It is widely believed, but no unconditional proof is known."
            : "P = BPP 吗？人们普遍相信成立，但没有无条件的证明。"}
        </li>
        <li>
          {en
            ? "Is RL = L, i.e. can every randomized log-space algorithm be made deterministic in log space?"
            : "RL = L 吗？即每个随机对数空间算法，能否在对数空间内确定性地模拟？"}
        </li>
        <li>
          {en
            ? "Can one explicitly construct n-vertex graphs with no clique or independent set of size O(log n), as Erdős's random graphs have?"
            : "能否显式构造 n 个点、既没有 O(log n) 大小的团也没有同样大小独立集的图，就像 Erdős 的随机图那样？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
