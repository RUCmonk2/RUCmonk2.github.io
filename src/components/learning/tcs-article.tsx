"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { TcsMstLesson } from "@/components/learning/tcs-mst-lesson";
import { cosmosRelations } from "@/data/tcs-cosmos";
import type { TcsNode } from "@/data/tcs-map";

import { articleLoaders } from "./articles";
import {
  CutFigure,
  KktFigure,
  RankFigure,
  ThreeWaysFigure,
  TraceFigure,
} from "./tcs-article-figures";
import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "./tcs-article-kit";
import { useReadingMotion } from "./tcs-article-motion";
import { cosmosNodeById } from "./tcs-cosmos-stage";
import { TcsPractice } from "./tcs-practice";
import { TcsPrereqs } from "./tcs-prereqs";
import { useProgress } from "./tcs-progress";
import { TcsCitations, TcsGoals, TcsPitfalls } from "./tcs-study-guide";

// The long-form template. Every article follows the same beats:
// question → intuition → hands-on → formal → proof → pitfalls → neighbours → history & papers → open problems.

type Beat = { key: string; label: [string, string] };
const beats: Beat[] = [
  { key: "intuition", label: ["直观", "Intuition"] },
  { key: "hands-on", label: ["动手", "Hands-on"] },
  { key: "formal", label: ["形式化", "Formal"] },
  { key: "proof", label: ["证明", "Proof"] },
  { key: "pitfalls", label: ["常见误区", "Pitfalls"] },
  { key: "neighbours", label: ["邻居", "Neighbours"] },
  { key: "history", label: ["历史与论文", "History & papers"] },
  { key: "open", label: ["开放问题", "Open problems"] },
  { key: "practice", label: ["自测与进度", "Self-check"] },
];

const articles: Record<string, Article> = {
  "log-rank": {
    kicker: [
      "研究主线 · 通信复杂性",
      "Research line · Communication complexity",
    ],
    meta: [
      "约 25 分钟 · 前置：矩阵的秩、二叉树",
      "About 25 min · Needs: matrix rank, binary trees",
    ],
    neighbours: [
      "rectangles",
      "communication",
      "index",
      "root-rank-bound",
      "quadratic-gap",
    ],
    history: [
      [
        "1979",
        "Yao 提出两方通信模型。",
        "Yao introduces the two-party communication model.",
      ],
      [
        "1982",
        "Mehlhorn 与 Schmidt 证明秩下界。",
        "Mehlhorn and Schmidt prove the rank lower bound.",
      ],
      [
        "1988",
        "Lovász 与 Saks 提出猜想。",
        "Lovász and Saks state the conjecture.",
      ],
      [
        "1995",
        "Nisan 与 Wigderson 把猜想归结为“低秩布尔矩阵必有一块大单色矩形”（二者在多项式意义下等价）。",
        "Nisan and Wigderson reduce the conjecture to low-rank Boolean matrices having a large monochromatic rectangle (equivalent up to polynomial losses).",
      ],
      [
        "2014",
        "Lovett 得到上界 O(√r · log r)。",
        "Lovett proves O(√r · log r).",
      ],
      [
        "2015",
        "Göös、Pitassi 与 Watson 给出近平方分离。",
        "Göös, Pitassi and Watson give a near-quadratic separation.",
      ],
      [
        "2023",
        "Sudakov 与 Tomon 去掉对数因子，得到 O(√r)。",
        "Sudakov and Tomon remove the log factor: O(√r).",
      ],
    ],
    papers: [
      [
        "1988",
        "L. Lovász, M. Saks. Lattices, Möbius functions and communication complexity. FOCS.",
      ],
      [
        "1995",
        "N. Nisan, A. Wigderson. On rank vs. communication complexity. Combinatorica 15.",
      ],
      [
        "2016",
        "S. Lovett. Communication is bounded by root of rank. Journal of the ACM 63(1).",
      ],
      [
        "2023",
        "B. Sudakov, I. Tomon. Matrix discrepancy and the log-rank conjecture. arXiv:2311.18524.",
      ],
    ],
    body: (en) => ({
      lede: en ? (
        <>
          A matrix has only <M>r</M> linearly independent rows. Alice holds a
          row index, Bob a column index. How many bits must they exchange to
          learn the entry?
        </>
      ) : (
        <>
          一个矩阵只有 <M>r</M>{" "}
          行线性无关。两个人各握一个下标，最少要说多少比特，才能确定这一格是 0
          还是 1？
        </>
      ),
      intuition: (
        <>
          <h2>
            {en ? "Every message cuts the matrix" : "每说一句话，都是在切矩阵"}
          </h2>
          <p>
            {en ? (
              <>
                Write every answer <M>f</M>(<M>x</M>, <M>y</M>) into a table{" "}
                <M>M</M>. When Alice sends a bit she splits the remaining{" "}
                <b>rows</b> in two; when Bob sends one he splits the{" "}
                <b>columns</b>. Think of two people tearing a sheet of paper,
                each allowed to tear only along their own direction.
              </>
            ) : (
              <>
                把所有答案 <M>f</M>(<M>x</M>, <M>y</M>) 排成一张表 <M>M</M>
                。Alice 发出一位，就把剩下的<b>行</b>切成两半；Bob
                发出一位，就把<b>列</b>
                切成两半。像两个人轮流撕一张纸，各自只能顺着自己的方向撕。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                When the conversation ends both know the answer, so every cell
                still in play has the same value: a{" "}
                <b>monochromatic rectangle</b>. A <M>c</M>-bit protocol cuts the
                table into at most 2<sup>c</sup> of them.
              </>
            ) : (
              <>
                对话结束时双方都知道答案，所以还剩下的每一格都相同，这样的区域叫
                <b>单色矩形</b>。一段 <M>c</M> 比特的协议，最多把整张表切成 2
                <sup>c</sup> 块。
              </>
            )}
          </p>
          <Figure
            n={1}
            caption={
              en
                ? "The 4×4 table of x ≥ y (ink = 1) and a protocol tree of depth 4. Each leaf is one of the eight gold rectangles. The table has rank 4, so any protocol needs at least log₂ 4 = 2 bits."
                : "「x ≥ y」的 4×4 答案表（墨色为 1）与一棵深度 4 的协议树。每片叶子对应一块金框单色矩形，共 8 块。表的秩是 4，所以任何协议至少要说 log₂4 = 2 比特。"
            }
          >
            <RankFigure en={en} />
          </Figure>
        </>
      ),
      "hands-on": (
        <>
          <h2>{en ? "Follow one conversation" : "跟着一次对话裁剪矩阵"}</h2>
          <p>
            {en
              ? "Pick any cell. Each bit crosses out the rows or columns that are no longer possible, until the remaining rectangle has one colour."
              : "点左边小表里任意一格作为输入。每发一位，就划掉不再可能的行或列，直到剩下的矩形只有一种颜色。"}
          </p>
          <Figure
            n={2}
            caption={
              en
                ? "When the high bits differ, two bits settle the answer; equal high bits force the low bits too. The worst case is four bits."
                : "高位不同时两比特就够了；高位相同，还得再比较低位。最坏要四比特。"
            }
          >
            <TraceFigure en={en} />
          </Figure>
        </>
      ),
      formal: (
        <>
          <h2>{en ? "The rank bound and the conjecture" : "秩下界与猜想"}</h2>
          <p>
            {en ? (
              <>
                Let D(<M>f</M>) be the deterministic communication complexity:
                the bits the best protocol needs in the worst case. Let rank(
                <M>
                  M<sub>f</sub>
                </M>
                ) be the real rank of the 0/1 table.
              </>
            ) : (
              <>
                记 D(<M>f</M>)
                为确定性通信复杂度，即最优协议在最坏情况下的比特数；rank(
                <M>
                  M<sub>f</sub>
                </M>
                ) 为 0/1 答案表在实数域上的秩。
              </>
            )}
          </p>
          <Box
            kind="theorem"
            title={
              en
                ? "Theorem · Mehlhorn–Schmidt 1982"
                : "定理 · Mehlhorn–Schmidt 1982"
            }
          >
            <MathFormula
              value={String.raw`D(f) \ge \log_2 \operatorname{rank}(M_f)`}
            />
          </Box>
          <Box
            kind="conjecture"
            title={
              en ? "Conjecture · Lovász–Saks 1988" : "猜想 · Lovász–Saks 1988"
            }
          >
            <MathFormula
              value={String.raw`D(f) \le \big(\log_2 \operatorname{rank}(M_f)\big)^{C} \quad\text{for some constant } C`}
            />
          </Box>
          <p>
            {en
              ? "Is one algebraic number, the rank, enough to determine communication up to a polynomial?"
              : "也就是问：秩这一个代数量，能否在多项式意义下完全决定通信量？"}
          </p>
        </>
      ),
      proof: (
        <>
          <h2>{en ? "Why rank is a lower bound" : "为什么秩是下界"}</h2>
          <Step
            n={en ? "1" : "一"}
            idea={en ? "Every leaf is a rectangle." : "每片叶子都是一块矩形。"}
            open
          >
            <p>
              {en ? (
                <>
                  A message depends only on the sender&apos;s input and the
                  conversation so far. By induction the inputs reaching leaf ℓ
                  form a product <M>X</M>
                  <sub>ℓ</sub> × <M>Y</M>
                  <sub>ℓ</sub>: Alice&apos;s bits constrain rows, Bob&apos;s
                  constrain columns. The answer is fixed at the leaf, so the
                  rectangle is monochromatic.
                </>
              ) : (
                <>
                  每条消息只取决于发送者自己的输入和已有的对话。归纳可知，到达叶子
                  ℓ 的输入集合形如 <M>X</M>
                  <sub>ℓ</sub> × <M>Y</M>
                  <sub>ℓ</sub>：Alice 的比特只限制行，Bob
                  的只限制列。叶子处答案已定，所以这块矩形是单色的。
                </>
              )}
            </p>
          </Step>
          <Step
            n={en ? "2" : "二"}
            idea={
              en
                ? "Split the matrix into rank-one pieces."
                : "把矩阵拆成秩 1 的和。"
            }
          >
            <p>
              {en ? (
                <>
                  The leaf rectangles partition the table. For every leaf
                  answering 1, its indicator matrix is 1
                  <sub>
                    <M>X</M>ℓ
                  </sub>
                  ·1
                  <sub>
                    <M>Y</M>ℓ
                  </sub>
                  <sup>T</sup>, of rank one. Summing over these leaves gives
                  exactly{" "}
                  <M>
                    M<sub>f</sub>
                  </M>
                  , and rank is subadditive.
                </>
              ) : (
                <>
                  叶子矩形把整张表分割开。对每片答案为 1 的叶子，它的指示矩阵是
                  1
                  <sub>
                    <M>X</M>ℓ
                  </sub>
                  ·1
                  <sub>
                    <M>Y</M>ℓ
                  </sub>
                  <sup>T</sup>，秩为 1。把这些矩阵加起来恰好是{" "}
                  <M>
                    M<sub>f</sub>
                  </M>
                  ，而秩满足次可加性。
                </>
              )}
            </p>
          </Step>
          <Step
            n={en ? "3" : "三"}
            idea={
              en
                ? "At most 2^D leaves; take logarithms."
                : "叶子不超过 2^D 片，取对数。"
            }
          >
            <p>
              {en ? (
                <>
                  So rank(
                  <M>
                    M<sub>f</sub>
                  </M>
                  ) ≤ #leaves ≤ 2<sup>D(f)</sup>, i.e. D(<M>f</M>) ≥ log₂ rank.
                  The converse is the hard part: a low-rank decomposition may
                  use cancelling signs, and nothing forces its pieces to be
                  rectangles.
                </>
              ) : (
                <>
                  于是 rank(
                  <M>
                    M<sub>f</sub>
                  </M>
                  ) ≤ 叶子数 ≤ 2<sup>D(f)</sup>，即 D(<M>f</M>) ≥ log₂
                  rank。难的是反方向：低秩分解里的项可以正负抵消，没有理由恰好是矩形。
                </>
              )}
            </p>
          </Step>
          <Step
            n={en ? "4" : "四"}
            idea={
              en
                ? "Upper bounds go through one large rectangle."
                : "上界的思路：先找一块大矩形。"
            }
          >
            <p>
              {en ? (
                <>
                  Nisan and Wigderson showed it suffices to find, in any rank-
                  <M>r</M> Boolean matrix, a monochromatic rectangle covering a
                  2<sup>−q</sup> fraction. Splitting along it, one side has rank
                  about <M>r</M>/2 and the other shrinks by that fraction, so
                  recursion yields a protocol. Lovett found such a rectangle
                  with <M>q</M> = O(√<M>r</M>) using a discrepancy bound derived
                  from John&apos;s theorem, giving O(√<M>r</M> · log <M>r</M>).
                </>
              ) : (
                <>
                  Nisan 与 Wigderson 证明：只要在任意秩为 <M>r</M>{" "}
                  的布尔矩阵里找到一块占面积 2<sup>−q</sup>{" "}
                  的单色矩形就够了。沿它切开，一边的秩约减半，另一边的面积按这个比例缩小，递归下去就得到协议。Lovett
                  借助 John 定理给出的差异度下界，找到了 <M>q</M> = O(√<M>r</M>)
                  的矩形，于是得到 O(√<M>r</M> · log <M>r</M>)。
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
              ? "Can the upper bound be pushed to r^0.49? Any polynomial improvement over √r would be a breakthrough."
              : "能否把上界压到 r^0.49？任何比 √r 好的多项式级改进都是突破。"}
          </li>
          <li>
            {en
              ? "Is the near-quadratic separation the truth, i.e. D = O(log² rank)?"
              : "近平方分离是否就是最终答案，即 D = O(log² rank)？"}
          </li>
          <li>
            {en
              ? "Its randomized cousin, the log-approximate-rank conjecture, is false (Chattopadhyay–Mande–Sherif 2018). What makes the deterministic case different?"
              : "它的随机化版本，log-近似秩猜想，已被否定（Chattopadhyay–Mande–Sherif 2018）。确定性情形究竟有什么不同？"}
          </li>
        </ol>
      ),
    }),
  },
  mst: {
    kicker: ["经典问题 · 算法与组合优化", "Classic problem · Algorithms"],
    meta: [
      "约 20 分钟 · 前置：图、并查集",
      "About 20 min · Needs: graphs, union–find",
    ],
    neighbours: ["mst-cycle-rule", "graph-streams", "randomness", "algorithms"],
    history: [
      [
        "1926",
        "Borůvka 为摩拉维亚电网设计算法。",
        "Borůvka designs his algorithm for the Moravian power grid.",
      ],
      [
        "1930",
        "Jarník 提出逐点生长法，后由 Prim（1957）与 Dijkstra（1959）重新发现。",
        "Jarník's vertex-growing method, rediscovered by Prim (1957) and Dijkstra (1959).",
      ],
      ["1956", "Kruskal 的按权排序法。", "Kruskal's sort-by-weight method."],
      [
        "1987",
        "Fredman 与 Tarjan 用斐波那契堆把 Prim 加速到 O(m + n log n)。",
        "Fredman and Tarjan speed Prim up to O(m + n log n) with Fibonacci heaps.",
      ],
      [
        "1995",
        "Karger、Klein 与 Tarjan：期望线性时间的随机算法。",
        "Karger, Klein and Tarjan: a randomized expected linear-time algorithm.",
      ],
      [
        "2000",
        "Chazelle：确定性 O(m α(m, n))。",
        "Chazelle: deterministic O(m α(m, n)).",
      ],
      [
        "2002",
        "Pettie 与 Ramachandran：可证最优的确定性算法，但它的具体复杂度仍未知。",
        "Pettie and Ramachandran: a provably optimal deterministic algorithm whose exact complexity is unknown.",
      ],
    ],
    papers: [
      [
        "1995",
        "D. Karger, P. Klein, R. Tarjan. A randomized linear-time algorithm to find minimum spanning trees. Journal of the ACM 42(2).",
      ],
      [
        "2000",
        "B. Chazelle. A minimum spanning tree algorithm with inverse-Ackermann type complexity. Journal of the ACM 47(6).",
      ],
      [
        "2002",
        "S. Pettie, V. Ramachandran. An optimal minimum spanning tree algorithm. Journal of the ACM 49(1).",
      ],
    ],
    body: (en) => ({
      lede: en
        ? "Kruskal sorts the edges first. Must every minimum spanning tree algorithm pay for sorting?"
        : "Kruskal 先给所有边排序。求最小生成树，一定要付出排序的代价吗？",
      intuition: (
        <>
          <h2>
            {en
              ? "Cheapest way to connect everything"
              : "用最少的光缆连通所有城市"}
          </h2>
          <p>
            {en
              ? "Each edge is a possible cable with a price. We want every city connected at the least total cost. A cheapest network never contains a cycle (drop its priciest cable), so it is a tree."
              : "每条边是一段可以铺设的光缆，标着价格。我们要让所有城市连通，总价最低。最省的方案里不会有环（去掉环上最贵的一段仍然连通），所以它是一棵树。"}
          </p>
          <p>
            {en ? (
              <>
                Draw any line splitting the cities into two groups, a <b>cut</b>
                . Some cable must cross it, and the cheapest crossing cable is
                always safe to buy.
              </>
            ) : (
              <>
                任画一条线把城市分成两组，称为一个<b>割</b>
                。总得有一段光缆跨过它，而跨过它的最便宜那一段，总是可以放心地买下。
              </>
            )}
          </p>
          <Figure
            n={1}
            caption={
              en
                ? "A cut S | V∖S. Dashed edges cross it; the gold one, the lightest crossing edge, belongs to a minimum spanning tree."
                : "割 S | V∖S。虚线边跨过它，金色的是最轻的跨割边，它一定属于某棵最小生成树。"
            }
          >
            <CutFigure en={en} />
          </Figure>
        </>
      ),
      "hands-on": (
        <>
          <h2>{en ? "Build one yourself" : "自己建一棵"}</h2>
          <TcsMstLesson en={en} />
          <Figure
            n={2}
            caption={
              en
                ? "Three algorithms, one tree. Labels read weight·step; Borůvka marks rounds R1, R2. All three only ever add a lightest edge across some cut."
                : "三种算法，同一棵树。标注为「权重·第几步」，Borůvka 标的是第几轮。三者每次加入的都是某个割上最轻的边。"
            }
          >
            <ThreeWaysFigure en={en} />
          </Figure>
        </>
      ),
      formal: (
        <>
          <h2>
            {en ? "Two rules that decide everything" : "决定一切的两条规则"}
          </h2>
          <p>
            {en
              ? "Let G = (V, E) be connected with distinct edge weights, n vertices and m edges. Then the minimum spanning tree is unique."
              : "设连通图 G = (V, E) 有 n 个点、m 条边，边权两两不同。此时最小生成树唯一。"}
          </p>
          <Box kind="theorem" title={en ? "Cut property" : "割性质"}>
            <p>
              {en
                ? "For every cut, the lightest edge crossing it is in the MST."
                : "对任意割，跨过它的最轻边属于最小生成树。"}
            </p>
          </Box>
          <Box kind="theorem" title={en ? "Cycle property" : "环性质"}>
            <p>
              {en
                ? "For every cycle, the heaviest edge on it is not in the MST."
                : "对任意环，环上最重的边不属于最小生成树。"}
            </p>
          </Box>
          <p>
            {en
              ? "Kruskal, Prim and Borůvka are three schedules for applying the cut property; KKT also uses the cycle property to throw edges away."
              : "Kruskal、Prim、Borůvka 是使用割性质的三种顺序；KKT 还用环性质批量删边。"}
          </p>
        </>
      ),
      proof: (
        <>
          <h2>
            {en
              ? "The exchange argument, then linear time"
              : "交换论证，再到线性时间"}
          </h2>
          <Step
            n={en ? "1" : "一"}
            idea={
              en
                ? "Suppose the MST misses the lightest crossing edge e."
                : "假设最小生成树 T 不含最轻跨割边 e。"
            }
            open
          >
            <p>
              {en
                ? "Adding e to T closes a cycle. The cycle enters and leaves the cut, so it contains another crossing edge f, and f is heavier than e."
                : "把 e 加进 T 会形成一个环。这个环跨进割又跨出来，所以环上还有另一条跨割边 f，且 f 比 e 重。"}
            </p>
          </Step>
          <Step
            n={en ? "2" : "二"}
            idea={en ? "Swap f for e." : "用 e 换掉 f。"}
          >
            <p>
              {en
                ? "T + e − f is still a spanning tree and weighs less than T, a contradiction. The cycle property is the mirror image: the heaviest edge on a cycle can always be swapped out."
                : "T + e − f 仍是生成树，而且比 T 轻，矛盾。环性质是镜像：环上最重的边总能被换掉。"}
            </p>
          </Step>
          <Step
            n={en ? "3" : "三"}
            idea={
              en ? "Borůvka rounds shrink the graph." : "Borůvka 轮次让图缩小。"
            }
          >
            <p>
              {en
                ? "In one round every component takes its lightest outgoing edge, all safe by the cut property. Each component merges with at least one other, so the number of vertices at least halves, in O(m) time."
                : "一轮中每个连通分量选出自己最轻的出边，按割性质它们都安全。每个分量至少与另一个合并，所以点数至少减半，耗时 O(m)。"}
            </p>
          </Step>
          <Step
            n={en ? "4" : "四"}
            idea={
              en
                ? "Sample, then discard heavy edges (KKT)."
                : "抽样，再丢掉重边（KKT）。"
            }
          >
            <p>
              {en ? (
                <>
                  Keep each edge with probability ½ and recursively find the
                  minimum spanning forest F of the sample. An edge heavier than
                  every edge on the F-path between its endpoints is F-heavy; by
                  the cycle property it is not in the MST. The sampling lemma
                  says the expected number of F-light edges is at most n/p = 2n,
                  and F-heavy edges can be identified in linear time. Two
                  Borůvka rounds first cut n to n/4, and the recursion sums to
                  expected O(m).
                </>
              ) : (
                <>
                  每条边以 ½ 的概率保留，递归求出样本的最小生成森林
                  F。若一条边比 F 中连接其两端的路径上每条边都重，就称它
                  F-重；按环性质它不在 MST 中。抽样引理保证 F-轻边的期望数目至多
                  n/p = 2n，而 F-重边可以在线性时间内识别出来。先用两轮 Borůvka
                  把点数降到 n/4，整个递归的期望总时间是 O(m)。
                </>
              )}
            </p>
            <Figure
              n={3}
              caption={
                en
                  ? "One level of Karger–Klein–Tarjan. The gold step is where the cycle property discards most edges."
                  : "Karger–Klein–Tarjan 的一层递归。金框这一步用环性质丢掉了大部分边。"
              }
            >
              <KktFigure en={en} />
            </Figure>
          </Step>
        </>
      ),
      open: (
        <ol className="tcs-open">
          <li>
            {en
              ? "Is there a deterministic linear-time MST algorithm? The best is Chazelle's O(m α(m, n))."
              : "存在确定性的线性时间算法吗？目前最好的是 Chazelle 的 O(m α(m, n))。"}
          </li>
          <li>
            {en
              ? "Pettie–Ramachandran is optimal, but its running time equals the unknown decision-tree complexity of MST. Is that complexity linear?"
              : "Pettie–Ramachandran 算法是最优的，但它的运行时间等于 MST 未知的决策树复杂度。这个复杂度是线性的吗？"}
          </li>
        </ol>
      ),
    }),
  },
};

export const hasArticle = (id: string) =>
  id in articles || id in articleLoaders;

// Articles fetched so far, so revisiting a node renders at once.
const loaded = new Map<string, Article>();

function useArticle(id: string) {
  const [article, setArticle] = useState(() => articles[id] ?? loaded.get(id));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (article) return;
    let live = true;
    articleLoaders[id]?.().then(
      (m) => {
        loaded.set(id, m.default);
        if (live) setArticle(m.default);
      },
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [id, article]);
  return { article, failed };
}

export function TcsArticle({
  node,
  en,
  onJump,
}: {
  node: TcsNode;
  en: boolean;
  onJump: (node: TcsNode) => void;
}) {
  const root = useRef<HTMLElement>(null);
  const { article, failed } = useArticle(node.id);
  const progress = useProgress();
  const states = useReadingMotion(root, node.id, en, !!article);
  if (!article)
    return (
      <article className="tcs-article tcs-article-loading" aria-busy={!failed}>
        <div className="tcs-article-main">
          <h1 tabIndex={-1}>{node.title[en ? "en" : "zh"]}</h1>
          <p className="tcs-dek">{node.question[en ? "en" : "zh"]}</p>
          <div className="tcs-meta">
            {failed
              ? en
                ? "Could not load this article. Check the connection and reopen the node."
                : "文章没有加载成功，请检查网络后重新打开这个节点。"
              : en
                ? "Loading the article…"
                : "正在载入文章…"}
          </div>
        </div>
      </article>
    );
  const k = en ? 1 : 0;
  const body = article.body(en);
  const neighbours = article.neighbours
    .map((id) => cosmosNodeById.get(id))
    .filter((n): n is TcsNode => !!n);
  // The table of contents scrolls the reading panel only. scrollIntoView would also scroll
  // the page behind the fixed sky and strand the reader; it never touches the URL hash,
  // which belongs to the sky's selected node.
  const go = (key: string) => {
    const target = root.current?.querySelector<HTMLElement>(
      `[data-beat="${key}"]`,
    );
    const panel = target?.closest<HTMLElement>(".tcs-cosmos-reader");
    if (!target) return;
    if (!panel) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const top =
      panel.scrollTop +
      target.getBoundingClientRect().top -
      panel.getBoundingClientRect().top -
      parseFloat(getComputedStyle(target).scrollMarginTop || "0");
    panel.scrollTo({ top, behavior: "smooth" });
  };
  const sections: Record<string, ReactNode> = {
    ...body,
    neighbours: (
      <>
        <h2>{en ? "Where it sits in the sky" : "它在星图中连着什么"}</h2>
        <div className="tcs-neighbours">
          {neighbours.map((n) => {
            const relation =
              cosmosRelations[`${node.id}|${n.id}`] ??
              cosmosRelations[`${n.id}|${node.id}`];
            return (
              <button
                key={n.id}
                onClick={() => onJump(n)}
                data-mastery={progress.get(n.id)}
              >
                <b>{n.title[en ? "en" : "zh"]}</b>
                {relation?.[en ? "en" : "zh"] ?? n.question[en ? "en" : "zh"]}
              </button>
            );
          })}
        </div>
      </>
    ),
    practice: <TcsPractice id={node.id} en={en} onJump={onJump} />,
    pitfalls: <TcsPitfalls id={node.id} en={en} />,
    history: (
      <>
        <h2>{en ? "History and papers" : "历史与论文"}</h2>
        <div className="tcs-timeline">
          {article.history.map(([year, zh, enText], i) => (
            <div key={`${year}-${i}`}>
              <b>{year}</b>
              {en ? enText : zh}
            </div>
          ))}
        </div>
        <h3>{en ? "Start reading here" : "从这里读起"}</h3>
        {article.papers.map(([year, ref]) => (
          <div className="tcs-paper" key={ref}>
            <span>{year}</span>
            <div>{ref}</div>
          </div>
        ))}
      </>
    ),
  };
  return (
    <article className="tcs-article" ref={root} lang={en ? "en" : "zh"}>
      <div className="tcs-article-main">
        <div className="tcs-kicker">{article.kicker[k]}</div>
        <h1 tabIndex={-1}>{node.title[en ? "en" : "zh"]}</h1>
        <p className="tcs-dek">{body.lede}</p>
        <div className="tcs-meta">{article.meta[k]}</div>
        <TcsPrereqs id={node.id} en={en} onJump={onJump} />
        <TcsGoals id={node.id} en={en} />
        {beats.map((beat, i) => (
          <section key={beat.key} data-beat={beat.key}>
            <small className="tcs-beat">
              {String(i + 1).padStart(2, "0")} · {beat.label[k]}
            </small>
            {sections[beat.key]}
            {(beat.key === "formal" || beat.key === "proof") && (
              <TcsCitations id={node.id} beat={beat.key} en={en} />
            )}
          </section>
        ))}
      </div>
      {/* A small star chain: read sections are lit, the current one glows. */}
      <nav className="tcs-toc" aria-label={en ? "In this article" : "本篇"}>
        <b>{en ? "IN THIS ARTICLE" : "本篇"}</b>
        {beats.map((beat) => (
          <button
            key={beat.key}
            onClick={() => go(beat.key)}
            data-state={states[beat.key] ?? "todo"}
            aria-current={
              states[beat.key] === "current" ? "location" : undefined
            }
          >
            {beat.label[k]}
          </button>
        ))}
      </nav>
    </article>
  );
}
