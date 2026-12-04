"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";
import { TcsSortLesson } from "../tcs-sort-lesson";

// The optimal 4-wire network (5 comparators, depth 3), traced on one input and checked on all 0/1 inputs.
const comparators: [number, number][] = [
  [0, 1],
  [2, 3],
  [0, 2],
  [1, 3],
  [1, 2],
];
const layerOf = [0, 0, 1, 1, 2];
const comparatorX = [130, 130, 225, 265, 365];
const wireY = [60, 105, 150, 195];
const valueX = [55, 178, 315, 455];

function run(input: number[], net: [number, number][]) {
  const v = [...input];
  for (const [a, b] of net) if (v[a] > v[b]) [v[a], v[b]] = [v[b], v[a]];
  return v;
}
const isSorted = (v: number[]) => v.every((x, i) => i === 0 || v[i - 1] <= x);

const sample = [4, 1, 3, 2];
// stages[k] = values after layer k (stage 0 = input).
const stages = [0, 1, 2, 3].map((k) =>
  run(
    sample,
    comparators.filter((_, i) => layerOf[i] < k),
  ),
);
const zeroOneInputs = Array.from({ length: 16 }, (_, m) =>
  [0, 1, 2, 3].map((i) => (m >> (3 - i)) & 1),
);
const sortedCount = zeroOneInputs.filter((x) =>
  isSorted(run(x, comparators)),
).length;
const failures = zeroOneInputs.filter(
  (x) => !isSorted(run(x, comparators.slice(0, 4))),
);

function NetworkFigure({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 540 270"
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
          ? "A four-wire sorting network with five comparators in three layers"
          : "四根线、三层、五个比较器的排序网络"
      }
    >
      {[0, 1, 2].map((k) => (
        <text
          key={k}
          x={[130, 245, 365][k]}
          y={28}
          fontSize={13}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {en ? `layer ${k + 1}` : `第 ${k + 1} 层`}
        </text>
      ))}
      {wireY.map((y, i) => (
        <line
          key={i}
          x1={80}
          x2={430}
          y1={y}
          y2={y}
          stroke="var(--r-line)"
          strokeWidth={1.5}
        />
      ))}
      {comparators.map(([a, b], i) => (
        <g key={i} stroke="var(--r-text)" fill="var(--r-text)">
          <line
            x1={comparatorX[i]}
            x2={comparatorX[i]}
            y1={wireY[a]}
            y2={wireY[b]}
            strokeWidth={2}
          />
          <circle cx={comparatorX[i]} cy={wireY[a]} r={4.5} />
          <circle cx={comparatorX[i]} cy={wireY[b]} r={4.5} />
        </g>
      ))}
      {stages.map((vals, k) =>
        vals.map((v, i) => (
          <text
            key={`${k}-${i}`}
            x={valueX[k]}
            y={k === 0 || k === 3 ? wireY[i] + 5 : wireY[i] - 8}
            fontSize={15}
            textAnchor="middle"
            fill={
              k > 0 && v !== stages[k - 1][i]
                ? "var(--r-gold)"
                : "var(--r-text)"
            }
            fontWeight={k === 3 ? 700 : 400}
          >
            {v}
          </text>
        )),
      )}
      <text
        x={270}
        y={240}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-text)"
      >
        {en
          ? `0-1 check: ${sortedCount} of 16 binary inputs come out sorted`
          : `0-1 检验：16 个 0/1 输入中有 ${sortedCount} 个被排好`}
      </text>
      <text
        x={270}
        y={260}
        fontSize={13}
        textAnchor="middle"
        fill="var(--r-muted)"
      >
        {en
          ? `drop the last comparator and ${failures.length} of them fail`
          : `去掉最后一个比较器，就有 ${failures.length} 个失败`}
      </text>
    </svg>
  );
}

const firstFailure = failures.length > 0 ? failures[0].join("") : "";

const article: Article = {
  kicker: ["经典问题 · 算法与组合优化", "Classic problem · Algorithms"],
  meta: [
    "约 20 分钟 · 前置：比较排序、数学归纳法",
    "About 20 min · Needs: comparison sorting, induction",
  ],
  neighbours: [
    "zero-one-principle",
    "proof-simplification",
    "sat-completeness",
    "algorithms",
  ],
  history: [
    [
      "1968",
      "Batcher 提出双调排序与奇偶归并排序，深度 O(log² n)。",
      "Batcher introduces bitonic and odd–even merge sorting networks of depth O(log² n).",
    ],
    [
      "1973",
      "Knuth 在《计算机程序设计艺术》第 3 卷中系统整理排序网络与 0-1 原理。",
      "Knuth's The Art of Computer Programming, Vol. 3, gives a systematic account of sorting networks and the 0-1 principle.",
    ],
    [
      "1983",
      "Ajtai、Komlós 与 Szemerédi 构造出深度 O(log n)、规模 O(n log n) 的 AKS 网络，但常数极大。",
      "Ajtai, Komlós and Szemerédi construct the AKS network: depth O(log n), size O(n log n), with an enormous constant.",
    ],
    [
      "1990",
      "Paterson 简化 AKS 的构造，并大幅减小常数。",
      "Paterson simplifies the AKS construction and greatly reduces its constant.",
    ],
    [
      "2014",
      "Bundala 与 Závodný 把问题编码成 SAT，确定了 16 个输入以内的最优深度。",
      "Bundala and Závodný encode the question in SAT and settle the optimal depth for up to 16 inputs.",
    ],
  ],
  papers: [
    [
      "1968",
      "K. E. Batcher. Sorting networks and their applications. AFIPS Spring Joint Computer Conference, 1968.",
    ],
    [
      "1973",
      "D. E. Knuth. The Art of Computer Programming, Vol. 3: Sorting and Searching. Addison-Wesley, 1973.",
    ],
    [
      "1983",
      "M. Ajtai, J. Komlós, E. Szemerédi. An O(n log n) sorting network. STOC, 1983.",
    ],
    ["2014", "D. Bundala, J. Závodný. Optimal sorting networks. LATA, 2014."],
  ],
  body: (en) => ({
    lede: en
      ? "Fix in advance which pairs of positions get compared, and in what order. Can such a fixed schedule sort every possible input?"
      : "把每次比较哪两个位置、按什么顺序比较全部事先定死，这样一张固定的比较表，能把所有输入都排好吗？",
    intuition: (
      <>
        <h2>{en ? "Sorting without looking" : "不看数据的排序"}</h2>
        <p>
          {en ? (
            <>
              Quicksort decides its next comparison from the answers to earlier
              ones. A <b>sorting network</b> does not: it is a fixed wiring of{" "}
              <M>n</M> horizontal wires and vertical <i>comparators</i>. A
              comparator between two wires puts the smaller value on the upper
              wire and the larger on the lower one, whatever the values are.
            </>
          ) : (
            <>
              快速排序根据之前比较的结果决定下一步比较谁。<b>排序网络</b>
              不这样做：它是一张固定的线路图，<M>n</M> 根横线代表位置，竖着的
              <i>比较器</i>
              连接两根线，不管数值是多少，都把小的送到上面、大的送到下面。
            </>
          )}
        </p>
        <p>
          {en
            ? "Because the schedule never depends on the data, comparators that touch disjoint wires can fire at the same moment. That makes networks natural for hardware, GPUs and parallel machines, and for cryptographic settings where the memory-access pattern must not leak the data."
            : "由于比较的顺序与数据无关，作用在不相交线上的比较器可以同时进行。这让排序网络天然适合硬件电路、GPU 与并行机器，也适合那些访问模式不能泄露数据的密码学场景。"}
        </p>
        <p>
          {en ? (
            <>
              Two costs matter: the <i>size</i>, the number of comparators, and
              the <i>depth</i>, the number of parallel rounds. Testing one
              network on all <M>n</M>! orders looks hopeless, but a remarkable
              shortcut says it is enough to try the 2<sup>n</sup> inputs made of
              0s and 1s.
            </>
          ) : (
            <>
              有两种代价：<i>规模</i>是比较器的个数，<i>深度</i>
              是并行的轮数。要验证一个网络，似乎得试遍 <M>n</M>!
              种排列；一条漂亮的捷径说，只试 2<sup>n</sup> 个由 0 和 1
              组成的输入就够了。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Run a network by hand" : "亲手跑一个网络"}</h2>
        <p>
          {en
            ? "Start with three wires. The three comparators below never move; switch inputs and watch every one end sorted."
            : "先看三根线。下面三个比较器的位置从不改变；换几个输入，看它们是否每次都被排好。"}
        </p>
        <TcsSortLesson en={en} />
        <p>
          {en ? (
            <>
              With four wires, five comparators in three layers suffice. Trace
              the input {sample.join(", ")} below: values that just moved are in
              gold. The bottom line checks all 16 binary inputs by brute force.
              Without the final comparator, the input {firstFailure} already
              comes out unsorted.
            </>
          ) : (
            <>
              四根线时，三层共五个比较器就够了。下图追踪输入 {sample.join("，")}
              ，刚刚移动过的数标成金色。最下一行把 16 个 0/1
              输入逐一检验。若去掉最后一个比较器，输入 {firstFailure}{" "}
              就排不好了。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Layer 1 sorts two pairs, layer 2 sends the global minimum to the top and the maximum to the bottom, layer 3 fixes the middle two."
              : "第 1 层把两对数各自排好；第 2 层把最小值送到最上、最大值送到最下；第 3 层整理中间两个。"
          }
        >
          <NetworkFigure en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Comparators, size and depth" : "比较器、规模与深度"}</h2>
        <p>
          {en ? (
            <>
              A comparator [<M>i</M> : <M>j</M>] with <M>i</M> &lt; <M>j</M>{" "}
              replaces (<M>x</M>
              <sub>i</sub>, <M>x</M>
              <sub>j</sub>) by (min, max). A network is a sequence of
              comparators; it <i>sorts</i> if it outputs a nondecreasing
              sequence for every input from a totally ordered set. Its depth is
              the least number of layers when comparators on disjoint wires
              share a layer.
            </>
          ) : (
            <>
              比较器 [<M>i</M> : <M>j</M>]（<M>i</M> &lt; <M>j</M>）把 (<M>x</M>
              <sub>i</sub>, <M>x</M>
              <sub>j</sub>) 换成
              (较小者，较大者)。网络就是一串比较器；若对全序集中的任意输入都输出非降序列，就说它是
              <i>排序网络</i>
              。把作用于不相交线上的比较器归入同一层，最少的层数就是深度。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={en ? "Theorem · the 0-1 principle" : "定理 · 0-1 原理"}
        >
          <p>
            {en
              ? "A comparator network on n wires sorts every input if and only if it sorts all 2^n inputs in {0, 1}^n."
              : "n 根线上的比较器网络能排好所有输入，当且仅当它能排好 {0, 1}^n 中全部 2^n 个输入。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Batcher 1968; Ajtai–Komlós–Szemerédi 1983"
              : "定理 · Batcher 1968；Ajtai–Komlós–Szemerédi 1983"
          }
        >
          <p>
            {en
              ? "For n = 2^k, Batcher's odd–even merge sort is a sorting network of depth and size"
              : "当 n = 2^k 时，Batcher 的奇偶归并排序网络的深度与规模分别为"}
          </p>
          <MathFormula
            value={String.raw`\frac{k(k+1)}{2} \qquad\text{and}\qquad (k^2-k+4)\,2^{k-2}-1 .`}
          />
          <p>
            {en
              ? "The AKS network has depth O(log n) and size O(n log n), which is optimal up to constants."
              : "AKS 网络的深度为 O(log n)、规模为 O(n log n)，在常数意义下都是最优的。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              The matching lower bounds are simple. A network is a comparison
              algorithm, so its size is at least log<sub>2</sub>(<M>n</M>!) = Ω(
              <M>n</M> log <M>n</M>). The top output must depend on all <M>n</M>{" "}
              inputs, and each layer at most doubles the number of inputs a wire
              can depend on, so the depth is at least log
              <sub>2</sub> <M>n</M>.
            </>
          ) : (
            <>
              相应的下界很简单。网络也是比较算法，所以规模至少是 log
              <sub>2</sub>(<M>n</M>!) = Ω(<M>n</M> log <M>n</M>
              )。最上面的输出必须依赖全部 <M>n</M>{" "}
              个输入，而每过一层，一根线所依赖的输入至多翻倍，所以深度至少是 log
              <sub>2</sub> <M>n</M>。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en ? "Why zeros and ones are enough" : "为什么只看 0 和 1 就够了"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Comparators commute with monotone maps."
              : "比较器与单调函数可以交换次序。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Let <M>g</M> be nondecreasing. Then min(<M>g</M>(<M>a</M>),{" "}
                <M>g</M>(<M>b</M>)) = <M>g</M>(min(<M>a</M>, <M>b</M>)) and the
                same for max. Applying this comparator by comparator, if the
                network maps <M>x</M> to <M>y</M>, it maps <M>g</M>(<M>x</M>)
                (applied coordinatewise) to <M>g</M>(<M>y</M>).
              </>
            ) : (
              <>
                设 <M>g</M> 单调不减，则 min(<M>g</M>(<M>a</M>), <M>g</M>(
                <M>b</M>)) = <M>g</M>(min(<M>a</M>, <M>b</M>))，max
                同理。逐个比较器应用这一点：若网络把 <M>x</M> 变成 <M>y</M>
                ，它就把逐分量作用后的 <M>g</M>(<M>x</M>) 变成 <M>g</M>(<M>y</M>
                )。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "A failure on any input becomes a failure on a 0/1 input."
              : "任何输入上的失败，都会变成某个 0/1 输入上的失败。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose the output <M>y</M> on input <M>x</M> has <M>y</M>
                <sub>i</sub> &gt; <M>y</M>
                <sub>i+1</sub>. Take the threshold map <M>g</M>(<M>t</M>) = 1 if{" "}
                <M>t</M> ≥ <M>y</M>
                <sub>i</sub>, else 0. It is nondecreasing, so on the binary
                input <M>g</M>(<M>x</M>) the network outputs <M>g</M>(<M>y</M>),
                which has a 1 in position <M>i</M> and a 0 in position <M>i</M>
                +1. Hence sorting all 0/1 inputs forces sorting everything; the
                other direction is trivial.
              </>
            ) : (
              <>
                设输入 <M>x</M> 的输出 <M>y</M> 有 <M>y</M>
                <sub>i</sub> &gt; <M>y</M>
                <sub>i+1</sub>。取阈值函数：<M>t</M> ≥ <M>y</M>
                <sub>i</sub> 时 <M>g</M>(<M>t</M>) = 1，否则为
                0。它单调不减，所以在 0/1 输入 <M>g</M>(<M>x</M>) 上网络输出{" "}
                <M>g</M>(<M>y</M>
                )，其第 <M>i</M> 位是 1、第 <M>i</M>+1 位是
                0，没有排好。因此排好全部 0/1 输入就能排好一切；反方向显然。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Odd–even merge, checked on 0/1 inputs."
              : "用 0/1 输入验证奇偶归并。"
          }
        >
          <p>
            {en ? (
              <>
                To merge two sorted halves <M>a</M>, <M>b</M> of length <M>m</M>
                , recursively merge their odd-indexed entries into <M>c</M> and
                their even-indexed entries into <M>d</M>, then output <M>c</M>
                <sub>1</sub>, compare (<M>d</M>
                <sub>j</sub>, <M>c</M>
                <sub>j+1</sub>) for <M>j</M> &lt; <M>m</M>, and output <M>d</M>
                <sub>m</sub>. If <M>a</M> has <M>p</M> zeros and <M>b</M> has{" "}
                <M>q</M>, then <M>c</M> has ⌈<M>p</M>/2⌉ + ⌈<M>q</M>/2⌉ zeros
                and <M>d</M> has ⌊<M>p</M>/2⌋ + ⌊<M>q</M>/2⌋, a difference of 0,
                1 or 2. Interleaving <M>c</M>
                <sub>1</sub>, <M>d</M>
                <sub>1</sub>, <M>c</M>
                <sub>2</sub>, … is already sorted for a difference of 0 or 1,
                and for 2 it has exactly one adjacent pair 1, 0, which is one of
                the final comparators. By the 0-1 principle the merge is
                correct.
              </>
            ) : (
              <>
                要归并两段长为 <M>m</M> 的有序序列 <M>a</M>、<M>b</M>
                ，先递归地把两者的奇数位归并成 <M>c</M>、偶数位归并成 <M>d</M>
                ，再输出 <M>c</M>
                <sub>1</sub>，对 <M>j</M> &lt; <M>m</M> 比较 (<M>d</M>
                <sub>j</sub>, <M>c</M>
                <sub>j+1</sub>)，最后输出 <M>d</M>
                <sub>m</sub>。若 <M>a</M> 有 <M>p</M> 个 0、<M>b</M> 有 <M>q</M>{" "}
                个，则 <M>c</M> 有 ⌈<M>p</M>/2⌉ + ⌈<M>q</M>/2⌉ 个 0，<M>d</M> 有
                ⌊<M>p</M>/2⌋ + ⌊<M>q</M>/2⌋ 个，相差 0、1 或 2。交错排列{" "}
                <M>c</M>
                <sub>1</sub>, <M>d</M>
                <sub>1</sub>, <M>c</M>
                <sub>2</sub>, … 在相差 0 或 1 时已经有序；相差 2
                时恰有一对相邻的 1、0，而它正好是最后一层的某个比较器。由 0-1
                原理，归并正确。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={en ? "Count the layers." : "数一数层数。"}
        >
          <p>
            {en ? (
              <>
                The merge of two halves of total length <M>n</M> = 2<sup>j</sup>{" "}
                has depth <M>j</M>: one layer after the two recursive merges,
                which run in parallel. Sorting recursively sorts both halves in
                parallel and then merges, so the depth is 1 + 2 + … + <M>k</M> ={" "}
                <M>k</M>(<M>k</M>+1)/2 = O(log² <M>n</M>). Removing the extra
                log factor needs entirely different ideas: AKS uses expander
                graphs to sort approximately and then repair the few misplaced
                elements.
              </>
            ) : (
              <>
                总长 <M>n</M> = 2<sup>j</sup> 的归并深度为 <M>j</M>
                ：两个递归归并并行进行，之后再加一层。排序先并行地排好两半，再归并，所以深度为
                1 + 2 + … + <M>k</M> = <M>k</M>(<M>k</M>+1)/2 = O(log² <M>n</M>
                )。去掉多出来的对数因子需要全新的想法：AKS
                借助扩张图先做近似排序，再修补少数放错位置的元素。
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
            ? "Is there a simple, explicit sorting network of depth O(log n) with a small constant, practical enough to beat Batcher's for realistic n?"
            : "是否存在简单、显式、常数很小的 O(log n) 深度排序网络，在实际规模下就能胜过 Batcher 网络？"}
        </li>
        <li>
          {en
            ? "What is the smallest constant c such that every n has a sorting network of depth c·log₂ n + o(log n)?"
            : "使每个 n 都有深度 c·log₂ n + o(log n) 的排序网络，最小的常数 c 是多少？"}
        </li>
        <li>
          {en
            ? "The minimum size and minimum depth are known only for small n, found by SAT solvers and exhaustive search. Is there a structural way to pin them down beyond that range?"
            : "最小规模与最小深度只在 n 很小时已知，靠 SAT 求解器与穷举得到。超出这个范围，能否找到结构性的方法确定它们？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
