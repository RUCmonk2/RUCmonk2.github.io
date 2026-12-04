"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the worked example ─────────────────────────────────
// A small undirected weighted graph; Dijkstra is run here, so every number in
// the text and the figure comes from the code, not from a hand-typed guess.

const NODE_POS: Record<string, [number, number]> = {
  s: [55, 135],
  a: [190, 55],
  b: [190, 215],
  c: [330, 135],
  d: [330, 40],
  t: [465, 90],
};
const NAMES = Object.keys(NODE_POS);
const EDGES: [string, string, number][] = [
  ["s", "a", 4],
  ["s", "b", 1],
  ["a", "b", 2],
  ["a", "c", 5],
  ["b", "c", 8],
  ["c", "t", 3],
  ["a", "d", 11],
  ["d", "t", 2],
];

type Relax = { v: string; from: string; old: number; next: number };

function runDijkstra(source: string) {
  const dist: Record<string, number> = {};
  const parent: Record<string, string | null> = {};
  for (const v of NAMES) {
    dist[v] = Infinity;
    parent[v] = null;
  }
  dist[source] = 0;
  const settled = new Set<string>();
  const order: { v: string; d: number }[] = [];
  const relaxations: Relax[] = [];
  while (settled.size < NAMES.length) {
    let u: string | null = null;
    for (const v of NAMES)
      if (!settled.has(v) && (u === null || dist[v] < dist[u])) u = v;
    if (u === null || dist[u] === Infinity) break;
    settled.add(u);
    order.push({ v: u, d: dist[u] });
    for (const [x, y, w] of EDGES) {
      const other = x === u ? y : y === u ? x : null;
      if (other === null || settled.has(other)) continue;
      if (dist[u] + w < dist[other]) {
        relaxations.push({
          v: other,
          from: u,
          old: dist[other],
          next: dist[u] + w,
        });
        dist[other] = dist[u] + w;
        parent[other] = u;
      }
    }
  }
  return { dist, parent, order, relaxations };
}

const RUN = runDijkstra("s");
const treeEdge = (x: string, y: string) =>
  RUN.parent[x] === y || RUN.parent[y] === x;
const orderText = RUN.order.map((o) => `${o.v} (${o.d})`).join(" → ");
// The first label ever given to a, and the improvement made before a is settled.
const aRelax = RUN.relaxations.filter((r) => r.v === "a");
const aFirst = aRelax[0];
const aBetter = aRelax[aRelax.length - 1];

function PathGraph({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 520 270"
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
          ? "A weighted graph with its shortest-path tree from s"
          : "带权图及其以 s 为根的最短路径树"}
      </title>
      {EDGES.map(([x, y, w]) => {
        const [x1, y1] = NODE_POS[x];
        const [x2, y2] = NODE_POS[y];
        const dx = x2 - x1,
          dy = y2 - y1,
          len = Math.hypot(dx, dy);
        let nx = -dy / len,
          ny = dx / len;
        if (ny > 0 || (ny === 0 && nx > 0)) {
          nx = -nx;
          ny = -ny;
        }
        const tree = treeEdge(x, y);
        return (
          <g key={`${x}${y}`}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={tree ? "var(--r-gold)" : "var(--r-line)"}
              strokeWidth={tree ? 3.5 : 1.5}
            />
            <text
              x={(x1 + x2) / 2 + nx * 12}
              y={(y1 + y2) / 2 + ny * 12 + 5}
              fontSize={14}
              textAnchor="middle"
              fill="var(--r-muted)"
            >
              {w}
            </text>
          </g>
        );
      })}
      {NAMES.map((v) => {
        const [cx, cy] = NODE_POS[v];
        return (
          <g key={v}>
            <circle
              cx={cx}
              cy={cy}
              r={21}
              fill="none"
              stroke="var(--r-text)"
              strokeWidth={1.6}
            />
            <text
              x={cx}
              y={cy - 3}
              fontSize={14}
              fontStyle="italic"
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {v}
            </text>
            <text
              x={cx}
              y={cy + 13}
              fontSize={14}
              textAnchor="middle"
              fill="var(--r-gold)"
            >
              {RUN.dist[v]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 图算法", "Classic problem · Graph algorithms"],
  meta: [
    "约 20 分钟 · 前置：图、堆（优先队列）、归纳法",
    "About 20 min · Needs: graphs, heaps (priority queues), induction",
  ],
  neighbours: [
    "mst",
    "greedy-method",
    "dynamic-programming",
    "max-flow",
    "linear-programming",
  ],
  history: [
    [
      "1956",
      "Ford 在网络流研究中提出用不断“松弛”边来修正距离标号的思路，这是 Bellman–Ford 的前身。",
      "Ford, in his work on network flows, proposes repeatedly relaxing edges to correct distance labels, the seed of Bellman–Ford.",
    ],
    [
      "1958",
      "Bellman 把最短路写成动态规划递推，对每个点按路径边数逐轮更新；Moore 在同期独立给出类似的方法。",
      "Bellman casts shortest paths as a dynamic-programming recurrence updated round by round in the number of edges; Moore independently describes a similar method around the same time.",
    ],
    [
      "1959",
      "Dijkstra 发表只有三页的短文，给出非负权图上每次固定一个点的最短路算法。",
      "Dijkstra publishes a three-page note giving an algorithm for nonnegative weights that finalises one vertex at a time.",
    ],
    [
      "1962",
      "Floyd 在 Warshall 传递闭包算法的基础上，给出全源最短路的三重循环 O(n³) 算法。",
      "Floyd, building on Warshall's transitive-closure algorithm, gives a triple-loop O(n³) algorithm for all-pairs shortest paths.",
    ],
    [
      "1987",
      "Fredman 与 Tarjan 发明 Fibonacci 堆，把 Dijkstra 的时间降到 O(m + n log n)。",
      "Fredman and Tarjan invent Fibonacci heaps, bringing Dijkstra down to O(m + n log n).",
    ],
    [
      "2022",
      "Bernstein、Nanongkai 与 Wulff-Nilsen 给出带负权边的单源最短路的近线性时间算法。",
      "Bernstein, Nanongkai and Wulff-Nilsen give a near-linear-time algorithm for single-source shortest paths with negative weights.",
    ],
    [
      "2025",
      "Duan 等人在实数权重的有向图上首次突破“排序瓶颈”，时间为 O(m log^{2/3} n)。",
      "Duan et al. break the sorting barrier for real-weighted directed graphs, with running time O(m log^{2/3} n).",
    ],
  ],
  papers: [
    [
      "1958",
      "R. Bellman. On a routing problem. Quarterly of Applied Mathematics 16(1).",
    ],
    [
      "1959",
      "E. W. Dijkstra. A note on two problems in connexion with graphs. Numerische Mathematik 1.",
    ],
    [
      "1987",
      "M. L. Fredman, R. E. Tarjan. Fibonacci heaps and their uses in improved network optimization algorithms. Journal of the ACM 34(3).",
    ],
    [
      "2022",
      "A. Bernstein, D. Nanongkai, C. Wulff-Nilsen. Negative-weight single-source shortest paths in near-linear time. FOCS 2022.",
    ],
    [
      "2025",
      "R. Duan, J. Mao, X. Mao, X. Shu, L. Yin. Breaking the sorting barrier for directed single-source shortest paths. STOC 2025.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        In a road map with a length on every segment, how can we find the
        shortest route from one city to every other city, and why is it enough
        to look at each city only once?
      </>
    ) : (
      <>
        地图上每段路都有长度。要一次算出从某个城市到所有其他城市的最短路线，为什么每个城市只需要“看”一次？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "A fire that spreads along the roads" : "沿道路蔓延的火"}</h2>
        <p>
          {en ? (
            <>
              Light a fire at the source. It burns along every edge at a speed
              that makes an edge of weight <M>w</M> take time <M>w</M> to cross.
              The first city the fire reaches is the closest one. Nothing that
              ignites later can have been closer, because the fire only moves
              forward in time.
            </>
          ) : (
            <>
              在起点点一把火，火沿每条边蔓延，权重为 <M>w</M> 的边恰好要烧{" "}
              <M>w</M>{" "}
              个单位时间。最先被点燃的城市就是离起点最近的。之后才被点燃的城市不可能更近，因为火只会向前蔓延，不会倒退。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Dijkstra&apos;s algorithm is exactly this fire, simulated. Keep a
              set of cities already burnt, whose distance is final, and for
              every other city a <b>tentative distance</b>: the best route found
              so far that leaves the burnt region by a single edge. Repeatedly
              ignite the city with the smallest tentative distance, then use it
              to improve its neighbours. This improvement step is called{" "}
              <i>relaxation</i>.
            </>
          ) : (
            <>
              Dijkstra
              算法就是对这把火的模拟。维护一个已烧到的城市集合，它们的距离已经确定；对其余每个城市记一个
              <b>暂定距离</b>
              ：目前已知的、只经过一条边离开已烧区域的最好路线。每次点燃暂定距离最小的城市，再用它去改进邻居的暂定距离。这一步叫
              <i>松弛</i>。
            </>
          )}
        </p>
        <p>
          {en
            ? "The whole argument rests on one assumption: no edge is negative. A negative edge would let the fire arrive at a city earlier by going through a city that burns later, and then a finalised distance could still be beaten."
            : "整个论证只靠一个假设：没有负权边。负权边相当于火从一个较晚着火的城市出发，反而更早到达某处，已经确定的距离就还可能被改写。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en ? "Run Dijkstra on six vertices" : "在六个点上手跑 Dijkstra"}
        </h2>
        <p>
          {en ? (
            <>
              Take the graph in Figure 1 (undirected for readability; the same
              algorithm works for directed graphs) and start at <M>s</M>. All
              tentative distances begin at ∞ except <M>s</M> = 0. The vertices
              are finalised in the order {orderText}.
            </>
          ) : (
            <>
              取图 1 中的图（为了好读画成无向图，有向图上算法完全相同），从{" "}
              <M>s</M> 出发。除 <M>s</M> = 0 外，所有暂定距离起初都是
              ∞。各点被确定的次序是 {orderText}。
            </>
          )}
        </p>
        <p>
          {aFirst && aBetter ? (
            en ? (
              <>
                Watch vertex <M>a</M>. When <M>{aFirst.from}</M> is finalised,{" "}
                <M>a</M> gets the label {aFirst.next}. That label is
                provisional: after <M>{aBetter.from}</M> (distance{" "}
                {RUN.dist[aBetter.from]}) is finalised, the route through it
                costs {aBetter.next}, so the label drops from {aBetter.old} to{" "}
                {aBetter.next}. Only when <M>a</M> is the smallest unfinished
                label does it become permanent, and at that moment nobody can
                still improve it, because every unfinished vertex is at least as
                far away.
              </>
            ) : (
              <>
                注意顶点 <M>a</M>。当 <M>{aFirst.from}</M> 被确定时，<M>a</M>{" "}
                得到标号 {aFirst.next}。这个标号只是暂定的：等{" "}
                <M>{aBetter.from}</M>
                （距离 {RUN.dist[aBetter.from]}）被确定后，经由它的路线只需{" "}
                {aBetter.next}，标号便从 {aBetter.old} 降到 {aBetter.next}。直到{" "}
                <M>a</M>{" "}
                成为所有未定标号中最小的那个，它才永久确定；此刻没有谁还能改进它，因为其余未确定的点都至少一样远。
              </>
            )
          ) : null}
        </p>
        <p>
          {en
            ? "The gold edges record, for every vertex, the edge that gave its final label. They form a tree rooted at s, the shortest-path tree, and reading it upwards from any vertex gives a shortest route."
            : "金色的边记录了每个点最终标号来自哪条边。它们构成以 s 为根的树，即最短路径树，从任何顶点沿树向上读就是一条最短路线。"}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Edge numbers are weights; the gold number inside each vertex is its final distance from s. Gold edges form the shortest-path tree found by Dijkstra."
              : "边上的数字是权重，每个顶点里的金色数字是它到 s 的最终距离，金色的边组成 Dijkstra 找到的最短路径树。"
          }
        >
          <PathGraph en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en ? "Distances, relaxation, and the algorithm" : "距离、松弛与算法"}
        </h2>
        <p>
          {en ? (
            <>
              Let <M>G</M> = (<M>V</M>, <M>E</M>) be a directed graph with{" "}
              <M>n</M> vertices and <M>m</M> edges and weights <M>w</M>:{" "}
              <M>E</M> → ℝ. The weight of a path is the sum of its edge weights,
              and the distance from the source <M>s</M> is
            </>
          ) : (
            <>
              设 <M>G</M> = (<M>V</M>, <M>E</M>) 是有 <M>n</M> 个顶点、<M>m</M>{" "}
              条边的有向图，权函数 <M>w</M>: <M>E</M> →
              ℝ。路径的权重是各边权重之和，源点 <M>s</M> 到 <M>v</M>{" "}
              的距离定义为
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\delta(s,v) \;=\; \min\{\, w(P) : P \text{ is a path from } s \text{ to } v \,\}, \qquad \delta(s,v)=\infty \text{ if } v \text{ is unreachable.}`}
        />
        <p>
          {en
            ? "Dijkstra's algorithm keeps an array d with d(s) = 0 and d(v) = ∞ otherwise, and a set S of finalised vertices, initially empty. While some vertex is outside S: extract u ∉ S with the smallest d(u), add it to S, and for each edge (u, v) with v ∉ S set d(v) ← min(d(v), d(u) + w(u, v))."
            : "Dijkstra 算法维护数组 d，初始 d(s) = 0，其余为 ∞，以及已确定集合 S，初始为空。只要还有顶点不在 S 中：取出 S 之外 d(u) 最小的 u，加入 S，并对每条边 (u, v)（v ∉ S）令 d(v) ← min(d(v), d(u) + w(u, v))。"}
        </p>
        <Box
          kind="lemma"
          title={en ? "Lemma · Optimal substructure" : "引理 · 最优子结构"}
        >
          <p>
            {en
              ? "Every subpath of a shortest path is a shortest path. In particular, for every edge (u, v):"
              : "最短路径的任何一段子路径也是最短路径。特别地，对每条边 (u, v)："}
          </p>
          <MathFormula
            value={String.raw`\delta(s,v) \;\le\; \delta(s,u) + w(u,v).`}
          />
        </Box>
        <Box
          kind="theorem"
          title={en ? "Theorem · Dijkstra (1959)" : "定理 · Dijkstra（1959）"}
        >
          <p>
            {en
              ? "If all weights are nonnegative, then when Dijkstra's algorithm puts u into S we already have d(u) = δ(s, u), and the value never changes afterwards. Consequently the algorithm ends with d(v) = δ(s, v) for every vertex v. With a Fibonacci heap its running time is"
              : "若所有权重非负，则 Dijkstra 算法把 u 放入 S 时已有 d(u) = δ(s, u)，且此后不再改变。因此算法结束时对每个顶点 v 都有 d(v) = δ(s, v)。使用 Fibonacci 堆时，它的运行时间为"}
          </p>
          <MathFormula value={String.raw`O(m + n \log n).`} />
        </Box>
        <p>
          {en ? (
            <>
              With a binary heap the time is <M>O</M>((<M>m</M> + <M>n</M>) log{" "}
              <M>n</M>). When negative weights are allowed, but no negative
              cycle is reachable from <M>s</M>, the Bellman–Ford algorithm still
              works: it relaxes every edge, and repeats this <M>n</M> − 1 times,
              in time <M>O</M>(<M>nm</M>).
            </>
          ) : (
            <>
              用二叉堆时间是 <M>O</M>((<M>m</M> + <M>n</M>) log <M>n</M>
              )。若允许负权，但从 <M>s</M> 出发不能到达负环，Bellman–Ford
              算法依然有效：把所有边松弛一遍，重复 <M>n</M> − 1 轮，时间为{" "}
              <M>O</M>(<M>nm</M>)。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why a finalised distance is never improved"
            : "为什么已确定的距离不会再被改进"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={en ? "Labels are always upper bounds." : "标号永远是上界。"}
          open
        >
          <p>
            {en
              ? "Claim: at every moment d(v) ≥ δ(s, v). Initially d(s) = 0 = δ(s, s) (weights are nonnegative) and every other label is ∞. A relaxation sets d(v) = d(u) + w(u, v) ≥ δ(s, u) + w(u, v) ≥ δ(s, v), using induction for u and the lemma for the edge. So labels only ever decrease, and never below the true distance."
              : "断言：任何时刻都有 d(v) ≥ δ(s, v)。初始时 d(s) = 0 = δ(s, s)（权重非负），其余标号为 ∞，断言成立。一次松弛令 d(v) = d(u) + w(u, v)，由归纳假设对 u 成立，再用引理，得 d(v) ≥ δ(s, u) + w(u, v) ≥ δ(s, v)。所以标号只会下降，而且不会低于真实距离。"}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "The first mistake would have to be a vertex that is extracted too early."
              : "若有错，必出在第一个“过早取出”的点上。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose, for contradiction, that some vertex is put into{" "}
                <M>S</M> with a wrong label, and let <M>u</M> be the first such
                vertex. By step 1, <M>d</M>(<M>u</M>) &gt; δ(<M>s</M>, <M>u</M>
                ). Fix a shortest path <M>P</M> from <M>s</M> to <M>u</M>; it
                starts in <M>S</M> and ends outside it (before <M>u</M> is
                added). Let (<M>x</M>, <M>y</M>) be the first edge of <M>P</M>{" "}
                leaving <M>S</M>.
              </>
            ) : (
              <>
                假设某个顶点以错误的标号进入 <M>S</M>，设 <M>u</M>{" "}
                是第一个这样的顶点。由第一步，<M>d</M>(<M>u</M>) &gt; δ(<M>s</M>
                , <M>u</M>)。取一条从 <M>s</M> 到 <M>u</M> 的最短路径 <M>P</M>
                ：它始于 <M>S</M>，而在 <M>u</M> 加入之前终于 <M>S</M> 之外。设
                (<M>x</M>, <M>y</M>) 是 <M>P</M> 上第一条离开 <M>S</M> 的边。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                Since <M>x</M> ∈ <M>S</M> was correct when finalised and edge (
                <M>x</M>, <M>y</M>) was relaxed then, <M>d</M>(<M>y</M>) ≤ δ(
                <M>s</M>, <M>x</M>) + <M>w</M>(<M>x</M>, <M>y</M>) = δ(<M>s</M>,{" "}
                <M>y</M>), the last equality because a prefix of a shortest path
                is shortest. With step 1, <M>d</M>(<M>y</M>) = δ(<M>s</M>,{" "}
                <M>y</M>).
              </>
            ) : (
              <>
                <M>x</M> ∈ <M>S</M> 在确定时标号正确，且当时已松弛过边 (<M>x</M>
                , <M>y</M>)，故 <M>d</M>(<M>y</M>) ≤ δ(<M>s</M>, <M>x</M>) +{" "}
                <M>w</M>(<M>x</M>, <M>y</M>) = δ(<M>s</M>, <M>y</M>
                )；最后一个等号是因为最短路径的前缀仍是最短路径。结合第一步，得{" "}
                <M>d</M>(<M>y</M>) = δ(<M>s</M>, <M>y</M>)。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Nonnegativity closes the contradiction."
              : "非负性在此处合上矛盾。"
          }
        >
          <p>
            {en ? (
              <>
                The vertex <M>y</M> lies on <M>P</M> before or at <M>u</M>, and
                the rest of the path has nonnegative weight, so δ(<M>s</M>,{" "}
                <M>y</M>) ≤ δ(<M>s</M>, <M>u</M>). Both <M>u</M> and <M>y</M>{" "}
                are outside <M>S</M>, and <M>u</M> was chosen with the smallest
                label, so
              </>
            ) : (
              <>
                顶点 <M>y</M> 位于 <M>P</M> 上 <M>u</M> 之前（或就是 <M>u</M>
                ），其后的路段权重非负，所以 δ(<M>s</M>, <M>y</M>) ≤ δ(<M>s</M>,{" "}
                <M>u</M>)。<M>u</M> 和 <M>y</M> 都在 <M>S</M> 之外，而 <M>u</M>{" "}
                是标号最小者，于是
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`d(u) \;\le\; d(y) \;=\; \delta(s,y) \;\le\; \delta(s,u) \;<\; d(u),`}
          />
          <p>
            {en
              ? "a contradiction. Hence every finalised label is exact. Since labels only decrease and the vertex has left the queue, it is never touched again. Unreachable vertices keep the label ∞ = δ(s, v)."
              : "矛盾。因此每个已确定的标号都是精确的；标号只降不升，且该点已离开队列，不会再被修改。不可达的顶点保持 ∞ = δ(s, v)。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en ? "Where negative edges break it." : "负权边在哪里破坏论证。"
          }
        >
          <p>
            {en
              ? "Step 3 is the only place that uses w ≥ 0. Take edges s → a of weight 2, s → b of weight 3, and b → a of weight −2. Dijkstra finalises a with label 2, but the route through b has length 1. The fire-spreading picture fails because b, which burns later, still reaches a earlier."
              : "只有第三步用到了 w ≥ 0。取边 s → a 权重 2，s → b 权重 3，b → a 权重 −2。Dijkstra 先以标号 2 确定 a，可经 b 的路线长度只有 1。火的比喻在这里失效：较晚着火的 b 反而更早到达 a。"}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "Running time and the sorting barrier."
              : "运行时间与“排序瓶颈”。"
          }
        >
          <p>
            {en
              ? "The algorithm performs n extract-min operations and at most m decrease-key operations. In a Fibonacci heap the first costs O(log n) amortised and the second O(1) amortised, which gives O(m + n log n). This is a real barrier for the method, not only for its analysis: Dijkstra outputs the vertices in order of distance, and a star with edge weights x₁, …, xₙ turns that output into a sorted list of the xᵢ. Any algorithm that must output that order, in a comparison-and-addition model, therefore needs Ω(n log n) operations."
              : "算法做 n 次取最小和至多 m 次减键。Fibonacci 堆里前者摊还 O(log n)，后者摊还 O(1)，总计 O(m + n log n)。这对方法本身是一道真正的壁垒，而不只是分析的局限：Dijkstra 按距离顺序输出顶点，而权重为 x₁, …, xₙ 的星形图会把这个输出变成对 xᵢ 的排序。凡是必须输出这一顺序的算法，在只能比较、做加法的模型里都需要 Ω(n log n) 次运算。"}
          </p>
        </Step>
        <Step
          n={en ? "6" : "六"}
          idea={
            en
              ? "Bellman–Ford: shortest paths have at most n − 1 edges."
              : "Bellman–Ford：最短路至多 n − 1 条边。"
          }
        >
          <p>
            {en
              ? "By induction on i, after i rounds of relaxing all edges, d(v) is at most the weight of every path from s to v with at most i edges. If no negative cycle is reachable, some shortest path to each vertex is simple and so has at most n − 1 edges; thus n − 1 rounds suffice. If the n-th round still improves a label, a negative cycle is reachable."
              : "对 i 归纳：把所有边松弛 i 轮后，d(v) 不超过任何一条至多 i 条边的 s 到 v 路径的权重。若不可达负环，到每个顶点都有一条最短路是简单路径，至多 n − 1 条边，所以 n − 1 轮足够；若第 n 轮仍能改进某个标号，则存在可达的负环。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "Duan, Mao, Mao, Shu and Yin (2025) solve single-source shortest paths on directed real-weighted graphs in O(m log^{2/3} n), faster than Dijkstra on sparse graphs in the comparison-addition model. Is a linear-time algorithm possible? For undirected graphs with integer weights Thorup (1999) already achieves O(m); for real weights nothing linear is known."
            : "Duan、Mao、Mao、Shu 与 Yin（2025）在实数权重的有向图上，把单源最短路做到 O(m log^{2/3} n)，在比较—加法模型中对稀疏图快于 Dijkstra。线性时间能否做到？无向整数权重图上 Thorup（1999）早已做到 O(m)，实数权重则没有线性算法。"}
        </li>
        <li>
          {en
            ? "With negative weights, Bernstein, Nanongkai and Wulff-Nilsen (2022) reach near-linear time, but the running time depends on the magnitude of the integer weights and the algorithm is randomised. Strongly polynomial algorithms, whose time depends only on n and m, are still far from near-linear: Fineman (2024) improved the 1950s O(nm) bound to about Õ(mn^{8/9}), and later work lowered the exponent further."
            : "有负权时，Bernstein、Nanongkai 与 Wulff-Nilsen（2022）达到近线性时间，但运行时间依赖整数权重的大小，而且是随机算法。只依赖 n 和 m 的强多项式算法离近线性仍有距离：Fineman（2024）把上世纪 50 年代的 O(nm) 改进到约 Õ(mn^{8/9})，其后的工作又进一步降低了指数。"}
        </li>
        <li>
          {en
            ? "All-pairs shortest paths: can it be solved in time n^{3−ε} for some ε > 0? The best known algorithm, due to Williams (2014), saves only a factor of 2^{Ω(√log n)}. The APSP conjecture asserts no truly subcubic algorithm exists, and Vassilevska Williams and Williams showed APSP is subcubically equivalent to several other problems, such as finding a negative triangle."
            : "全源最短路：能否在 n^{3−ε} 时间内求解（某个 ε > 0）？目前最好的算法由 Williams（2014）给出，只省去 2^{Ω(√log n)} 倍。APSP 猜想断言不存在真正亚立方的算法；Vassilevska Williams 与 Williams 证明 APSP 与寻找负三角形等若干问题在亚立方意义下等价。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
