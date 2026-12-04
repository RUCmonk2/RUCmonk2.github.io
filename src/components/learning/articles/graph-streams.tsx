"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// Signed incidence vectors: edge {u, w} with u < w gets +1 at u and −1 at w.
// Summing over a vertex set S cancels every edge inside S. Computed, not drawn by hand.
const pos: [number, number][] = [
  [70, 50],
  [40, 140],
  [150, 110],
  [330, 60],
  [300, 150],
  [430, 120],
];
const edges: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 3],
  [1, 4],
  [3, 4],
  [3, 5],
  [4, 5],
];
const S = new Set([3, 4, 5]);
const summed = edges.map(([u, w]) => (S.has(u) ? 1 : 0) - (S.has(w) ? 1 : 0));
const crossing = summed.filter((v) => v !== 0).length;
const colX = 22;

function SketchFigure({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 540 300"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
      role="img"
      aria-label={
        en
          ? "Signed incidence vectors cancel inside a vertex set"
          : "带符号关联向量在点集内部相互抵消"
      }
    >
      <ellipse
        cx={365}
        cy={108}
        rx={110}
        ry={72}
        fill="var(--r-gold)"
        fillOpacity={0.12}
        stroke="var(--r-gold)"
        strokeDasharray="5 4"
      />
      <text
        x={470}
        y={48}
        fontSize={15}
        fill="var(--r-gold)"
        fontFamily="var(--c-serif)"
      >
        S
      </text>
      {edges.map(([u, w], k) => (
        <line
          key={k}
          x1={pos[u][0]}
          y1={pos[u][1]}
          x2={pos[w][0]}
          y2={pos[w][1]}
          stroke={summed[k] !== 0 ? "var(--r-accent)" : "var(--r-line)"}
          strokeWidth={summed[k] !== 0 ? 2.5 : 1.5}
        />
      ))}
      {pos.map(([x, y], v) => (
        <g key={v}>
          <circle
            cx={x}
            cy={y}
            r={14}
            fill="var(--r-paper)"
            stroke="var(--r-text)"
          />
          <text
            x={x}
            y={y + 5}
            fontSize={14}
            textAnchor="middle"
            fill="var(--r-text)"
            fontFamily="var(--c-serif)"
          >
            {v}
          </text>
        </g>
      ))}
      <text x={colX} y={212} fontSize={13} fill="var(--r-muted)">
        {en ? "edge" : "边"}
      </text>
      <text x={colX} y={250} fontSize={13} fill="var(--r-muted)">
        {en ? "sum" : "求和"}
      </text>
      {edges.map(([u, w], k) => (
        <g key={k}>
          <text
            x={colX + 70 + k * 55}
            y={212}
            fontSize={14}
            textAnchor="middle"
            fill="var(--r-text)"
          >
            {`${u}–${w}`}
          </text>
          <rect
            x={colX + 70 + k * 55 - 20}
            y={226}
            width={40}
            height={32}
            fill="var(--r-paper)"
            stroke={summed[k] !== 0 ? "var(--r-accent)" : "var(--r-line)"}
            strokeWidth={summed[k] !== 0 ? 2 : 1}
          />
          <text
            x={colX + 70 + k * 55}
            y={248}
            fontSize={15}
            textAnchor="middle"
            fill={summed[k] !== 0 ? "var(--r-accent)" : "var(--r-muted)"}
          >
            {summed[k] > 0 ? "+1" : summed[k] < 0 ? "−1" : "0"}
          </text>
        </g>
      ))}
      <text x={colX} y={288} fontSize={13} fill="var(--r-muted)">
        {en
          ? `${crossing} nonzero entries = the ${crossing} edges leaving S`
          : `${crossing} 个非零坐标 = 离开 S 的 ${crossing} 条边`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: [
    "研究主线 · 数据流与受限模型",
    "Research line · Streaming & resource models",
  ],
  meta: [
    "约 25 分钟 · 前置：图的连通性、并查集、线性代数基础",
    "About 25 min · Needs: graph connectivity, union–find, basic linear algebra",
  ],
  neighbours: ["index", "mst", "max-flow", "models"],
  history: [
    [
      "1996",
      "Alon、Matias 与 Szegedy 奠定流算法的理论框架。",
      "Alon, Matias and Szegedy lay the theoretical foundations of streaming algorithms.",
    ],
    [
      "2004",
      "Feigenbaum、Kannan、McGregor、Suri 与 Zhang 提出半流模型：允许 O(n · polylog n) 空间。",
      "Feigenbaum, Kannan, McGregor, Suri and Zhang propose the semi-streaming model with O(n · polylog n) space.",
    ],
    [
      "2012",
      "Ahn、Guha 与 McGregor 用线性 sketch 在允许删边的动态流中求生成森林。",
      "Ahn, Guha and McGregor find spanning forests in dynamic streams with deletions using linear sketches.",
    ],
    [
      "2013",
      "Kapralov 证明单遍半流算法无法把最大匹配近似到 1 − 1/e 以上。",
      "Kapralov proves that no one-pass semi-streaming algorithm approximates maximum matching better than 1 − 1/e.",
    ],
    [
      "2019",
      "Nelson 与 Yu 证明 Ω(n log³ n) 比特的下界，说明 AGM sketch 的空间已是最优。",
      "Nelson and Yu prove an Ω(n log³ n)-bit lower bound, showing the AGM sketch is space-optimal.",
    ],
    [
      "2021",
      "Kapralov 把单遍匹配的不可近似界改进到 1/(1 + ln 2) ≈ 0.59。",
      "Kapralov improves the one-pass matching inapproximability to 1/(1 + ln 2) ≈ 0.59.",
    ],
  ],
  papers: [
    [
      "2005",
      "J. Feigenbaum, S. Kannan, A. McGregor, S. Suri, J. Zhang. On graph problems in a semi-streaming model. Theoretical Computer Science 348(2–3), 2005.",
    ],
    [
      "2012",
      "K. J. Ahn, S. Guha, A. McGregor. Analyzing graph structure via linear measurements. SODA, 2012.",
    ],
    [
      "2014",
      "A. McGregor. Graph stream algorithms: a survey. SIGMOD Record 43(1), 2014.",
    ],
    [
      "2019",
      "J. Nelson, H. Yu. Optimal lower bounds for distributed and streaming spanning forest computation. SODA, 2019.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        The edges of a graph on <M>n</M> vertices fly past once, possibly with
        some later deleted. With memory far smaller than the number of edges,
        can we still tell whether the graph is connected?
      </>
    ) : (
      <>
        一张 <M>n</M>{" "}
        个点的图，边只从眼前流过一次，其中有些还会在后面被删掉。内存远小于边数时，还能判断它是否连通吗？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en ? "Remember the vertices, not the edges" : "记住点，而不是边"}
        </h2>
        <p>
          {en ? (
            <>
              A graph may have about <M>n</M>
              <sup>2</sup>/2 edges, but <M>n</M> vertices fit easily. The{" "}
              <b>semi-streaming model</b> allows O(<M>n</M> · polylog <M>n</M>)
              bits: enough for a spanning forest, too little for the graph. If
              edges only arrive, union–find already works: keep an edge exactly
              when it joins two components.
            </>
          ) : (
            <>
              一张图可能有约 <M>n</M>
              <sup>2</sup>/2 条边，但 <M>n</M> 个点很容易记下。
              <b>半流模型</b>允许 O(<M>n</M> · polylog <M>n</M>){" "}
              比特的内存：够存一片生成森林，不够存整张图。如果边只增不删，并查集就够了：一条边连接了两个不同分量时才保留它。
            </>
          )}
        </p>
        <p>
          {en
            ? "Deletions break this. The edge you kept may be deleted later, and the replacement you threw away is gone. The fix is surprising: store, for each vertex, a tiny random linear summary of its incident edges. Linear summaries can be added, and when we add them over a group of vertices, edges inside the group cancel. What survives is precisely the edges leaving the group, the ones Borůvka's algorithm needs."
            : "删边打破了这一点：保留的边后来可能被删，而当初丢掉的备用边已经找不回来。解决办法出人意料：给每个点存一份它所关联边的、很小的随机线性摘要。线性摘要可以相加；把一组点的摘要加起来，组内的边正好抵消，剩下的恰是离开这组点的边，这正是 Borůvka 算法需要的。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Watch the inside edges cancel" : "看组内的边怎样抵消"}</h2>
        <p>
          {en ? (
            <>
              Give vertex <M>v</M> a vector <M>a</M>
              <sub>v</sub> with one coordinate per possible edge. For an edge{" "}
              {"{u, w}"} with <M>u</M> &lt; <M>w</M>, put +1 in <M>a</M>
              <sub>u</sub> and −1 in <M>a</M>
              <sub>w</sub>; every other coordinate is 0. Deleting an edge just
              undoes these two updates.
            </>
          ) : (
            <>
              给每个点 <M>v</M> 一个向量 <M>a</M>
              <sub>v</sub>，每条可能的边占一个坐标。对边 {"{u, w}"}（<M>u</M>{" "}
              &lt; <M>w</M>），在 <M>a</M>
              <sub>u</sub> 里记 +1，在 <M>a</M>
              <sub>w</sub> 里记 −1，其余坐标为 0。删边只需把这两次更新撤销。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `S = {3, 4, 5}. Adding a₃ + a₄ + a₅, each edge inside S gets +1 from one end and −1 from the other. Only the ${crossing} crossing edges survive.`
              : `S = {3, 4, 5}。把 a₃ + a₄ + a₅ 相加，S 内部的每条边从一端得 +1、从另一端得 −1，相互抵消；只剩下 ${crossing} 条跨出 S 的边。`
          }
        >
          <SketchFigure en={en} />
        </Figure>
        <p>
          {en
            ? "Now replace each vector by a random linear sketch Ca_v of polylogarithmic size. Then C(a₃ + a₄ + a₅) = Ca₃ + Ca₄ + Ca₅ can be computed from the stored sketches alone, and a sketch built for ℓ₀-sampling returns one nonzero coordinate, that is, one edge leaving S."
            : "再把每个向量换成一个随机线性 sketch Ca_v，大小只有多项对数。于是 C(a₃ + a₄ + a₅) = Ca₃ + Ca₄ + Ca₅ 只用存下的 sketch 就能算出；为 ℓ₀ 采样设计的 sketch 会返回一个非零坐标，也就是一条离开 S 的边。"}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Two sides of connectivity" : "连通性的两面"}</h2>
        <p>
          {en ? (
            <>
              The vertex set is {"{1, …, n}"}. An <i>insertion-only</i> stream
              lists edges; a <i>dynamic</i> stream lists insertions and
              deletions, and the final graph <M>G</M> is what remains. The
              algorithm reads the stream once and reports whether <M>G</M> is
              connected (or outputs a spanning forest).
            </>
          ) : (
            <>
              点集为 {"{1, …, n}"}。<i>只插入</i>的数据流依次列出各条边；
              <i>动态</i>数据流同时包含插入与删除，最终图 <M>G</M>{" "}
              由剩下的边组成。算法只读一遍数据流，回答 <M>G</M>{" "}
              是否连通（或输出一片生成森林）。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={en ? "Theorem · a space lower bound" : "定理 · 空间下界"}
        >
          <MathFormula
            value={String.raw`\text{one pass, error } \varepsilon\le\tfrac12 \ \Longrightarrow\ \text{space} \ge \bigl(1-H_2(\varepsilon)\bigr)(n-2)\ \text{bits}`}
          />
          <p>
            {en
              ? "This holds already for insertion-only streams, where union–find matches it up to the O(log n) cost of storing a vertex name."
              : "这在只插入的数据流中就已成立；那里并查集的用量只比它多一个存点名所需的 O(log n) 因子。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Ahn–Guha–McGregor 2012"
              : "定理 · Ahn–Guha–McGregor 2012"
          }
        >
          <MathFormula
            value={String.raw`\text{dynamic stream, one pass:}\quad \text{spanning forest w.h.p. in } O(n\,\mathrm{polylog}\,n) \text{ bits}`}
          />
        </Box>
        <p>
          {en
            ? "A careful count gives O(n log³ n) bits, and Nelson and Yu showed that this is optimal for such sketches."
            : "仔细计算得到 O(n log³ n) 比特，Nelson 与 Yu 证明了这对此类 sketch 已是最优。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Why both theorems hold" : "两个定理为什么成立"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Lower bound: hide one bit of INDEX in a graph."
              : "下界：把 INDEX 的一位藏进图里。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Let <M>m</M> = <M>n</M> − 2 and take vertices <M>h</M>, <M>w</M>
                , <M>v</M>
                <sub>1</sub>, …, <M>v</M>
                <sub>m</sub>. Alice, holding <M>x</M> ∈ {"{0,1}"}
                <sup>m</sup>, streams the edges <M>h</M>
                <M>v</M>
                <sub>j</sub> for every <M>j</M> with <M>x</M>
                <sub>j</sub> = 1. Bob, holding <M>i</M>, streams <M>h</M>
                <M>w</M> and <M>w</M>
                <M>v</M>
                <sub>k</sub> for every <M>k</M> ≠ <M>i</M>. Every vertex except{" "}
                <M>v</M>
                <sub>i</sub> is now joined to <M>h</M>, and <M>v</M>
                <sub>i</sub> is joined to anything only through the edge{" "}
                <M>h</M>
                <M>v</M>
                <sub>i</sub>. So the graph is connected iff <M>x</M>
                <sub>i</sub> = 1, and by the INDEX bound the memory Alice hands
                over has at least (1 − <M>H</M>
                <sub>2</sub>(ε))<M>m</M> bits.
              </>
            ) : (
              <>
                令 <M>m</M> = <M>n</M> − 2，点为 <M>h</M>、<M>w</M>、<M>v</M>
                <sub>1</sub>, …, <M>v</M>
                <sub>m</sub>。Alice 持有 <M>x</M> ∈ {"{0,1}"}
                <sup>m</sup>，对每个 <M>x</M>
                <sub>j</sub> = 1 的 <M>j</M> 送入边 <M>h</M>
                <M>v</M>
                <sub>j</sub>。Bob 持有 <M>i</M>，送入边 <M>h</M>
                <M>w</M>，以及对每个 <M>k</M> ≠ <M>i</M> 的边 <M>w</M>
                <M>v</M>
                <sub>k</sub>。这样除 <M>v</M>
                <sub>i</sub> 外的点都与 <M>h</M> 相连，而 <M>v</M>
                <sub>i</sub> 只可能通过边 <M>h</M>
                <M>v</M>
                <sub>i</sub> 连进来。所以图连通当且仅当 <M>x</M>
                <sub>i</sub> = 1；由 INDEX 下界，Alice 交出的内存至少有 (1 −{" "}
                <M>H</M>
                <sub>2</sub>(ε))<M>m</M> 比特。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Cancellation: the sum over S is the cut."
              : "抵消：对 S 求和得到的就是割。"
          }
        >
          <p>
            {en
              ? "Fix an edge e = {u, w}, u < w. Its coordinate in Σ_{v∈S} a_v is [u ∈ S] − [w ∈ S]. This is 0 if both or neither endpoint lies in S, and ±1 otherwise. Hence"
              : "固定边 e = {u, w}，u < w。它在 Σ_{v∈S} a_v 中的坐标是 [u ∈ S] − [w ∈ S]：两端同在或同不在 S 中时为 0，否则为 ±1。因此"}
          </p>
          <MathFormula
            value={String.raw`\operatorname{supp}\Bigl(\sum_{v\in S} a_v\Bigr) = E(S,\ V\setminus S)`}
          />
          <p>
            {en
              ? "Deletions are just negative updates to the same coordinates, so this holds for the final graph."
              : "删边只是对同一坐标做相反的更新，所以对最终图同样成立。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Borůvka on sketches: O(log n) rounds."
              : "在 sketch 上跑 Borůvka：O(log n) 轮。"
          }
        >
          <p>
            {en
              ? "An ℓ₀-sampler is a random linear map whose image of a vector, of polylogarithmic size, yields some nonzero coordinate with probability at least a constant (boosted by repetition). During the stream, for each vertex keep L = O(log n) independent sketches, one per round. Afterwards, run Borůvka: in round r, each current component S adds up the round-r sketches of its vertices and samples an edge leaving S. Components with a leaving edge merge with at least one other, so the number of components that are not yet maximal at least halves each round; after ⌈log₂ n⌉ rounds the forest spans every connected component."
              : "ℓ₀ 采样器是一个随机线性映射，向量被映成多项对数大小的像后，可以以不小于常数的概率（重复几次即可放大）取出某个非零坐标。读数据流时，每个点为每一轮各存一份独立 sketch，共 L = O(log n) 份。读完后运行 Borůvka：第 r 轮里，每个当前分量 S 把其中各点第 r 轮的 sketch 相加，采样一条离开 S 的边。凡有出边的分量都会与至少一个别的分量合并，所以尚未达到极大的分量数每轮至少减半；⌈log₂n⌉ 轮后，森林张成每个连通分量。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Why fresh sketches each round."
              : "为什么每轮要用新的 sketch。"
          }
        >
          <p>
            {en
              ? "The components in round r depend on edges sampled earlier. Reusing a sketch would let its own randomness choose the sets it is queried on, which breaks its guarantee. Independent sketches per round avoid this adaptivity. The precise sampler size and failure probabilities, which give the O(n log³ n) total, are omitted here."
              : "第 r 轮的分量取决于前几轮采到的边。若重复使用同一份 sketch，它自己的随机性就会影响被查询的集合，保证随之失效。每轮使用独立的 sketch 就避开了这种自适应。采样器的具体大小与失败概率（由此得到总量 O(n log³ n)）此处从略。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "One pass, semi-streaming, edges arriving in adversarial order: can any algorithm approximate maximum matching better than greedy's 1/2? The best impossibility result is 1/(1 + ln 2) ≈ 0.59."
            : "单遍、半流、边按对手顺序到达：能否有算法把最大匹配近似得比贪心的 1/2 更好？目前最强的不可能结果是 1/(1 + ln 2) ≈ 0.59。"}
        </li>
        <li>
          {en
            ? "How many passes does a semi-streaming algorithm need to find an exact maximum matching in a bipartite graph? Upper and lower bounds remain far apart."
            : "半流算法要扫描多少遍，才能在二部图中找到精确的最大匹配？已知上下界仍相差很远。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
