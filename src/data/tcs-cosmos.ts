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
];

export const cosmosPlanets: readonly CosmosPlanet[] = [
  { id: "rank-lower-bound", parent: "log-rank", dx: -80, dy: -55 },
  { id: "proof-invariant", parent: "proof-simplification", dx: -85, dy: -45 },
  { id: "mst-cycle-rule", parent: "mst", dx: -70, dy: 50 },
  { id: "residual-network", parent: "max-flow", dx: 70, dy: -45 },
  { id: "finite-automata", parent: "computability", dx: -80, dy: 60 },
  { id: "pushdown-automata", parent: "computability", dx: 70, dy: 75 },
  { id: "halting-problem", parent: "computability", dx: 40, dy: -80 },
  { id: "greedy-method", parent: "algorithms", dx: -40, dy: -70 },
  { id: "many-one", parent: "complexity", dx: 110, dy: 40 },
  { id: "derandomization", parent: "randomness", dx: 60, dy: 70 },
  { id: "communication", parent: "models", dx: -40, dy: 90 },
  { id: "prefix-codes", parent: "information", dx: 50, dy: 80 },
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
};
