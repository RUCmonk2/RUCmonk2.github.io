"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// The 3-SAT → Clique graph for a small formula, built here so the figure cannot disagree with the rule.
// Literal +i is x_i, −i is ¬x_i.
const clauses: number[][] = [
  [1, -2, 3],
  [-1, 2, 3],
  [1, 2, -3],
];
const sub = ["₁", "₂", "₃"];
const lit = (l: number) => `${l < 0 ? "¬" : ""}x${sub[Math.abs(l) - 1]}`;
const formulaText = clauses
  .map((c) => `(${c.map(lit).join(" ∨ ")})`)
  .join(" ∧ ");

type Vertex = { clause: number; lit: number; x: number; y: number };
const spots: [number, number][][] = [
  [
    [190, 62],
    [280, 62],
    [370, 62],
  ],
  [
    [80, 176],
    [112, 260],
    [164, 334],
  ],
  [
    [480, 176],
    [448, 260],
    [396, 334],
  ],
];
const vertices: Vertex[] = clauses.flatMap((c, ci) =>
  c.map((l, li) => ({
    clause: ci,
    lit: l,
    x: spots[ci][li][0],
    y: spots[ci][li][1],
  })),
);
const compatible = (a: Vertex, b: Vertex) =>
  a.clause !== b.clause && a.lit !== -b.lit;
const edges: [number, number][] = [];
for (let i = 0; i < vertices.length; i++)
  for (let j = i + 1; j < vertices.length; j++)
    if (compatible(vertices[i], vertices[j])) edges.push([i, j]);

// First clique of size m in lexicographic order: one vertex per clause.
function findClique(): number[] {
  const per = clauses.map((_, ci) =>
    vertices.flatMap((v, i) => (v.clause === ci ? [i] : [])),
  );
  const pick: number[] = [];
  const go = (ci: number): boolean => {
    if (ci === clauses.length) return true;
    for (const v of per[ci]) {
      if (pick.every((u) => compatible(vertices[u], vertices[v]))) {
        pick.push(v);
        if (go(ci + 1)) return true;
        pick.pop();
      }
    }
    return false;
  };
  return go(0) ? pick : [];
}
const clique = findClique();
const inClique = new Set(clique);
const chosen = [...new Set(clique.map((i) => vertices[i].lit))];
const assignmentText = [1, 2, 3]
  .map((v) => {
    if (chosen.includes(v)) return `x${sub[v - 1]}=1`;
    if (chosen.includes(-v)) return `x${sub[v - 1]}=0`;
    return null;
  })
  .filter(Boolean)
  .join(", ");
const conflicts = 27 - edges.length;

function CliqueFigure({ en }: { en: boolean }) {
  const serif = "var(--c-serif)";
  const r = 21;
  return (
    <svg
      viewBox="0 0 560 372"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
      fontFamily={serif}
      role="img"
    >
      {edges.map(([i, j]) => {
        const hot = inClique.has(i) && inClique.has(j);
        return (
          <line
            key={`${i}-${j}`}
            x1={vertices[i].x}
            y1={vertices[i].y}
            x2={vertices[j].x}
            y2={vertices[j].y}
            stroke={hot ? "var(--r-gold)" : "var(--r-line)"}
            strokeWidth={hot ? 3 : 1}
          />
        );
      })}
      {vertices.map((v, i) => (
        <g key={i}>
          <circle
            cx={v.x}
            cy={v.y}
            r={r}
            fill="var(--r-paper)"
            stroke={inClique.has(i) ? "var(--r-gold)" : "var(--r-muted)"}
            strokeWidth={inClique.has(i) ? 2.5 : 1.2}
          />
          <text
            x={v.x}
            y={v.y + 5}
            fontSize="15"
            textAnchor="middle"
            fill="var(--r-text)"
          >
            {lit(v.lit)}
          </text>
        </g>
      ))}
      <g fontSize="15" fill="var(--r-accent)" textAnchor="middle">
        <text x="280" y="24">
          C₁
        </text>
        <text x="40" y="140">
          C₂
        </text>
        <text x="520" y="140">
          C₃
        </text>
      </g>
      <text
        x="280"
        y="364"
        fontSize="13"
        fill="var(--r-muted)"
        textAnchor="middle"
      >
        {en ? "no edge inside a clause" : "同一子句内不连边"}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 逻辑与复杂性", "Classic problem · Logic & complexity"],
  meta: [
    "约 25 分钟 · 前置：布尔公式、图、P 与 NP",
    "About 25 min · Needs: Boolean formulas, graphs, P and NP",
  ],
  neighbours: ["p-vs-np", "eth", "two-sat", "sorting-networks", "many-one"],
  history: [
    [
      "1971",
      "Cook 证明可满足性问题是 NP 完全的。",
      "Cook proves that satisfiability is NP-complete.",
    ],
    [
      "1972",
      "Karp 用多项式时间多对一归约证明 21 个问题 NP 完全，团问题是其中之一。",
      "Karp uses polynomial-time many-one reductions to show 21 problems NP-complete, Clique among them.",
    ],
    [
      "1973",
      "Levin 在苏联独立得到同样的现象，称之为“通用搜索问题”。",
      "Levin, in the Soviet Union, independently finds the same phenomenon under the name universal search problems.",
    ],
    [
      "1975",
      "Ladner 证明：若 P ≠ NP，则存在既不在 P 中、也不是 NP 完全的 NP 问题。",
      "Ladner proves that if P ≠ NP, some NP problems are neither in P nor NP-complete.",
    ],
    [
      "1978",
      "Schaefer 的二分定理：每类布尔约束满足问题要么在 P 中，要么 NP 完全。",
      "Schaefer's dichotomy: every Boolean constraint satisfaction problem is either in P or NP-complete.",
    ],
    [
      "1979",
      "Garey 与 Johnson 出版目录式专著，收录数百个 NP 完全问题。",
      "Garey and Johnson publish their catalogue of hundreds of NP-complete problems.",
    ],
    [
      "2017",
      "Bulatov 与 Zhuk 各自证明 Feder–Vardi 的 CSP 二分猜想，把 Schaefer 定理推广到任意有限值域。",
      "Bulatov and Zhuk independently prove the Feder–Vardi CSP dichotomy conjecture, extending Schaefer to every finite domain.",
    ],
  ],
  papers: [
    [
      "1971",
      "S. A. Cook. The complexity of theorem-proving procedures. Proceedings of the 3rd ACM STOC, 1971.",
    ],
    [
      "1972",
      "R. M. Karp. Reducibility among combinatorial problems. In R. E. Miller, J. W. Thatcher (eds.), Complexity of Computer Computations, Plenum, 1972.",
    ],
    [
      "1973",
      "L. A. Levin. Universal sequential search problems. Problems of Information Transmission 9(3), 1973.",
    ],
    [
      "1979",
      "M. R. Garey, D. S. Johnson. Computers and Intractability: A Guide to the Theory of NP-Completeness. W. H. Freeman, 1979.",
    ],
  ],
  body: (en) => ({
    lede: en
      ? "How can a program that finds cliques in graphs decide whether a Boolean formula can be satisfied?"
      : "一个只会在图里找团的程序，怎样判定一个布尔公式能否被满足？",
    intuition: (
      <>
        <h2>{en ? "Translate, then solve" : "先翻译，再求解"}</h2>
        <p>
          {en ? (
            <>
              A <b>reduction</b> from problem <M>A</M> to problem <M>B</M> is a
              fast translator: it turns every instance of <M>A</M> into an
              instance of <M>B</M> with the same yes/no answer. Any solver for{" "}
              <M>B</M> then solves <M>A</M>: translate, and pass the result on.
              The arrow matters. <M>A</M> ≤ <M>B</M> says <M>B</M> is at least
              as hard as <M>A</M>, not the other way round.
            </>
          ) : (
            <>
              从问题 <M>A</M> 到问题 <M>B</M> 的<b>归约</b>
              是一台快速翻译机：把 <M>A</M> 的每个实例翻成答案相同的 <M>B</M>{" "}
              实例。于是 <M>B</M> 的任何求解器都能解 <M>A</M>
              ：先翻译，再交给它。箭头方向很要紧：<M>A</M> ≤ <M>B</M> 说的是{" "}
              <M>B</M> 至少和 <M>A</M> 一样难，而不是反过来。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Cook and Levin found a problem that every NP problem translates
              into: satisfiability of Boolean formulas. Such a problem is{" "}
              <b>NP-complete</b>. Karp then showed how quickly the club grows:
              to put Clique in it, one translation from 3-SAT suffices, since
              reductions compose.
            </>
          ) : (
            <>
              Cook 与 Levin 找到了一个所有 NP
              问题都能翻译过去的问题：布尔公式的可满足性。这样的问题称为
              <b>NP 完全</b>的。Karp
              随后展示了这个俱乐部扩张得有多快：归约可以复合，所以要把团问题拉进来，只需一次从
              3-SAT 出发的翻译。
            </>
          )}
        </p>
        <p>
          {en
            ? "The translation to Clique is a matter of making choices visible. A satisfying assignment picks one true literal in every clause; a clique picks vertices that pairwise get along. Draw a vertex per literal and an edge for every pair of choices that can coexist."
            : "翻译成团问题，就是把“选择”画出来。满足赋值要在每个子句里挑一个真文字；团要挑一组两两相容的点。为每个文字画一个点，能同时成立的两个选择之间连一条边。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Build the graph by hand" : "亲手搭出这张图"}</h2>
        <p>
          {en ? (
            <>
              Take <M>F</M> = {formulaText}. Draw one vertex for each literal
              occurrence, grouped by clause. Join two vertices when they come
              from different clauses and are not a variable and its negation.
              Then ask for a clique of size <M>m</M> = {clauses.length}, the
              number of clauses.
            </>
          ) : (
            <>
              取 <M>F</M> = {formulaText}
              。为每个文字出现画一个点，按子句分组。两点来自不同子句、且不是同一变量的正反两面时，连一条边。然后问：图中有没有大小为{" "}
              <M>m</M> = {clauses.length} 的团？<M>m</M> 是子句个数。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `${vertices.length} vertices, ${edges.length} edges: of the 27 cross-clause pairs, ${conflicts} join a literal to its negation and are left out. The gold triangle chooses ${clique.map((i) => lit(vertices[i].lit)).join(", ")}; setting ${assignmentText} satisfies F, whatever the remaining variable is.`
              : `${vertices.length} 个点、${edges.length} 条边：27 对跨子句的点里，有 ${conflicts} 对是同一变量的正反两面，不连边。金色三角形选中 ${clique.map((i) => lit(vertices[i].lit)).join("、")}；令 ${assignmentText}，无论剩下的变量取什么，F 都被满足。`
          }
        >
          <CliqueFigure en={en} />
        </Figure>
        <p>
          {en
            ? "Try to find a different triangle that uses ¬x₁ from C₂. It must avoid x₁ in C₁ and C₃, which leaves ¬x₂ or x₃ in C₁ and x₂ or ¬x₃ in C₃; check which of those pairs are joined. Every triangle you find is a satisfying assignment in disguise."
            : "试着找一个用到 C₂ 中 ¬x₁ 的三角形。它必须避开 C₁、C₃ 里的 x₁，于是只能在 C₁ 中选 ¬x₂ 或 x₃，在 C₃ 中选 x₂ 或 ¬x₃；看看哪几对之间有边。你找到的每个三角形，都是一个乔装的满足赋值。"}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Reductions and completeness" : "归约与完全性"}</h2>
        <p>
          {en ? (
            <>
              A polynomial-time many-one reduction from <M>A</M> to <M>B</M> is
              a function <M>f</M> computable in polynomial time with
            </>
          ) : (
            <>
              从 <M>A</M> 到 <M>B</M>{" "}
              的多项式时间多对一归约，是一个可在多项式时间内计算的函数 <M>f</M>
              ，满足
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`x \in A \iff f(x) \in B \qquad \text{for every input } x.`}
        />
        <p>
          {en ? (
            <>
              We then write <M>A</M> ≤<sub>p</sub> <M>B</M>. The relation is
              transitive (compose the two maps; a polynomial of a polynomial is
              a polynomial). <M>B</M> is NP-hard if <M>A</M> ≤<sub>p</sub>{" "}
              <M>B</M> for every <M>A</M> ∈ NP, and NP-complete if moreover{" "}
              <M>B</M> ∈ NP. A 3-CNF formula is an AND of clauses, each an OR of
              at most three literals.
            </>
          ) : (
            <>
              记作 <M>A</M> ≤<sub>p</sub> <M>B</M>
              。这个关系可传递：把两个映射复合，多项式套多项式仍是多项式。若每个{" "}
              <M>A</M> ∈ NP 都有 <M>A</M> ≤<sub>p</sub> <M>B</M>，称 <M>B</M> 为
              NP 难的；若再加上 <M>B</M> ∈ NP，称它为 NP 完全的。3-CNF
              公式是若干子句的合取，每个子句是至多三个文字的析取。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Cook 1971, Levin 1973"
              : "定理 · Cook 1971，Levin 1973"
          }
        >
          <p>
            {en
              ? "SAT, and already 3-SAT, is NP-complete."
              : "SAT 是 NP 完全的；限制为 3-SAT 时依然如此。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={en ? "Theorem · Karp 1972" : "定理 · Karp 1972"}
        >
          <MathFormula
            value={String.raw`\text{CLIQUE} = \{\, (G,k) : G \text{ has } k \text{ pairwise adjacent vertices} \,\} \text{ is NP-complete.}`}
          />
        </Box>
        <p>
          {en
            ? "Consequently a polynomial-time algorithm for Clique would give one for every problem in NP, and P = NP."
            : "因此，团问题若有多项式时间算法，NP 中的每个问题都会有，P = NP。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en ? "Why the translations are faithful" : "为什么翻译是忠实的"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "F is satisfiable exactly when G has an m-clique."
              : "F 可满足，当且仅当 G 有 m 团。"
          }
          open
        >
          <p>
            {en ? (
              <>
                (⇒) A satisfying assignment makes some literal true in each of
                the <M>m</M> clauses; take one such vertex per clause. Two of
                them come from different clauses and are both true, so they are
                not <M>x</M> and ¬<M>x</M>: they are adjacent. (⇐) Vertices in
                one clause are never adjacent, so an <M>m</M>-clique has exactly
                one vertex in each clause. No two of its literals conflict, so
                setting all of them true is a consistent partial assignment;
                extend it arbitrarily. Each clause contains a chosen, true
                literal.
              </>
            ) : (
              <>
                （⇒）满足赋值在 <M>m</M>{" "}
                个子句中各有一个真文字；每个子句取一个这样的点。任意两个来自不同子句，且都为真，所以不会是{" "}
                <M>x</M> 与 ¬<M>x</M>
                ，二者相邻。（⇐）同一子句内的点从不相邻，所以 <M>m</M>{" "}
                团恰在每个子句中取一个点。它的文字两两不冲突，把它们都设为真，是一个一致的部分赋值；其余变量随意补全。每个子句都含一个被选中的真文字。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "The translation is small, and Clique is in NP."
              : "翻译规模很小，而团问题属于 NP。"
          }
        >
          <p>
            {en ? (
              <>
                With <M>m</M> clauses the graph has at most 3<M>m</M> vertices
                and fewer than (3<M>m</M>)<sup>2</sup>/2 edges, each decided by
                comparing two literals: polynomial time. A certificate for (
                <M>G</M>, <M>k</M>) is the list of <M>k</M> vertices; checking
                all pairs takes O(<M>k</M>
                <sup>2</sup>) adjacency tests. With the Cook–Levin theorem and
                transitivity, Clique is NP-complete.
              </>
            ) : (
              <>
                <M>m</M> 个子句的图至多有 3<M>m</M> 个点、不到 (3<M>m</M>)
                <sup>2</sup>/2 条边，每条只需比较两个文字：多项式时间。(<M>G</M>
                , <M>k</M>) 的证书就是那 <M>k</M> 个点，检查所有点对要 O(
                <M>k</M>
                <sup>2</sup>) 次邻接查询。结合 Cook–Levin 定理与传递性，团问题是
                NP 完全的。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Cook–Levin: a computation is a grid checked by local windows."
              : "Cook–Levin：一次计算是一张由局部窗口检查的表格。"
          }
        >
          <p>
            {en ? (
              <>
                Let <M>L</M> ∈ NP be decided by a nondeterministic machine{" "}
                <M>N</M> in time <M>T</M> = <M>p</M>(<M>n</M>). Write a run as a
                (<M>T</M>+1) × (<M>T</M>+1) table whose row <M>t</M> is the
                configuration at step <M>t</M>, with the state written into the
                head&apos;s cell. Introduce a variable for each (row, column,
                symbol). The formula says: each cell holds exactly one symbol;
                row 0 is the start configuration on <M>x</M>; some cell holds
                the accepting state; and every 2 × 3 window is one of a finite
                list of legal windows determined by <M>N</M>&apos;s transitions.
                Each part is a CNF of O(<M>T</M>
                <sup>2</sup>) clauses of constant size, and the formula is
                satisfiable iff <M>N</M> has an accepting run on <M>x</M>.
                Omitted: the check that legal windows everywhere force each row
                to follow from the previous by one move (it uses that the head
                moves at most one cell per step).
              </>
            ) : (
              <>
                设 <M>L</M> ∈ NP 由非确定性机器 <M>N</M> 在时间 <M>T</M> ={" "}
                <M>p</M>(<M>n</M>) 内判定。把一次运行写成 (<M>T</M>+1) × (
                <M>T</M>+1) 的表格，第 <M>t</M> 行是第 <M>t</M>{" "}
                步的格局，状态写进读写头所在的格子。为每个（行、列、符号）引入一个变量。公式断言：每格恰有一个符号；第
                0 行是 <M>x</M> 上的初始格局；某格出现接受状态；每个 2 × 3
                窗口都属于由 <M>N</M> 的转移决定的有限张合法窗口表。每一部分都是
                O(<M>T</M>
                <sup>2</sup>) 个常数长子句的 CNF，公式可满足当且仅当 <M>N</M> 在{" "}
                <M>x</M>{" "}
                上有接受的运行。从略的部分：验证“处处窗口合法”能推出每一行由上一行走一步得到（这要用到读写头每步至多移动一格）。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Long clauses split into clauses of width three."
              : "长子句拆成宽度为三的子句。"
          }
        >
          <p>
            {en ? (
              <>
                Replace a clause (<M>ℓ</M>
                <sub>1</sub> ∨ <M>ℓ</M>
                <sub>2</sub> ∨ … ∨ <M>ℓ</M>
                <sub>
                  <M>k</M>
                </sub>
                ) with <M>k</M> &gt; 3 by (<M>ℓ</M>
                <sub>1</sub> ∨ <M>ℓ</M>
                <sub>2</sub> ∨ <M>y</M>) ∧ (¬<M>y</M> ∨ <M>ℓ</M>
                <sub>3</sub> ∨ … ∨ <M>ℓ</M>
                <sub>
                  <M>k</M>
                </sub>
                ) with a fresh variable <M>y</M>, and repeat on the second
                clause. If some <M>ℓ</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                is true, set <M>y</M> = 0 when <M>i</M> ≤ 2 and <M>y</M> = 1
                otherwise; both new clauses hold. Conversely, if all <M>ℓ</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                are false, the first clause forces <M>y</M> = 1 and the second
                then fails. So satisfiability is preserved, and the CNF from
                step 3 becomes a 3-CNF of linear size.
              </>
            ) : (
              <>
                把 <M>k</M> &gt; 3 的子句 (<M>ℓ</M>
                <sub>1</sub> ∨ <M>ℓ</M>
                <sub>2</sub> ∨ … ∨ <M>ℓ</M>
                <sub>
                  <M>k</M>
                </sub>
                ) 换成 (<M>ℓ</M>
                <sub>1</sub> ∨ <M>ℓ</M>
                <sub>2</sub> ∨ <M>y</M>) ∧ (¬<M>y</M> ∨ <M>ℓ</M>
                <sub>3</sub> ∨ … ∨ <M>ℓ</M>
                <sub>
                  <M>k</M>
                </sub>
                )，<M>y</M> 是新变量，再对第二个子句重复。若某个 <M>ℓ</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                为真：<M>i</M> ≤ 2 时令 <M>y</M> = 0，否则令 <M>y</M> =
                1，两个新子句都成立。反之，若所有 <M>ℓ</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                都为假，第一个子句迫使 <M>y</M> =
                1，第二个随之不成立。所以可满足性不变，第三步得到的 CNF
                变成线性规模的 3-CNF。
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
            ? "Is graph isomorphism in P? The best known algorithm, Babai's, is quasi-polynomial."
            : "图同构问题在 P 中吗？已知最好的算法（Babai）是拟多项式时间的。"}
        </li>
        <li>
          {en
            ? "Berman–Hartmanis: are all NP-complete sets isomorphic under polynomial-time bijections?"
            : "Berman–Hartmanis 猜想：所有 NP 完全集在多项式时间双射下是否彼此同构？"}
        </li>
        <li>
          {en
            ? "Ladner's intermediate problems are artificial. Assuming P ≠ NP, is any natural problem, such as factoring, provably neither in P nor NP-complete?"
            : "Ladner 构造的中间问题都是人为的。假设 P ≠ NP，能否证明某个自然问题（如因数分解）既不在 P 中也不是 NP 完全的？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
