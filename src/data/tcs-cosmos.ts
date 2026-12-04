// One shared sky for every lens. Coordinates are world units (≈ px at zoom 1),
// origin at the centre of the sky. Lenses only change brightness, never position.

export type Rgb = readonly [number, number, number];

export type CosmosNebula = {
  id: string;
  x: number;
  y: number;
  z: number;
  r: number;
  color: Rgb;
};

export type CosmosStar = {
  id: string;
  x: number;
  y: number;
  field: string;
  dz: number;
  classic?: boolean;
  /** core radius in px at zoom 1 */
  size: number;
  /** 1 = research line (always visible), 2 = main problem, 3 = appears when zoomed in */
  importance: 1 | 2 | 3;
};

export type CosmosPlanet = {
  id: string;
  parent: string;
  dx: number;
  dy: number;
};

export const cosmosNebulae: readonly CosmosNebula[] = [
  { id: "complexity", x: -40, y: -150, z: 0, r: 300, color: [120, 170, 190] },
  { id: "models", x: 320, y: -10, z: 120, r: 220, color: [110, 150, 185] },
  { id: "logic", x: -360, y: 150, z: -150, r: 250, color: [150, 135, 190] },
  { id: "algorithms", x: 110, y: 300, z: 60, r: 270, color: [110, 175, 160] },
  {
    id: "computability",
    x: -640,
    y: -10,
    z: -320,
    r: 210,
    color: [170, 150, 120],
  },
  {
    id: "randomness",
    x: 560,
    y: -270,
    z: -260,
    r: 220,
    color: [140, 160, 200],
  },
  { id: "information", x: 640, y: 60, z: -80, r: 190, color: [130, 170, 170] },
  {
    id: "cryptography",
    x: 720,
    y: 320,
    z: -380,
    r: 180,
    color: [160, 130, 170],
  },
  {
    id: "connections",
    x: -640,
    y: 340,
    z: -420,
    r: 200,
    color: [150, 150, 120],
  },
];

export const cosmosStars: readonly CosmosStar[] = [
  {
    id: "log-rank",
    field: "complexity",
    dz: 150,
    x: -160,
    y: -180,
    size: 7,
    importance: 1,
  },
  {
    id: "proof-simplification",
    field: "logic",
    dz: 170,
    x: -300,
    y: 120,
    size: 7,
    importance: 1,
  },
  {
    id: "rectangles",
    field: "complexity",
    dz: 60,
    x: 80,
    y: -250,
    size: 4.2,
    importance: 2,
  },
  {
    id: "index",
    field: "models",
    dz: 40,
    x: 300,
    y: -60,
    size: 4.4,
    importance: 2,
  },
  {
    id: "graph-streams",
    field: "models",
    dz: -40,
    x: 430,
    y: 90,
    size: 3.6,
    importance: 2,
  },
  {
    id: "p-vs-np",
    field: "complexity",
    dz: -60,
    classic: true,
    x: -20,
    y: -60,
    size: 5,
    importance: 2,
  },
  {
    id: "eth",
    field: "complexity",
    dz: -120,
    classic: true,
    x: 150,
    y: -130,
    size: 3.4,
    importance: 2,
  },
  {
    id: "seth",
    field: "complexity",
    dz: -160,
    classic: true,
    x: 250,
    y: -200,
    size: 3,
    importance: 3,
  },
  {
    id: "matrix-exponent",
    field: "complexity",
    dz: -100,
    classic: true,
    x: -250,
    y: -300,
    size: 3.4,
    importance: 3,
  },
  {
    id: "sat-completeness",
    field: "logic",
    dz: 120,
    classic: true,
    x: -120,
    y: 30,
    size: 3.8,
    importance: 2,
  },
  {
    id: "two-sat",
    field: "logic",
    dz: 60,
    classic: true,
    x: -250,
    y: 0,
    size: 3,
    importance: 3,
  },
  {
    id: "sorting-networks",
    field: "algorithms",
    dz: -60,
    classic: true,
    x: -110,
    y: 330,
    size: 3.6,
    importance: 2,
  },
  {
    id: "mst",
    field: "algorithms",
    dz: 40,
    classic: true,
    x: 60,
    y: 330,
    size: 4.6,
    importance: 2,
  },
  {
    id: "max-flow",
    field: "algorithms",
    dz: 20,
    classic: true,
    x: 240,
    y: 250,
    size: 4.4,
    importance: 2,
  },
  {
    id: "vertex-cover",
    field: "algorithms",
    dz: -80,
    classic: true,
    x: 300,
    y: 420,
    size: 3.2,
    importance: 3,
  },
  {
    id: "rice-theorem",
    field: "computability",
    dz: -40,
    x: -560,
    y: 70,
    size: 3.2,
    importance: 3,
    classic: true,
  },
  {
    id: "pit",
    field: "randomness",
    dz: 20,
    x: 640,
    y: -210,
    size: 3.8,
    importance: 2,
  },
  {
    id: "primality",
    field: "randomness",
    dz: -30,
    x: 660,
    y: -330,
    size: 3.2,
    importance: 3,
    classic: true,
  },
  {
    id: "expanders",
    field: "randomness",
    dz: -20,
    x: 460,
    y: -220,
    size: 3.2,
    importance: 3,
  },
  {
    id: "entropy",
    field: "information",
    dz: 40,
    x: 690,
    y: 0,
    size: 4,
    importance: 2,
  },
  {
    id: "error-correcting-codes",
    field: "information",
    dz: -30,
    x: 740,
    y: 120,
    size: 3.2,
    importance: 3,
  },
  {
    id: "information-complexity",
    field: "information",
    dz: 60,
    x: 560,
    y: 20,
    size: 3.8,
    importance: 2,
  },
  {
    id: "one-way-functions",
    field: "cryptography",
    dz: 40,
    x: 680,
    y: 270,
    size: 4,
    importance: 2,
  },
  {
    id: "public-key",
    field: "cryptography",
    dz: 0,
    x: 790,
    y: 350,
    size: 3.8,
    importance: 2,
    classic: true,
  },
  {
    id: "zero-knowledge",
    field: "cryptography",
    dz: -20,
    x: 660,
    y: 390,
    size: 3.4,
    importance: 3,
    classic: true,
  },
  {
    id: "pseudorandom-functions",
    field: "cryptography",
    dz: -40,
    x: 800,
    y: 260,
    size: 3.2,
    importance: 3,
  },
  {
    id: "pac-learning",
    field: "connections",
    dz: 40,
    x: -700,
    y: 280,
    size: 3.8,
    importance: 2,
  },
  {
    id: "quantum-shor",
    field: "connections",
    dz: 20,
    x: -570,
    y: 400,
    size: 4,
    importance: 2,
    classic: true,
  },
  {
    id: "nash-ppad",
    field: "connections",
    dz: -20,
    x: -560,
    y: 280,
    size: 3.4,
    importance: 3,
    classic: true,
  },
  {
    id: "boolean-fourier",
    field: "connections",
    dz: -30,
    x: -730,
    y: 410,
    size: 3.2,
    importance: 3,
  },
  {
    id: "decision-trees",
    field: "models",
    dz: -30,
    x: 420,
    y: -110,
    size: 3.4,
    importance: 3,
  },
  {
    id: "descriptive-complexity",
    field: "logic",
    dz: -20,
    x: -470,
    y: 60,
    size: 3.2,
    importance: 3,
  },
  {
    id: "halting-problem",
    field: "computability",
    dz: 40,
    x: -560,
    y: -90,
    size: 4.2,
    importance: 2,
    classic: true,
  },
  {
    id: "finite-automata",
    field: "computability",
    dz: -20,
    x: -730,
    y: -70,
    size: 3.6,
    importance: 2,
  },
  {
    id: "pushdown-automata",
    field: "computability",
    dz: 30,
    x: -690,
    y: 80,
    size: 3.2,
    importance: 3,
  },
  {
    id: "derandomization",
    field: "randomness",
    dz: 40,
    x: 520,
    y: -320,
    size: 4,
    importance: 2,
  },
  {
    id: "prefix-codes",
    field: "information",
    dz: 20,
    x: 600,
    y: 120,
    size: 3.6,
    importance: 2,
  },
  {
    id: "communication",
    field: "models",
    dz: 30,
    x: 220,
    y: 30,
    size: 4,
    importance: 2,
  },
];

export const cosmosPlanets: readonly CosmosPlanet[] = [
  { id: "rank-lower-bound", parent: "log-rank", dx: -80, dy: -55 },
  { id: "proof-invariant", parent: "proof-simplification", dx: -85, dy: -45 },
  { id: "mst-cycle-rule", parent: "mst", dx: -70, dy: 50 },
  { id: "residual-network", parent: "max-flow", dx: 70, dy: -45 },
  { id: "greedy-method", parent: "algorithms", dx: -40, dy: -70 },
  { id: "many-one", parent: "complexity", dx: 110, dy: 40 },
  { id: "root-rank-bound", parent: "log-rank", dx: 60, dy: -75 },
  { id: "quadratic-gap", parent: "log-rank", dx: -95, dy: 35 },
  { id: "zero-one-principle", parent: "proof-simplification", dx: 40, dy: 95 },
  {
    id: "automation-delegation",
    parent: "proof-simplification",
    dx: -100,
    dy: 60,
  },
];

/** Nodes lit by the research lens (besides kind === "research"). */
export const researchLens = new Set([
  "log-rank",
  "proof-simplification",
  "rectangles",
  "index",
  "models",
  "logic",
  "sorting-networks",
]);

/** One-line reasons for the star-to-star links, keyed "a|b" as in tcsEdges. */
export const cosmosRelations: Record<string, { zh: string; en: string }> = {
  "log-rank|rectangles": {
    zh: "协议的每片叶子都是一个单色矩形；秩的次可加性给出 D(f) ≥ log₂ rank 的下界。",
    en: "Every leaf of a protocol is a monochromatic rectangle; subadditivity of rank gives D(f) ≥ log₂ rank.",
  },
  "rectangles|index": {
    zh: "同一套“切矩阵”的语言：单向协议里 Alice 只能发一次消息，INDEX 因此需要 Ω(n) 比特。",
    en: "The same matrix-cutting language: with a single message from Alice, INDEX needs Ω(n) bits.",
  },
  "index|graph-streams": {
    zh: "把流算法的内存状态当成 Alice 发给 Bob 的消息，INDEX 的通信下界就变成空间下界。",
    en: "Treat a streaming algorithm's memory as Alice's message, and the INDEX bound becomes a space bound.",
  },
  "proof-simplification|sorting-networks": {
    zh: "0-1 原理：比较器网络只要能排好所有 0/1 输入，就能排好任意输入。一个表示换掉了一段长证明。",
    en: "The 0-1 principle: a comparator network that sorts every 0/1 input sorts everything. One representation replaces a long proof.",
  },
  "p-vs-np|sat-completeness": {
    zh: "Cook–Levin 定理：每个 NP 问题都能多项式归约到 SAT，所以 SAT ∈ P 当且仅当 P = NP。",
    en: "Cook–Levin: every NP problem reduces to SAT, so SAT ∈ P iff P = NP.",
  },
  "p-vs-np|eth": {
    zh: "ETH 比 P ≠ NP 更强：它断言 3-SAT 需要 2^{Ω(n)} 时间，而不只是超多项式时间。",
    en: "ETH strengthens P ≠ NP: 3-SAT needs 2^{Ω(n)} time, not merely superpolynomial time.",
  },
  "eth|seth": {
    zh: "SETH 再进一步：k 越大，k-SAT 最优算法的指数底数越接近 2。",
    en: "SETH goes further: as k grows, the best base for k-SAT tends to 2.",
  },
  "eth|sat-completeness": {
    zh: "ETH 是关于 3-SAT 的断言；借助稀疏化引理，它能沿着归约传到许多其他问题。",
    en: "ETH is a statement about 3-SAT; the sparsification lemma carries it along reductions to many other problems.",
  },
  "sat-completeness|two-sat": {
    zh: "难度的分界线：2-SAT 用蕴含图的强连通分量就能在线性时间内解出，3-SAT 却是 NP 完全的。",
    en: "Where hardness begins: 2-SAT is linear time via strongly connected components of the implication graph, 3-SAT is NP-complete.",
  },
  "sat-completeness|sorting-networks": {
    zh: "判断一个比较器网络是否能排好所有输入，是 coNP 完全问题。",
    en: "Deciding whether a comparator network sorts every input is coNP-complete.",
  },
  "mst|graph-streams": {
    zh: "半流模型里，维护一棵生成森林、每遇到环就删掉最重的边，一遍就能得到 MST。",
    en: "In the semi-streaming model, keep a spanning forest and drop the heaviest edge on each cycle: one pass gives the MST.",
  },
  "max-flow|graph-streams": {
    zh: "只能扫描几遍、内存约为 n 的时候，最小割还能近似到什么程度？",
    en: "With a few passes and about n memory, how well can a minimum cut be approximated?",
  },
  "halting-problem|rice-theorem": {
    zh: "Rice 定理把停机问题嵌入任意非平凡的语义性质。",
    en: "Rice's theorem embeds halting into every nontrivial semantic property.",
  },
  "finite-automata|pushdown-automata": {
    zh: "加一个栈，就从正则语言走到上下文无关语言。",
    en: "Adding a stack moves from regular to context-free languages.",
  },
  "pit|derandomization": {
    zh: "PIT 是去随机化的试金石：确定性 PIT 会推出电路下界。",
    en: "PIT is the touchstone of derandomization: a deterministic PIT implies circuit lower bounds.",
  },
  "primality|pit": {
    zh: "AKS 素性检验本质上在检验一个多项式恒等式。",
    en: "The AKS test is at heart a polynomial identity check.",
  },
  "primality|derandomization": {
    zh: "PRIMES ∈ P：一个随机算法被完全去随机化。",
    en: "PRIMES ∈ P: a randomized algorithm fully derandomized.",
  },
  "expanders|derandomization": {
    zh: "在扩张图上随机游走，用很少的随机比特模拟独立采样。",
    en: "Walks on expanders simulate independent samples with few random bits.",
  },
  "prefix-codes|entropy": {
    zh: "最优前缀码的平均长度落在 H 与 H+1 之间。",
    en: "The best prefix code has average length between H and H+1.",
  },
  "entropy|error-correcting-codes": {
    zh: "信道容量由互信息定义，决定了纠错码能达到的最高速率。",
    en: "Channel capacity, defined by mutual information, caps the rate of any code.",
  },
  "information-complexity|entropy": {
    zh: "信息复杂度用熵与互信息度量对话泄露了多少。",
    en: "Information complexity measures leakage with entropy and mutual information.",
  },
  "information-complexity|index": {
    zh: "INDEX 的单向下界：消息必须携带 Alice 串里 Ω(n) 比特的信息。",
    en: "One-way INDEX: the message must carry Ω(n) bits of information about Alice's string.",
  },
  "one-way-functions|pseudorandom-functions": {
    zh: "单向函数 → 伪随机生成器（HILL）→ 伪随机函数（GGM）。",
    en: "One-way functions → generators (HILL) → pseudorandom functions (GGM).",
  },
  "one-way-functions|public-key": {
    zh: "公钥需要带陷门的单向函数，这比单向函数本身更强。",
    en: "Public-key needs trapdoor functions, a stronger assumption than one-wayness.",
  },
  "zero-knowledge|one-way-functions": {
    zh: "若单向函数存在，NP 里每个语言都有零知识证明（GMW）。",
    en: "If one-way functions exist, every NP language has a zero-knowledge proof (GMW).",
  },
  "boolean-fourier|pac-learning": {
    zh: "LMN：AC⁰ 的傅里叶权重集中在低阶项上，因此可以学习。",
    en: "LMN: AC⁰ concentrates Fourier weight on low degrees, so it is learnable.",
  },
  "communication|index": {
    zh: "INDEX 是单向通信里最基本的下界。",
    en: "INDEX is the basic one-way communication lower bound.",
  },
  "communication|log-rank": {
    zh: "Log-rank 猜想问的是这个模型里通信量与秩的关系。",
    en: "The log-rank conjecture asks how communication relates to rank in this model.",
  },
  "decision-trees|communication": {
    zh: "提升定理把决策树下界变成通信下界。",
    en: "Lifting theorems turn decision-tree bounds into communication bounds.",
  },
  "descriptive-complexity|p-vs-np": {
    zh: "Fagin：NP 等于存在二阶逻辑，P vs NP 于是变成两种逻辑表达能力的比较。",
    en: "Fagin: NP is existential second-order logic, so P vs NP compares two logics.",
  },
};

/** Links drawn only in the cosmos (the older flat sky has its own satellite links). */
export const cosmosLinks: ReadonlyArray<readonly [string, string]> = [
  ["halting-problem", "rice-theorem"],
  ["finite-automata", "pushdown-automata"],
  ["pit", "derandomization"],
  ["primality", "pit"],
  ["primality", "derandomization"],
  ["expanders", "derandomization"],
  ["prefix-codes", "entropy"],
  ["entropy", "error-correcting-codes"],
  ["information-complexity", "entropy"],
  ["information-complexity", "index"],
  ["one-way-functions", "pseudorandom-functions"],
  ["one-way-functions", "public-key"],
  ["zero-knowledge", "one-way-functions"],
  ["boolean-fourier", "pac-learning"],
  ["communication", "index"],
  ["communication", "log-rank"],
  ["decision-trees", "communication"],
  ["descriptive-complexity", "p-vs-np"],
  ["halting-problem", "computability"],
  ["finite-automata", "computability"],
  ["pushdown-automata", "computability"],
  ["rice-theorem", "computability"],
  ["derandomization", "randomness"],
  ["pit", "randomness"],
  ["primality", "randomness"],
  ["expanders", "randomness"],
  ["prefix-codes", "information"],
  ["entropy", "information"],
  ["error-correcting-codes", "information"],
  ["information-complexity", "information"],
  ["one-way-functions", "cryptography"],
  ["public-key", "cryptography"],
  ["zero-knowledge", "cryptography"],
  ["pseudorandom-functions", "cryptography"],
  ["pac-learning", "connections"],
  ["quantum-shor", "connections"],
  ["nash-ppad", "connections"],
  ["boolean-fourier", "connections"],
  ["communication", "models"],
  ["decision-trees", "models"],
  ["descriptive-complexity", "logic"],
];
