import type { Localized } from "./learning/types";
import type { TcsNode } from "./tcs-map";

type Satellite = {
  parent: string;
  node: TcsNode;
  orbit: readonly [number, number, number];
};

function child(
  parent: string,
  id: string,
  title: Localized,
  question: Localized,
  description: Localized,
  orbit: Satellite["orbit"],
): Satellite {
  return {
    parent,
    orbit,
    node: { id, title, question, description, kind: "branch" },
  };
}

export const tcsSatellites = [
  child(
    "computability",
    "finite-automata",
    { zh: "有限自动机", en: "Finite automata" },
    {
      zh: "两状态机能记住多少种前缀？",
      en: "What can a two-state machine remember about its prefix?",
    },
    {
      zh: "用偶、奇两个状态读二进制串。读 1 就翻转，读 0 保持。逐步归纳：任何前缀读完时，状态恰好记录其中 1 的个数模 2。两种不同奇偶的前缀必须落到不同状态，否则同一个后缀会给出同一答案。",
      en: "Track parity with two states. A one flips the state and a zero preserves it. Induct on the prefix length, then observe why prefixes of different parity cannot share a state.",
    },
    [-11, -11, -0.04],
  ),
  child(
    "computability",
    "pushdown-automata",
    { zh: "下推自动机", en: "Pushdown automata" },
    {
      zh: "给机器一个栈，怎样判断括号配对？",
      en: "How does a stack check balanced parentheses?",
    },
    {
      zh: "读到左括号就入栈，读到右括号就出栈。空栈时读到右括号，说明有一个前缀先出现了多余的闭括号。输入结束后栈必须为空。试追踪 (()()) 中每一步的栈高，再和 (() 比较。",
      en: "Push on an opening parenthesis and pop on a closing one. Reject on underflow and require an empty stack at the end. Trace the stack height on (()()) and compare it to (() .",
    },
    [11, -10, 0.1],
  ),
  child(
    "computability",
    "halting-problem",
    { zh: "停机问题", en: "Halting problem" },
    {
      zh: "为什么一个通用停机判定器会被自己的输入反驳？",
      en: "Why does self-input defeat a general halting decider?",
    },
    {
      zh: "假如 H(P,x) 会判断 P 在 x 上停不停机，就造 D(P) 来反着 H(P,P) 做。H 判会停，D 就循环。H 判不会停，D 就停。把 D 交给它自己，两种判断都被 D 的实际行为否定。",
      en: "Assume H decides whether P halts on x. Build D(P) to do the opposite of H(P,P): loop after a predicted halt and halt after a predicted loop. Both predictions for D(D) fail.",
    },
    [-13, 15, 0.24],
  ),
  child(
    "algorithms",
    "greedy-method",
    { zh: "贪心与交换", en: "Greedy exchange" },
    {
      zh: "交换一次，何时足以证明局部选择安全？",
      en: "When does one exchange justify a greedy choice?",
    },
    {
      zh: "设一棵最小生成树缺了某个割上唯一最轻的边，先加入这条边。它与原树形成一个环。环里必有另一条跨割边，换掉这条较重边就形成矛盾。真正的工作是找得到一条可换、换完仍可行的边。",
      en: "Add the unique lightest edge of a cut to a minimum spanning tree that lacks it. The cycle contains a second crossing edge. Replacing that heavier edge preserves feasibility and contradicts optimality.",
    },
    [-9, -12, 0.06],
  ),
  child(
    "complexity",
    "many-one",
    { zh: "多对一归约", en: "Many-one reductions" },
    {
      zh: "为什么把 A 变成 B 可以把 B 的算法拿回来解 A？",
      en: "Why does converting instances of A into B let a solver for B solve A?",
    },
    {
      zh: "寻找能在多项式时间算出的 f，使 x∈A 当且仅当 f(x)∈B。先算 f(x)，再让 B 的判定器回答。试用这套记账说清：要证明 B 困难，应把已知的困难问题放在箭头哪一边？",
      en: "Find a polynomial-time f such that x lies in A exactly when f(x) lies in B. Compute f(x), then run the solver for B. To show B is hard, which end should hold the already hard problem?",
    },
    [13, 11, 0.31],
  ),
  child(
    "randomness",
    "derandomization",
    { zh: "条件期望法", en: "Conditional expectation" },
    {
      zh: "如何不用掷骰子也找到切过一半边的割？",
      en: "How can we cut half the edges without tossing a coin?",
    },
    {
      zh: "每一步固定一个顶点的标签。暂未固定的部分仍按均匀随机理解。当前条件期望是把下一点置 0 与置 1 后两种条件期望的平均，选较大的那个值。最后随机性耗尽，真实割大小不小于初始期望。",
      en: "Fix one vertex at a time and leave the rest uniformly random. The current conditional expectation is the average of the values for the two possible assignments. Choose the larger value until the cut is fully determined.",
    },
    [12, -9, 0.35],
  ),
  child(
    "models",
    "communication",
    { zh: "通信复杂性", en: "Communication complexity" },
    {
      zh: "为什么把空间状态发给另一人就能证明下界？",
      en: "Why can sending a memory state prove a space lower bound?",
    },
    {
      zh: "让 Alice 处理流的前缀，把内存状态发给 Bob。Bob 接着处理后缀。若这能解决一个需要 n 比特的确定性单向通信问题，内存状态也至少需要 n 比特。证明要把双方各自输入确实编码进各自那一段流。",
      en: "Alice processes the prefix and sends her memory state. Bob resumes on the suffix. A deterministic one-way lower bound of n bits therefore gives a space lower bound, provided the two inputs can be encoded separately.",
    },
    [10, 13, 0.12],
  ),
  child(
    "information",
    "prefix-codes",
    { zh: "前缀编码", en: "Prefix coding" },
    {
      zh: "为什么 0、10、11 可以无分隔符串起来？",
      en: "Why can 0, 10 and 11 be concatenated without separators?",
    },
    {
      zh: "从根按位沿二叉树走，走到叶子就输出一个符号并回到根。三个码字都在叶端，谁也不是别人的前缀。试将 010110 解成三个码字类型，并在同一棵树上标出来。",
      en: "Walk a binary tree according to the bits, output at a leaf, and return to the root. Try decoding 010110 with these three codeword types.",
    },
    [10, -11, 0.3],
  ),
] as const;

export const satelliteById = new Map(
  tcsSatellites.map((item) => [item.node.id, item]),
);

export const skyLinks: ReadonlyArray<readonly [string, string]> =
  tcsSatellites.map(({ parent, node }) => [parent, node.id]);
