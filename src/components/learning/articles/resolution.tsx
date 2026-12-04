"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the figures and the worked example ────────────────

type Clause = number[];

/** PHP: n+1 pigeons, n holes. Variable p(i,j) = i*n + j + 1 means pigeon i sits in hole j. */
function pigeonhole(n: number): Clause[] {
  const v = (i: number, j: number) => i * n + j + 1;
  const clauses: Clause[] = [];
  for (let i = 0; i <= n; i++)
    clauses.push(Array.from({ length: n }, (_, j) => v(i, j)));
  for (let j = 0; j < n; j++)
    for (let i = 0; i <= n; i++)
      for (let k = i + 1; k <= n; k++) clauses.push([-v(i, j), -v(k, j)]);
  return clauses;
}

/**
 * Leaves of the DPLL tree that branches on the first variable of a shortest clause
 * (no unit propagation). Each leaf is a falsified clause, so this is the size of a
 * tree-like resolution refutation (up to a factor of two for the internal nodes).
 */
function dpllLeaves(clauses: Clause[]): number {
  let shortest: Clause | null = null;
  for (const c of clauses) {
    if (c.length === 0) return 1;
    if (!shortest || c.length < shortest.length) shortest = c;
  }
  if (!shortest) return Number.POSITIVE_INFINITY; // satisfiable
  const x = Math.abs(shortest[0]);
  let total = 0;
  for (const lit of [x, -x]) {
    const next: Clause[] = [];
    for (const c of clauses) {
      if (c.includes(lit)) continue;
      next.push(c.filter((l) => l !== -lit));
    }
    total += dpllLeaves(next);
  }
  return total;
}

const phpRows = [2, 3, 4, 5, 6].map((n) => {
  const clauses = pigeonhole(n);
  return {
    n,
    vars: n * (n + 1),
    clauses: clauses.length,
    leaves: dpllLeaves(clauses),
  };
});

const lastRatio = (
  phpRows[phpRows.length - 1].leaves / phpRows[phpRows.length - 2].leaves
).toFixed(1);

// Geometry for the refutation figure (hand-written layout).
const leafBoxes = [
  { x: 20, label: "x ∨ y" },
  { x: 150, label: "¬x ∨ y" },
  { x: 280, label: "x ∨ ¬y" },
  { x: 410, label: "¬x ∨ ¬y" },
];
const BOX_W = 90,
  BOX_H = 34;

function RefutationDag({ en }: { en: boolean }) {
  const mid = [
    { cx: 130, label: "y", from: [0, 1] },
    { cx: 390, label: "¬y", from: [2, 3] },
  ];
  const topX = 260;
  const leafY = 230,
    midY = 135,
    topY = 40;
  return (
    <svg
      viewBox="0 0 520 290"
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
          ? "A resolution refutation of four clauses on two variables"
          : "两个变量上四条子句的一个归结反驳"}
      </title>
      {mid.map((m) =>
        m.from.map((k) => (
          <line
            key={`${m.label}-${k}`}
            x1={leafBoxes[k].x + BOX_W / 2}
            y1={leafY}
            x2={m.cx}
            y2={midY + 17}
            stroke="var(--r-line)"
          />
        )),
      )}
      {mid.map((m) => (
        <line
          key={`top-${m.label}`}
          x1={m.cx}
          y1={midY - 17}
          x2={topX}
          y2={topY + 17}
          stroke="var(--r-line)"
        />
      ))}
      {leafBoxes.map((b) => (
        <g key={b.label}>
          <rect
            x={b.x}
            y={leafY}
            width={BOX_W}
            height={BOX_H}
            rx={6}
            fill="none"
            stroke="var(--r-text)"
          />
          <text
            x={b.x + BOX_W / 2}
            y={leafY + 23}
            fontSize={16}
            textAnchor="middle"
            fill="var(--r-text)"
          >
            {b.label}
          </text>
        </g>
      ))}
      {mid.map((m) => (
        <g key={m.label}>
          <rect
            x={m.cx - 30}
            y={midY - 17}
            width={60}
            height={34}
            rx={6}
            fill="none"
            stroke="var(--r-gold)"
          />
          <text
            x={m.cx}
            y={midY + 6}
            fontSize={16}
            textAnchor="middle"
            fill="var(--r-gold)"
          >
            {m.label}
          </text>
          <text
            x={m.cx}
            y={midY + 48}
            fontSize={13}
            textAnchor="middle"
            fill="var(--r-muted)"
          >
            {en ? "resolve on x" : "对 x 归结"}
          </text>
        </g>
      ))}
      <rect
        x={topX - 30}
        y={topY - 17}
        width={60}
        height={34}
        rx={6}
        fill="none"
        stroke="var(--r-gold)"
      />
      <text
        x={topX}
        y={topY + 6}
        fontSize={18}
        textAnchor="middle"
        fill="var(--r-gold)"
      >
        ⊥
      </text>
      <text x={topX + 44} y={topY + 64} fontSize={13} fill="var(--r-muted)">
        {en ? "resolve on y" : "对 y 归结"}
      </text>
    </svg>
  );
}

// Log-scale bar chart of the DPLL tree sizes.
const BX0 = 70,
  BY0 = 240,
  BY1 = 40;
const LOG_MAX = 5;
const barH = (v: number) => ((BY0 - BY1) * Math.log10(v)) / LOG_MAX;

function DpllBars({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 520 290"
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
          ? "Size of the DPLL tree for the pigeonhole formulas"
          : "鸽笼公式的 DPLL 树规模"}
      </title>
      <line x1={BX0} y1={BY0} x2={500} y2={BY0} stroke="var(--r-line)" />
      <line x1={BX0} y1={BY0} x2={BX0} y2={BY1 - 10} stroke="var(--r-line)" />
      {[0, 1, 2, 3, 4].map((e) => (
        <g key={e}>
          <line
            x1={BX0}
            y1={BY0 - barH(10 ** e || 1)}
            x2={500}
            y2={BY0 - barH(10 ** e || 1)}
            stroke="var(--r-line)"
            strokeDasharray="2 6"
          />
          <text
            x={BX0 - 10}
            y={BY0 - barH(10 ** e || 1) + 5}
            fontSize={14}
            textAnchor="end"
            fill="var(--r-muted)"
          >
            {`10${e === 0 ? "⁰" : ["", "¹", "²", "³", "⁴"][e]}`}
          </text>
        </g>
      ))}
      <text
        x={BX0 + 8}
        y={BY1 - 16}
        fontSize={14}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        {en ? "leaves of the DPLL tree" : "DPLL 树的叶子数"}
      </text>
      {phpRows.map((r, i) => {
        const x = BX0 + 30 + i * 80;
        const h = barH(r.leaves);
        return (
          <g key={r.n}>
            <rect
              x={x}
              y={BY0 - h}
              width={46}
              height={h}
              fill="var(--r-gold)"
              opacity={0.85}
            />
            <text
              x={x + 23}
              y={BY0 - h - 6}
              fontSize={13}
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {r.leaves.toLocaleString("en-US")}
            </text>
            <text
              x={x + 23}
              y={BY0 + 22}
              fontSize={14}
              textAnchor="middle"
              fill="var(--r-muted)"
            >
              {`n = ${r.n}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 证明复杂性", "Classic problem · Proof complexity"],
  meta: [
    "约 25 分钟 · 前置：命题逻辑、CNF、基本组合计数",
    "About 25 min · Needs: propositional logic, CNF, basic counting",
  ],
  neighbours: [
    "p-vs-np",
    "sat-completeness",
    "two-sat",
    "circuit-lower-bounds",
  ],
  history: [
    [
      "1960",
      "Davis 与 Putnam 提出逐个消去变量的判定过程，其核心操作就是归结。",
      "Davis and Putnam describe a procedure that eliminates variables one at a time; its core operation is resolution.",
    ],
    [
      "1965",
      "Robinson 把归结原理确立为一阶逻辑自动定理证明的基础。",
      "Robinson establishes the resolution principle as the basis of automated theorem proving for first-order logic.",
    ],
    [
      "1979",
      "Cook 与 Reckhow 给出命题证明系统的形式定义，并证明 NP = coNP 当且仅当存在多项式有界的证明系统。",
      "Cook and Reckhow formalise propositional proof systems and prove that NP = coNP if and only if some system has polynomially bounded proofs.",
    ],
    [
      "1985",
      "Haken 证明鸽笼公式的任何归结反驳都有指数长度。",
      "Haken proves that every resolution refutation of the pigeonhole formulas has exponential length.",
    ],
    [
      "1987",
      "Urquhart 证明扩展图上的 Tseitin 公式也需要指数长的归结证明。",
      "Urquhart proves that Tseitin formulas on expander graphs also need exponentially long resolution proofs.",
    ],
    [
      "2001",
      "Ben-Sasson 与 Wigderson 建立证明规模与证明宽度之间的关系，把许多下界证明归结为宽度下界。",
      "Ben-Sasson and Wigderson relate proof size to proof width, reducing many size lower bounds to width lower bounds.",
    ],
    [
      "2011",
      "Atserias–Fichte–Thurley 与 Pipatsrisawat–Darwiche 各自证明：带重启的冲突驱动子句学习（CDCL）求解器可以多项式地模拟一般归结。",
      "Atserias–Fichte–Thurley and, independently, Pipatsrisawat–Darwiche show that conflict-driven clause-learning (CDCL) solvers with restarts polynomially simulate general resolution.",
    ],
  ],
  papers: [
    [
      "1965",
      "J. A. Robinson. A machine-oriented logic based on the resolution principle. Journal of the ACM 12(1).",
    ],
    [
      "1979",
      "S. A. Cook, R. A. Reckhow. The relative efficiency of propositional proof systems. Journal of Symbolic Logic 44(1).",
    ],
    [
      "1985",
      "A. Haken. The intractability of resolution. Theoretical Computer Science 39.",
    ],
    [
      "2001",
      "E. Ben-Sasson, A. Wigderson. Short proofs are narrow: resolution made simple. Journal of the ACM 48(2).",
    ],
    [
      "2011",
      "A. Atserias, J. K. Fichte, M. Thurley. Clause-learning algorithms with many restarts and bounded-width resolution. Journal of Artificial Intelligence Research 40.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A formula has no satisfying assignment, and we want to convince someone
        of it with a proof they can check line by line. How long must the
        shortest such proof be?
      </>
    ) : (
      <>
        一个公式没有任何满足赋值，我们想用一份可以逐行检查的证明说服别人。这样的证明，最短也要多长？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "Satisfiable has a short witness; unsatisfiable might not"
            : "可满足有短证据，不可满足未必"}
        </h2>
        <p>
          {en ? (
            <>
              If a formula is satisfiable, one assignment proves it, and
              checking takes a moment. If it is unsatisfiable, the natural
              certificate is a <b>proof</b>: a list of facts, each following
              from earlier ones by a fixed rule, ending in an obvious
              contradiction. Nobody knows whether every unsatisfiable formula
              has a proof of polynomial length. That open question is exactly NP
              versus coNP.
            </>
          ) : (
            <>
              公式可满足时，一个赋值就是证据，检查起来瞬间完成。不可满足时，自然的证据是一份
              <b>证明</b>
              ：一串事实，每条都由前面的事实按固定规则推出，最后抵达一个显而易见的矛盾。是否每个不可满足的公式都有多项式长度的证明，没有人知道，这个问题恰好就是
              NP 对 coNP。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>Resolution</b> is the simplest proof system worth studying. It
              has one rule. If you know &ldquo;<M>A</M> or <M>x</M>&rdquo; and
              &ldquo;<M>B</M> or not <M>x</M>&rdquo;, then whichever way{" "}
              <M>x</M> goes, one of the two disjuncts must hold, so &ldquo;
              <M>A</M> or <M>B</M>&rdquo; is true. Keep applying the rule until
              you derive the empty clause, which says nothing can be true.
            </>
          ) : (
            <>
              <b>归结</b>是最值得先研究的证明系统，因为它只有一条规则。若已知“
              <M>A</M> 或 <M>x</M>”与“<M>B</M> 或非 <M>x</M>”，那么无论 <M>x</M>{" "}
              取真取假，这两项总有一项成立，所以“<M>A</M> 或 <M>B</M>
              ”成立。反复使用这条规则，直到推出空子句，也就是“什么都不可能为真”。
            </>
          )}
        </p>
        <p>
          {en
            ? "Resolution is also the engine inside modern SAT solvers: every time a solver backtracks, it has effectively found a few resolution steps. So when resolution proofs must be huge, solvers must be slow on those formulas, whatever clever tricks they use."
            : "归结还是现代 SAT 求解器的内核：求解器每回溯一次，实际上就找到了几步归结。所以当归结证明必须极长时，不论采用何种技巧，求解器在这些公式上都必然很慢。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "A proof by hand, and a family that defeats search"
            : "手写一个证明，再看一族难倒搜索的公式"}
        </h2>
        <p>
          {en ? (
            <>
              Take four clauses on two variables: (<M>x</M> ∨ <M>y</M>), (¬
              <M>x</M> ∨ <M>y</M>), (<M>x</M> ∨ ¬<M>y</M>), (¬<M>x</M> ∨ ¬
              <M>y</M>). Together they forbid all four assignments, so the
              formula is unsatisfiable. Resolving the first two on <M>x</M>{" "}
              gives (<M>y</M>); resolving the last two on <M>x</M> gives (¬
              <M>y</M>); resolving those on <M>y</M> gives the empty clause ⊥.
              That is a refutation of size 7 (counting the four given clauses),
              and every clause has at most two literals.
            </>
          ) : (
            <>
              取两个变量上的四条子句：(<M>x</M> ∨ <M>y</M>)、(¬<M>x</M> ∨{" "}
              <M>y</M>)、(<M>x</M> ∨ ¬<M>y</M>)、(¬<M>x</M> ∨ ¬<M>y</M>
              )。它们合在一起排除了全部四种赋值，所以公式不可满足。前两条对{" "}
              <M>x</M> 归结得 (<M>y</M>)，后两条对 <M>x</M> 归结得 (¬<M>y</M>
              )，这两条再对 <M>y</M> 归结就得到空子句 ⊥。这是一个规模为
              7（连同四条给定子句）的反驳，每条子句至多两个文字。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "A resolution refutation drawn as a graph. Leaves are the given clauses; each internal node is the resolvent of the two nodes below it, and the top node is the empty clause."
              : "把归结反驳画成图。叶子是给定的子句，每个内部节点是它下面两个节点的归结式，顶端是空子句。"
          }
        >
          <RefutationDag en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              A useful contrast: if all clauses have two literals, every
              resolvent has at most two literals as well, so there are only O(
              <M>n</M>²) clauses ever to derive. Resolution decides 2-SAT in
              polynomial time. With three literals per clause the same closure
              can blow up, and the next example shows it really does.
            </>
          ) : (
            <>
              一个有用的对照：若每条子句都只有两个文字，则任何归结式至多也是两个文字，因此一共只有
              O(<M>n</M>²) 条子句可推。归结在多项式时间内就能判定
              2-SAT。每条子句有三个文字时，同样的闭包会爆炸，下面的例子说明它确实会。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>The pigeonhole formula.</b> Put <M>n</M> + 1 pigeons into{" "}
              <M>n</M> holes: one clause per pigeon says &ldquo;I sit in some
              hole&rdquo;, and one clause per pair of pigeons and hole says
              &ldquo;not both of us here&rdquo;. It is unsatisfiable, and you
              know why at once. Resolution does not. Running a plain DPLL search
              (branch on a variable of a shortest clause, no clever heuristics)
              and counting leaves, which is the size of a tree-like refutation,
              gives:
            </>
          ) : (
            <>
              <b>鸽笼公式。</b>把 <M>n</M> + 1 只鸽子放进 <M>n</M>{" "}
              个洞：每只鸽子一条子句，说“我住在某个洞里”；每对鸽子与每个洞一条子句，说“我们不能同住这个洞”。它不可满足，而且你一眼就看出为什么。归结却看不出来。运行最朴素的
              DPLL
              搜索（在最短子句的某个变量上分支，不用任何聪明的启发式），数出叶子数，也就是树状归结反驳的规模，得到：
            </>
          )}{" "}
          {phpRows
            .map((r) =>
              en
                ? `n = ${r.n}: ${r.vars} variables, ${r.clauses} clauses, ${r.leaves.toLocaleString("en-US")} leaves`
                : `n = ${r.n}：${r.vars} 个变量、${r.clauses} 条子句、${r.leaves.toLocaleString("en-US")} 个叶子`,
            )
            .join(en ? "; " : "；")}
          {en
            ? `. Each extra hole multiplies the tree by a growing factor, already ${lastRatio} from n = ${phpRows[phpRows.length - 2].n} to n = ${phpRows[phpRows.length - 1].n}.`
            : `。每多一个洞，树就乘上一个越来越大的因子，从 n = ${phpRows[phpRows.length - 2].n} 到 n = ${phpRows[phpRows.length - 1].n} 已达 ${lastRatio} 倍。`}
        </p>
        <Figure
          n={2}
          caption={
            en
              ? "Leaves of the DPLL tree for the pigeonhole formula with n holes, on a log scale. Other branching rules change the numbers, but Haken's theorem below says no resolution proof, however found, escapes exponential growth."
              : "n 个洞的鸽笼公式的 DPLL 树叶子数（对数坐标）。换分支规则只会改变具体数字，而下面的 Haken 定理说明，无论怎样找到的归结证明，都逃不出指数增长。"
          }
        >
          <DpllBars en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Resolution, proof systems and Haken's theorem"
            : "归结、证明系统与 Haken 定理"}
        </h2>
        <p>
          {en ? (
            <>
              A <i>literal</i> is a variable or its negation; a <i>clause</i> is
              a disjunction of literals, and the empty clause ⊥ is always false.
              A CNF formula is a conjunction of clauses. The{" "}
              <i>resolution rule</i> derives, from two clauses containing a
              clashing pair of literals, their resolvent:
            </>
          ) : (
            <>
              <i>文字</i>是变量或其否定；<i>子句</i>是若干文字的析取，空子句 ⊥
              恒为假；CNF 公式是若干子句的合取。<i>归结规则</i>
              由含有一对互补文字的两条子句推出它们的归结式：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\frac{C \vee x \qquad D \vee \neg x}{C \vee D}`}
        />
        <p>
          {en ? (
            <>
              A <i>refutation</i> of <M>F</M> is a sequence of clauses, each
              either a clause of <M>F</M> or a resolvent of two earlier ones,
              ending in ⊥. Its <i>size</i> is the number of clauses and its{" "}
              <i>width</i> is the largest number of literals in a clause. It is{" "}
              <i>tree-like</i> if every derived clause is used only once, which
              is what a DPLL search produces. The pigeonhole formula with{" "}
              <M>n</M> + 1 pigeons and <M>n</M> holes is
            </>
          ) : (
            <>
              <M>F</M> 的<i>反驳</i>是一列子句，每条要么属于 <M>F</M>
              ，要么是前面两条的归结式，最后一条是 ⊥。它的<i>规模</i>
              是子句条数，<i>宽度</i>
              是单条子句含文字的最大个数。若每条推出的子句只被使用一次，就称为
              <i>树状</i>的，DPLL 搜索产生的正是这种反驳。<M>n</M> + 1 只鸽子、
              <M>n</M> 个洞的鸽笼公式是
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\mathrm{PHP}_n^{n+1} \;=\; \bigwedge_{i=1}^{n+1}\Big(\bigvee_{j=1}^{n} p_{ij}\Big)\;\wedge\;\bigwedge_{j=1}^{n}\ \bigwedge_{1\le i<i'\le n+1}\big(\neg p_{ij}\vee\neg p_{i'j}\big).`}
        />
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Soundness and completeness (Davis–Putnam 1960, Robinson 1965)"
              : "定理 · 可靠性与完备性（Davis–Putnam 1960，Robinson 1965）"
          }
        >
          <p>
            {en
              ? "A CNF formula F has a resolution refutation if and only if F is unsatisfiable."
              : "CNF 公式 F 有归结反驳，当且仅当 F 不可满足。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · The pigeonhole principle is hard for resolution (Haken 1985)"
              : "定理 · 鸽笼原理对归结是难的（Haken 1985）"
          }
        >
          <p>
            {en
              ? "There is a constant ε > 0 such that every resolution refutation of the pigeonhole formula has size"
              : "存在常数 ε > 0，使鸽笼公式的任何归结反驳的规模都至少为"}
          </p>
          <MathFormula
            value={String.raw`S\big(\mathrm{PHP}_n^{n+1}\vdash\bot\big) \;\ge\; 2^{\varepsilon n}.`}
          />
        </Box>
        <p>
          {en
            ? "The formula has only about n² variables, so this is an exponential in the square root of the input size. Haken's argument was a delicate counting; the width method of Ben-Sasson and Wigderson turns such arguments into questions about the largest clause."
            : "这个公式只有约 n² 个变量，所以这是输入规模平方根的指数。Haken 的原始论证是精巧的计数；Ben-Sasson 与 Wigderson 的宽度方法把这类论证转化为对最大子句宽度的追问。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Size–width relation (Ben-Sasson–Wigderson 2001)"
              : "定理 · 规模与宽度的关系（Ben-Sasson–Wigderson 2001）"
          }
        >
          <p>
            {en
              ? "Let F be an unsatisfiable CNF on n variables whose clauses have at most w₀ literals, and let w be the least width of a refutation of F. Then"
              : "设 F 是 n 个变量上的不可满足 CNF，其子句至多含 w₀ 个文字，w 是 F 的反驳的最小宽度。则"}
          </p>
          <MathFormula
            value={String.raw`S(F\vdash\bot) \;\ge\; \exp\!\Big(\Omega\Big(\frac{(w-w_0)^2}{n}\Big)\Big).`}
          />
        </Box>
        <p>
          {en ? (
            <>
              Finally, the link with complexity theory. A{" "}
              <i>propositional proof system</i> is a polynomial-time computable
              function whose range is exactly the set of tautologies; a proof of{" "}
              <M>φ</M> is any string mapped to <M>φ</M>. Refuting <M>F</M> is
              the same as proving the tautology ¬<M>F</M>.
            </>
          ) : (
            <>
              最后是与复杂性理论的联系。<i>命题证明系统</i>
              是一个多项式时间可计算的函数，其值域恰为全体重言式；<M>φ</M>{" "}
              的证明就是被映到 <M>φ</M> 的任何一个串。反驳 <M>F</M>
              ，等价于证明重言式 ¬<M>F</M>。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en ? "Theorem · Cook–Reckhow (1979)" : "定理 · Cook–Reckhow（1979）"
          }
        >
          <p>
            {en
              ? "NP = coNP if and only if some propositional proof system has polynomial-size proofs of every tautology."
              : "NP = coNP，当且仅当存在某个命题证明系统，使每个重言式都有多项式规模的证明。"}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Completeness, width, and where the lower bounds come from"
            : "完备性、宽度，以及下界从何而来"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Completeness by eliminating a variable."
              : "完备性：逐个消去变量。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Soundness is immediate: an assignment satisfying <M>C</M> ∨{" "}
                <M>x</M> and <M>D</M> ∨ ¬<M>x</M> satisfies <M>C</M> ∨ <M>D</M>,
                since either <M>x</M> or ¬<M>x</M> is false. For completeness,
                induct on the number of variables. Fix a variable <M>x</M>.
                Split <M>F</M> into clauses of the form <M>C</M> ∨ <M>x</M>, of
                the form <M>D</M> ∨ ¬<M>x</M>, and the rest <M>F</M>
                <sub>0</sub>. Let <M>F</M>′ consist of <M>F</M>
                <sub>0</sub> and all resolvents of the first two kinds on{" "}
                <M>x</M>.
              </>
            ) : (
              <>
                可靠性显然：满足 <M>C</M> ∨ <M>x</M> 与 <M>D</M> ∨ ¬<M>x</M>{" "}
                的赋值，必满足 <M>C</M> ∨ <M>D</M>，因为 <M>x</M> 与 ¬<M>x</M>{" "}
                总有一个为假。完备性对变量个数归纳。取定变量 <M>x</M>，把{" "}
                <M>F</M> 分成形如 <M>C</M> ∨ <M>x</M> 的子句、形如 <M>D</M> ∨ ¬
                <M>x</M> 的子句，以及其余部分 <M>F</M>
                <sub>0</sub>。令 <M>F</M>′ 由 <M>F</M>
                <sub>0</sub> 与前两类子句对 <M>x</M> 的所有归结式组成。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                Claim: if <M>F</M>′ is satisfied by some assignment α, so is{" "}
                <M>F</M>. If some <M>C</M> is false under α, every <M>D</M> must
                be true, because the resolvent <M>C</M> ∨ <M>D</M> holds; then
                set <M>x</M> = 1. Otherwise every <M>C</M> is true, so set{" "}
                <M>x</M> = 0. Hence an unsatisfiable <M>F</M> gives an
                unsatisfiable <M>F</M>′ with one variable fewer. By induction ⊥
                is derivable from <M>F</M>′, and every clause of <M>F</M>′ is
                derivable from <M>F</M>. With no variables left, an
                unsatisfiable formula contains ⊥ itself.
              </>
            ) : (
              <>
                断言：若 <M>F</M>′ 被某个赋值 α 满足，则 <M>F</M>{" "}
                也可满足。若某个 <M>C</M> 在 α 下为假，则每个 <M>D</M>{" "}
                都必须为真（因为归结式 <M>C</M> ∨ <M>D</M> 成立），此时令{" "}
                <M>x</M> = 1；否则每个 <M>C</M> 都为真，令 <M>x</M> = 0
                即可。因此，不可满足的 <M>F</M> 给出少一个变量的不可满足公式{" "}
                <M>F</M>′。由归纳假设，从 <M>F</M>′ 可推出 ⊥，而 <M>F</M>′
                的每条子句都能从 <M>F</M>{" "}
                推出。没有变量时，不可满足的公式本身就含有 ⊥。
              </>
            )}
          </p>
          <p>
            {en
              ? "The same elimination shows why resolution is also a search procedure: it is the Davis–Putnam algorithm, whose cost is the size of the clause sets F′ it generates."
              : "这个消元过程也说明了归结为什么同时是一种搜索过程：它就是 Davis–Putnam 算法，代价就是它所产生的子句集 F′ 的大小。"}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "DPLL search is tree-like resolution."
              : "DPLL 搜索就是树状归结。"
          }
        >
          <p>
            {en ? (
              <>
                A DPLL run on an unsatisfiable <M>F</M> is a binary tree: an
                internal node branches on a variable <M>x</M>, and every leaf
                has a clause of <M>F</M> that the partial assignment along its
                path falsifies. Label each node by a clause falsified by its
                partial assignment, bottom-up. If the children are labelled{" "}
                <M>C</M> (false when <M>x</M> = 1, so <M>C</M> may contain ¬
                <M>x</M>) and <M>D</M> (false when <M>x</M> = 0, so <M>D</M> may
                contain <M>x</M>), resolve them on <M>x</M>; if one child label
                does not mention <M>x</M>, copy it. The root is labelled ⊥. So
                the tree has a tree-like refutation of about the same size, and
                the converse also holds. This is why the leaf counts in the
                hands-on section are upper bounds on tree-like resolution size.
              </>
            ) : (
              <>
                在不可满足的 <M>F</M> 上运行
                DPLL，得到一棵二叉树：内部节点对某个变量 <M>x</M>{" "}
                分支，每个叶子上有一条被沿路径的部分赋值所证伪的 <M>F</M>{" "}
                的子句。自底向上给每个节点标上一条被其部分赋值证伪的子句。若两个孩子的标号分别是{" "}
                <M>C</M>（在 <M>x</M> = 1 下为假，所以 <M>C</M> 可能含 ¬<M>x</M>
                ）和 <M>D</M>（在 <M>x</M> = 0 下为假，所以 <M>D</M> 可能含{" "}
                <M>x</M>
                ），就对 <M>x</M> 归结；若某个孩子的标号根本不含 <M>x</M>
                ，就直接沿用。根节点标号为
                ⊥。这样搜索树给出规模相近的树状反驳，反过来也成立。所以前面“动手算”一节中的叶子数，就是树状归结规模的上界。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={en ? "Short proofs are narrow." : "短证明必然窄。"}
        >
          <p>
            {en ? (
              <>
                We prove the relation behind the Ben-Sasson–Wigderson theorem:{" "}
                <i>
                  if <M>F</M> has a refutation of size <M>S</M>, then it has one
                  of width at most <M>w</M>
                  <sub>0</sub> + <M>O</M>(√(<M>n</M> log <M>S</M>))
                </i>
                . Writing <M>w</M>(<M>F</M>) for the least refutation width, a
                restriction argument gives, for any literal <M>x</M>,
              </>
            ) : (
              <>
                我们证明 Ben-Sasson–Wigderson 定理背后的关系：
                <i>
                  若 <M>F</M> 有规模为 <M>S</M> 的反驳，则它有宽度至多为{" "}
                  <M>w</M>
                  <sub>0</sub> + <M>O</M>(√(<M>n</M> log <M>S</M>)) 的反驳
                </i>
                。记 <M>w</M>(<M>F</M>) 为最小反驳宽度。对任一文字 <M>x</M>
                ，限制论证给出
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`w(F) \;\le\; \max\Big\{\, w\big(F|_{x=0}\big),\; w\big(F|_{x=1}\big)+1 \Big\}.`}
          />
          <p>
            {en ? (
              <>
                Reason: a refutation of <F1 /> lifts, after putting ¬<M>x</M>{" "}
                back into the clauses it was removed from, to a derivation of
                the clause (¬<M>x</M>) (or of ⊥) from <M>F</M>, with widths at
                most one larger. Resolving (¬<M>x</M>) with the clauses of{" "}
                <M>F</M> that contain <M>x</M> yields every clause of <F0 />,
                with no increase in width. Now run the refutation of <F0 />.
              </>
            ) : (
              <>
                理由：把 ¬<M>x</M> 放回当初被删去的子句，
                <F1 /> 的一个反驳就提升为从 <M>F</M> 推出子句 (¬<M>x</M>)（或
                ⊥）的推导，各子句宽度至多多一个文字。把 (¬<M>x</M>) 与 <M>F</M>{" "}
                中含 <M>x</M> 的子句归结，就得到 <F0 />{" "}
                的每一条子句，宽度不增。再接上 <F0 /> 的反驳即可。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                Now call a clause <i>wide</i> if it has more than <M>w</M>{" "}
                literals, and put <M>b</M> = (1 − <M>w</M>/(2<M>n</M>))
                <sup>−1</sup>. <b>Claim:</b> if a refutation of <M>F</M> has
                fewer than <M>b</M>
                <sup>
                  <M>k</M>
                </sup>{" "}
                wide clauses, then <M>F</M> has a refutation of width at most{" "}
                <M>w</M> + <M>k</M> (for <M>w</M> ≥ <M>w</M>
                <sub>0</sub>). Induct on <M>n</M> and <M>k</M>. For <M>k</M> = 0
                there is no wide clause. Otherwise the wide clauses contain more
                than <M>w</M> literals each, spread over 2<M>n</M> possible
                literals, so some literal <M>x</M> occurs in at least a <M>w</M>
                /(2<M>n</M>) fraction of them. Setting <M>x</M> = 1 kills all
                those clauses and leaves fewer than <M>b</M>
                <sup>
                  <M>k</M>−1
                </sup>{" "}
                wide ones, so by induction <M>w</M>(<M>F</M>|<sub>x=1</sub>) ≤{" "}
                <M>w</M> + <M>k</M> − 1. Setting <M>x</M> = 0 leaves a formula
                on <M>n</M> − 1 variables with still fewer than <M>b</M>
                <sup>
                  <M>k</M>
                </sup>{" "}
                wide clauses, so <M>w</M>(<M>F</M>|<sub>x=0</sub>) ≤ <M>w</M> +{" "}
                <M>k</M>. The inequality above gives <M>w</M>(<M>F</M>) ≤{" "}
                <M>w</M> + <M>k</M>.
              </>
            ) : (
              <>
                称含有超过 <M>w</M> 个文字的子句为<i>宽</i>子句，并令 <M>b</M> =
                (1 − <M>w</M>/(2<M>n</M>))<sup>−1</sup>。<b>断言：</b>若{" "}
                <M>F</M> 的某个反驳含有少于 <M>b</M>
                <sup>
                  <M>k</M>
                </sup>{" "}
                条宽子句，则 <M>F</M> 有宽度至多为 <M>w</M> + <M>k</M>{" "}
                的反驳（要求 <M>w</M> ≥ <M>w</M>
                <sub>0</sub>）。对 <M>n</M> 和 <M>k</M> 归纳。<M>k</M> = 0
                时没有宽子句，结论显然。否则每条宽子句含超过 <M>w</M>{" "}
                个文字，而可能的文字共有 2<M>n</M> 个，所以某个文字 <M>x</M>{" "}
                至少出现在 <M>w</M>/(2<M>n</M>) 比例的宽子句中。令 <M>x</M> = 1
                会杀掉这些子句，剩下少于 <M>b</M>
                <sup>
                  <M>k</M>−1
                </sup>{" "}
                条宽子句，由归纳假设 <M>w</M>(<M>F</M>|<sub>x=1</sub>) ≤{" "}
                <M>w</M> + <M>k</M> − 1。令 <M>x</M> = 0 得到 <M>n</M> − 1
                个变量上的公式，宽子句仍少于 <M>b</M>
                <sup>
                  <M>k</M>
                </sup>{" "}
                条，所以 <M>w</M>(<M>F</M>|<sub>x=0</sub>) ≤ <M>w</M> + <M>k</M>
                。由上面的不等式，<M>w</M>(<M>F</M>) ≤ <M>w</M> + <M>k</M>。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                Now take <M>k</M> = ⌈ln <M>S</M>/ln <M>b</M>⌉. Since ln <M>b</M>{" "}
                ≥ <M>w</M>/(2<M>n</M>), the width is at most <M>w</M> + 1 + 2
                <M>n</M> ln <M>S</M>/<M>w</M>; choosing <M>w</M> = max(<M>w</M>
                <sub>0</sub>, √(2<M>n</M> ln <M>S</M>)) gives <M>w</M>(<M>F</M>)
                ≤ <M>w</M>
                <sub>0</sub> + <M>O</M>(√(<M>n</M> log <M>S</M>)) (for a
                non-trivial <M>S</M>). Rearranged, this is the size bound of the
                theorem.
              </>
            ) : (
              <>
                取 <M>k</M> = ⌈ln <M>S</M>/ln <M>b</M>⌉。因为 ln <M>b</M> ≥{" "}
                <M>w</M>
                /(2<M>n</M>)，宽度至多为 <M>w</M> + 1 + 2<M>n</M> ln <M>S</M>/
                <M>w</M>；取 <M>w</M> = max(<M>w</M>
                <sub>0</sub>, √(2<M>n</M> ln <M>S</M>)) 即得 <M>w</M>(<M>F</M>)
                ≤ <M>w</M>
                <sub>0</sub> + <M>O</M>(√(<M>n</M> log <M>S</M>))（<M>S</M>{" "}
                取非平凡值时）。移项就是定理中的规模下界。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Haken's bottleneck, in outline."
              : "Haken 的“瓶颈”，提纲式概述。"
          }
        >
          <p>
            {en ? (
              <>
                This is a sketch; the key counting lemma is omitted. A{" "}
                <i>critical assignment</i> sends <M>n</M> of the <M>n</M> + 1
                pigeons injectively to the <M>n</M> holes and leaves one pigeon
                out. It satisfies every clause of PHP except the &ldquo;sit
                somewhere&rdquo; clause of the pigeon left out. Going down a
                refutation from ⊥, any critical assignment falsifies at least
                one premise of every clause it falsifies, so it follows a path
                of falsified clauses to an initial clause.
              </>
            ) : (
              <>
                这里只是提纲，关键的计数引理省略。<i>临界赋值</i>把 <M>n</M> + 1
                只鸽子中的 <M>n</M> 只一一放入 <M>n</M>{" "}
                个洞，留下一只。它满足鸽笼公式的每条子句，除了被留下那只鸽子的“住在某处”这一条。从
                ⊥
                向下看反驳，临界赋值证伪的每条子句，至少有一个前提也被它证伪，于是它沿着一条被证伪子句组成的路径，走到某条初始子句。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                Define the <i>complexity</i> of a clause as the least number of
                pigeon clauses that imply it on critical assignments. It is
                subadditive along resolution steps, equals 1 for a pigeon
                clause, 0 for a hole clause, and is <M>n</M> + 1 for ⊥ (leave
                out any pigeon clause and the critical assignment omitting that
                pigeon satisfies the rest). So every refutation contains a
                clause of <i>middle</i> complexity, between about one third and
                two thirds of <M>n</M>. The combinatorial lemma says such a
                clause must be <i>wide</i>: it mentions a constant fraction of
                the roughly <M>n</M>² variables.
              </>
            ) : (
              <>
                把子句的<i>复杂度</i>
                定义为：在临界赋值上蕴含它所需的最少鸽子子句条数。沿归结步骤它是次可加的，鸽子子句为
                1，洞子句为 0，⊥ 为 <M>n</M> +
                1（少用任何一条鸽子子句，漏掉那只鸽子的临界赋值就满足其余全部）。所以每个反驳都含有一条
                <i>中等</i>
                复杂度的子句，复杂度大约在 <M>n</M>{" "}
                的三分之一到三分之二之间。组合引理断言这样的子句必然是<i>宽</i>
                的：它涉及约 <M>n</M>² 个变量中的一个常数比例。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                Now suppose the refutation has fewer than 2
                <sup>
                  ε<M>n</M>
                </sup>{" "}
                clauses. Wide clauses are numerous but each has many literals,
                so some partial pigeon-to-hole assignment satisfies a constant
                fraction of them at once; applying it turns PHP into the smaller
                formula PHP
                <sub>
                  <M>n</M>−1
                </sub>
                <sup>
                  <M>n</M>
                </sup>{" "}
                and kills that fraction. Repeating Ω(<M>n</M>) times removes all
                wide clauses, which contradicts the previous paragraph applied
                to the shrunken formula. Hence the proof had at least 2
                <sup>
                  ε<M>n</M>
                </sup>{" "}
                clauses.
              </>
            ) : (
              <>
                再假设反驳的子句少于 2
                <sup>
                  ε<M>n</M>
                </sup>{" "}
                条。宽子句可以很多，但每条涉及的文字也多，所以存在某个“鸽子到洞”的部分赋值，同时满足其中一个常数比例；施加它，鸽笼公式化为更小的
                PHP
                <sub>
                  <M>n</M>−1
                </sub>
                <sup>
                  <M>n</M>
                </sup>
                ，那一比例的宽子句随之消失。重复 Ω(<M>n</M>)
                次，宽子句被清空，这与对缩小后的公式使用上一段的结论相矛盾。因此证明至少有
                2
                <sup>
                  ε<M>n</M>
                </sup>{" "}
                条子句。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "Cook–Reckhow: proof length is NP versus coNP."
              : "Cook–Reckhow：证明长度就是 NP 对 coNP。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose a proof system has polynomial-size proofs of every
                tautology. Then TAUT, the set of tautologies, is in NP: guess a
                short proof and check it by running the polynomial-time system.
                Since TAUT is coNP-complete, coNP ⊆ NP, hence NP = coNP.
                Conversely, if NP = coNP then TAUT ∈ NP, so there is a
                polynomial-time verifier V and a polynomial <M>q</M> with{" "}
                <M>φ</M> ∈ TAUT exactly when some certificate of length at most{" "}
                <M>q</M>(|<M>φ</M>|) is accepted. Define the system that maps a
                pair (<M>φ</M>, certificate accepted by V) to <M>φ</M>, and
                every other string to a fixed tautology. It is polynomial-time
                computable, onto TAUT, and has short proofs.
              </>
            ) : (
              <>
                假设某个证明系统对每个重言式都有多项式规模的证明。则
                TAUT（重言式集合）属于
                NP：猜一个短证明，再用多项式时间的证明系统检查它。TAUT 是 coNP
                完全的，所以 coNP ⊆ NP，从而 NP = coNP。反过来，若 NP = coNP，则
                TAUT ∈ NP，于是存在多项式时间验证器 V 和多项式 <M>q</M>，使{" "}
                <M>φ</M> ∈ TAUT 恰当存在长度不超过 <M>q</M>(|<M>φ</M>|) 且被 V
                接受的证书。定义证明系统：把（<M>φ</M>
                ，被 V 接受的证书）映成 <M>φ</M>
                ，其余的串映成某个固定的重言式。它多项式时间可计算，值域是全体
                TAUT，并且证明都很短。
              </>
            )}
          </p>
          <p>
            {en
              ? "So a super-polynomial lower bound for every proof system would prove NP ≠ coNP and hence P ≠ NP. Resolution is merely the weakest rung of a ladder we can climb only a few steps."
              : "所以，若能对每个证明系统都证出超多项式下界，就证明了 NP ≠ coNP，进而 P ≠ NP。归结只是一架梯子最底下的一格，而这架梯子我们至今只爬上了寥寥几格。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "Superpolynomial lower bounds for Frege systems, the standard textbook proof systems for propositional logic, are not known. Bounded-depth Frege systems are understood (the pigeonhole principle is hard for them), but once parities are allowed, lower bounds for constant-depth Frege with mod-2 gates are still open."
            : "Frege 系统是教科书里的标准命题证明系统，它的超多项式下界尚不得而知。有界深度 Frege 系统已有了解（鸽笼原理对它们是难的），但一旦允许奇偶性，带模 2 门的常数深度 Frege 系统的下界仍然悬而未决。"}
        </li>
        <li>
          {en
            ? "Is there an optimal propositional proof system, one that polynomially simulates every other? Krajíček and Pudlák showed that it follows from NE = coNE, and the question remains open."
            : "是否存在最优的命题证明系统，即能多项式地模拟所有其他系统的系统？Krajíček 与 Pudlák 证明了 NE = coNE 可以推出它的存在，而这一问题本身仍然开放。"}
        </li>
        <li>
          {en
            ? "Automatability: finding a refutation whose size is polynomial in the shortest one. Atserias and Müller (2019) proved that automating resolution is NP-hard, but the question for stronger systems, and for quasipolynomial slack, is wide open."
            : "可自动化性：能否找到规模与最短反驳成多项式关系的反驳？Atserias 与 Müller（2019）证明了自动化归结是 NP 难的；对更强的证明系统，以及允许拟多项式松弛的情形，问题仍然远未解决。"}
        </li>
        <li>
          {en
            ? "Theory versus practice: CDCL solvers simulate resolution only with restarts and nondeterministic decisions. Whether CDCL with realistic, deterministic decision heuristics can polynomially simulate general resolution is open, and so is a theory explaining why industrial instances are easy."
            : "理论与实践：CDCL 求解器只有在带重启和非确定性决策时，才被证明能模拟归结。使用现实的确定性决策启发式的 CDCL 能否多项式地模拟一般归结，尚不清楚；为什么工业实例如此容易，也还缺少令人满意的理论解释。"}
        </li>
      </ol>
    ),
  }),
};

/** The restriction F|x=1, typeset inline. */
function F1() {
  return (
    <M>
      F|<sub>x=1</sub>
    </M>
  );
}

/** The restriction F|x=0, typeset inline. */
function F0() {
  return (
    <M>
      F|<sub>x=0</sub>
    </M>
  );
}

export default article;
