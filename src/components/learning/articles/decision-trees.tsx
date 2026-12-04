"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data: query measures of small Boolean functions ────────────
// A function on n bits is a table tt[x] ∈ {0,1}; the input x is a bitmask.

type TT = number[];

const popcount = (m: number) => {
  let c = 0;
  for (let v = m; v > 0; v >>= 1) c += v & 1;
  return c;
};

const table = (n: number, fn: (bits: number[]) => number): TT =>
  Array.from({ length: 1 << n }, (_, x) =>
    fn(Array.from({ length: n }, (_, i) => (x >> i) & 1)),
  );

/** Sensitivity: the largest number of single-bit flips that change the value. */
function sensitivity(tt: TT, n: number) {
  let best = 0;
  for (let x = 0; x < tt.length; x++) {
    let c = 0;
    for (let i = 0; i < n; i++) if (tt[x] !== tt[x ^ (1 << i)]) c++;
    best = Math.max(best, c);
  }
  return best;
}

/** Degree of the unique multilinear real polynomial agreeing with tt (Möbius transform). */
function degree(tt: TT, n: number) {
  const a = [...tt];
  for (let i = 0; i < n; i++)
    for (let m = 0; m < a.length; m++)
      if ((m >> i) & 1) a[m] -= a[m ^ (1 << i)];
  let d = 0;
  a.forEach((v, m) => {
    if (v !== 0) d = Math.max(d, popcount(m));
  });
  return d;
}

type Tree =
  | { leaf: true; value: number }
  | { leaf: false; v: number; lo: Tree; hi: Tree };

/** Optimal deterministic decision tree for tt (first optimal variable at each node). */
function optimalTree(tt: TT, n: number) {
  const memo = new Map<number, number>();
  const constant = (fm: number, fv: number) => {
    let value = -1;
    for (let x = 0; x < tt.length; x++) {
      if ((x & fm) !== fv) continue;
      if (value === -1) value = tt[x];
      else if (tt[x] !== value) return -1;
    }
    return value;
  };
  const depth = (fm: number, fv: number): number => {
    if (constant(fm, fv) !== -1) return 0;
    const key = fm * (1 << n) + fv;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      if ((fm >> i) & 1) continue;
      best = Math.min(
        best,
        1 +
          Math.max(
            depth(fm | (1 << i), fv),
            depth(fm | (1 << i), fv | (1 << i)),
          ),
      );
    }
    memo.set(key, best);
    return best;
  };
  const build = (fm: number, fv: number): Tree => {
    const c = constant(fm, fv);
    if (c !== -1) return { leaf: true, value: c };
    const target = depth(fm, fv);
    for (let i = 0; i < n; i++) {
      if ((fm >> i) & 1) continue;
      const d =
        1 +
        Math.max(depth(fm | (1 << i), fv), depth(fm | (1 << i), fv | (1 << i)));
      if (d === target)
        return {
          leaf: false,
          v: i,
          lo: build(fm | (1 << i), fv),
          hi: build(fm | (1 << i), fv | (1 << i)),
        };
    }
    throw new Error("unreachable");
  };
  return { depth: depth(0, 0), tree: build(0, 0) };
}

const walk = (t: Tree, x: number): number =>
  t.leaf ? 0 : 1 + walk((x >> t.v) & 1 ? t.hi : t.lo, x);

const named = [
  {
    zh: "AND₃",
    en: "AND₃",
    tt: table(3, (b) => b[0] & b[1] & b[2]),
  },
  {
    zh: "Maj₃",
    en: "Maj₃",
    tt: table(3, (b) => (b[0] + b[1] + b[2] >= 2 ? 1 : 0)),
  },
  {
    zh: "XOR₃",
    en: "XOR₃",
    tt: table(3, (b) => (b[0] + b[1] + b[2]) % 2),
  },
  {
    zh: "选择器 x₃ ? x₂ : x₁",
    en: "selector x₃ ? x₂ : x₁",
    tt: table(3, (b) => (b[2] ? b[1] : b[0])),
  },
].map((f) => {
  const { depth } = optimalTree(f.tt, 3);
  return {
    ...f,
    s: sensitivity(f.tt, 3),
    deg: degree(f.tt, 3),
    D: depth,
  };
});

const maj = optimalTree(named[1].tt, 3);
const avgQueries =
  Array.from({ length: 8 }, (_, x) => walk(maj.tree, x)).reduce(
    (a, b) => a + b,
    0,
  ) / 8;

/** Sensitivity versus degree over all 2^16 functions of four variables. */
let censusCache: ReturnType<typeof computeCensus> | null = null;
function computeCensus() {
  const N = 4;
  const grid = Array.from({ length: N + 1 }, () =>
    new Array<number>(N + 1).fill(0),
  );
  let violations = 0;
  const minSensAtDeg = new Array<number>(N + 1).fill(Infinity);
  for (let f = 0; f < 1 << (1 << N); f++) {
    const tt = Array.from({ length: 1 << N }, (_, x) => (f >> x) & 1);
    const s = sensitivity(tt, N);
    const d = degree(tt, N);
    grid[s][d]++;
    if (d > s * s) violations++;
    minSensAtDeg[d] = Math.min(minSensAtDeg[d], s);
  }
  return { grid, violations, minSensAtDeg, total: 1 << (1 << N) };
}
const census = () => (censusCache ??= computeCensus());

// ── Figures ─────────────────────────────────────────────────────────────

const SUB = ["₁", "₂", "₃", "₄"];

function TreeFigure({ en }: { en: boolean }) {
  type P = {
    x: number;
    y: number;
    label: string;
    leaf: boolean;
    value: number;
  };
  const W = 520,
    M0 = 40;
  const nodes: P[] = [];
  const edges: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    bit: number;
  }[] = [];
  const leaves = (t: Tree): number =>
    t.leaf ? 1 : leaves(t.lo) + leaves(t.hi);
  const L = leaves(maj.tree);
  const gap = (W - 2 * M0) / (L - 1);
  let idx = 0;
  const place = (t: Tree, depth: number): { x: number; y: number } => {
    const y = 38 + depth * 72;
    if (t.leaf) {
      const x = M0 + idx++ * gap;
      nodes.push({ x, y, label: String(t.value), leaf: true, value: t.value });
      return { x, y };
    }
    const lo = place(t.lo, depth + 1);
    const hi = place(t.hi, depth + 1);
    const x = (lo.x + hi.x) / 2;
    nodes.push({ x, y, label: `x${SUB[t.v]}`, leaf: false, value: -1 });
    edges.push({ x1: x, y1: y, x2: lo.x, y2: lo.y, bit: 0 });
    edges.push({ x1: x, y1: y, x2: hi.x, y2: hi.y, bit: 1 });
    return { x, y };
  };
  place(maj.tree, 0);
  return (
    <svg
      viewBox="0 0 520 300"
      role="img"
      fontFamily="var(--c-serif)"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
    >
      <title>
        {en
          ? "An optimal decision tree for the majority of three bits"
          : "三位多数函数的最优决策树"}
      </title>
      {edges.map((e, i) => (
        <g key={i}>
          <line
            x1={e.x1}
            y1={e.y1}
            x2={e.x2}
            y2={e.y2}
            stroke="var(--r-line)"
          />
          <text
            x={(e.x1 + e.x2) / 2 + (e.bit ? 9 : -9)}
            y={(e.y1 + e.y2) / 2 + 4}
            fontSize={13}
            textAnchor={e.bit ? "start" : "end"}
            fill="var(--r-muted)"
          >
            {e.bit}
          </text>
        </g>
      ))}
      {nodes.map((n, i) =>
        n.leaf ? (
          <g key={i}>
            <rect
              x={n.x - 14}
              y={n.y - 14}
              width={28}
              height={28}
              rx={4}
              fill="var(--r-paper)"
              stroke={n.value ? "var(--r-gold)" : "var(--r-line)"}
              strokeWidth={n.value ? 2 : 1}
            />
            <text
              x={n.x}
              y={n.y + 5}
              fontSize={15}
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {n.label}
            </text>
          </g>
        ) : (
          <g key={i}>
            <circle
              cx={n.x}
              cy={n.y}
              r={17}
              fill="var(--r-paper)"
              stroke="var(--r-text)"
            />
            <text
              x={n.x}
              y={n.y + 5}
              fontSize={15}
              fontStyle="italic"
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {n.label}
            </text>
          </g>
        ),
      )}
    </svg>
  );
}

function CensusGrid({ en }: { en: boolean }) {
  const { grid } = census();
  const X0 = 70;
  const px = (s: number) => X0 + 50 + s * 90;
  const py = (d: number) => 236 - d * 50;
  const cells: { s: number; d: number; c: number }[] = [];
  grid.forEach((row, s) =>
    row.forEach((c, d) => {
      if (c > 0) cells.push({ s, d, c });
    }),
  );
  return (
    <svg
      viewBox="0 0 520 300"
      role="img"
      fontFamily="var(--c-serif)"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
    >
      <title>
        {en
          ? "Sensitivity against degree for all Boolean functions of four variables"
          : "全部四变量布尔函数的灵敏度与次数"}
      </title>
      <line x1={X0} y1={266} x2={500} y2={266} stroke="var(--r-line)" />
      <line x1={X0} y1={266} x2={X0} y2={14} stroke="var(--r-line)" />
      <polyline
        points={[
          [0, 0],
          [1, 1],
          [2, 4],
          [4, 4],
        ]
          .map(([s, d]) => `${px(s)},${py(d)}`)
          .join(" ")}
        fill="none"
        stroke="var(--r-gold)"
        strokeDasharray="5 4"
      />
      {[0, 1, 2, 3, 4].map((t) => (
        <g key={t}>
          <text
            x={px(t)}
            y={286}
            fontSize={14}
            textAnchor="middle"
            fill="var(--r-muted)"
          >
            {t}
          </text>
          <text
            x={X0 - 10}
            y={py(t) + 5}
            fontSize={14}
            textAnchor="end"
            fill="var(--r-muted)"
          >
            {t}
          </text>
        </g>
      ))}
      <text
        x={504}
        y={256}
        fontSize={14}
        fontStyle="italic"
        textAnchor="end"
        fill="var(--r-text)"
      >
        s(f)
      </text>
      <text
        x={X0 + 6}
        y={20}
        fontSize={14}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        deg(f)
      </text>
      {cells.map(({ s, d, c }) => {
        const digits = String(c).length;
        const r = Math.max(10, 5 + 3.4 * digits);
        return (
          <g key={`${s}-${d}`}>
            <circle
              cx={px(s)}
              cy={py(d)}
              r={r}
              fill="var(--r-paper)"
              stroke="var(--r-text)"
            />
            <text
              x={px(s)}
              y={py(d) + 4}
              fontSize={11}
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {c}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const article: Article = {
  kicker: ["核心模型 · 查询复杂度", "Core model · Query complexity"],
  meta: [
    "约 25 分钟 · 前置：布尔函数、超立方体、特征值与对称矩阵",
    "About 25 min · Needs: Boolean functions, the hypercube, eigenvalues of symmetric matrices",
  ],
  neighbours: ["boolean-fourier", "communication", "log-rank", "rectangles"],
  history: [
    [
      "1976",
      "Rivest 与 Vuillemin 研究从邻接矩阵判定图性质所需的查询数，并证明了 Aanderaa–Rosenberg 猜想的 Ω(n²) 下界。",
      "Rivest and Vuillemin study how many adjacency-matrix entries must be queried to decide a graph property, and prove the Ω(n²) bound of the Aanderaa–Rosenberg conjecture.",
    ],
    [
      "1984",
      "Kahn、Saks 与 Sturtevant 用拓扑方法证明：当 n 为素数幂时，每个非平凡的单调图性质都是不可回避的。",
      "Kahn, Saks and Sturtevant use topology to prove that every nontrivial monotone graph property is evasive when n is a prime power.",
    ],
    [
      "1989",
      "Nisan 在研究 CREW PRAM 时引入块灵敏度，把灵敏度与决策树度量联系起来，并证明 C(f) ≤ s(f)·bs(f)。",
      "Nisan, studying CREW PRAMs, introduces block sensitivity, ties sensitivity to decision-tree measures, and proves C(f) ≤ s(f)·bs(f).",
    ],
    [
      "1992",
      "Gotsman 与 Linial 证明：灵敏度猜想等价于关于超立方体诱导子图最大度的一个命题；同期 Nisan 与 Szegedy 提出该问题。",
      "Gotsman and Linial show that the sensitivity conjecture is equivalent to a statement on maximum degrees of induced subgraphs of the hypercube; Nisan and Szegedy pose the question in the same period.",
    ],
    [
      "1995",
      "Rubinstein 给出灵敏度与块灵敏度之间二次的差距，其中 bs(f) 约为 s(f)²/2。",
      "Rubinstein exhibits a quadratic gap between sensitivity and block sensitivity, with bs(f) about s(f)²/2.",
    ],
    [
      "2015",
      "Göös、Pitassi 与 Watson 证明查询到通信的提升定理，把决策树下界搬到通信复杂度。",
      "Göös, Pitassi and Watson prove a query-to-communication lifting theorem that transfers decision-tree lower bounds to communication complexity.",
    ],
    [
      "2019",
      "Huang 借助有符号的超立方体邻接矩阵与特征值交错定理，证明灵敏度猜想：deg(f) ≤ s(f)²。",
      "Huang proves the sensitivity conjecture deg(f) ≤ s(f)² using a signed hypercube adjacency matrix and eigenvalue interlacing.",
    ],
  ],
  papers: [
    [
      "2019",
      "H. Huang. Induced subgraphs of hypercubes and a proof of the Sensitivity Conjecture. Annals of Mathematics 190(3).",
    ],
    [
      "1994",
      "N. Nisan, M. Szegedy. On the degree of Boolean functions as real polynomials. Computational Complexity 4(4).",
    ],
    [
      "1992",
      "C. Gotsman, N. Linial. The equivalence of two problems on the cube. Journal of Combinatorial Theory, Series A 61(1).",
    ],
    [
      "2002",
      "H. Buhrman, R. de Wolf. Complexity measures and decision tree complexity: a survey. Theoretical Computer Science 288(1).",
    ],
    [
      "2018",
      "M. Göös, T. Pitassi, T. Watson. Deterministic communication vs. partition number. SIAM Journal on Computing 47(6).",
    ],
  ],
  body: (en) => {
    const { grid, violations, minSensAtDeg, total } = census();
    const deg4 = grid.reduce((a, row) => a + row[4], 0);
    const nameOf = (f: (typeof named)[number]) => (en ? f.en : f.zh);
    return {
      lede: en ? (
        <>
          To compute a function we do not need to look at the whole input. How
          many bits must be read in the worst case, and which simple property of
          the function forces that number to be large?
        </>
      ) : (
        <>
          计算一个函数，不必看完整个输入。最坏情况下究竟要读几位？函数的哪个简单性质会迫使这个数字变大？
        </>
      ),
      intuition: (
        <>
          <h2>
            {en ? "Twenty questions about a bit string" : "关于比特串的二十问"}
          </h2>
          <p>
            {en ? (
              <>
                A hidden string <M>x</M> of <M>n</M> bits is given and we must
                announce <M>f</M>(<M>x</M>). We may ask for one bit at a time,
                choosing the next question after seeing earlier answers. A{" "}
                <b>decision tree</b> is such a strategy written as a tree: each
                inner node names a bit to read, each leaf announces an answer.
                Its <b>depth</b> is the number of questions in the worst case,
                and the best depth, <M>D</M>(<M>f</M>), is the query complexity
                of <M>f</M>.
              </>
            ) : (
              <>
                有一个隐藏的 <M>n</M> 位串 <M>x</M>，我们要报出 <M>f</M>(
                <M>x</M>
                )。每次可以问一位，下一问可依据此前的回答来选。<b>决策树</b>
                就是把这种策略画成树：每个内部结点指明要读哪一位，每片叶子给出答案。它的
                <b>深度</b>是最坏情况下的提问次数，最优深度 <M>D</M>(<M>f</M>)
                就是 <M>f</M> 的查询复杂度。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                Why would a function need many questions? A cheap lower bound is
                an <i>adversary</i> argument. Parity is the extreme case: any
                unread bit can still flip the answer, so every bit must be read.
                A softer version is <b>sensitivity</b>: at some input <M>x</M>,
                flipping any one of <M>s</M> particular bits changes the answer.
                An algorithm that stopped early without reading one of those
                bits could be fooled by flipping it. So <M>s</M>(<M>f</M>) ≤{" "}
                <M>D</M>(<M>f</M>).
              </>
            ) : (
              <>
                函数凭什么需要许多次提问？最便宜的下界来自<i>对手论证</i>
                。奇偶函数是极端情形：任何一个没读过的位都还能翻转答案，所以每一位都必须读。较温和的说法是
                <b>灵敏度</b>
                ：在某个输入 <M>x</M> 上，翻转某 <M>s</M>{" "}
                个特定位中的任意一位都会改变答案。若算法漏读了其中一位就收工，对手只需翻转这一位便能让它出错。所以{" "}
                <M>s</M>(<M>f</M>) ≤ <M>D</M>(<M>f</M>)。
              </>
            )}
          </p>
          <p>
            {en
              ? "A third viewpoint is algebraic: write f as a real polynomial on the cube. A tree of depth D gives a polynomial of degree at most D, so high degree also forces many queries. The surprising fact, proved only in 2019, is that sensitivity and degree control each other."
              : "第三种视角是代数的：把 f 写成立方体上的实系数多项式。深度为 D 的树给出次数至多为 D 的多项式，所以高次数同样迫使许多次提问。令人意外的事实在 2019 年才被证明：灵敏度与次数互相制约。"}
          </p>
        </>
      ),
      "hands-on": (
        <>
          <h2>
            {en ? "Measuring small functions exhaustively" : "把小函数一一量过"}
          </h2>
          <p>
            {en ? (
              <>
                Take Maj₃, which outputs 1 when at least two of three bits are
                1. Read <M>x</M>₁, then <M>x</M>₂; if they agree we are done,
                and only otherwise is <M>x</M>₃ the tie-breaker. The tree below,
                found by an exhaustive search over all strategies, has depth{" "}
                {maj.depth}, so <M>D</M>(Maj₃) = {maj.depth}; but because the
                early exit happens on half of the inputs, the average number of
                questions on a uniform input is only {avgQueries.toFixed(2)}.
              </>
            ) : (
              <>
                取 Maj₃：三位中至少两位为 1 时输出 1。先读 <M>x</M>₁，再读{" "}
                <M>x</M>₂；两者一致就结束，只有不一致时才需要 <M>x</M>₃
                来裁决。下面的树由对所有策略的穷举搜索得到，深度为 {maj.depth}
                ，所以 <M>D</M>(Maj₃) = {maj.depth}
                ；但因为一半的输入会提前结束，均匀输入下的平均提问次数只有{" "}
                {avgQueries.toFixed(2)}。
              </>
            )}
          </p>
          <Figure
            n={1}
            caption={
              en
                ? "An optimal decision tree for Maj₃. Circles are queries, edge labels are the answers, squares are outputs. The worst case is 3 questions; half of the inputs finish after 2."
                : "Maj₃ 的一棵最优决策树。圆圈是提问，边上的标号是回答，方块是输出。最坏情况 3 次提问，一半的输入问 2 次就结束。"
            }
          >
            <TreeFigure en={en} />
          </Figure>
          <p>
            {en ? (
              <>
                Now the three measures side by side, each computed by program
                for functions of three bits (sensitivity <M>s</M>, degree of the
                real polynomial, and depth <M>D</M>):{" "}
                {named
                  .map(
                    (f) =>
                      `${nameOf(f)}: s = ${f.s}, deg = ${f.deg}, D = ${f.D}`,
                  )
                  .join("; ")}
                . The selector shows that a function can depend on all three
                bits yet need only {named[3].D} questions. Maj₃ has degree{" "}
                {named[1].deg} but sensitivity only {named[1].s}, a first hint
                that degree can exceed sensitivity. How far can it exceed it?
              </>
            ) : (
              <>
                再把三种度量并排放在一起，对三位函数用程序逐一算出（灵敏度{" "}
                <M>s</M>、实多项式的次数、深度 <M>D</M>）：
                {named
                  .map(
                    (f) =>
                      `${nameOf(f)}：s = ${f.s}，deg = ${f.deg}，D = ${f.D}`,
                  )
                  .join("；")}
                。选择器说明：函数依赖全部三位，却只需 {named[3].D} 次提问。Maj₃
                的次数是 {named[1].deg}，灵敏度却只有 {named[1].s}
                ，这初步表明次数可以超过灵敏度。能超过多少？
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                For four bits we can settle the question by brute force. All{" "}
                {total} functions were examined; the figure counts how many have
                each pair (<M>s</M>, deg). The dashed line is the bound deg ≤{" "}
                <M>s</M>² (capped at 4 because there are only four variables),
                and the number of functions above it is {violations}. Of the{" "}
                {deg4} functions of degree 4, the smallest sensitivity is{" "}
                {minSensAtDeg[4]}.
              </>
            ) : (
              <>
                四位时可以用暴力穷举来定案。程序检查了全部 {total}{" "}
                个函数；图中统计了每一对 (<M>s</M>, deg)
                各有多少个函数。虚线是界 deg ≤ <M>s</M>²（因只有四个变量而在 4
                处封顶），位于虚线之上的函数有 {violations} 个。在 {deg4}{" "}
                个次数为 4 的函数中，灵敏度最小为 {minSensAtDeg[4]}。
              </>
            )}
          </p>
          <Figure
            n={2}
            caption={
              en
                ? "All 65,536 Boolean functions of four variables, grouped by sensitivity s(f) and polynomial degree deg(f); each circle shows how many functions fall in that cell. No cell lies above the dashed line deg = s²."
                : "全部 65,536 个四变量布尔函数，按灵敏度 s(f) 与多项式次数 deg(f) 分组；每个圆中的数是落入该格的函数个数。没有任何一格位于虚线 deg = s² 之上。"
            }
          >
            <CensusGrid en={en} />
          </Figure>
        </>
      ),
      formal: (
        <>
          <h2>
            {en ? "Complexity measures and the theorem" : "复杂度度量与定理"}
          </h2>
          <p>
            {en ? (
              <>
                Let f: {"{"}0, 1{"}"}
                <sup>n</sup> → {"{"}0, 1{"}"}. Write <M>x</M>
                <sup>⊕i</sup> for <M>x</M> with bit <M>i</M> flipped. The{" "}
                <b>sensitivity</b> of f at <M>x</M> is the number of <M>i</M>{" "}
                with f(<M>x</M>
                <sup>⊕i</sup>) ≠ f(<M>x</M>), and <M>s</M>(f) is its maximum
                over <M>x</M>. The <b>block sensitivity</b> bs(f) is the largest{" "}
                <M>k</M> such that some <M>x</M> has <M>k</M> disjoint blocks of
                bits whose flipping changes f. A <b>certificate</b> for <M>x</M>{" "}
                is a set of bits whose values fix f; <M>C</M>(f) is the largest
                minimum certificate size. Finally deg(f) is the degree of the
                unique multilinear real polynomial equal to f on the cube. Then
              </>
            ) : (
              <>
                设 f: {"{"}0, 1{"}"}
                <sup>n</sup> → {"{"}0, 1{"}"}。记 <M>x</M>
                <sup>⊕i</sup> 为翻转第 <M>i</M> 位后的 <M>x</M>。f 在 <M>x</M>{" "}
                处的<b>灵敏度</b>是满足 f(<M>x</M>
                <sup>⊕i</sup>) ≠ f(<M>x</M>) 的 <M>i</M> 的个数，<M>s</M>(f)
                是它对 <M>x</M> 取的最大值。<b>块灵敏度</b> bs(f) 是最大的{" "}
                <M>k</M>
                ：存在 <M>x</M> 以及 <M>k</M>{" "}
                个互不相交的位块，翻转其中任一块都会改变 f。<M>x</M> 的
                <b>证书</b>是这样一组位：它们的取值就足以确定 f；<M>C</M>
                (f) 是各输入上最小证书大小的最大值。最后，deg(f)
                是在立方体上等于 f 的那个唯一多线性实多项式的次数。则有
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`s(f)\ \le\ \mathrm{bs}(f)\ \le\ C(f)\ \le\ D(f),\qquad \deg(f)\ \le\ D(f).`}
          />
          <p>
            {en
              ? "The first chain is immediate from the definitions; the bound on the degree holds because f equals the sum, over the 1-leaves of a depth-D tree, of the product of the literals along the path, and each term has degree at most D. The converse direction is the real content. Classical results show D(f) ≤ C(f)² and C(f) ≤ s(f)·bs(f) (Nisan), and bs(f) ≤ 2 deg(f)² (Nisan–Szegedy). Everything hinged on whether sensitivity alone controls degree."
              : "第一串不等式由定义直接得到；次数的界成立，是因为 f 等于深度为 D 的树的各 1-叶上、沿路径的文字乘积之和，每一项的次数至多为 D。反方向才是真正的内容。经典结果给出 D(f) ≤ C(f)² 与 C(f) ≤ s(f)·bs(f)（Nisan），以及 bs(f) ≤ 2 deg(f)²（Nisan–Szegedy）。一切都系于：仅凭灵敏度能否控制次数。"}
          </p>
          <Box
            kind="theorem"
            title={
              en
                ? "Theorem · Sensitivity conjecture (Huang 2019)"
                : "定理 · 灵敏度猜想（Huang 2019）"
            }
          >
            <p>
              {en
                ? "For every Boolean function f on n bits,"
                : "对 n 位上的每个布尔函数 f，"}
            </p>
            <MathFormula value={String.raw`\deg(f)\ \le\ s(f)^2 .`} />
            <p>
              {en
                ? "Consequently bs(f) ≤ 2 deg(f)² ≤ 2 s(f)⁴, and since C(f) ≤ s(f)·bs(f) and D(f) ≤ C(f)², all of s, bs, C, D and deg are polynomially related."
                : "于是 bs(f) ≤ 2 deg(f)² ≤ 2 s(f)⁴；又因 C(f) ≤ s(f)·bs(f)、D(f) ≤ C(f)²，s、bs、C、D 与 deg 彼此多项式相关。"}
            </p>
          </Box>
          <p>
            {en
              ? "The proof is a statement about the hypercube Q_n, the graph on {0,1}ⁿ in which two strings are adjacent when they differ in one bit."
              : "证明是关于超立方体 Q_n 的一个命题，它以 {0,1}ⁿ 为顶点，两个串相差一位时相邻。"}
          </p>
        </>
      ),
      proof: (
        <>
          <h2>{en ? "Huang's proof, in full" : "Huang 的证明（完整）"}</h2>
          <Step
            n={en ? "1" : "一"}
            idea={
              en
                ? "Reduce to degree n and split the cube in two."
                : "归约到次数为 n 的情形，并把立方体一分为二。"
            }
            open
          >
            <p>
              {en ? (
                <>
                  Let <M>d</M> = deg(f) and pick a monomial of size <M>d</M>{" "}
                  with non-zero coefficient. Fix all variables outside it to 0;
                  the result <M>g</M> is a function on <M>d</M> bits that still
                  has degree <M>d</M>, and <M>s</M>(f) ≥ <M>s</M>(<M>g</M>)
                  because a sensitive bit of <M>g</M> is sensitive in f. So it
                  suffices to prove <M>s</M>(<M>g</M>) ≥ √<M>d</M> when deg(g) =
                  n = <M>d</M>. The coefficient of the top monomial is
                </>
              ) : (
                <>
                  记 <M>d</M> = deg(f)，取一个大小为 <M>d</M>{" "}
                  的系数非零的单项式。把它之外的变量都固定为 0，得到 <M>d</M>{" "}
                  位上的函数 <M>g</M>，它的次数仍为 <M>d</M>；而 <M>s</M>(f) ≥{" "}
                  <M>s</M>(<M>g</M>)，因为 <M>g</M> 的灵敏位在 f
                  中同样灵敏。所以只需在 deg(g) = n = <M>d</M> 时证明 <M>s</M>(
                  <M>g</M>) ≥ √<M>d</M>
                  。最高阶单项式的系数是
                </>
              )}
            </p>
            <MathFormula
              value={String.raw`\sum_{x\in\{0,1\}^n}(-1)^{n-|x|}\,g(x)\ \ne\ 0 .`}
            />
            <p>
              {en ? (
                <>
                  Call a string even or odd by its weight |<M>x</M>|. The
                  displayed sum is non-zero exactly when g has a different
                  number of 1s on even strings and on odd strings. Put
                </>
              ) : (
                <>
                  按重量 |<M>x</M>| 称串为偶串或奇串。上式非零，恰好说明 g
                  在偶串上与奇串上取 1 的个数不同。令
                </>
              )}
            </p>
            <MathFormula
              value={String.raw`Y=\big\{x:\ g(x)=1\iff |x|\text{ is even}\big\},\qquad Z=\{0,1\}^n\setminus Y .`}
            />
            <p>
              {en ? (
                <>
                  Then |Y| − 2<sup>n−1</sup> equals (#even strings with g = 1) −
                  (#odd strings with g = 1), which is non-zero. Hence one of{" "}
                  <M>Y</M>, <M>Z</M> has at least 2<sup>n−1</sup> + 1 strings;
                  call it <M>H</M>. Every edge of Q_n with both ends in <M>H</M>{" "}
                  joins strings of opposite parity, and by the definition of{" "}
                  <M>Y</M> and <M>Z</M> such strings have different values of g.
                  So every edge inside <M>H</M> is a sensitive edge, and it
                  remains to find a vertex of degree ≥ √<M>n</M> in the induced
                  subgraph <M>H</M>.
                </>
              ) : (
                <>
                  则 |Y| − 2<sup>n−1</sup> 等于（g = 1 的偶串个数）−（g = 1
                  的奇串个数），它非零。所以 <M>Y</M>、<M>Z</M> 之一至少有 2
                  <sup>n−1</sup> + 1 个串，记之为 <M>H</M>。Q_n 中两端都在{" "}
                  <M>H</M> 内的每条边连接奇偶性相反的两个串，而按 <M>Y</M>、
                  <M>Z</M> 的定义，这样的两个串上 g 的值不同。所以 <M>H</M>{" "}
                  内的每条边都是灵敏边，剩下只需在诱导子图 <M>H</M> 中找一个度数
                  ≥ √<M>n</M> 的顶点。
                </>
              )}
            </p>
          </Step>
          <Step
            n={en ? "2" : "二"}
            idea={
              en
                ? "A signed adjacency matrix with a perfect spectrum."
                : "一个谱完美的有符号邻接矩阵。"
            }
          >
            <p>
              {en
                ? "Define symmetric 2ⁿ × 2ⁿ matrices recursively:"
                : "递归地定义对称的 2ⁿ × 2ⁿ 矩阵："}
            </p>
            <MathFormula
              value={String.raw`A_1=\begin{pmatrix}0&1\\1&0\end{pmatrix},\qquad A_n=\begin{pmatrix}A_{n-1}&I\\I&-A_{n-1}\end{pmatrix}.`}
            />
            <p>
              {en ? (
                <>
                  By induction its non-zero entries are exactly the edges of Q
                  <sub>n</sub> (two copies of Q<sub>n−1</sub> joined by a
                  perfect matching), each entry being +1 or −1, so <M>A</M>
                  <sub>n</sub> is a signed adjacency matrix. Multiplying out,
                  both diagonal blocks of <M>A</M>
                  <sub>n</sub>² equal <M>A</M>
                  <sub>n−1</sub>² + <M>I</M> and both off-diagonal blocks equal{" "}
                  <M>A</M>
                  <sub>n−1</sub> − <M>A</M>
                  <sub>n−1</sub> = 0, so <M>A</M>
                  <sub>n</sub>² = <M>nI</M> by induction. Therefore every
                  eigenvalue is +√<M>n</M> or −√<M>n</M>; the trace of <M>A</M>
                  <sub>n</sub> is 0, so each occurs 2<sup>n−1</sup> times.
                </>
              ) : (
                <>
                  由归纳，其非零元恰是 Q<sub>n</sub> 的边（两个 Q<sub>n−1</sub>{" "}
                  由一个完美匹配相连），每个元素为 +1 或 −1，故 <M>A</M>
                  <sub>n</sub> 是有符号邻接矩阵。展开相乘：两个对角块都是{" "}
                  <M>A</M>
                  <sub>n−1</sub>² + <M>I</M>，非对角块是 <M>A</M>
                  <sub>n−1</sub> − <M>A</M>
                  <sub>n−1</sub> = 0，由归纳得 <M>A</M>
                  <sub>n</sub>² = <M>nI</M>。所以每个特征值不是 +√<M>n</M> 就是
                  −√
                  <M>n</M>；<M>A</M>
                  <sub>n</sub> 的迹为 0，故两者各出现 2<sup>n−1</sup> 次。
                </>
              )}
            </p>
          </Step>
          <Step
            n={en ? "3" : "三"}
            idea={
              en
                ? "Cauchy interlacing finds a large eigenvalue in H."
                : "Cauchy 交错定理在 H 中找到大特征值。"
            }
          >
            <p>
              {en ? (
                <>
                  Cauchy&apos;s interlacing theorem says: if <M>B</M> is an
                  <M> m</M> × <M>m</M> principal submatrix of an <M>N</M> ×{" "}
                  <M>N</M> symmetric matrix <M>A</M>, then λ<sub>1</sub>(
                  <M>B</M>) ≥ λ<sub>N−m+1</sub>(<M>A</M>). Let <M>B</M> be the
                  rows and columns of <M>A</M>
                  <sub>n</sub> indexed by <M>H</M>, so <M>N</M> = 2<sup>n</sup>{" "}
                  and <M>m</M> ≥ 2<sup>n−1</sup> + 1. Since the 2<sup>n−1</sup>{" "}
                  largest eigenvalues of <M>A</M>
                  <sub>n</sub> all equal √<M>n</M>,
                </>
              ) : (
                <>
                  Cauchy 交错定理：若 <M>B</M> 是 <M>N</M> × <M>N</M> 对称矩阵{" "}
                  <M>A</M> 的 <M>m</M> × <M>m</M> 主子矩阵，则 λ<sub>1</sub>(
                  <M>B</M>) ≥ λ<sub>N−m+1</sub>(<M>A</M>)。令 <M>B</M> 为{" "}
                  <M>A</M>
                  <sub>n</sub> 中由 <M>H</M> 索引的行与列，于是 <M>N</M> = 2
                  <sup>n</sup>，<M>m</M> ≥ 2<sup>n−1</sup> + 1。因为 <M>A</M>
                  <sub>n</sub> 最大的 2<sup>n−1</sup> 个特征值都等于 √<M>n</M>，
                </>
              )}
            </p>
            <MathFormula
              value={String.raw`\lambda_1(B)\ \ge\ \lambda_{2^{n-1}}(A_n)\ =\ \sqrt n .`}
            />
          </Step>
          <Step
            n={en ? "4" : "四"}
            idea={
              en
                ? "Largest eigenvalue is at most the maximum degree."
                : "最大特征值不超过最大度数。"
            }
          >
            <p>
              {en ? (
                <>
                  The entries of <M>B</M> are 0, ±1 and non-zero exactly on the
                  edges of <M>H</M>. Any eigenvalue λ with eigenvector <M>v</M>{" "}
                  satisfies |λ|·|<M>v</M>
                  <sub>j</sub>| ≤ Σ<sub>k</sub> |<M>B</M>
                  <sub>jk</sub>||<M>v</M>
                  <sub>k</sub>| at the coordinate <M>j</M> where |<M>v</M>
                  <sub>j</sub>| is largest, which is at most deg<sub>H</sub>(
                  <M>j</M>)·|<M>v</M>
                  <sub>j</sub>|. So λ<sub>1</sub>(<M>B</M>) ≤ Δ(<M>H</M>), the
                  maximum degree of <M>H</M>. With step 3, Δ(<M>H</M>) ≥ √
                  <M>n</M>. <M>H</M> therefore has a vertex with at least √
                  <M>n</M> neighbours inside <M>H</M>; by step 1 it has at least
                  √<M>n</M> sensitive edges, so <M>s</M>(<M>g</M>) ≥ √<M>n</M> =
                  √<M>d</M>, and hence <M>s</M>(f) ≥ √deg(f). Squaring gives
                  deg(f) ≤ <M>s</M>(f)². ∎
                </>
              ) : (
                <>
                  <M>B</M> 的元素为 0、±1，且恰在 <M>H</M> 的边上非零。设 λ
                  是特征值、
                  <M>v</M> 为其特征向量，在 |<M>v</M>
                  <sub>j</sub>| 最大的坐标 <M>j</M> 处有 |λ|·|<M>v</M>
                  <sub>j</sub>| ≤ Σ<sub>k</sub> |<M>B</M>
                  <sub>jk</sub>||<M>v</M>
                  <sub>k</sub>| ≤ deg<sub>H</sub>(<M>j</M>)·|<M>v</M>
                  <sub>j</sub>|。所以 λ<sub>1</sub>(<M>B</M>) ≤ Δ(<M>H</M>)，即{" "}
                  <M>H</M> 的最大度数。结合第三步，Δ(<M>H</M>) ≥ √<M>n</M>。
                  于是 <M>H</M> 中有一个顶点，在 <M>H</M> 内至少有 √<M>n</M>{" "}
                  个邻居；由第一步，它至少有 √<M>n</M> 条灵敏边，故 <M>s</M>(
                  <M>g</M>) ≥ √<M>n</M> = √<M>d</M>
                  ，从而 <M>s</M>(f) ≥ √deg(f)。平方即得 deg(f) ≤ <M>s</M>
                  (f)²。∎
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
              ? "How tight are the polynomial relations among s, bs, C, D and deg? Huang's theorem gives deg ≤ s², yet the exponents elsewhere, such as the relation between sensitivity and block sensitivity (an upper bound of order s⁴ against Rubinstein's quadratic lower bound) and between D and bs, are not known to be optimal."
              : "s、bs、C、D 与 deg 之间的多项式关系究竟多紧？Huang 定理给出 deg ≤ s²，但其他地方的指数，比如灵敏度与块灵敏度之间（上界是 s⁴ 量级，而 Rubinstein 的下界是二次），以及 D 与 bs 之间，都不知道是否最优。"}
          </li>
          <li>
            {en
              ? "Evasiveness conjecture (Karp): is every nontrivial monotone graph property on n vertices evasive, that is, does it require querying all C(n,2) potential edges? Known for prime powers n (Kahn–Saks–Sturtevant 1984), open in general. For randomised algorithms even an Ω(n²) lower bound is unknown."
              : "不可回避猜想（Karp）：n 个顶点上的每个非平凡单调图性质是否都是不可回避的，即必须查询全部 C(n,2) 条可能的边？n 为素数幂时已证（Kahn–Saks–Sturtevant 1984），一般情形未解。对随机算法，甚至连 Ω(n²) 的下界也不知道。"}
          </li>
          <li>
            {en
              ? "Lifting with small gadgets. Query-to-communication lifting turns a decision-tree lower bound for f into a communication lower bound for f composed with a small gadget. Current proofs need gadgets whose size grows with n; how small a gadget can be, and for which models of computation lifting holds, is an active research direction."
              : "小型组件下的提升。查询到通信的提升定理，把 f 的决策树下界变成 f 与小型组件复合之后的通信下界。现有证明需要大小随 n 增长的组件；组件能小到什么程度，提升在哪些计算模型中成立，仍是活跃的研究方向。"}
          </li>
        </ol>
      ),
    };
  },
};

export default article;
