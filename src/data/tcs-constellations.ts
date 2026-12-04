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
  child(
    "log-rank",
    "rank-lower-bound",
    { zh: "秩下界", en: "Rank lower bound" },
    {
      zh: "一棵深度 d 的协议树能容下多大的秩？",
      en: "How much rank can a depth-d protocol represent?",
    },
    {
      zh: "每个叶子矩形贡献一个秩至多为 1 的矩阵。它们相加恰好得到原表，而深度 d 最多 2ᵈ 个叶。把两个不等式接起来，得到 r≤2ᵈ。",
      en: "Each leaf contributes a rank-at-most-one matrix, the sum recovers the input, and depth d gives at most 2ᵈ leaves. Combine the two inequalities.",
    },
    [-9, 13, 0.05],
  ),
  child(
    "proof-simplification",
    "proof-invariant",
    { zh: "提取不变量", en: "Find an invariant" },
    {
      zh: "长证明里的哪些重复步骤可以共用一个理由？",
      en: "Which repeated steps can share one argument?",
    },
    {
      zh: "给出中间量，猜它在每一步保持的性质。证明初始时成立以及每种操作都保持它，最后再从不变量推出目标。比较两个状态只记奇偶的自动机例子。",
      en: "Find a property true initially and preserved by every move. Use it to infer the goal, as with the parity invariant in a two-state automaton.",
    },
    [12, 12, 0.18],
  ),
  child(
    "mst",
    "mst-cycle-rule",
    { zh: "环性质", en: "Cycle rule" },
    {
      zh: "看到一个环，什么时候可以安全删边？",
      en: "When can an edge be deleted from a cycle?",
    },
    {
      zh: "若某边严格重于环上任何其他边，删它后仍存在一棵最小生成树。试先从假设包含它的 MST 里拿走这条边，再沿环寻找跨割的替换边。",
      en: "If an edge is strictly heaviest on a cycle, remove it from a proposed MST and look around the cycle for a lighter edge crossing the resulting cut.",
    },
    [11, 11, 0.23],
  ),
  child(
    "max-flow",
    "residual-network",
    { zh: "残量网络", en: "Residual networks" },
    {
      zh: "为什么允许撤回已经送过的流？",
      en: "Why can a later path undo flow already sent?",
    },
    {
      zh: "原边剩余容量是还能增加的量，反向残量是还能撤回的量。沿一条残量路径增广后，各中间点的净流量仍为零。试画出单位边 u→v 已满之后的反向残量边。",
      en: "Unused forward capacity allows increases; reverse residual capacity allows cancellation. Augmenting along a residual path preserves conservation at each internal vertex.",
    },
    [-9, 15, 0.13],
  ),
  child(
    "computability",
    "rice-theorem",
    { zh: "Rice 定理", en: "Rice's theorem" },
    {
      zh: "能否写一个程序，判断任意程序是否永远只输出偶数？",
      en: "Can a program decide whether any given program only ever outputs even numbers?",
    },
    {
      zh: "程序“做什么”的任何非平凡性质都不可判定。证明把停机问题嵌进去：先模拟输入程序，若它停机，再表现出目标性质。于是能判定该性质，就能判定停机。",
      en: "Every nontrivial property of what a program computes is undecidable. Embed halting: run the given machine first, and only if it halts behave like a program with the property.",
    },
    [-12, -10, 0.17],
  ),
  child(
    "randomness",
    "pit",
    { zh: "多项式恒等检验", en: "Polynomial identity testing" },
    {
      zh: "两个巨大的代数式是否恒等，随手代入几个数能判断吗？",
      en: "Can plugging in a few random numbers tell whether two huge algebraic expressions are identical?",
    },
    {
      zh: "Schwartz–Zippel 引理：非零的 d 次多项式在有限集 S 上随机取点，取到零点的概率至多 d/|S|。随机算法因此很简单；能否确定性地做到仍是开放问题。Kabanets–Impagliazzo 证明，把它去随机化会推出新的电路下界。",
      en: "Schwartz–Zippel: a nonzero degree-d polynomial vanishes at a random point of Sⁿ with probability at most d/|S|. Deterministic polynomial-time PIT is open, and Kabanets–Impagliazzo showed that derandomizing it would imply new circuit lower bounds.",
    },
    [13, -12, -0.19],
  ),
  child(
    "randomness",
    "primality",
    { zh: "素性检验", en: "Primality testing" },
    {
      zh: "判断一个数是不是素数，必须靠掷硬币吗？",
      en: "Must primality testing flip coins?",
    },
    {
      zh: "Miller–Rabin 是快速的随机算法。2002 年 Agrawal、Kayal、Saxena 证明 PRIMES ∈ P。核心是检验多项式恒等式 (x+a)ⁿ ≡ xⁿ+a，模 n 和 xʳ−1 进行。这是去随机化的著名成功案例。",
      en: "Miller–Rabin is a fast randomized test. In 2002 Agrawal, Kayal and Saxena showed PRIMES ∈ P by checking the polynomial identity (x+a)ⁿ ≡ xⁿ+a modulo n and xʳ−1, a celebrated derandomization.",
    },
    [10, -9, 0.2],
  ),
  child(
    "randomness",
    "expanders",
    { zh: "扩张图", en: "Expander graphs" },
    {
      zh: "边很少的图，能不能像完全图一样“连得很好”？",
      en: "Can a sparse graph be as well connected as a complete one?",
    },
    {
      zh: "扩张图的度数固定，却有很大的谱间隙，随机游走走几步就混合均匀。它能节省随机比特、构造好的纠错码。Reingold 2005 年用它证明了无向连通性可在对数空间内判定（SL = L）。",
      en: "Expanders have constant degree but a large spectral gap, so random walks mix in a few steps. They save random bits, build good codes, and gave Reingold's 2005 proof that undirected connectivity is in log space (SL = L).",
    },
    [12, 11, 0.06],
  ),
  child(
    "information",
    "entropy",
    { zh: "香农熵", en: "Shannon entropy" },
    {
      zh: "一条消息平均至少需要多少比特？",
      en: "How many bits does a message need on average?",
    },
    {
      zh: "H(X) = −Σ p log₂ p。信源编码定理说，最优前缀码的平均长度落在 [H, H+1) 之内。熵也是通信复杂度里信息论下界的基本工具。",
      en: "H(X) = −Σ p log₂ p. The source coding theorem puts the optimal prefix code's average length in [H, H+1). Entropy is also the basic tool behind information-theoretic communication lower bounds.",
    },
    [-9, -14, 0.17],
  ),
  child(
    "information",
    "error-correcting-codes",
    { zh: "纠错码", en: "Error-correcting codes" },
    {
      zh: "加多少冗余，才能纠正 t 个错？",
      en: "How much redundancy corrects t errors?",
    },
    {
      zh: "码字两两之间的汉明距离至少为 2t+1 时，就能纠正 t 个错误。香农 1948 年给出了信道容量。Reed–Solomon 码等代数构造让纠错变得高效，它们也出现在 PCP 和去随机化中。",
      en: "Minimum distance 2t+1 corrects t errors. Shannon (1948) fixed channel capacity; algebraic codes such as Reed–Solomon make decoding efficient and reappear in PCPs and derandomization.",
    },
    [13, -13, 0.11],
  ),
  child(
    "information",
    "information-complexity",
    { zh: "信息复杂度", en: "Information complexity" },
    {
      zh: "对话记录泄露了多少关于输入的信息？",
      en: "How much does a transcript reveal about the inputs?",
    },
    {
      zh: "通信量至少等于对话记录揭示的信息量。信息量在独立副本上可加，因此能证明直和定理。INDEX 和 DISJOINTNESS 的经典下界都可以这样得到。",
      en: "Communication is at least the information a transcript reveals. Information adds up over independent copies, which yields direct-sum theorems and clean lower bounds for INDEX and DISJOINTNESS.",
    },
    [-14, -10, 0.11],
  ),
  child(
    "cryptography",
    "one-way-functions",
    { zh: "单向函数", en: "One-way functions" },
    {
      zh: "有没有容易计算、却难以求逆的函数？",
      en: "Is there a function easy to compute but hard to invert?",
    },
    {
      zh: "单向函数是私钥密码学的最小假设。HILL 证明它能构造伪随机生成器，进而构造对称加密与签名。它的存在蕴含 P ≠ NP，但反过来未知。",
      en: "One-way functions are the minimal assumption for private-key cryptography: by HILL they yield pseudorandom generators, encryption and signatures. Their existence implies P ≠ NP; the converse is unknown.",
    },
    [11, 13, 0.12],
  ),
  child(
    "cryptography",
    "public-key",
    { zh: "公钥密码", en: "Public-key cryptography" },
    {
      zh: "从未见面的两个人，怎样在公开信道上商定密钥？",
      en: "How can strangers agree on a key over a public channel?",
    },
    {
      zh: "Diffie–Hellman（1976）与 RSA（1977）把安全性建立在离散对数、大数分解等数论难题上。Shor 算法能在量子计算机上解决这两个问题，这推动了格密码的发展。",
      en: "Diffie–Hellman (1976) and RSA (1977) rest on discrete logarithms and factoring. Shor's algorithm solves both on a quantum computer, which drives the move to lattice-based schemes.",
    },
    [11, 9, 0.15],
  ),
  child(
    "cryptography",
    "zero-knowledge",
    { zh: "零知识证明", en: "Zero-knowledge proofs" },
    {
      zh: "能否让人相信你知道一个解，却不透露这个解的任何内容？",
      en: "Can you convince someone you know a solution without revealing anything about it?",
    },
    {
      zh: "Goldwasser–Micali–Rackoff（1985）定义了零知识。GMW（1986）证明，若单向函数存在，每个 NP 语言都有零知识证明。例如证明者每轮随机置换图三着色的颜色，验证者只抽查一条边。",
      en: "Defined by Goldwasser–Micali–Rackoff (1985). GMW (1986) showed that if one-way functions exist, every NP language has a zero-knowledge proof: e.g. permute a 3-colouring each round and let the verifier inspect one edge.",
    },
    [-8, -11, -0.11],
  ),
  child(
    "cryptography",
    "pseudorandom-functions",
    { zh: "伪随机函数", en: "Pseudorandom functions" },
    {
      zh: "一个短密钥，能否撑起一张看起来完全随机的巨大函数表？",
      en: "Can a short key stand in for an exponentially large random table?",
    },
    {
      zh: "GGM（1984）把长度加倍的伪随机生成器排成一棵深度为 n 的二叉树，输入的每一位决定向左还是向右走。对多项式时间的区分者，它与真随机函数不可区分。",
      en: "GGM (1984) arranges a length-doubling generator in a depth-n tree; each input bit picks left or right. No polynomial-time distinguisher tells it from a random function.",
    },
    [14, 11, 0.0],
  ),
  child(
    "connections",
    "pac-learning",
    { zh: "PAC 学习", en: "PAC learning" },
    {
      zh: "看多少个例子，才能大概率学到近似正确的规则？",
      en: "How many examples make a rule probably approximately correct?",
    },
    {
      zh: "Valiant（1984）提出 PAC 模型。对一个概念类，所需样本数大致与它的 VC 维成正比。计算复杂度在这里很关键：有些类样本够用，但在密码学假设下无法高效学习。",
      en: "Valiant (1984). The sample complexity of a class scales with its VC dimension; computation matters too: some classes are learnable from few samples yet hard to learn efficiently under cryptographic assumptions.",
    },
    [12, 12, 0.03],
  ),
  child(
    "connections",
    "quantum-shor",
    { zh: "量子计算与 Shor", en: "Quantum computing and Shor" },
    {
      zh: "量子计算机比经典计算机强在哪里？",
      en: "Where do quantum computers beat classical ones?",
    },
    {
      zh: "Shor（1994）把分解大数归结为求周期，再用量子傅里叶变换在多项式时间内解决。BQP 与 NP 的关系仍然未知，没有证据表明量子计算机能解 NP 完全问题。",
      en: "Shor (1994) reduces factoring to period finding and solves it with the quantum Fourier transform in polynomial time. How BQP relates to NP is open; there is no evidence it contains NP-complete problems.",
    },
    [-10, -14, -0.09],
  ),
  child(
    "connections",
    "nash-ppad",
    { zh: "纳什均衡与 PPAD", en: "Nash equilibria and PPAD" },
    {
      zh: "均衡一定存在，但能不能找得到？",
      en: "Equilibria always exist, but can we find one?",
    },
    {
      zh: "纳什定理保证均衡存在，但证明不是构造性的。Daskalakis–Goldberg–Papadimitriou 与 Chen–Deng 证明，求纳什均衡（两人博弈也一样）是 PPAD 完全的。PPAD 类刻画了“存在性有保证”的搜索问题。",
      en: "Nash's theorem guarantees existence non-constructively. Daskalakis–Goldberg–Papadimitriou and Chen–Deng showed computing an equilibrium, even for two players, is PPAD-complete: a class of search problems whose solutions must exist.",
    },
    [-13, 12, 0.16],
  ),
  child(
    "connections",
    "boolean-fourier",
    { zh: "布尔函数的傅里叶分析", en: "Fourier analysis of Boolean functions" },
    {
      zh: "把布尔函数拆成奇偶函数的叠加，能看出什么？",
      en: "What do we learn by writing a Boolean function as a sum of parities?",
    },
    {
      zh: "f = Σ f̂(S)·χ_S，Parseval 恒等式给出 Σ f̂(S)² = 1。Linial–Mansour–Nisan 证明 AC⁰ 电路的权重集中在低阶项上，于是得到拟多项式时间的学习算法。",
      en: "f = Σ f̂(S)χ_S with Σ f̂(S)² = 1 by Parseval. Linial–Mansour–Nisan showed AC⁰ circuits concentrate on low degrees, giving quasi-polynomial-time learning.",
    },
    [-13, -13, 0.13],
  ),
  child(
    "models",
    "decision-trees",
    { zh: "决策树与灵敏度", en: "Decision trees and sensitivity" },
    {
      zh: "读几个输入位就能算出函数值？",
      en: "How many input bits must be read?",
    },
    {
      zh: "查询复杂度用决策树刻画。Huang（2019）用一页纸证明了灵敏度猜想：deg(f) ≤ s(f)²。查询到通信的提升定理（Göös–Pitassi–Watson）把决策树下界搬到通信复杂度。",
      en: "Query complexity is measured by decision trees. Huang (2019) proved the sensitivity conjecture in a page: deg(f) ≤ s(f)². Query-to-communication lifting (Göös–Pitassi–Watson) transfers decision-tree bounds to communication.",
    },
    [10, -8, -0.01],
  ),
  child(
    "logic",
    "descriptive-complexity",
    { zh: "描述复杂性", en: "Descriptive complexity" },
    {
      zh: "复杂度类能不能不用机器，只用逻辑来定义？",
      en: "Can complexity classes be defined by logic alone?",
    },
    {
      zh: "Fagin（1974）：NP 恰好是存在二阶逻辑能表达的性质。在有序结构上，P 等于一阶逻辑加最小不动点（Immerman–Vardi）。于是 P vs NP 也可以表述成两种逻辑表达能力的比较。",
      en: "Fagin (1974): NP is exactly existential second-order logic. On ordered structures P is first-order logic with least fixed points (Immerman–Vardi), so P vs NP becomes a question about logics.",
    },
    [8, 14, -0.17],
  ),
  child(
    "log-rank",
    "root-rank-bound",
    { zh: "√rank 上界", en: "The \u221arank upper bound" },
    {
      zh: "目前能证明的最好上界是多少？",
      en: "What is the best proven upper bound?",
    },
    {
      zh: "Lovett（2014）证明 D(M) = O(√r · log r)。思路是：低秩符号矩阵里总有一个不太小的单色矩形，找到它、递归下去，再把协议树压平。Sudakov–Tomon（2023）用矩阵差异法去掉了对数因子，得到 O(√r)。",
      en: "Lovett (2014) proved D(M) = O(√r log r): a low-rank sign matrix has a fairly large monochromatic rectangle, so recurse and rebalance the protocol tree. Sudakov–Tomon (2023) removed the log factor via matrix discrepancy, giving O(√r).",
    },
    [-8, 11, 0.11],
  ),
  child(
    "log-rank",
    "quadratic-gap",
    { zh: "平方分离", en: "The quadratic gap" },
    {
      zh: "猜想里的指数 c 至少要多大？",
      en: "How large must the exponent c be?",
    },
    {
      zh: "Göös–Pitassi–Watson（2015）构造的函数满足 D ≈ (log r)²（差一个对数因子），所以 c ≥ 2。在此之前，Kushilevitz 的例子只给出约 1.63 次方。上下界之间仍隔着指数级的差距。",
      en: "Göös–Pitassi–Watson (2015) built functions with D ≈ (log r)², up to log factors, so c ≥ 2; Kushilevitz's earlier example gave about the 1.63 power. Upper and lower bounds remain exponentially apart.",
    },
    [-8, -11, 0.09],
  ),
  child(
    "proof-simplification",
    "zero-one-principle",
    { zh: "0-1 原理", en: "The 0-1 principle" },
    {
      zh: "为什么只验证 0/1 输入就够了？",
      en: "Why do 0/1 inputs suffice?",
    },
    {
      zh: "比较器网络与单调函数可交换：若网络把某个输入排错，用阈值函数把它映成 0/1 串，错误仍会保留。于是 2ⁿ 个 0/1 输入代替了 n! 个排列。一个好的表示，换掉了一大类情形讨论。",
      en: "Comparator networks commute with monotone maps; threshold an unsorted output and the 0/1 image stays unsorted. So 2ⁿ zero-one inputs replace n! permutations: one representation absorbs a whole case analysis.",
    },
    [12, 12, -0.11],
  ),
  child(
    "proof-simplification",
    "automation-delegation",
    { zh: "交给自动化", en: "Delegating to automation" },
    {
      zh: "删掉一行 tactic，证明真的变短了吗？",
      en: "Does deleting a tactic line really shorten a proof?",
    },
    {
      zh: "把几步改写交给 simp 或 omega，行数会变少，但理由并没有变简单。比较证明时应区分两种情况：被移交给自动化的工作，和真正被一个新论证消除掉的工作。",
      en: "Replacing rewrites with simp or omega shortens the text but not the reason. When comparing proofs, separate work delegated to automation from work a new argument genuinely removes.",
    },
    [-10, -8, -0.16],
  ),
  child(
    "complexity",
    "pcp-theorem",
    { zh: "PCP 定理", en: "The PCP theorem" },
    {
      zh: "能否只读证明里的几个比特，就几乎确定它是对的？",
      en: "Can you check a proof by reading only a few of its bits?",
    },
    {
      zh: "NP = PCP(log n, 1)：任何 NP 证明都能改写成一种冗余格式，验证者只用 O(log n) 个随机比特、读常数个位置，就能以常数概率识破任何错误证明。它等价于说，把 MAX-3SAT 近似到某个常数比以内也是 NP 难的，由此开启了近似难度理论。Dinur 2006 年给出了组合证明。",
      en: "NP = PCP(log n, 1): every NP proof can be rewritten redundantly so that a verifier using O(log n) random bits and reading a constant number of positions rejects any false proof with constant probability. Equivalently, approximating MAX-3SAT within some constant ratio is NP-hard, which launched the theory of hardness of approximation. Dinur gave a combinatorial proof in 2006.",
    },
    [14, -14, 0.18],
  ),
  child(
    "complexity",
    "circuit-lower-bounds",
    { zh: "电路下界", en: "Circuit lower bounds" },
    {
      zh: "几乎所有函数都需要大电路，为什么一个具体的都证不出来？",
      en: "Almost every function needs huge circuits. Why can we not prove it for a single explicit one?",
    },
    {
      zh: "Shannon 用计数论证说明，几乎所有 n 元布尔函数都需要指数规模的电路。可对于 NP 中的具体函数，已知最好的一般电路下界只是约 3n。受限模型中有强结果：奇偶函数不在 AC⁰ 中，单调电路计算团需要指数规模。Razborov–Rudich 的“自然证明”屏障解释了为什么常见方法难以走得更远。",
      en: "Shannon's counting argument shows almost every n-bit Boolean function needs exponential-size circuits, yet for explicit functions in NP the best general lower bound is only about 3n. Restricted models have strong results: parity is not in AC⁰, and monotone circuits for clique need exponential size. The Razborov–Rudich natural-proofs barrier explains why familiar techniques stall.",
    },
    [-14, -12, 0.15],
  ),
  child(
    "complexity",
    "interactive-proofs",
    { zh: "交互式证明", en: "Interactive proofs" },
    {
      zh: "如果允许提问和掷硬币，能被说服的命题会多出多少？",
      en: "If the verifier may ask questions and flip coins, how much more can a prover convince it of?",
    },
    {
      zh: "验证者是随机多项式时间机器，可以与全能的证明者来回对话。Shamir 1990 年证明 IP = PSPACE，核心技术是算术化与 sum-check 协议：把布尔公式变成多项式，再逐个变量检验求和。比 NP 更多的东西，因此都能被高效地“说服”。",
      en: "A randomized polynomial-time verifier talks back and forth with an all-powerful prover. Shamir proved IP = PSPACE in 1990 using arithmetization and the sum-check protocol: turn a Boolean formula into a polynomial and verify a huge sum one variable at a time. Far more than NP can thus be checked efficiently by conversation.",
    },
    [-10, -15, -0.14],
  ),
  child(
    "algorithms",
    "shortest-paths",
    { zh: "最短路径", en: "Shortest paths" },
    {
      zh: "为什么 Dijkstra 能一次就把每个点的距离定下来？",
      en: "Why can Dijkstra fix each vertex's distance once and for all?",
    },
    {
      zh: "边权非负时，暂定距离最小的点不可能再被改进：任何更短的路径都必须先经过一个更远的点。配合 Fibonacci 堆，Dijkstra 的时间是 O(m + n log n)。有负权时用 Bellman–Ford，O(nm)。2025 年 Duan 等人在有向图上首次突破了这种“需要排序”的瓶颈。",
      en: "With nonnegative weights, the vertex with the smallest tentative distance can never be improved: any shorter path would first pass a farther vertex. With Fibonacci heaps Dijkstra runs in O(m + n log n); negative weights need Bellman–Ford in O(nm). In 2025 Duan et al. broke this sorting barrier for directed graphs.",
    },
    [-12, 12, 0.16],
  ),
  child(
    "algorithms",
    "linear-programming",
    { zh: "线性规划与对偶", en: "Linear programming and duality" },
    {
      zh: "为什么每个最大化问题背后都藏着一个最小化问题？",
      en: "Why does every maximization problem hide a minimization problem?",
    },
    {
      zh: "给约束各配一个非负乘子并相加，就得到目标值的上界；最好的上界本身又是一个线性规划，即对偶。强对偶定理说两者最优值相等，最大流最小割是它的一个特例。单纯形法在 Klee–Minty 例子上需要指数步，椭球法（Khachiyan 1979）首次给出多项式时间算法。",
      en: "Multiply each constraint by a nonnegative weight and add: you get an upper bound on the objective, and the best such bound is itself a linear program, the dual. Strong duality says the two optima are equal; max-flow/min-cut is a special case. The simplex method takes exponentially many steps on Klee–Minty cubes; the ellipsoid method (Khachiyan, 1979) was the first polynomial-time algorithm.",
    },
    [10, 15, -0.15],
  ),
  child(
    "algorithms",
    "dynamic-programming",
    { zh: "动态规划", en: "Dynamic programming" },
    {
      zh: "一个指数大的搜索空间，怎样折叠成一张多项式大小的表？",
      en: "How does an exponential search space fold into a polynomial-size table?",
    },
    {
      zh: "当最优解由子问题的最优解拼成、而子问题又大量重复时，只需把每个子问题算一次并记表。编辑距离用 n×n 的表在 O(n²) 时间求出。Backurs 与 Indyk 证明，若 SETH 成立，则不存在 O(n^{2−ε}) 的算法，这张表在某种意义上无法再压缩。",
      en: "When optimal solutions are built from optimal subsolutions and subproblems repeat, compute each once and store it. Edit distance fills an n×n table in O(n²) time. Backurs and Indyk showed that under SETH no O(n^{2−ε}) algorithm exists, so the table is, in a precise sense, incompressible.",
    },
    [-14, 10, -0.18],
  ),
  child(
    "randomness",
    "markov-chains",
    { zh: "马尔可夫链与混合", en: "Markov chains and mixing" },
    {
      zh: "一副牌要洗几次，才算洗匀了？",
      en: "How many shuffles make a deck random?",
    },
    {
      zh: "随机游走的混合时间由转移矩阵的谱隙控制：谱隙越大，分布越快趋于平稳。Bayer 与 Diaconis 证明 52 张牌大约 7 次鸽尾洗牌就足够。快速混合的链是近似计数与采样的核心工具，例如 Jerrum–Sinclair–Vigoda 用它近似计算积和式。",
      en: "The mixing time of a random walk is governed by the spectral gap of its transition matrix: the larger the gap, the faster it reaches stationarity. Bayer and Diaconis showed about seven riffle shuffles suffice for 52 cards. Rapidly mixing chains drive approximate counting and sampling, e.g. Jerrum–Sinclair–Vigoda's approximation of the permanent.",
    },
    [12, -12, 0.19],
  ),
  child(
    "logic",
    "resolution",
    { zh: "归结与证明复杂性", en: "Resolution and proof complexity" },
    {
      zh: "证明一个公式不可满足，最短的证明有多长？",
      en: "How long must a proof of unsatisfiability be?",
    },
    {
      zh: "归结规则只有一条：由 (A∨x) 和 (B∨¬x) 推出 (A∨B)，推出空子句即证明不可满足。Haken 1985 年证明鸽笼公式需要指数长的归结证明。Cook–Reckhow 指出：NP ≠ coNP 当且仅当没有任何证明系统能给所有重言式多项式长的证明。现代 SAT 求解器本质上就在搜索归结证明。",
      en: "Resolution has one rule: from (A∨x) and (B∨¬x) derive (A∨B); deriving the empty clause refutes the formula. Haken (1985) showed pigeonhole formulas need exponentially long resolution proofs. Cook and Reckhow observed that NP ≠ coNP iff no proof system has polynomial-size proofs of all tautologies. Modern SAT solvers essentially search for resolution proofs.",
    },
    [-12, 14, 0.14],
  ),
  child(
    "computability",
    "turing-machines",
    { zh: "图灵机", en: "Turing machines" },
    {
      zh: "一条纸带加一张有限规则表，为什么足以表达一切计算？",
      en: "Why are a tape and a finite rule table enough for every computation?",
    },
    {
      zh: "Turing 1936 年用读写头、纸带和有限状态表刻画“机械计算”，并构造出能模拟任何机器的通用图灵机。它与 λ 演算、递归函数等模型能力相同，这支撑了 Church–Turing 论题。多带机器只能带来平方级的加速，所以多项式时间这一概念不依赖具体模型。",
      en: "In 1936 Turing modelled mechanical computation with a head, a tape and a finite state table, and built a universal machine that simulates any other. It is equivalent to the λ-calculus and recursive functions, supporting the Church–Turing thesis. Extra tapes give at most a quadratic speedup, so polynomial time does not depend on the model.",
    },
    [-15, -11, -0.17],
  ),
  child(
    "information",
    "kolmogorov",
    { zh: "柯氏复杂度", en: "Kolmogorov complexity" },
    {
      zh: "一串数字“随机”到底是什么意思？",
      en: "What does it mean for a single string to be random?",
    },
    {
      zh: "K(x) 是输出 x 的最短程序的长度。计数可知，每个长度 n 都至少有一个串满足 K(x) ≥ n，这样的串就是不可压缩的，也就是随机的。K 本身不可计算，论证类似贝里悖论。“不可压缩方法”能为许多组合与算法下界给出简洁证明。",
      en: "K(x) is the length of the shortest program that prints x. Counting shows that for every n some string of length n has K(x) ≥ n; such incompressible strings are the random ones. K itself is uncomputable, by an argument akin to Berry's paradox. The incompressibility method gives short proofs of many combinatorial and algorithmic lower bounds.",
    },
    [12, 12, -0.16],
  ),
  child(
    "cryptography",
    "lattice-crypto",
    { zh: "格密码", en: "Lattice cryptography" },
    {
      zh: "量子计算机来了，什么样的密码还安全？",
      en: "Which cryptography survives quantum computers?",
    },
    {
      zh: "LWE 问题（Regev 2005）：给出许多带小噪声的模 q 线性方程，求出秘密向量。它的平均情形难度可以归约到格上最坏情形问题的难度，目前也没有已知的量子算法能有效求解。LWE 支撑了 NIST 2024 年发布的后量子标准 ML-KEM，也是全同态加密的基础。",
      en: "Learning With Errors (Regev, 2005): recover a secret vector from many linear equations mod q perturbed by small noise. Its average-case hardness reduces to worst-case lattice problems, and no efficient quantum algorithm is known. LWE underlies NIST's 2024 post-quantum standard ML-KEM and fully homomorphic encryption.",
    },
    [14, 13, 0.17],
  ),
  child(
    "connections",
    "differential-privacy",
    { zh: "差分隐私", en: "Differential privacy" },
    {
      zh: "发布统计结果时，怎样让任何一个人的数据几乎不影响输出？",
      en: "How can a statistic be published so that no single person's data matters much?",
    },
    {
      zh: "一个随机算法是 ε-差分隐私的，如果任意两个只差一条记录的数据集，输出任何结果的概率之比都不超过 e^ε。最简单的实现是 Laplace 机制：加上尺度为 Δ/ε 的噪声。隐私损失可以组合累加。这一定义由 Dwork、McSherry、Nissim、Smith 于 2006 年提出，美国 2020 年人口普查采用了它。",
      en: "A randomized algorithm is ε-differentially private if, for any two datasets differing in one record, the probability of any output changes by at most a factor e^ε. The Laplace mechanism adds noise of scale Δ/ε, and privacy losses compose. Defined by Dwork, McSherry, Nissim and Smith in 2006, it was used for the 2020 US Census.",
    },
    [-12, 12, 0.15],
  ),
  child(
    "connections",
    "online-algorithms",
    { zh: "在线算法与竞争比", en: "Online algorithms" },
    {
      zh: "不知道明天会发生什么，决策能比事后诸葛亮差多少？",
      en: "Without knowing the future, how much worse than hindsight must you do?",
    },
    {
      zh: "竞争比衡量在线算法与知道全部输入的最优解之差。租雪具问题：一直租，直到租金达到买价再买，代价至多是最优的两倍，且确定性算法无法更好。缓存替换中 LRU 是 k-竞争的，这对确定性算法是最优的；随机化的标记算法能做到 O(log k)。",
      en: "The competitive ratio compares an online algorithm with the optimum that sees the whole input. Ski rental: rent until the rent paid equals the purchase price, then buy; this costs at most twice the optimum, and no deterministic algorithm does better. For paging, LRU is k-competitive, optimal among deterministic algorithms, while randomized marking achieves O(log k).",
    },
    [-15, 10, -0.14],
  ),
] as const;

export const satelliteById = new Map(
  tcsSatellites.map((item) => [item.node.id, item]),
);

export const skyLinks: ReadonlyArray<readonly [string, string]> =
  tcsSatellites.map(({ parent, node }) => [parent, node.id]);
