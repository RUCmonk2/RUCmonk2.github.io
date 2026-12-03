"use client";

import { useState } from "react";

import { MathFormula } from "@/components/math-lab/galois-shared";

const points = {
  A: [74, 136],
  B: [222, 63],
  C: [371, 136],
  D: [222, 211],
} as const;
type Vertex = keyof typeof points;
const edges: {
  id: string;
  from: Vertex;
  to: Vertex;
  w: number;
  label: [number, number];
  role: "sample" | "heavy" | "light";
}[] = [
  { id: "AB", from: "A", to: "B", w: 2, label: [144, 88], role: "sample" },
  { id: "BC", from: "B", to: "C", w: 5, label: [301, 88], role: "sample" },
  { id: "AC", from: "A", to: "C", w: 8, label: [222, 126], role: "heavy" },
  { id: "AD", from: "A", to: "D", w: 4, label: [139, 184], role: "sample" },
  { id: "CD", from: "C", to: "D", w: 3, label: [303, 184], role: "light" },
];
const stages = [
  {
    zh: "原图",
    en: "Input",
    zhBody: "先猜一猜：只看图中从 A 绕到 C 的那条路径，能直接删掉哪条边？",
    enBody:
      "Predict which edge can be discarded by walking along the path from A to C.",
  },
  {
    zh: "抽样树",
    en: "Sample tree",
    zhBody:
      "假设抽到 AB、BC、AD。样本碰巧就是一棵树。比较每条未抽到的边和样本树中连接它两端的路径。",
    enBody:
      "Suppose the sample contains AB, BC, and AD. It happens to be a tree. Compare each remaining edge with the maximum weight on its sample-tree path.",
  },
  {
    zh: "过滤",
    en: "Filter",
    zhBody:
      "AC 的权重 8 大于 A—B—C 路径最大权重 5，可以删。CD 的权重 3 小于 C—B—A—D 路径最大权重 5，所以保留。",
    enBody:
      "AC weighs 8, above the path maximum of 5, so discard it. CD weighs 3, below its path maximum of 5, so keep it.",
  },
  {
    zh: "求 MST",
    en: "Find the MST",
    zhBody:
      "余图中选择 AB(2)、CD(3)、AD(4)，四个点全部连通，总权 9。BC(5) 不在最终的树里，即使它在样本树中。",
    enBody:
      "Choose AB(2), CD(3), and AD(4). The total is 9. BC(5) belonged to the sample tree and is absent from the final tree.",
  },
];
export function TcsMstLesson({ en }: { en: boolean }) {
  const [step, setStep] = useState(0);
  return (
    <div className="tcs-long-lesson">
      <section>
        <h4>{en ? "Work a weighted graph by hand" : "用一张带权图算一遍"}</h4>
        <p>
          {en
            ? "The example starts after contraction, in a single recursive call. The sample tree lets us test edges without sorting the entire input."
            : "从一次递归调用里已经收缩好的图出发。抽样只负责找一把尺子：用森林中已有的路径，衡量原图的边能不能删。"}{" "}
        </p>
        <figure className="tcs-lesson-figure">
          <div className="tcs-matrix-controls">
            {stages.map((s, i) => (
              <button
                key={s.en}
                aria-pressed={step === i}
                onClick={() => setStep(i)}
              >
                {s[en ? "en" : "zh"]}
              </button>
            ))}
          </div>
          <svg
            viewBox="0 0 445 250"
            role="img"
            aria-label={
              en
                ? "Weighted four-vertex graph with sample edges and filtered edges"
                : "四个顶点的带权图，标出抽样边、删除边以及最终最小生成树"
            }
          >
            {edges.map((edge) => {
              const [x1, y1] = points[edge.from];
              const [x2, y2] = points[edge.to];
              const keep =
                step === 0 ||
                (step === 1 && edge.role === "sample") ||
                (step === 2 && edge.role !== "heavy") ||
                (step === 3 && ["AB", "AD", "CD"].includes(edge.id));
              return (
                <g
                  key={edge.id}
                  data-kept={keep}
                  data-edge={edge.id}
                  opacity={keep ? 1 : 0.26}
                >
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="currentColor"
                    strokeWidth={keep ? 3 : 1.5}
                    strokeDasharray={keep ? undefined : "5 5"}
                  />
                  <text x={edge.label[0]} y={edge.label[1]} textAnchor="middle">
                    {edge.w}
                  </text>
                </g>
              );
            })}
            {Object.entries(points).map(([name, [x, y]]) => (
              <g key={name}>
                <circle cx={x} cy={y} r={15} />
                <text
                  x={x}
                  y={y + 5}
                  textAnchor="middle"
                  className="tcs-figure-node"
                >
                  {name}
                </text>
              </g>
            ))}
          </svg>
          <figcaption aria-live="polite">
            {stages[step][en ? "enBody" : "zhBody"]}
          </figcaption>
        </figure>
      </section>
      <section>
        <h4>{en ? "Why a heavy edge can go" : "证明为什么能删重边"}</h4>
        <p>
          {en
            ? "Suppose an MST T contains AC. Removing AC splits T into two components. The lighter A–B–C path must cross the cut. Add one crossing edge from that path. The result is again a spanning tree, with a smaller total weight. This contradicts the minimality of T."
            : "反设最小生成树 T 包含 AC。拿掉 AC，T 被切成两部分。从 A 沿着 A—B—C 走到 C，必有一步跨过这道割。跨割的那条边比 AC 轻，把它加回去就得到一棵总权更小的生成树，矛盾。严格较重才保证这条边不属于任何一棵 MST。"}{" "}
        </p>
      </section>
      <section>
        <h4>{en ? "Where linear time comes from" : "为什么期望能做到线性"}</h4>
        <p>
          {en
            ? "In each Borůvka round, every nonisolated component chooses its cheapest outgoing edge. With distinct weights or consistent tie-breaking, contracting the resulting forest at least halves the number of active vertices. Two rounds bring that count down to at most n/4."
            : "每一轮 Borůvka 都让每个仍与外面相连的分量选最轻的出边。边权互异，或用固定规则打破平局时，选出的边构成森林。收缩后每个新分量至少合并两个旧分量，两轮后活跃点数至多为 n/4。"}{" "}
        </p>
        <p>
          {en
            ? "The algorithm samples each remaining edge with probability one half and recursively solves the sample. The sampling lemma bounds the expected number of edges left after discarding the F-heavy ones by twice the number of vertices in the contracted graph. Here is the reason: examine edges in weight order and expose each independent coin only when the endpoints are still disconnected in the sampled forest built so far. A head joins two components; fewer than n′ heads are possible. The expected number of such trials is at most 2n′. This order is for the analysis; the implementation uses linear-time filtering."
            : "把收缩后每条边以一半概率放进样本，递归求样本森林。抽样引理说，过滤后的边数期望至多是收缩后点数的两倍。分析时假想按边权从小到大检查。如果两端已经由更轻的样本边连通，这条边将被过滤。否则才掷硬币，正面就合并两个分量，合并总次数小于收缩后的点数。每次正面平均需要两次尝试，所以通过过滤的边数期望至多为两倍点数。排序只出现在这个分析里，实际实现用线性时间过滤。"}{" "}
        </p>
        <MathFormula
          value={String.raw`\mathbb{E}[m_{\rm sample}+m_{\rm survive}]\le m'/2+2n',\qquad n'\le n/4`}
        />
        <p>
          {en
            ? "One recursive call solves the sample; the other solves the filtered graph. The original paper accounts for the edge work together with the vertices contracted in the two Borůvka steps, yielding expected O(m+n). Every deletion is justified by a deterministic exchange argument. The random choices affect runtime."
            : "递归一次处理样本，一次处理过滤后的图。原论文 §4 把边的工作量和两轮收缩消掉的点一起记账，得到期望 O(m+n)。每次删边都由确定性的交换论证保证正确。随机性影响的是耗时。"}{" "}
        </p>
        <details className="tcs-proof">
          <summary>
            {en ? "Reconstruct the runtime accounting" : "把线性时间的账算完"}
          </summary>
          <p>
            {en
              ? "Call the sample child the left child and the filtered child the right child. One left step halves expected edge count. Any chain of left children starting with k expected edges therefore costs at most 2k in expectation. Every recursion node belongs to one such chain beginning at the root or a right child."
              : "把抽样子问题画在左边，把过滤子问题画在右边。沿左边走一步，期望边数减半。从期望有 k 条边的子问题开始，整条左链的期望边数之和至多 2k。每个递归子问题都在一条这样的链里，链首只能是根或某个右孩子。"}{" "}
          </p>
          <p>
            {en
              ? "At depth d there are at most 2^(d−1) right children, each with at most n/4^d active vertices. Summing over d≥1 gives a total budget of at most n/2 vertices for right children. The sampling lemma charges at most two edges per vertex there. Add m at the root and multiply by two for the left chains: the expected edge work is at most 2(m+n)."
              : "第 d 层最多有 2^(d−1) 个右孩子，每个的活跃点数至多 n/4ᵈ。把各层相加，右孩子的点数总和至多 n/2。抽样引理为每个这样的点计不超过两条期望边，所以所有右孩子作为链首共贡献至多 n 条期望边。再加入根上的 m 条边，乘上左链的系数 2，总边工作量期望至多 2(m+n)。"}{" "}
          </p>
        </details>
      </section>
      <section>
        <h4>
          {en ? "What this pattern transfers to" : "这套办法可迁移到哪里"}
        </h4>
        <p>
          {en
            ? "The reusable pattern is to use a small random structure as a filter with an exact certificate. The sample can miss the desired object entirely. What matters is that the exchange theorem makes every rejected candidate safe and that the sampling argument bounds the number of inconclusive comparisons. A graph sparsifier solves a different problem: it preserves a family of quantities approximately, such as cut values or Laplacian quadratic forms."
            : "可迁移的思路是用小样本做筛子，再靠精确证书删去候选。样本不必包含最终答案。交换性质保证被删掉的边确实无用，抽样引理控制有多少条边还判不掉。再去读图稀疏化，会遇到另一个有意思的问题：删掉很多边以后，怎样同时近似保住一整族割值或拉普拉斯二次型？"}{" "}
        </p>
        <a
          className="tcs-paper-jump"
          href="https://people.csail.mit.edu/karger/Papers/mst.pdf"
        >
          {en
            ? "Read the algorithm and sampling lemma in the original paper"
            : "读原论文里的算法与抽样引理"}{" "}
          ↗
        </a>
      </section>
    </div>
  );
}
