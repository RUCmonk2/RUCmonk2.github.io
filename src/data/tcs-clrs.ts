import type { Localized } from "./learning/types";
import type { TcsNode } from "./tcs-map";

const copy = (zh: string, en: string): Localized => ({ zh, en });
export const clrsUrl =
  "https://mitpress.ublish.com/book/introduction-to-algorithms-4";
export const clrsCourses = [
  {
    id: "amortized-analysis",
    field: "algorithms",
    x: -200,
    y: 247,
    dz: 169,
    size: 6.3,
    importance: 1,
  },
  {
    id: "np-completeness",
    field: "complexity",
    x: 190,
    y: -19,
    dz: 149,
    size: 6.2,
    importance: 1,
  },
  {
    id: "randomized-algorithms",
    field: "randomness",
    x: 465,
    y: -350,
    dz: 120,
    size: 6,
    importance: 1,
  },
] as const;

export const clrsPlanets = [
  { id: "aggregate-analysis", parent: "amortized-analysis", dx: -140, dy: -82 },
  { id: "accounting-method", parent: "amortized-analysis", dx: -139, dy: 44 },
  { id: "potential-method", parent: "amortized-analysis", dx: 12, dy: 136 },
  { id: "dynamic-tables", parent: "amortized-analysis", dx: 103, dy: 50 },
  { id: "binary-counter", parent: "amortized-analysis", dx: 38, dy: -119 },
  { id: "np-certificates", parent: "np-completeness", dx: -66, dy: -126 },
  { id: "polynomial-reductions", parent: "np-completeness", dx: 108, dy: -103 },
  { id: "clique-problem", parent: "np-completeness", dx: 132, dy: 28 },
  { id: "vertex-cover-hardness", parent: "np-completeness", dx: -19, dy: 116 },
  {
    id: "random-indicators",
    parent: "randomized-algorithms",
    dx: -152,
    dy: -52,
  },
  {
    id: "randomized-quicksort",
    parent: "randomized-algorithms",
    dx: 58,
    dy: -100,
  },
  {
    id: "random-correctness",
    parent: "randomized-algorithms",
    dx: 133,
    dy: 63,
  },
] as const;

export const clrsMoons = [
  {
    id: "clrs-16-1-3",
    parent: "aggregate-analysis",
    dx: -35,
    dy: 36,
    exercise: true,
  },
  {
    id: "clrs-16-3-2",
    parent: "potential-method",
    dx: 38,
    dy: 34,
    exercise: true,
  },
  {
    id: "clrs-5-2-5",
    parent: "random-indicators",
    dx: -40,
    dy: 34,
    exercise: true,
  },
  {
    id: "clrs-5-2-6",
    parent: "random-indicators",
    dx: 32,
    dy: 40,
    exercise: true,
  },
  {
    id: "clrs-34-5-1",
    parent: "clique-problem",
    dx: 43,
    dy: 33,
    exercise: true,
  },
] as const;

const rows = [
  [
    "amortized-analysis",
    "摊还分析",
    "Amortized analysis",
    "一次扩容很贵，为什么连续插入仍然便宜？",
    "Why can insertion be cheap over a sequence?",
    "把一串操作整体计费。同一张动态表先后用聚合、记账和势能三种方法来算。",
    "CLRS §16",
  ],
  [
    "aggregate-analysis",
    "聚合分析",
    "Aggregate analysis",
    "怎样直接算完所有昂贵操作的总成本？",
    "How can we sum all expensive operations?",
    "按代价真正发生的次数分组，最后把总成本除以操作数。",
    "CLRS §16.1",
  ],
  [
    "accounting-method",
    "记账法",
    "Accounting method",
    "该向哪一次操作收费，才能支付以后那次昂贵操作？",
    "Which earlier operations should pay the next large bill?",
    "把多收的单位存在元素或位置上，逐步证明余额足够。",
    "CLRS §16.2",
  ],
  [
    "potential-method",
    "势能函数",
    "Potential functions",
    "看见一次大支出，怎样猜出能抵消它的状态量？",
    "How do we find a potential that pays for a large cost?",
    "把攒下的工作记在状态里，用势能差分把局部账单和整段真实成本接起来。",
    "CLRS §16.3",
  ],
  [
    "dynamic-tables",
    "动态表扩容与缩容",
    "Dynamic tables",
    "扩容和缩容都跟着负载走，阈值怎样选才不会来回搬家？",
    "Which thresholds prevent resize thrashing?",
    "在同一个表上比较倍增、固定步长和带滞后的缩容，并推导双向势能。",
    "CLRS §16.4",
  ],
  [
    "binary-counter",
    "二进制计数器",
    "Binary counters",
    "从 0111 加到 1000 翻了四位，为什么平均不到两位？",
    "Why do carries average fewer than two bit flips?",
    "从位翻转频率和 1 的个数分别看同一串进位。",
    "CLRS §§16.1–16.3",
  ],
  [
    "np-completeness",
    "NP 与 NP 完全性",
    "NP and NP-completeness",
    "怎样区分验得快、找得快和至少与所有 NP 问题一样难？",
    "How do checking, solving, and NP-hardness differ?",
    "从三类判定问题的证书出发，再把归约和 NP 完全性接起来。",
    "CLRS §34",
  ],
  [
    "np-certificates",
    "判定问题与证书",
    "Decision problems and certificates",
    "为什么验证路径很快本身不能推出存在快速算法？",
    "Why does checking a proposed path differ from finding it?",
    "用量词明确证书刻画，逐个写出验证器的输入、条件和开销。",
    "CLRS §§34.1–34.2",
  ],
  [
    "polynomial-reductions",
    "多项式归约",
    "Polynomial reductions",
    "用 B 的工具解 A，箭头为什么是 A 指向 B？",
    "Why does the arrow point toward the available solver?",
    "从 3-SAT 到 CLIQUE，逐条连边、走完证明正反两向，再换成互补图的归约。",
    "CLRS §§34.3–34.5",
  ],
  [
    "clique-problem",
    "团与团判定",
    "CLIQUE",
    "为什么只要少一条边，三个顶点就不能组成一个三团？",
    "Why does one missing edge ruin a triangle clique?",
    "先认出团与独立集，再看可核对的证书和二者之间的补图变换。",
    "CLRS §34.5.1",
  ],
  [
    "vertex-cover-hardness",
    "顶点覆盖为何困难",
    "Vertex Cover hardness",
    "怎样把团的大小变成覆盖边所需的顶点数？",
    "How does clique size translate to vertex cover size?",
    "先取补图，再取顶点集合的补集。把两个取补的作用分别写清楚。",
    "CLRS §34.5.2",
  ],
  [
    "randomized-algorithms",
    "随机算法",
    "Randomized algorithms",
    "对同一个输入掷骰子，可以改变哪一种保证？",
    "What guarantee changes when an algorithm tosses coins?",
    "把输入和内部随机性分开，用指示变量分析成本、成功概率和错误。",
    "CLRS §§5、7",
  ],
  [
    "random-indicators",
    "指示变量与期望",
    "Indicators and expectation",
    "有依赖的随机事件为什么也能逐个计数？",
    "Why can dependent events still be counted separately?",
    "从帽子问题、逆序数、哈希碰撞过渡到快速排序的两两比较。",
    "CLRS §5.2",
  ],
  [
    "randomized-quicksort",
    "随机快速排序",
    "Randomized quicksort",
    "两个元素在什么情况下会被比较？",
    "Exactly when do two keys get compared?",
    "沿区间中第一颗枢轴推导精确期望，并用固定输入区分期望时间与最坏时间。",
    "CLRS §§7.3–7.4",
  ],
  [
    "random-correctness",
    "正确性、概率界与重试",
    "Correctness and probability bounds",
    "什么时候增加运行次数，会让错误概率真的下降？",
    "When does repetition actually lower error?",
    "比较 Las Vegas 与 Monte Carlo，追踪单次错误、独立随机位和重试成本。",
    "CLRS §5，MIT 6.046J",
  ],
  [
    "clrs-16-1-3",
    "CLRS 16.1-3",
    "CLRS 16.1-3",
    "按 2 的幂发生的高代价，怎样直接加总？",
    "Sum costs that spike at powers of two.",
    "第四版 §16.1 第 3 题。关注几何级数怎样控制尖峰的总成本。",
    "CLRS 4e · 16.1-3",
  ],
  [
    "clrs-16-3-2",
    "CLRS 16.3-2",
    "CLRS 16.3-2",
    "能为按 2 的幂出现的昂贵操作构造势能吗？",
    "Find a potential for spikes at powers of two.",
    "第四版 §16.3 第 2 题。把上一颗卫星的聚合证明重写成状态差分。",
    "CLRS 4e · 16.3-2",
  ],
  [
    "clrs-5-2-5",
    "CLRS 5.2-5",
    "CLRS 5.2-5",
    "随机归还帽子时，平均有多少人拿对？",
    "How many hats go to their owners on average?",
    "第四版 §5.2 第 5 题。从一顶帽子开始定义指示变量。",
    "CLRS 4e · 5.2-5",
  ],
  [
    "clrs-5-2-6",
    "CLRS 5.2-6",
    "CLRS 5.2-6",
    "随机排列的逆序对能按元素对计数吗？",
    "Count inversions by pairs.",
    "第四版 §5.2 第 6 题。给每对位置加一个指示变量。",
    "CLRS 4e · 5.2-6",
  ],
  [
    "clrs-34-5-1",
    "CLRS 34.5-1",
    "CLRS 34.5-1",
    "把模式图换成完全图，会得到哪个熟悉的问题？",
    "What familiar problem arises for complete pattern graphs?",
    "第三版 §34.5 第 1 题，用团归约到子图同构。辨认子图和诱导子图的条件。",
    "CLRS 3e · 34.5-1",
  ],
] as const;

export const clrsNodes: readonly TcsNode[] = rows.map(
  ([id, zh, en, qZh, qEn, description]) => ({
    id,
    title: copy(zh, en),
    question: copy(qZh, qEn),
    description: copy(description, qEn),
    kind: "case",
  }),
);
export const clrsSections = new Map<string, string>([
  ...rows.map((row) => [row[0], row[6]] as [string, string]),
  ["vertex-cover", "CLRS §§35.1、35.4"],
]);
const parentEntries = [...clrsPlanets, ...clrsMoons];
export const clrsParent = new Map<string, string>(
  parentEntries.map(({ id, parent }) => [id, parent]),
);

export const clrsConnections = [
  {
    a: "amortized-analysis",
    b: "potential-method",
    type: "prerequisite",
    reason: copy(
      "先分清逐次最坏界与任意操作序列的总界，再给状态定势能。",
      "Distinguish a sequence bound from an individual worst case before defining potential.",
    ),
  },
  {
    a: "potential-method",
    b: "dynamic-tables",
    type: "method",
    reason: copy(
      "扩容与缩容需要攒两种信用，分段势能把两份账合起来。",
      "A piecewise potential pays for growth and shrinking.",
    ),
  },
  {
    a: "binary-counter",
    b: "potential-method",
    type: "method",
    reason: copy(
      "尾部的 1 翻成 0 时，恰好释放为这些翻转积攒的信用。",
      "Flipping trailing ones releases exactly the credit saved on them.",
    ),
  },
  {
    a: "np-certificates",
    b: "polynomial-reductions",
    type: "prerequisite",
    reason: copy(
      "先写清目标是哪个判定语言及其证书，再证明难度怎样转过去。",
      "Specify the language and verifier before transferring hardness.",
    ),
  },
  {
    a: "np-completeness",
    b: "p-vs-np",
    type: "method",
    reason: copy(
      "只要一个 NP 完全问题有多项式时间算法，所有 NP 问题就都有。",
      "One polynomial-time NP-complete problem implies P = NP.",
    ),
  },
  {
    a: "clique-problem",
    b: "polynomial-reductions",
    type: "prerequisite",
    reason: copy(
      "3-SAT 构造中的每条边表示两个文字能同时成立，目标证书是一个团。",
      "Edges encode compatible literals and the target witness is a clique.",
    ),
  },
  {
    a: "polynomial-reductions",
    b: "vertex-cover-hardness",
    type: "method",
    reason: copy(
      "团经补图成为独立集，再取顶点集合的补集就得到顶点覆盖。",
      "Complement the graph, then complement its independent set.",
    ),
  },
  {
    a: "random-indicators",
    b: "randomized-quicksort",
    type: "prerequisite",
    reason: copy(
      "对每对元素定义比较指示变量，再用期望线性性汇总。",
      "Sum the pairwise comparison indicators.",
    ),
  },
  {
    a: "randomized-algorithms",
    b: "mst",
    type: "method",
    reason: copy(
      "随机抽样缩小候选集合，确定性的环性质保证每次删边安全。",
      "Sampling reduces the candidate set; the cycle property makes deletions safe.",
    ),
  },
] as const;

// Distinct articles about the same mathematical object visit each other's skies.
const twinGroups = [
  ["vertex-cover-hardness", "vertex-cover"],
  ["polynomial-reductions", "sat-completeness", "many-one"],
];
export function sameTheme(id: string | null | undefined) {
  const group = twinGroups.find((items) => id && items.includes(id));
  return group?.filter((item) => item !== id) ?? [];
}
