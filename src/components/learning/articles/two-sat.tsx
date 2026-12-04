"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the figure and the worked example ─────────────────

/** Literals are 0-based integers: variable i is 2i, its negation is 2i + 1. */
const neg = (l: number) => l ^ 1;
const SUB = "₀₁₂₃₄₅₆₇₈₉";
const litName = (l: number) => `${l & 1 ? "¬" : ""}x${SUB[(l >> 1) + 1]}`;
/** DIMACS-style signed integer (1-based) to internal literal. */
const dim = (d: number) => (d > 0 ? 2 * (d - 1) : 2 * (-d - 1) + 1);

type Clause = [number, number];

/** Implication graph: each clause (a ∨ b) contributes ¬a → b and ¬b → a. */
function implicationEdges(clauses: Clause[]) {
  const edges: [number, number][] = [];
  for (const [d1, d2] of clauses) {
    const a = dim(d1),
      b = dim(d2);
    edges.push([neg(a), b], [neg(b), a]);
  }
  return edges;
}

/**
 * Tarjan's algorithm. Components are numbered in the order in which they are completed,
 * which is a reverse topological order of the condensation: component 0 is a sink.
 */
function tarjan(nv: number, edges: [number, number][]) {
  const adj: number[][] = Array.from({ length: nv }, () => []);
  for (const [u, v] of edges) adj[u].push(v);
  const index = new Array<number>(nv).fill(-1);
  const low = new Array<number>(nv).fill(0);
  const onStack = new Array<boolean>(nv).fill(false);
  const comp = new Array<number>(nv).fill(-1);
  const stack: number[] = [];
  let counter = 0,
    ncomp = 0;
  const visit = (u: number) => {
    index[u] = low[u] = counter++;
    stack.push(u);
    onStack[u] = true;
    for (const v of adj[u]) {
      if (index[v] < 0) {
        visit(v);
        low[u] = Math.min(low[u], low[v]);
      } else if (onStack[v]) low[u] = Math.min(low[u], index[v]);
    }
    if (low[u] === index[u]) {
      let w: number;
      do {
        w = stack.pop() as number;
        onStack[w] = false;
        comp[w] = ncomp;
      } while (w !== u);
      ncomp++;
    }
  };
  for (let u = 0; u < nv; u++) if (index[u] < 0) visit(u);
  return { comp, ncomp };
}

function solve(n: number, clauses: Clause[]) {
  const edges = implicationEdges(clauses);
  const { comp, ncomp } = tarjan(2 * n, edges);
  const satisfiable = Array.from({ length: n }, (_, i) => i).every(
    (i) => comp[2 * i] !== comp[2 * i + 1],
  );
  // x is true iff its component was completed earlier (is later in topological order).
  const assignment = Array.from(
    { length: n },
    (_, i) => comp[2 * i] < comp[2 * i + 1],
  );
  return { edges, comp, ncomp, satisfiable, assignment };
}

const holds = (assignment: boolean[], clauses: Clause[]) =>
  clauses.every(([d1, d2]) =>
    [d1, d2].some((d) => assignment[Math.abs(d) - 1] === d > 0),
  );

function countModels(n: number, clauses: Clause[]) {
  let count = 0;
  for (let mask = 0; mask < 1 << n; mask++)
    if (
      holds(
        Array.from({ length: n }, (_, i) => ((mask >> i) & 1) === 1),
        clauses,
      )
    )
      count++;
  return count;
}

/** The running example φ = (x₁ ∨ x₂) ∧ (¬x₁ ∨ x₃) ∧ (¬x₂ ∨ ¬x₃) ∧ (x₃ ∨ x₄). */
const N = 4;
const CLAUSES: Clause[] = [
  [1, 2],
  [-1, 3],
  [-2, -3],
  [3, 4],
];
const run = solve(N, CLAUSES);
const models = countModels(N, CLAUSES);
const assignmentOk = holds(run.assignment, CLAUSES);
const assignmentText = run.assignment
  .map((v, i) => `x${SUB[i + 1]} = ${v ? 1 : 0}`)
  .join(", ");

/** Non-trivial strongly connected components, in order of their smallest literal. */
const groups: number[][] = [];
{
  const byComp = new Map<number, number[]>();
  run.comp.forEach((c, l) => byComp.set(c, [...(byComp.get(c) ?? []), l]));
  for (const members of byComp.values())
    if (members.length > 1) groups.push(members);
  groups.sort((a, b) => a[0] - b[0]);
}
const groupOf = (l: number) => groups.findIndex((g) => g.includes(l));
const groupNames = groups.map((g) => `{${g.map(litName).join(", ")}}`);
const compTable = run.comp.map((c, l) => `${litName(l)}: ${c}`).join("; ");

/** An unsatisfiable example: all four ways of combining x₁ and x₂. */
const BAD: Clause[] = [
  [1, 2],
  [-1, 2],
  [1, -2],
  [-1, -2],
];
const bad = solve(2, BAD);
const badOneComponent = new Set(bad.comp).size === 1;

// Plot geometry: variable i in column i, positive literal on top, negative below.
const COL = (i: number) => 90 + 110 * i;
const ROW_TOP = 100,
  ROW_BOTTOM = 220,
  R = 21;
const pos = (l: number) => ({
  x: COL(l >> 1),
  y: l & 1 ? ROW_BOTTOM : ROW_TOP,
});

function edgePath(u: number, v: number) {
  const a = pos(u),
    b = pos(v);
  const sameRow = a.y === b.y;
  // Same-row edges bow away from the other row so that they clear the vertices in between.
  const c = sameRow
    ? { x: (a.x + b.x) / 2, y: a.y + (a.y === ROW_TOP ? -70 : 70) }
    : { x: 0, y: 0 };
  // Pull an endpoint back to the circle boundary, in the direction of the next control point.
  const toward = (p: { x: number; y: number }, q: { x: number; y: number }) => {
    const dx = q.x - p.x,
      dy = q.y - p.y,
      d = Math.hypot(dx, dy);
    return { x: p.x + (dx / d) * (R + 2), y: p.y + (dy / d) * (R + 2) };
  };
  const s = toward(a, sameRow ? c : b);
  const e = toward(b, sameRow ? c : a);
  const f = (p: { x: number; y: number }) =>
    `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  return sameRow ? `M${f(s)} Q${f(c)} ${f(e)}` : `M${f(s)} L${f(e)}`;
}

function ImplicationGraph({ en }: { en: boolean }) {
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
        {en ? "Implication graph of the example formula" : "示例公式的蕴含图"}
      </title>
      <defs>
        <marker
          id="ts-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0,0 L10,5 L0,10 z" fill="var(--r-muted)" />
        </marker>
      </defs>
      {run.edges.map(([u, v], i) => (
        <path
          key={i}
          d={edgePath(u, v)}
          fill="none"
          stroke="var(--r-muted)"
          strokeWidth={1.5}
          markerEnd="url(#ts-arrow)"
        />
      ))}
      {Array.from({ length: 2 * N }, (_, l) => {
        const p = pos(l);
        const g = groupOf(l);
        return (
          <g key={l}>
            <circle
              cx={p.x}
              cy={p.y}
              r={R}
              fill={
                g === 0
                  ? "var(--r-gold)"
                  : g === 1
                    ? "var(--r-text)"
                    : "var(--r-paper)"
              }
              fillOpacity={g < 0 ? 1 : g === 0 ? 0.3 : 0.12}
              stroke={
                g === 0
                  ? "var(--r-gold)"
                  : g === 1
                    ? "var(--r-text)"
                    : "var(--r-line)"
              }
              strokeWidth={2}
              strokeDasharray={g === 1 ? "4 3" : undefined}
            />
            <text
              x={p.x}
              y={p.y + 5}
              fontSize={15}
              textAnchor="middle"
              fontStyle="italic"
              fill="var(--r-text)"
            >
              {litName(l)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const article: Article = {
  kicker: [
    "经典问题 · 可满足性与图算法",
    "Classic problem · Satisfiability & graph algorithms",
  ],
  meta: [
    "约 20 分钟 · 前置：布尔公式、有向图的可达性、深度优先搜索",
    "About 20 min · Needs: Boolean formulas, directed-graph reachability, depth-first search",
  ],
  neighbours: ["sat-completeness", "resolution", "p-vs-np", "eth"],
  history: [
    [
      "1967",
      "Krom 研究只含二元析取的公式类，给出其判定方法。",
      "Krom studies the class of formulas built from binary disjunctions only and gives a decision procedure for it.",
    ],
    [
      "1971",
      "Cook 证明可满足性问题 NP 完全；次年 Karp 指出 3-SAT 同样 NP 完全。",
      "Cook proves that satisfiability is NP-complete; a year later Karp shows that 3-SAT is NP-complete too.",
    ],
    [
      "1972",
      "Tarjan 用一次深度优先搜索在线性时间内求出强连通分量。",
      "Tarjan computes strongly connected components in linear time with a single depth-first search.",
    ],
    [
      "1976",
      "Even、Itai 与 Shamir 给出 2-SAT 的线性时间算法；同年 Jones、Lien 与 Laaser 证明 2-SAT 是 NL 完全问题。",
      "Even, Itai and Shamir give a linear-time algorithm for 2-SAT; in the same year Jones, Lien and Laaser prove that 2-SAT is NL-complete.",
    ],
    [
      "1979",
      "Aspvall、Plass 与 Tarjan 发表基于蕴含图与强连通分量的线性时间算法，成为标准讲法。",
      "Aspvall, Plass and Tarjan publish the linear-time algorithm based on the implication graph and SCCs that is now the textbook treatment.",
    ],
    [
      "1991",
      "Papadimitriou 证明：对可满足的 2-CNF，随机翻转违反子句中的一个变量，期望不超过 n² 步即可找到满足赋值。",
      "Papadimitriou shows that for a satisfiable 2-CNF, repeatedly flipping a random variable of a violated clause finds a satisfying assignment in at most n² expected steps.",
    ],
  ],
  papers: [
    [
      "1979",
      "B. Aspvall, M. F. Plass, R. E. Tarjan. A linear-time algorithm for testing the truth of certain quantified boolean formulas. Information Processing Letters 8(3).",
    ],
    [
      "1972",
      "R. E. Tarjan. Depth-first search and linear graph algorithms. SIAM Journal on Computing 1(2).",
    ],
    [
      "1976",
      "S. Even, A. Itai, A. Shamir. On the complexity of timetable and multicommodity flow problems. SIAM Journal on Computing 5(4).",
    ],
    [
      "1991",
      "C. H. Papadimitriou. On selecting a satisfying truth assignment. Proceedings of FOCS 1991.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A formula is a conjunction of clauses, each with three literals, and
        deciding whether it is satisfiable is NP-complete. Shrink every clause
        to two literals and the problem collapses to graph traversal. What
        exactly changes when 3 becomes 2?
      </>
    ) : (
      <>
        每个子句含三个文字的合取范式，判定可满足性是 NP
        完全的。把每个子句缩到两个文字，问题就退化为图的遍历。从 3 变成 2
        ，究竟改变了什么？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "A two-literal clause is an implication"
            : "二元子句就是一条蕴含"}
        </h2>
        <p>
          {en ? (
            <>
              The clause <M>a</M> ∨ <M>b</M> says: if <M>a</M> is false then{" "}
              <M>b</M> must be true, and symmetrically if <M>b</M> is false then{" "}
              <M>a</M> must be true. So one clause is two arrows between
              literals, ¬<M>a</M> → <M>b</M> and ¬<M>b</M> → <M>a</M>. Draw all
              the arrows for all the clauses and the formula becomes a directed
              graph whose vertices are the literals.
            </>
          ) : (
            <>
              子句 <M>a</M> ∨ <M>b</M> 的意思是：若 <M>a</M> 为假，则 <M>b</M>{" "}
              必须为真；对称地，若 <M>b</M> 为假，则 <M>a</M>{" "}
              必须为真。所以一条子句就是文字之间的两支箭头 ¬<M>a</M> → <M>b</M>{" "}
              与 ¬<M>b</M> → <M>a</M>
              。把所有子句的箭头都画出来，公式就成了一张以文字为顶点的有向图。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Implications chain: from <M>a</M> → <M>b</M> and <M>b</M> →{" "}
              <M>c</M> we may conclude <M>a</M> → <M>c</M>, which is just a path
              in the graph. A contradiction appears exactly when setting{" "}
              <M>x</M> true forces <M>x</M> false along some path and setting{" "}
              <M>x</M> false forces <M>x</M> true along another: the two
              literals chase each other around a cycle, i.e. they lie in the
              same strongly connected component.
            </>
          ) : (
            <>
              蕴含可以接力：由 <M>a</M> → <M>b</M> 与 <M>b</M> → <M>c</M> 得到{" "}
              <M>a</M> → <M>c</M>
              ，这恰是图中的一条路径。矛盾出现的时刻也很清楚：令 <M>x</M>{" "}
              为真，沿某条路径被迫推出 <M>x</M> 为假；令 <M>x</M>{" "}
              为假，沿另一条路径被迫推出 <M>x</M>{" "}
              为真。两个文字在一个环上互相追逐，也就是落在同一个强连通分量里。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              A clause with three literals gets no such picture. (<M>a</M> ∨{" "}
              <M>b</M> ∨ <M>c</M>) says ¬<M>a</M> ∧ ¬<M>b</M> → <M>c</M>: the
              premise is a <i>pair</i> of literals, so reasoning no longer
              travels along single edges and paths stop being proofs. The same
              contrast shows up in resolution: resolving (<M>a</M> ∨ <M>b</M>)
              with (¬<M>b</M> ∨ <M>c</M>) gives (<M>a</M> ∨ <M>c</M>), again a
              two-literal clause, so for 2-CNF the closure can never leave the
              at most (2<M>n</M>)² possible clauses.
            </>
          ) : (
            <>
              三个文字的子句就没有这么好的图景。(<M>a</M> ∨ <M>b</M> ∨ <M>c</M>)
              表达的是 ¬<M>a</M> ∧ ¬<M>b</M> → <M>c</M>
              ：前提是<i>一对</i>
              文字，推理不再沿单条边走，路径也就不再等同于证明。归结里有同样的对比：把
              (<M>a</M> ∨ <M>b</M>) 与 (¬<M>b</M> ∨ <M>c</M>) 归结得 (<M>a</M> ∨{" "}
              <M>c</M>)，仍是二元子句，所以对 2-CNF，闭包永远不会跳出至多 (2
              <M>n</M>)² 条可能的子句。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en ? "Four clauses, drawn and solved" : "四条子句，画图并求解"}
        </h2>
        <p>
          {en ? (
            <>
              Take φ = (x₁ ∨ x₂) ∧ (¬x₁ ∨ x₃) ∧ (¬x₂ ∨ ¬x₃) ∧ (x₃ ∨ x₄). The
              four clauses give {run.edges.length} arrows: ¬x₁ → x₂ and ¬x₂ →
              x₁; x₁ → x₃ and ¬x₃ → ¬x₁; x₂ → ¬x₃ and x₃ → ¬x₂; ¬x₃ → x₄ and ¬x₄
              → x₃. Figure 1 shows the graph. Following the arrows, x₁ → x₃ →
              ¬x₂ → x₁ is a cycle, and so is its mirror image ¬x₁ → x₂ → ¬x₃ →
              ¬x₁. So there are {groups.length} non-trivial components,{" "}
              {groupNames.join(" and ")}, and in neither does a literal meet its
              own negation: φ is satisfiable.
            </>
          ) : (
            <>
              取 φ = (x₁ ∨ x₂) ∧ (¬x₁ ∨ x₃) ∧ (¬x₂ ∨ ¬x₃) ∧ (x₃ ∨
              x₄)。四条子句产生 {run.edges.length} 支箭头：¬x₁ → x₂ 与 ¬x₂ →
              x₁；x₁ → x₃ 与 ¬x₃ → ¬x₁；x₂ → ¬x₃ 与 x₃ → ¬x₂；¬x₃ → x₄ 与 ¬x₄ →
              x₃。图 1 画出了这张图。顺着箭头走，x₁ → x₃ → ¬x₂ → x₁
              是一个环，它的镜像 ¬x₁ → x₂ → ¬x₃ → ¬x₁ 也是。于是有{" "}
              {groups.length} 个非平凡强连通分量：{groupNames.join("、")}
              ，而且没有哪个分量同时含一个文字和它的否定，所以 φ 可满足。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              To read off an assignment, run Tarjan&apos;s algorithm; it numbers
              components in the order they finish, which is a reverse
              topological order. Here the numbers are {compTable}. Set a
              variable true when its positive literal has the smaller number (it
              lies later in the topological order): {assignmentText}. This
              satisfies every clause: {assignmentOk ? "yes" : "no"}. A
              brute-force count over all {1 << N} assignments finds {models}{" "}
              models; the algorithm returns one of them without any search.
            </>
          ) : (
            <>
              要读出赋值，运行 Tarjan
              算法：它按完成顺序给分量编号，这正是拓扑序的逆序。这里的编号为{" "}
              {compTable}
              。某变量的正文字编号更小（在拓扑序中更靠后）时，令它为真：
              {assignmentText}
              。它满足每一条子句：{assignmentOk ? "是" : "否"}。对全部 {1 << N}{" "}
              个赋值暴力枚举，共有 {models}{" "}
              个模型；算法不做任何搜索，直接给出其中之一。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Now the unsatisfiable formula (x₁ ∨ x₂) ∧ (¬x₁ ∨ x₂) ∧ (x₁ ∨ ¬x₂)
              ∧ (¬x₁ ∨ ¬x₂). Its graph has the cycle x₁ → x₂ → ¬x₁ → ¬x₂ → x₁
              through all four literals: {badOneComponent ? "one" : "several"}{" "}
              component, so x₁ and ¬x₁ share it and the algorithm answers
              &ldquo;unsatisfiable&rdquo;.
            </>
          ) : (
            <>
              再看不可满足的公式 (x₁ ∨ x₂) ∧ (¬x₁ ∨ x₂) ∧ (x₁ ∨ ¬x₂) ∧ (¬x₁ ∨
              ¬x₂)。它的图里有一个穿过全部四个文字的环 x₁ → x₂ → ¬x₁ → ¬x₂ →
              x₁：恰好{badOneComponent ? "一个" : "若干个"}分量，x₁ 与 ¬x₁
              同在其中，算法于是回答“不可满足”。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Implication graph of φ. Positive literals on top, negations below; each clause gives two arrows. The gold-filled vertices form the component ${groupNames[0]}, the dashed ones ${groupNames[1]}; the other two vertices are singleton components.`
              : `φ 的蕴含图。正文字在上，否定在下，每条子句给出两支箭头。金色填充的顶点构成分量 ${groupNames[0]}，虚线圈出的是 ${groupNames[1]}；其余两个顶点各自成一个分量。`
          }
        >
          <ImplicationGraph en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "The implication graph and the SCC criterion"
            : "蕴含图与强连通分量判据"}
        </h2>
        <p>
          {en ? (
            <>
              A <i>literal</i> is a variable <M>x</M> or its negation ¬<M>x</M>;
              a 2-CNF formula φ is a conjunction of <M>m</M> clauses (<M>a</M> ∨{" "}
              <M>b</M>) over <M>n</M> variables (a unit clause (<M>a</M>) is
              read as (<M>a</M> ∨ <M>a</M>)). The identity
            </>
          ) : (
            <>
              <i>文字</i>是变量 <M>x</M> 或它的否定 ¬<M>x</M>；2-CNF 公式 φ 是{" "}
              <M>n</M> 个变量上 <M>m</M> 条子句 (<M>a</M> ∨ <M>b</M>)
              的合取（单文字子句 (<M>a</M>) 视为 (<M>a</M> ∨ <M>a</M>)）。恒等式
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`(a \lor b) \;\equiv\; (\lnot a \to b) \land (\lnot b \to a)`}
        />
        <p>
          {en ? (
            <>
              defines the <b>implication graph</b> <M>G</M>
              <sub>φ</sub>: its <M>2n</M> vertices are the literals, and every
              clause contributes the two edges ¬<M>a</M> → <M>b</M> and ¬
              <M>b</M> → <M>a</M>, so there are at most <M>2m</M> edges. The
              graph is <i>skew-symmetric</i>: <M>u</M> → <M>v</M> is an edge
              exactly when ¬<M>v</M> → ¬<M>u</M> is, hence there is a path from{" "}
              <M>u</M> to <M>v</M> exactly when there is one from ¬<M>v</M> to ¬
              <M>u</M>.
            </>
          ) : (
            <>
              定义了<b>蕴含图</b> <M>G</M>
              <sub>φ</sub>：它的 <M>2n</M> 个顶点是全部文字，每条子句贡献两条边
              ¬<M>a</M> → <M>b</M> 与 ¬<M>b</M> → <M>a</M>，故至多 <M>2m</M>{" "}
              条边。这张图是<i>斜对称</i>的：<M>u</M> → <M>v</M> 是边当且仅当 ¬
              <M>v</M> → ¬<M>u</M> 是边，因此从 <M>u</M> 到 <M>v</M>{" "}
              有路径当且仅当从 ¬<M>v</M> 到 ¬<M>u</M> 有路径。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · 2-SAT via SCCs (Aspvall–Plass–Tarjan 1979)"
              : "定理 · 用强连通分量解 2-SAT（Aspvall–Plass–Tarjan 1979）"
          }
        >
          <p>
            {en
              ? "A 2-CNF formula φ is unsatisfiable if and only if some variable x and its negation lie in the same strongly connected component of G_φ:"
              : "2-CNF 公式 φ 不可满足，当且仅当存在变量 x，使 x 与 ¬x 落在 G_φ 的同一个强连通分量里："}
          </p>
          <MathFormula
            value={String.raw`\varphi \text{ unsatisfiable} \iff \exists\, x:\ x \text{ and } \lnot x \text{ in one SCC.}`}
          />
          <p>
            {en
              ? "Moreover a satisfying assignment, when it exists, is found in linear time:"
              : "此外，若有满足赋值，它可在线性时间内求出："}
          </p>
          <MathFormula value={String.raw`T(n, m) = O(n + m).`} />
        </Box>
        <p>
          {en ? (
            <>
              Two complexity-theoretic remarks. A cycle through <M>x</M> and ¬
              <M>x</M> is a short certificate of unsatisfiability that can be
              found by guessing vertices one at a time in logarithmic space, so
              non-satisfiability of 2-CNF is in NL; since NL = coNL
              (Immerman–Szelepcsényi), 2-SAT is in NL, and in fact NL-complete
              (Jones–Lien–Laaser 1976). And there is a purely randomised
              alternative: start from any assignment and, while a clause is
              violated, flip a uniformly random one of its two variables. For a
              satisfiable formula this takes at most <M>n</M>² steps in
              expectation.
            </>
          ) : (
            <>
              两点复杂性方面的注记。穿过 <M>x</M> 与 ¬<M>x</M>{" "}
              的环是“不可满足”的短证书，可以在对数空间内逐个猜顶点来验证，因此
              2-CNF 的不可满足性属于 NL；由 NL =
              coNL（Immerman–Szelepcsényi），2-SAT 属于 NL，并且是 NL
              完全的（Jones–Lien–Laaser
              1976）。另有一种纯随机的做法：从任意赋值出发，只要有子句被违反，就等概率翻转它的两个变量之一。对可满足的公式，期望步数不超过{" "}
              <M>n</M>²。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why a shared component is the only obstruction"
            : "为什么同分量是唯一的障碍"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Edges are valid implications, so paths are too."
              : "边是有效的蕴含，所以路径也是。"
          }
          open
        >
          <p>
            {en ? (
              <>
                If an assignment satisfies φ, then for every edge <M>u</M> →{" "}
                <M>v</M> of <M>G</M>
                <sub>φ</sub>, <M>u</M> true forces <M>v</M> true: the edge came
                from a clause (¬<M>u</M> ∨ <M>v</M>). By induction along a path,
                the same holds for every path <M>u</M> ⇝ <M>v</M>.
              </>
            ) : (
              <>
                若某赋值满足 φ，则对 <M>G</M>
                <sub>φ</sub> 的每条边 <M>u</M> → <M>v</M>，<M>u</M> 为真蕴含{" "}
                <M>v</M> 为真：这条边来自子句 (¬<M>u</M> ∨ <M>v</M>
                )。沿路径归纳，同样的结论对每条路径 <M>u</M> ⇝ <M>v</M> 成立。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Necessity: a shared component is a contradiction."
              : "必要性：同分量即矛盾。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose <M>x</M> and ¬<M>x</M> lie in one component, so there
                are paths <M>x</M> ⇝ ¬<M>x</M> and ¬<M>x</M> ⇝ <M>x</M>. Any
                satisfying assignment makes either <M>x</M> or ¬<M>x</M> true;
                by step 1 the path from the true one forces the other to be true
                as well, which is absurd. Hence φ has no model.
              </>
            ) : (
              <>
                设 <M>x</M> 与 ¬<M>x</M> 同在一个分量，即有路径 <M>x</M> ⇝ ¬
                <M>x</M> 和 ¬<M>x</M> ⇝ <M>x</M>。任何满足赋值都使 <M>x</M> 与 ¬
                <M>x</M>{" "}
                之一为真；由第一步，从为真的那个出发的路径迫使另一个也为真，这是荒谬的。故
                φ 没有模型。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Sufficiency: build an assignment from a topological order."
              : "充分性：用拓扑序构造赋值。"
          }
        >
          <p>
            {en ? (
              <>
                Now assume no variable shares a component with its negation. The
                condensation of <M>G</M>
                <sub>φ</sub> (one vertex per component) is a DAG, so fix a
                topological order and write τ(<M>u</M>) for the position of the
                component of <M>u</M>; every edge <M>u</M> → <M>v</M> has τ(
                <M>u</M>) ≤ τ(<M>v</M>). Define the assignment
              </>
            ) : (
              <>
                现在假设没有变量与其否定同分量。<M>G</M>
                <sub>φ</sub>{" "}
                的缩点图（每个分量一个顶点）是有向无环图，取定一个拓扑序，记 τ(
                <M>u</M>) 为 <M>u</M> 所在分量的位置；每条边 <M>u</M> → <M>v</M>{" "}
                满足 τ(<M>u</M>) ≤ τ(<M>v</M>)。定义赋值
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`x = \text{true} \iff \tau(x) > \tau(\lnot x).`}
          />
          <p>
            {en ? (
              <>
                This is well defined: τ(<M>x</M>) ≠ τ(¬<M>x</M>) because they
                lie in different components, and a literal is true exactly when
                its component lies strictly later than its negation&apos;s.
              </>
            ) : (
              <>
                这是良定义的：<M>x</M> 与 ¬<M>x</M> 分量不同，故 τ(<M>x</M>) ≠
                τ(¬<M>x</M>
                )；一个文字为真，当且仅当它的分量严格晚于其否定的分量。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Every edge is respected, hence every clause."
              : "每条边都被遵守，因而每条子句都成立。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose some edge <M>u</M> → <M>v</M> has <M>u</M> true and{" "}
                <M>v</M> false. Then τ(¬<M>u</M>) &lt; τ(<M>u</M>) and τ(
                <M>v</M>) &lt; τ(¬<M>v</M>). By skew-symmetry ¬<M>v</M> → ¬
                <M>u</M> is also an edge, so τ(¬<M>v</M>) ≤ τ(¬<M>u</M>).
                Chaining,
              </>
            ) : (
              <>
                假设某条边 <M>u</M> → <M>v</M> 满足 <M>u</M> 为真而 <M>v</M>{" "}
                为假。则 τ(¬<M>u</M>) &lt; τ(<M>u</M>)，且 τ(<M>v</M>) &lt; τ(¬
                <M>v</M>)。由斜对称，¬<M>v</M> → ¬<M>u</M> 也是边，故 τ(¬
                <M>v</M>) ≤ τ(¬<M>u</M>)。连起来，
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\tau(u) \le \tau(v) < \tau(\lnot v) \le \tau(\lnot u) < \tau(u),`}
          />
          <p>
            {en ? (
              <>
                a contradiction. So whenever ¬<M>a</M> is true, <M>b</M> is true
                too, for every clause (<M>a</M> ∨ <M>b</M>); that is, every
                clause is satisfied, and the assignment is a model.
              </>
            ) : (
              <>
                矛盾。所以对每条子句 (<M>a</M> ∨ <M>b</M>)，只要 ¬<M>a</M>{" "}
                为真，<M>b</M> 就为真；也就是每条子句都被满足，这个赋值是模型。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "Sketch: linear time from Tarjan's algorithm."
              : "概要：线性时间来自 Tarjan 算法。"
          }
        >
          <p>
            {en ? (
              <>
                <b>Sketch.</b> <M>G</M>
                <sub>φ</sub> has 2<M>n</M> vertices and at most 2<M>m</M> edges,
                and building it is one pass over the clauses. Tarjan&apos;s
                algorithm finds all SCCs with one depth-first search in <M>O</M>
                (<M>n</M> + <M>m</M>) time, and it numbers them in reverse
                topological order, so the comparison in step 3 reads
                &ldquo;component number of <M>x</M> &lt; component number of ¬
                <M>x</M>&rdquo;. Its correctness is the standard low-link
                argument and is not repeated here.
              </>
            ) : (
              <>
                <b>概要。</b> <M>G</M>
                <sub>φ</sub> 有 2<M>n</M> 个顶点、至多 2<M>m</M>{" "}
                条边，构造它只需扫描一遍子句。Tarjan 算法用一次深度优先搜索在{" "}
                <M>O</M>(<M>n</M> + <M>m</M>)
                时间内求出全部强连通分量，并按拓扑序的逆序编号，所以第三步的比较就是“
                <M>x</M> 的分量编号 &lt; ¬<M>x</M>{" "}
                的分量编号”。它的正确性是标准的 low-link 论证，此处不重复。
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
            ? "Deterministic logarithmic space. Since 2-SAT is NL-complete, a deterministic log-space algorithm for it would prove L = NL. Whether the reachability-style argument above can avoid linear memory is exactly the L versus NL question."
            : "确定性对数空间。2-SAT 是 NL 完全的，所以它若有确定性对数空间算法，就证明了 L = NL。上面这套可达性式的论证能否避开线性内存，正是 L 与 NL 之问。"}
        </li>
        <li>
          {en
            ? "Max-2-SAT, the optimisation version. The best known polynomial-time approximation ratio is about 0.940 (Lewin–Livnat–Zwick 2002), while Håstad (2001) showed that no ratio better than 21/22 ≈ 0.955 is achievable in polynomial time unless P = NP. The gap between them is open."
            : "Max-2-SAT，即最优化版本。已知最好的多项式时间近似比约为 0.940（Lewin–Livnat–Zwick 2002），而 Håstad（2001）证明除非 P = NP，否则优于 21/22 ≈ 0.955 的近似比都做不到。两者之间的缺口至今未闭合。"}
        </li>
        <li>
          {en
            ? "Approximate counting. Counting the satisfying assignments of a 2-CNF is #P-complete (Valiant 1979). Counting the independent sets of a bipartite graph (#BIS), a special case, has neither a known polynomial-time randomised approximation scheme nor a hardness proof; Dyer–Goldberg–Greenhill–Jerrum (2004) singled it out as a natural problem of intermediate difficulty."
            : "近似计数。数 2-CNF 的满足赋值个数是 #P 完全的（Valiant 1979）。其特例——数二部图的独立集个数（#BIS）——既没有已知的多项式时间随机近似方案，也没有难度证明；Dyer–Goldberg–Greenhill–Jerrum（2004）把它看作难度居中的自然问题。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
