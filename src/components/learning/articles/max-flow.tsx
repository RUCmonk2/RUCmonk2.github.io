"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";
import { TcsFlowLesson } from "../tcs-flow-lesson";

// A six-node network run through Edmonds–Karp (BFS augmenting paths) at module load.
const names = ["s", "a", "b", "c", "d", "t"];
const pos: [number, number][] = [
  [45, 140],
  [190, 55],
  [190, 225],
  [340, 225],
  [340, 55],
  [490, 140],
];
// [from, to, capacity, label x, label y]
const arcs: [number, number, number, number, number][] = [
  [0, 1, 3, 103, 86],
  [0, 2, 3, 103, 208],
  [1, 3, 2, 246, 160],
  [1, 4, 2, 302, 43],
  [2, 3, 2, 265, 248],
  [3, 5, 2, 458, 200],
  [4, 5, 3, 430, 84],
];
const N = names.length;
const cap = Array.from({ length: N }, () => Array<number>(N).fill(0));
for (const [u, v, c] of arcs) cap[u][v] = c;
const flow = Array.from({ length: N }, () => Array<number>(N).fill(0));
const residual = (u: number, v: number) => cap[u][v] - flow[u][v] + flow[v][u];

function bfs() {
  const parent = Array<number>(N).fill(-1);
  parent[0] = 0;
  const queue = [0];
  while (queue.length > 0) {
    const u = queue.shift() as number;
    for (let v = 0; v < N; v++)
      if (parent[v] < 0 && residual(u, v) > 0) {
        parent[v] = u;
        queue.push(v);
      }
  }
  return parent;
}

type Augment = {
  path: number[];
  amount: number;
  undo: [number, number] | null;
};
const augments: Augment[] = [];
for (let parent = bfs(); parent[N - 1] >= 0; parent = bfs()) {
  const path = [N - 1];
  while (path[0] !== 0) path.unshift(parent[path[0]]);
  let amount = Infinity;
  for (let i = 0; i + 1 < path.length; i++)
    amount = Math.min(amount, residual(path[i], path[i + 1]));
  let undo: [number, number] | null = null;
  for (let i = 0; i + 1 < path.length; i++) {
    const [u, v] = [path[i], path[i + 1]];
    const back = Math.min(amount, flow[v][u]);
    if (back > 0) undo = [v, u];
    flow[v][u] -= back;
    flow[u][v] += amount - back;
  }
  augments.push({ path, amount, undo });
}
const value = augments.reduce((s, a) => s + a.amount, 0);
// The source side of the minimum cut: vertices reachable from s in the final residual network.
const sourceSide = bfs().map((p) => p >= 0);
const cutArcs = arcs.filter(([u, v]) => sourceSide[u] && !sourceSide[v]);
const cutCapacity = cutArcs.reduce((s, [, , c]) => s + c, 0);
const undone = augments.find((a) => a.undo);
const undoText = undone?.undo
  ? `${names[undone.undo[0]]}→${names[undone.undo[1]]}`
  : "";
const arcName = ([u, v]: [number, number, ...number[]]) =>
  `${names[u]}→${names[v]}`;

function FlowFigure({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 540 360"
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
          ? "A maximum flow, its augmenting paths and a matching minimum cut"
          : "一个最大流、它的增广路径与等值的最小割"
      }
    >
      <defs>
        <marker
          id="tcs-maxflow-tip"
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 0 8 4 0 8Z" fill="var(--r-text)" />
        </marker>
      </defs>
      <path
        d="M265 12 L265 100 L400 128 L400 262"
        fill="none"
        stroke="var(--r-gold)"
        strokeWidth={2}
        strokeDasharray="6 5"
      />
      {arcs.map(([u, v, c, lx, ly], i) => {
        const [x1, y1] = pos[u];
        const [x2, y2] = pos[v];
        const d = Math.hypot(x2 - x1, y2 - y1);
        const [dx, dy] = [(x2 - x1) / d, (y2 - y1) / d];
        const saturated = flow[u][v] === c;
        return (
          <g key={i}>
            <line
              x1={x1 + dx * 19}
              y1={y1 + dy * 19}
              x2={x2 - dx * 21}
              y2={y2 - dy * 21}
              stroke={saturated ? "var(--r-text)" : "var(--r-muted)"}
              strokeWidth={saturated ? 2.2 : 1.4}
              markerEnd="url(#tcs-maxflow-tip)"
            />
            <text
              x={lx}
              y={ly}
              fontSize={14}
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {`${flow[u][v]}/${c}`}
            </text>
          </g>
        );
      })}
      {pos.map(([x, y], i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={y}
            r={17}
            fill={sourceSide[i] ? "var(--r-gold)" : "var(--r-paper)"}
            fillOpacity={sourceSide[i] ? 0.25 : 1}
            stroke="var(--r-text)"
            strokeWidth={1.4}
          />
          <text
            x={x}
            y={y + 5}
            fontSize={16}
            fontStyle="italic"
            textAnchor="middle"
            fill="var(--r-text)"
          >
            {names[i]}
          </text>
        </g>
      ))}
      {augments.map((a, i) => (
        <text
          key={i}
          x={30}
          y={292 + i * 22}
          fontSize={14}
          fill="var(--r-text)"
        >
          {`${i + 1}.  ${a.path.map((v) => names[v]).join(" → ")}   +${a.amount}`}
          {a.undo && (
            <tspan fill="var(--r-muted)">
              {en
                ? `   (uses ${names[a.undo[1]]}→${names[a.undo[0]]}: undoes ${names[a.undo[0]]}→${names[a.undo[1]]})`
                : `   （走 ${names[a.undo[1]]}→${names[a.undo[0]]}：撤回 ${names[a.undo[0]]}→${names[a.undo[1]]}）`}
            </tspan>
          )}
        </text>
      ))}
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 算法与组合优化", "Classic problem · Algorithms"],
  meta: [
    "约 25 分钟 · 前置：有向图、广度优先搜索",
    "About 25 min · Needs: directed graphs, breadth-first search",
  ],
  neighbours: [
    "residual-network",
    "graph-streams",
    "vertex-cover",
    "algorithms",
  ],
  history: [
    [
      "1956",
      "Ford 与 Fulkerson 证明最大流最小割定理；Elias、Feinstein 与 Shannon 同年独立得到。",
      "Ford and Fulkerson prove the max-flow min-cut theorem; Elias, Feinstein and Shannon find it independently the same year.",
    ],
    [
      "1970",
      "Dinitz 提出分层网络上的阻塞流算法，时间 O(V²E)。",
      "Dinitz introduces blocking flows in layered networks, O(V²E) time.",
    ],
    [
      "1972",
      "Edmonds 与 Karp 证明：总沿最短增广路径推进，时间为 O(VE²)，与容量大小无关。",
      "Edmonds and Karp show that shortest augmenting paths give O(VE²) time, independent of the capacities.",
    ],
    [
      "1988",
      "Goldberg 与 Tarjan 发表推送–重标号方法。",
      "Goldberg and Tarjan publish the push–relabel method.",
    ],
    [
      "2013",
      "Orlin 给出 O(VE) 时间的最大流算法。",
      "Orlin gives an O(VE)-time maximum-flow algorithm.",
    ],
    [
      "2022",
      "Chen、Kyng、Liu、Peng、Probst Gutenberg 与 Sachdeva 得到几乎线性时间 m^{1+o(1)} 的最大流算法。",
      "Chen, Kyng, Liu, Peng, Probst Gutenberg and Sachdeva obtain maximum flow in almost-linear time m^{1+o(1)}.",
    ],
  ],
  papers: [
    [
      "1956",
      "L. R. Ford, D. R. Fulkerson. Maximal flow through a network. Canadian Journal of Mathematics, 1956.",
    ],
    [
      "1972",
      "J. Edmonds, R. M. Karp. Theoretical improvements in algorithmic efficiency for network flow problems. Journal of the ACM, 1972.",
    ],
    [
      "1988",
      "A. V. Goldberg, R. E. Tarjan. A new approach to the maximum-flow problem. Journal of the ACM, 1988.",
    ],
    [
      "2022",
      "L. Chen, R. Kyng, Y. P. Liu, R. Peng, M. Probst Gutenberg, S. Sachdeva. Maximum flow and minimum-cost flow in almost-linear time. FOCS, 2022.",
    ],
  ],
  body: (en) => ({
    lede: en
      ? "You have pushed as much water as you can from s to t. How do you convince someone else, at a glance, that no more is possible?"
      : "你已经从 s 向 t 送出了尽可能多的水。怎样让别人一眼看出，再也送不出更多？",
    intuition: (
      <>
        <h2>
          {en ? "Pipes, and a cut through them" : "水管，以及切断它们的一刀"}
        </h2>
        <p>
          {en ? (
            <>
              Think of a directed network of pipes. Each pipe has a capacity;
              water enters at the source <M>s</M> and leaves at the sink{" "}
              <M>t</M>, and at every other junction what flows in must flow out.
              A <b>flow</b> is such an assignment, and its value is the net
              amount leaving <M>s</M>.
            </>
          ) : (
            <>
              想象一张有向的水管网。每根管子有容量；水从源点 <M>s</M>{" "}
              流入、从汇点 <M>t</M>{" "}
              流出，其余每个接头流入多少就得流出多少。这样的分配叫做<b>流</b>
              ，它的值是从 <M>s</M> 净流出的量。
            </>
          )}
        </p>
        <p>
          {en
            ? "Now draw a line that puts s on one side and t on the other. Every drop must cross it, so the total capacity of pipes crossing forwards is a ceiling on any flow. If you can exhibit a flow and a cut with the same number, both are optimal, and the cut is a certificate anyone can check by adding a few numbers."
            : "再画一条线，把 s 和 t 分在两边。每一滴水都必须越过它，所以从 s 一侧指向 t 一侧的管子容量之和，是任何流的上限。只要能拿出一个流和一个数值相同的割，两者就都是最优的；这个割就是一张谁都能核对的证书，只需做几次加法。"}
        </p>
        <p>
          {en
            ? "The surprise is that such a matching pair always exists. Finding it is a matter of greedily pushing flow along paths, provided you also allow yourself to take back flow pushed earlier."
            : "令人惊讶的是，这样相等的一对总是存在。要找到它，只需沿路径贪心地推送流量，前提是允许自己撤回先前推过的流量。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Push, and sometimes take back" : "推送，有时还要撤回"}</h2>
        <p>
          {en
            ? "First a small network: send flow along two paths and compare the total with the cut around s."
            : "先看一个小网络：沿两条路径送流，再和围住 s 的割比一比。"}
        </p>
        <TcsFlowLesson en={en} />
        <p>
          {en ? (
            <>
              Below, the same idea on six nodes, computed by always choosing a
              shortest path with spare capacity. The first path uses the
              diagonal a→c. Later, b&apos;s water can only reach t by pushing
              back along that diagonal, which undoes {undoText} and reroutes
              a&apos;s water through d. Final value: {value}. The shaded nodes
              are those still reachable from s by spare capacity; the{" "}
              {cutArcs.length} arcs leaving them (
              {cutArcs.map(arcName).join(", ")}) are full and have total
              capacity {cutCapacity}.
            </>
          ) : (
            <>
              下面是六个点的例子，每次都选一条仍有余量的最短路径。第一条路径用了对角线
              a→c。之后 b 的水只能逆着这条对角线走，相当于撤回 {undoText}{" "}
              上的一部分流量，把 a 的水改道经 d 送出。最终流值为 {value}
              。着色的点是沿余量仍能从 s 到达的点；从它们出去的 {
                cutArcs.length
              }{" "}
              条边（{cutArcs.map(arcName).join("、")}
              ）全部占满，容量合计 {cutCapacity}。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Labels read flow/capacity after Edmonds–Karp. The dashed gold line is the minimum cut: value ${value} = capacity ${cutCapacity}.`
              : `Edmonds–Karp 结束后的流量/容量。金色虚线是最小割：流值 ${value} = 割容量 ${cutCapacity}。`
          }
        >
          <FlowFigure en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Flows, cuts and the duality" : "流、割与对偶"}</h2>
        <p>
          {en ? (
            <>
              A network is a directed graph <M>G</M> = (<M>V</M>, <M>E</M>) with
              capacities <M>c</M>(<M>e</M>) ≥ 0 and two vertices <M>s</M> ≠{" "}
              <M>t</M>. A flow assigns 0 ≤ <M>f</M>(<M>e</M>) ≤ <M>c</M>(
              <M>e</M>) so that inflow equals outflow at every vertex other than{" "}
              <M>s</M>, <M>t</M>; its value |<M>f</M>| is the net outflow of{" "}
              <M>s</M>. An <M>s</M>-<M>t</M> cut is a set <M>S</M> with <M>s</M>{" "}
              ∈ <M>S</M>, <M>t</M> ∉ <M>S</M>; its capacity <M>c</M>(<M>S</M>)
              sums <M>c</M>(<M>u</M>, <M>v</M>) over arcs with <M>u</M> ∈{" "}
              <M>S</M>, <M>v</M> ∉ <M>S</M>.
            </>
          ) : (
            <>
              网络是一个有向图 <M>G</M> = (<M>V</M>, <M>E</M>)，带容量 <M>c</M>(
              <M>e</M>) ≥ 0 与两个不同的点 <M>s</M>、<M>t</M>
              。流给每条边赋值 0 ≤ <M>f</M>(<M>e</M>) ≤ <M>c</M>(<M>e</M>)，使除{" "}
              <M>s</M>、<M>t</M> 外每个点流入等于流出；流值 |<M>f</M>| 是{" "}
              <M>s</M> 的净流出量。<M>s</M>-<M>t</M> 割是满足 <M>s</M> ∈{" "}
              <M>S</M>、<M>t</M> ∉ <M>S</M> 的点集 <M>S</M>，其容量 <M>c</M>(
              <M>S</M>) 是所有 <M>u</M> ∈ <M>S</M>、<M>v</M> ∉ <M>S</M> 的边 (
              <M>u</M>, <M>v</M>) 的容量之和。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · max-flow min-cut (Ford–Fulkerson 1956)"
              : "定理 · 最大流最小割（Ford–Fulkerson 1956）"
          }
        >
          <MathFormula
            value={String.raw`\max_{f\ \text{flow}} |f| \;=\; \min_{S\ \text{cut}} c(S).`}
          />
          <p>
            {en
              ? "Moreover, if all capacities are integers, some maximum flow is integral."
              : "并且，若所有容量都是整数，则存在取整数值的最大流。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={
            en ? "Theorem · Edmonds–Karp 1972" : "定理 · Edmonds–Karp 1972"
          }
        >
          <p>
            {en
              ? "If every augmenting path is a shortest path in the residual network, the algorithm stops after O(VE) augmentations, so it runs in O(VE²) time for any real capacities."
              : "若每次都沿残量网络中的最短路径增广，则至多 O(VE) 次增广后停止，总时间 O(VE²)，对任意实数容量都成立。"}
          </p>
        </Box>
        <p>
          {en
            ? "Integrality is what turns flow into a combinatorial tool. In a bipartite graph, unit capacities from s to the left side and from the right side to t make maximum flow equal maximum matching and minimum cut equal minimum vertex cover: this is König's theorem."
            : "整数性让流成为组合工具。在二部图里，从 s 连向左部、从右部连向 t，容量都取 1，则最大流就是最大匹配，最小割就是最小顶点覆盖，这正是 König 定理。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "From weak duality to equality" : "从弱对偶到等式"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en ? "Every flow is at most every cut." : "任何流都不超过任何割。"
          }
          open
        >
          <p>
            {en
              ? "Sum the conservation equations over all vertices of S. Arcs with both ends in S cancel, and the source contributes |f|, so"
              : "把 S 中各点的守恒式相加。两端都在 S 内的边互相抵消，源点贡献 |f|，于是"}
          </p>
          <MathFormula
            value={String.raw`|f| = \sum_{u\in S,\,v\notin S} f(u,v) \;-\; \sum_{v\notin S,\,u\in S} f(v,u) \;\le\; c(S).`}
          />
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "The residual network records what can still change."
              : "残量网络记录还能怎样改动。"
          }
        >
          <p>
            {en ? (
              <>
                For each arc (<M>u</M>, <M>v</M>) put a forward residual arc of
                capacity <M>c</M>(<M>u</M>, <M>v</M>) − <M>f</M>(<M>u</M>,{" "}
                <M>v</M>) and a backward arc (<M>v</M>, <M>u</M>) of capacity{" "}
                <M>f</M>(<M>u</M>, <M>v</M>). Pushing δ along an <M>s</M>→
                <M>t</M> path of positive residual capacity, increasing forward
                arcs and decreasing the arcs a backward step cancels, keeps
                conservation and raises |<M>f</M>| by δ.
              </>
            ) : (
              <>
                对每条边 (<M>u</M>, <M>v</M>)，放一条容量为 <M>c</M>(<M>u</M>,{" "}
                <M>v</M>) − <M>f</M>(<M>u</M>, <M>v</M>)
                的正向残量边，和一条容量为 <M>f</M>(<M>u</M>, <M>v</M>) 的反向边
                (<M>v</M>, <M>u</M>
                )。沿一条残量为正的 <M>s</M>→<M>t</M> 路径推送
                δ：正向边加流，反向步骤则从原边上减流。守恒仍然成立，而 |
                <M>f</M>| 增加 δ。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "No augmenting path means a tight cut."
              : "没有增广路径，就有一个取等的割。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose no augmenting path exists, and let <M>S</M> be the
                vertices reachable from <M>s</M> in the residual network; then{" "}
                <M>t</M> ∉ <M>S</M>. Any arc leaving <M>S</M> has no forward
                residual, so it is saturated; any arc entering <M>S</M> has no
                backward residual, so it carries 0. Both sums in Step 1 are then
                exact and |<M>f</M>| = <M>c</M>(<M>S</M>). With Step 1 this
                proves the theorem, provided the process stops. With integer
                capacities each augmentation adds at least 1, so it stops at an
                integral flow: that is the integrality claim.
              </>
            ) : (
              <>
                设已没有增广路径，令 <M>S</M> 为残量网络中从 <M>s</M>{" "}
                可达的点，则 <M>t</M> ∉ <M>S</M>。离开 <M>S</M>{" "}
                的边没有正向残量，所以已占满；进入 <M>S</M>{" "}
                的边没有反向残量，所以流量为 0。第一步中的不等式于是取等，|
                <M>f</M>| = <M>c</M>(<M>S</M>
                )。结合第一步，只要过程会停止，定理就成立。容量为整数时每次增广至少加
                1，必在整数流处停下，这就是整数性。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Shortest paths bound the number of rounds."
              : "最短路径限制了轮数。"
          }
        >
          <p>
            {en ? (
              <>
                With arbitrary path choices and irrational capacities the method
                may run forever, even converging to a non-maximum value. Edmonds
                and Karp choose a shortest path by BFS. One shows by induction
                that the residual distance <M>d</M>(<M>v</M>) from <M>s</M>{" "}
                never decreases (we omit this routine step). Call an arc
                critical when it attains the bottleneck; it then leaves the
                residual network, with <M>d</M>(<M>v</M>) = <M>d</M>(<M>u</M>) +
                1. Before it can be critical again, (<M>v</M>, <M>u</M>) must
                lie on a shortest path, so <M>d</M>(<M>u</M>) grows by at least
                2. Distances stay below |<M>V</M>|, so each of the at most 2|
                <M>E</M>| residual arcs is critical O(|<M>V</M>|) times, giving
                O(<M>VE</M>) augmentations of O(<M>E</M>) each.
              </>
            ) : (
              <>
                若随意选路径且容量是无理数，算法可能永不停止，甚至收敛到一个非最大的值。Edmonds
                与 Karp 用 BFS 选最短路径。可以归纳证明：残量网络中从 <M>s</M>{" "}
                出发的距离 <M>d</M>(<M>v</M>)
                从不减小（这一常规步骤此处略去）。若一条边在某次增广中达到瓶颈，就称它为关键边；它随即从残量网络中消失，且{" "}
                <M>d</M>(<M>v</M>) = <M>d</M>(<M>u</M>) +
                1。它要再次成为关键边，(<M>v</M>, <M>u</M>)
                必须先出现在某条最短路径上，于是 <M>d</M>(<M>u</M>) 至少增加
                2。距离不超过 |<M>V</M>|，所以至多 2|<M>E</M>|
                条残量边各自只能成为关键边 O(|<M>V</M>|) 次，共 O(<M>VE</M>)
                次增广，每次 O(<M>E</M>)。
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
            ? "Can exact maximum flow on directed graphs be computed in O(m · polylog m) time, removing the m^{o(1)} factor?"
            : "有向图上的精确最大流，能否在 O(m · polylog m) 时间内求出，去掉 m^{o(1)} 因子？"}
        </li>
        <li>
          {en
            ? "Is there a purely combinatorial algorithm, built from augmenting paths or push–relabel without continuous optimization, that runs in almost-linear time on sparse graphs?"
            : "能否不借助连续优化，只用增广路径或推送–重标号这类组合手段，在稀疏图上达到几乎线性时间？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
