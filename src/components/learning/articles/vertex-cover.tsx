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

type Edge = [number, number];

/** Greedy maximal matching: scan the edges in the given order, keep an edge if both ends are free. */
function maximalMatching(edges: Edge[]) {
  const used = new Set<number>();
  const matching: Edge[] = [];
  for (const [u, v] of edges)
    if (!used.has(u) && !used.has(v)) {
      used.add(u);
      used.add(v);
      matching.push([u, v]);
    }
  return matching;
}

/** Exact minimum vertex cover by exhaustive search (first one found in bitmask order). */
function optimalCover(n: number, edges: Edge[]) {
  let best: number[] = Array.from({ length: n }, (_, i) => i);
  for (let mask = 0; mask < 1 << n; mask++) {
    if (
      !edges.every(
        ([u, v]) => ((mask >> u) & 1) === 1 || ((mask >> v) & 1) === 1,
      )
    )
      continue;
    const set = Array.from({ length: n }, (_, i) => i).filter(
      (i) => (mask >> i) & 1,
    );
    if (set.length < best.length) best = set;
  }
  return best;
}

/** Two hubs with three leaves each, joined by an edge, plus a separate triangle. */
const N = 11;
const EDGES: Edge[] = [
  [0, 1],
  [4, 5],
  [8, 9],
  [0, 2],
  [0, 3],
  [0, 4],
  [4, 6],
  [4, 7],
  [9, 10],
  [8, 10],
];
const matching = maximalMatching(EDGES);
const cover = matching.flat().sort((a, b) => a - b);
const optimum = optimalCover(N, EDGES);
const isCover = EDGES.every(([u, v]) => cover.includes(u) || cover.includes(v));
const matchedKey = new Set(matching.map(([u, v]) => `${u}-${v}`));
const edgeList = EDGES.map(([u, v]) => `(${u}, ${v})`).join(", ");
const setText = (s: number[]) => `{${s.join(", ")}}`;

/** The complete bipartite graph K(n,n): the algorithm pays 2n, the optimum pays n. */
const bipartiteRows = [2, 3, 4].map((n) => {
  const edges: Edge[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) edges.push([i, n + j]);
  return {
    n,
    algorithm: maximalMatching(edges).length * 2,
    optimum: optimalCover(2 * n, edges).length,
  };
});

// Plot geometry.
const POS: { x: number; y: number }[] = [
  { x: 160, y: 100 }, // 0 hub
  { x: 80, y: 45 }, // 1
  { x: 80, y: 100 }, // 2
  { x: 80, y: 155 }, // 3
  { x: 360, y: 100 }, // 4 hub
  { x: 440, y: 45 }, // 5
  { x: 440, y: 100 }, // 6
  { x: 440, y: 155 }, // 7
  { x: 215, y: 265 }, // 8
  { x: 305, y: 265 }, // 9
  { x: 260, y: 205 }, // 10
];
const R = 16;

function CoverGraph({ en }: { en: boolean }) {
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
          ? "A maximal matching and the vertex cover it produces"
          : "极大匹配及其给出的顶点覆盖"}
      </title>
      {EDGES.map(([u, v]) => {
        const picked = matchedKey.has(`${u}-${v}`);
        return (
          <line
            key={`${u}-${v}`}
            x1={POS[u].x}
            y1={POS[u].y}
            x2={POS[v].x}
            y2={POS[v].y}
            stroke={picked ? "var(--r-gold)" : "var(--r-muted)"}
            strokeWidth={picked ? 5 : 1.5}
          />
        );
      })}
      {POS.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={R} fill="var(--r-paper)" />
          <circle
            cx={p.x}
            cy={p.y}
            r={R}
            fill={cover.includes(i) ? "var(--r-gold)" : "none"}
            fillOpacity={0.3}
            stroke={cover.includes(i) ? "var(--r-gold)" : "var(--r-line)"}
            strokeWidth={2}
          />
          {optimum.includes(i) && (
            <circle
              cx={p.x}
              cy={p.y}
              r={R + 6}
              fill="none"
              stroke="var(--r-text)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          )}
          <text
            x={p.x}
            y={p.y + 5}
            fontSize={14}
            textAnchor="middle"
            fill="var(--r-text)"
          >
            {i}
          </text>
        </g>
      ))}
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 近似算法", "Classic problem · Approximation algorithms"],
  meta: [
    "约 20 分钟 · 前置：图、匹配、NP 难问题的概念",
    "About 20 min · Needs: graphs, matchings, the notion of an NP-hard problem",
  ],
  neighbours: [
    "sat-completeness",
    "linear-programming",
    "greedy-method",
    "pcp-theorem",
    "p-vs-np",
  ],
  history: [
    [
      "1931",
      "König 与 Egerváry 证明二部图中最小顶点覆盖等于最大匹配，这是匹配与覆盖对偶的最早例子。",
      "König and Egerváry prove that in a bipartite graph the minimum vertex cover equals the maximum matching, the first example of this duality.",
    ],
    [
      "1972",
      "Karp 证明顶点覆盖 NP 完全，它是他列出的 21 个 NP 完全问题之一。",
      "Karp proves vertex cover NP-complete; it is one of his 21 NP-complete problems.",
    ],
    [
      "1975",
      "Nemhauser 与 Trotter 证明顶点覆盖的线性规划松弛有半整数最优解，并给出由此得到的持续性性质。",
      "Nemhauser and Trotter show that the linear-programming relaxation of vertex cover has a half-integral optimum, together with the resulting persistency property.",
    ],
    [
      "1979",
      "Garey 与 Johnson 的《计算机与难解性》收录了基于极大匹配的 2-近似算法，并将它归功于 Gavril 与 Yannakakis。",
      "Garey and Johnson's Computers and Intractability presents the maximal-matching 2-approximation and credits it to Gavril and Yannakakis.",
    ],
    [
      "2005",
      "Dinur 与 Safra 证明：除非 P = NP，否则不存在近似比小于 10√5 − 21 ≈ 1.36 的多项式时间算法。",
      "Dinur and Safra prove that, unless P = NP, no polynomial-time algorithm has approximation ratio below 10√5 − 21 ≈ 1.36.",
    ],
    [
      "2008",
      "Khot 与 Regev 证明：若唯一游戏猜想成立，则近似比 2 − ε 不可达，2 是最优的。",
      "Khot and Regev prove that if the Unique Games Conjecture holds, no ratio 2 − ε is achievable, so 2 is optimal.",
    ],
    [
      "2018",
      "2-to-2 游戏定理（Khot、Minzer、Safra 等）推出：近似比 √2 − ε 是 NP 难的。",
      "The 2-to-2 games theorem (Khot, Minzer, Safra and co-authors) implies that ratio √2 − ε is NP-hard.",
    ],
  ],
  papers: [
    [
      "1972",
      "R. M. Karp. Reducibility among combinatorial problems. In Complexity of Computer Computations, Plenum Press.",
    ],
    [
      "1975",
      "G. L. Nemhauser, L. E. Trotter Jr. Vertex packings: structural properties and algorithms. Mathematical Programming 8(1).",
    ],
    [
      "1979",
      "M. R. Garey, D. S. Johnson. Computers and Intractability: A Guide to the Theory of NP-Completeness. W. H. Freeman.",
    ],
    [
      "2005",
      "I. Dinur, S. Safra. On the hardness of approximating minimum vertex cover. Annals of Mathematics 162(1).",
    ],
    [
      "2008",
      "S. Khot, O. Regev. Vertex cover might be hard to approximate to within 2 − ε. Journal of Computer and System Sciences 74(3).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Finding the smallest set of vertices that touches every edge of a graph
        is NP-hard. If we cannot expect the optimum, can we at least certify
        that the answer in hand is never more than a fixed factor worse?
      </>
    ) : (
      <>
        在图中找一个最小的顶点集合，使每条边都至少有一个端点在其中，这是 NP
        难的。既然得不到最优解，能否至少保证手头的解永远不会比最优差出一个固定倍数？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "Pay twice, charge once" : "付两份钱，记一份账"}</h2>
        <p>
          {en ? (
            <>
              Think of streets and intersections. A guard standing at an
              intersection watches every street that ends there, and we want as
              few guards as possible so that every street is watched. Pick any
              street that nobody watches yet and, without being clever, put a
              guard at <i>both</i> of its ends.
            </>
          ) : (
            <>
              把边想成街道，顶点想成路口。站在路口的警卫能看住所有通到这个路口的街道，我们希望用尽量少的警卫，让每条街都有人看。任取一条还没人看的街，不去动脑筋，直接在它的
              <i>两端</i>各放一个警卫。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Why is this not wasteful? Any solution, even the best one, must
              post a guard at one end of that street, so we have paid two where
              the optimum pays at least one. Streets chosen this way never share
              an intersection, because after posting guards at both ends of a
              street, every other street touching those ends is already watched.
              So the optimum&apos;s guards charged to different chosen streets
              are different people, the charges never overlap, and our total is
              at most twice the optimum.
            </>
          ) : (
            <>
              这为什么不算浪费？任何解，哪怕是最优解，也必须在这条街的某一端设一个警卫，所以我们付了两份，最优解至少也付一份。这样选出的街道彼此没有公共路口：街道两端都放了警卫之后，与这两端相连的其他街道早已有人看管。于是最优解中被记在不同街道名下的警卫是不同的人，账目不会重叠，我们的总数至多是最优的两倍。
            </>
          )}
        </p>
        <p>
          {en
            ? "The point is not the factor 2 itself but the method: we never learn the optimum, yet a cheap, easily computed lower bound (the chosen streets) sandwiches it, and that is enough to certify the quality of the answer."
            : "重点不在“2”本身，而在方法：我们始终不知道最优值，但有一个便宜、易算的下界（所选的那些街道）把它夹住，这已足以保证答案的质量。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en ? "Run it on an 11-vertex graph" : "在 11 个顶点的图上跑一遍"}
        </h2>
        <p>
          {en ? (
            <>
              The graph in Figure 1 has two hubs (0 and 4) with three leaves
              each, joined by an edge, and a separate triangle (8, 9, 10). Scan
              the {EDGES.length} edges in the order {edgeList}, keeping an edge
              whenever neither end is used yet. The maximal matching is{" "}
              {matching.map(([u, v]) => `(${u}, ${v})`).join(", ")}: after it,
              every remaining edge touches a matched vertex. Take all{" "}
              {cover.length} endpoints: {setText(cover)}. This is a vertex
              cover:{" "}
              {isCover ? "every edge has an end in it" : "some edge is missed"}.
            </>
          ) : (
            <>
              图 1 中的图有两个枢纽（0 号与 4
              号），各带三片叶子，两枢纽相连，另有一个独立的三角形（8、9、10）。按{" "}
              {edgeList} 的顺序扫描这 {EDGES.length}{" "}
              条边，只要两端都还没用过，就收下这条边。得到的极大匹配是{" "}
              {matching.map(([u, v]) => `(${u}, ${v})`).join("、")}
              ：之后每条剩余的边都碰到某个已匹配的顶点。取出全部 {
                cover.length
              }{" "}
              个端点 {setText(cover)}，它确实是顶点覆盖：
              {isCover ? "每条边都有一端在其中" : "有边被漏掉"}。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              How good is it? Exhaustive search over all 2<sup>{N}</sup> subsets
              finds an optimum of size {optimum.length}, for example{" "}
              {setText(optimum)} (the dashed rings in the figure): both hubs and
              two vertices of the triangle. So the algorithm pays {cover.length}{" "}
              against {optimum.length}, a ratio of{" "}
              {(cover.length / optimum.length).toFixed(2)}, and the sandwich
              from the intuition holds: {matching.length} (matching size) ≤{" "}
              {optimum.length} (optimum) ≤ {cover.length} (output) ={" "}
              {2 * matching.length} (twice the matching).
            </>
          ) : (
            <>
              效果如何？对全部 2<sup>{N}</sup> 个子集穷举，最优解的大小为{" "}
              {optimum.length}，例如 {setText(optimum)}
              （图中的虚线圈）：两个枢纽加三角形的两个顶点。所以算法付出{" "}
              {cover.length}，最优为 {optimum.length}，比值{" "}
              {(cover.length / optimum.length).toFixed(2)}
              ，直觉中的“夹逼”成立：{matching.length}（匹配大小）≤{" "}
              {optimum.length}
              （最优）≤ {cover.length}（输出）= {2 * matching.length}
              （匹配大小的两倍）。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The factor 2 is attained on the complete bipartite graph <M>K</M>
              <sub>
                <M>n</M>,<M>n</M>
              </sub>
              , where any maximal matching is perfect. Computed by brute force:{" "}
              {bipartiteRows
                .map(
                  (r) =>
                    `n = ${r.n}: algorithm ${r.algorithm}, optimum ${r.optimum}`,
                )
                .join("; ")}
              . So the analysis cannot be improved for this algorithm.
            </>
          ) : (
            <>
              在完全二部图 <M>K</M>
              <sub>
                <M>n</M>,<M>n</M>
              </sub>{" "}
              上恰好取到因子
              2，因为这里的任何极大匹配都是完美匹配。暴力计算的结果：
              {bipartiteRows
                .map(
                  (r) => `n = ${r.n}：算法 ${r.algorithm}，最优 ${r.optimum}`,
                )
                .join("；")}
              。所以对这个算法而言，分析已无法再改进。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `A maximal matching on 11 vertices. Thick gold edges are the matching ${matching.map(([u, v]) => `(${u},${v})`).join(" ")}; gold-filled vertices are the cover returned (${cover.length} vertices); dashed rings mark one optimal cover (${optimum.length} vertices).`
              : `11 个顶点上的一个极大匹配。粗金线是匹配 ${matching.map(([u, v]) => `(${u},${v})`).join(" ")}；金色填充的顶点是算法返回的覆盖（${cover.length} 个顶点）；虚线圈标出一个最优覆盖（${optimum.length} 个顶点）。`
          }
        >
          <CoverGraph en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Vertex cover, matchings, and approximation ratio"
            : "顶点覆盖、匹配与近似比"}
        </h2>
        <p>
          {en ? (
            <>
              Let <M>G</M> = (<M>V</M>, <M>E</M>) be an undirected graph. A{" "}
              <i>vertex cover</i> is a set <M>C</M> ⊆ <M>V</M> containing at
              least one endpoint of every edge; write
            </>
          ) : (
            <>
              设 <M>G</M> = (<M>V</M>, <M>E</M>) 是无向图。<i>顶点覆盖</i>
              是满足“每条边至少有一个端点在其中”的集合 <M>C</M> ⊆ <M>V</M>，记
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\tau(G) \;=\; \min\{\,|C| : C \text{ is a vertex cover of } G\,\}.`}
        />
        <p>
          {en ? (
            <>
              A <i>matching</i> <M>M</M> ⊆ <M>E</M> is a set of pairwise
              disjoint edges; it is <i>maximal</i> if no edge of <M>E</M> can be
              added to it. Write <M>V</M>(<M>M</M>) for the set of its
              endpoints. Deciding τ(<M>G</M>) ≤ <M>k</M> is NP-complete (Karp
              1972). A polynomial-time algorithm is an <i>α-approximation</i> if
              on every graph its output <M>C</M> is a vertex cover with
            </>
          ) : (
            <>
              <i>匹配</i> <M>M</M> ⊆ <M>E</M> 是两两不相交的边的集合；若{" "}
              <M>E</M> 中没有边能再加进去，它就是<i>极大</i>的。记 <M>V</M>(
              <M>M</M>) 为它的端点集合。判定 τ(<M>G</M>) ≤ <M>k</M> 是 NP
              完全的（Karp 1972）。若多项式时间算法在每个图上输出的顶点覆盖{" "}
              <M>C</M> 都满足
            </>
          )}
        </p>
        <MathFormula value={String.raw`|C| \;\le\; \alpha \cdot \tau(G),`} />
        <p>
          {en
            ? "it is called an α-approximation. The algorithm of this article computes any maximal matching (greedily, in linear time) and outputs its endpoints."
            : "则称它是 α-近似算法。本文的算法计算任一极大匹配（贪心，线性时间），并输出它的全部端点。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Maximal matching gives a 2-approximation"
              : "定理 · 极大匹配给出 2-近似"
          }
        >
          <p>
            {en
              ? "For every graph G and every maximal matching M, the set V(M) is a vertex cover and"
              : "对每个图 G 及其任一极大匹配 M，V(M) 是顶点覆盖，并且"}
          </p>
          <MathFormula
            value={String.raw`|M| \;\le\; \tau(G) \;\le\; |V(M)| \;=\; 2|M| \;\le\; 2\,\tau(G).`}
          />
        </Box>
        <p>
          {en ? (
            <>
              The same factor comes from linear programming. Relax each
              indicator to <M>x</M>
              <sub>
                <M>v</M>
              </sub>{" "}
              ≥ 0 and require <M>x</M>
              <sub>
                <M>u</M>
              </sub>{" "}
              + <M>x</M>
              <sub>
                <M>v</M>
              </sub>{" "}
              ≥ 1 on every edge, minimising the total. Rounding every <M>x</M>
              <sub>
                <M>v</M>
              </sub>{" "}
              ≥ 1/2 up to 1 also gives a 2-approximation (proved below).
              Nemhauser and Trotter showed that this LP always has a
              half-integral optimum, with all values in {"{0, 1/2, 1}"}. The
              factor 2 is the integrality gap: on the complete graph <M>K</M>
              <sub>
                <M>n</M>
              </sub>{" "}
              the LP optimum is <M>n</M>/2 (all values 1/2) while τ = <M>n</M> −
              1.
            </>
          ) : (
            <>
              线性规划给出同样的因子。把每个指示变量松弛为 <M>x</M>
              <sub>
                <M>v</M>
              </sub>{" "}
              ≥ 0，在每条边上要求 <M>x</M>
              <sub>
                <M>u</M>
              </sub>{" "}
              + <M>x</M>
              <sub>
                <M>v</M>
              </sub>{" "}
              ≥ 1，并最小化总和。把所有 <M>x</M>
              <sub>
                <M>v</M>
              </sub>{" "}
              ≥ 1/2 的取值进位为 1，同样得到 2-近似（证明见下）。Nemhauser 与
              Trotter 证明了这个 LP 总有半整数最优解，取值都在 {"{0, 1/2, 1}"}{" "}
              中。因子 2 恰是整数性间隙：在完全图 <M>K</M>
              <sub>
                <M>n</M>
              </sub>{" "}
              上，LP 最优值是 <M>n</M>/2（所有变量取 1/2），而 τ = <M>n</M> −
              1。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Hardness bounds the other way. Dinur and Safra (2005) showed that
              ratio 10√5 − 21 ≈ 1.36 is NP-hard to beat; the 2-to-2 games
              theorem improves this to √2 − ε; and under the Unique Games
              Conjecture even 2 − ε is hard (Khot–Regev 2008). On the algorithm
              side, Karakostas (2009) reached 2 − Θ(1/√log <M>n</M>), which
              still tends to 2.
            </>
          ) : (
            <>
              另一边是困难性。Dinur 与 Safra（2005）证明，要超越 10√5 − 21 ≈
              1.36 是 NP 难的；2-to-2 游戏定理把它提高到 √2 −
              ε；而在唯一游戏猜想下，连 2 − ε 也做不到（Khot–Regev
              2008）。算法一侧，Karakostas（2009）得到 2 − Θ(1/√log <M>n</M>
              )，它仍然趋于 2。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "A matching is both a cover generator and a lower bound"
            : "匹配既生成覆盖，又给出下界"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "The output covers every edge, by maximality."
              : "输出覆盖每条边，靠的是极大性。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Suppose an edge <M>e</M> = {"{"}
                <M>u</M>, <M>v</M>
                {"}"} has neither endpoint in <M>V</M>(<M>M</M>). Then <M>e</M>{" "}
                is disjoint from every edge of <M>M</M>, so <M>M</M> ∪ {"{"}
                <M>e</M>
                {"}"} is a larger matching, contradicting maximality. Hence{" "}
                <M>V</M>(<M>M</M>) covers every edge.
              </>
            ) : (
              <>
                假设某条边 <M>e</M> = {"{"}
                <M>u</M>, <M>v</M>
                {"}"} 的两个端点都不在 <M>V</M>(<M>M</M>) 中。则 <M>e</M> 与{" "}
                <M>M</M> 的每条边都不相交，于是 <M>M</M> ∪ {"{"}
                <M>e</M>
                {"}"} 是更大的匹配，与极大性矛盾。所以 <M>V</M>(<M>M</M>)
                覆盖每条边。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "The cost is exactly twice the matching size."
              : "代价恰好是匹配大小的两倍。"
          }
        >
          <p>
            {en
              ? "The edges of M are pairwise disjoint, so their endpoints are all different and |V(M)| = 2|M|."
              : "M 的边两两不相交，所以它们的端点互不相同，|V(M)| = 2|M|。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Every cover pays at least one vertex per matched edge."
              : "每个覆盖至少为每条匹配边付一个顶点。"
          }
        >
          <p>
            {en ? (
              <>
                Let <M>C</M> be any vertex cover, in particular an optimal one.
                Each edge of <M>M</M> has an endpoint in <M>C</M>. Because the
                edges of <M>M</M> share no vertices, these endpoints are
                distinct, so |<M>C</M>| ≥ |<M>M</M>|. Taking <M>C</M> optimal
                gives τ(<M>G</M>) ≥ |<M>M</M>|.
              </>
            ) : (
              <>
                设 <M>C</M> 是任一顶点覆盖，特别地取最优的一个。<M>M</M>{" "}
                的每条边都有一个端点在 <M>C</M> 中；由于 <M>M</M>{" "}
                的边互不共享顶点，这些端点各不相同，所以 |<M>C</M>| ≥ |<M>M</M>
                |。取 <M>C</M> 为最优覆盖，得 τ(<M>G</M>) ≥ |<M>M</M>|。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Combine: |V(M)| = 2|M| ≤ 2τ(G)."
              : "合并：|V(M)| = 2|M| ≤ 2τ(G)。"
          }
        >
          <p>
            {en ? (
              <>
                Steps 2 and 3 give |<M>V</M>(<M>M</M>)| = 2|<M>M</M>| ≤ 2τ(
                <M>G</M>), and step 1 says <M>V</M>(<M>M</M>) is a cover, so τ(
                <M>G</M>) ≤ |<M>V</M>(<M>M</M>)|. This is the whole chain in the
                theorem. A maximal matching is found by one scan of the edge
                list, so the running time is <M>O</M>(|<M>V</M>| + |<M>E</M>|).
              </>
            ) : (
              <>
                第二、三步给出 |<M>V</M>(<M>M</M>)| = 2|<M>M</M>| ≤ 2τ(<M>G</M>
                )，第一步说明 <M>V</M>(<M>M</M>) 是覆盖，故 τ(<M>G</M>) ≤ |
                <M>V</M>(<M>M</M>
                )|。这就是定理中的整条不等式链。极大匹配只需扫描一遍边表，所以运行时间为{" "}
                <M>O</M>(|<M>V</M>| + |<M>E</M>|)。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "The LP route: rounding half-values up."
              : "线性规划路线：把 1/2 以上的值进位。"
          }
        >
          <p>
            {en ? (
              <>
                Let <M>x</M> be an optimal solution of the LP; its total value
                is at most τ(<M>G</M>), because every vertex cover is a feasible
                0/1 solution. Put <M>C</M> = {"{"}
                <M>v</M> : <M>x</M>
                <sub>
                  <M>v</M>
                </sub>{" "}
                ≥ 1/2{"}"}. For an edge {"{"}
                <M>u</M>, <M>v</M>
                {"}"}, the two values add up to at least 1, so one of them is at
                least 1/2 and that endpoint lies in <M>C</M>. Each vertex of{" "}
                <M>C</M> contributes at least 1/2 to the total, so |<M>C</M>| ≤
                2 Σ <M>x</M>
                <sub>
                  <M>v</M>
                </sub>{" "}
                ≤ 2τ(<M>G</M>).
              </>
            ) : (
              <>
                设 <M>x</M> 是 LP 的一个最优解；由于每个顶点覆盖都是可行的 0/1
                解，它的总值不超过 τ(<M>G</M>)。令 <M>C</M> = {"{"}
                <M>v</M> : <M>x</M>
                <sub>
                  <M>v</M>
                </sub>{" "}
                ≥ 1/2{"}"}。对边 {"{"}
                <M>u</M>, <M>v</M>
                {"}"}，两个值之和至少为 1，所以其中之一至少是 1/2，那个端点就在{" "}
                <M>C</M> 中。<M>C</M> 的每个顶点至少贡献 1/2，所以 |<M>C</M>| ≤
                2 Σ <M>x</M>
                <sub>
                  <M>v</M>
                </sub>{" "}
                ≤ 2τ(<M>G</M>)。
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
            ? "Is there a polynomial-time algorithm with ratio 2 − ε for a fixed ε > 0? The best known NP-hardness is √2 − ε, and the best algorithms reach only 2 − Θ(1/√log n) (Karakostas 2009). The truth lies somewhere in between."
            : "对某个固定的 ε > 0，是否存在近似比 2 − ε 的多项式时间算法？已知最强的 NP 难结果是 √2 − ε，而最好的算法也只做到 2 − Θ(1/√log n)（Karakostas 2009）。真相夹在两者之间。"}
        </li>
        <li>
          {en
            ? "The Unique Games Conjecture. If it is true, 2 is the exact approximability threshold of vertex cover (Khot–Regev 2008), and the simple algorithm of this article is optimal. The conjecture itself remains open."
            : "唯一游戏猜想。若它成立，2 就是顶点覆盖的精确近似阈值（Khot–Regev 2008），本文这个朴素算法也就是最优的。而猜想本身仍未解决。"}
        </li>
        <li>
          {en
            ? "Parameterised running time. Vertex cover with solution size k can be solved in time O*(1.2738^k) (Chen–Kanj–Xia 2010), and the Exponential Time Hypothesis only rules out 2^{o(k)}. The best possible exponential base is unknown."
            : "参数化运行时间。以解的大小 k 为参数，顶点覆盖可在 O*(1.2738^k) 时间内求解（Chen–Kanj–Xia 2010），而指数时间假设只排除了 2^{o(k)}。指数底数究竟能压到多低，目前未知。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
