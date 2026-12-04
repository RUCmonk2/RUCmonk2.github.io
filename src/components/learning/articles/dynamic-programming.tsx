"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the worked example ─────────────────────────────────

const X = "kitten";
const Y = "sitting";

/** The edit-distance table: D[i][j] = distance between X[0..i) and Y[0..j). */
function editTable(x: string, y: string) {
  const D: number[][] = Array.from({ length: x.length + 1 }, (_, i) =>
    Array.from({ length: y.length + 1 }, (_, j) =>
      i === 0 ? j : j === 0 ? i : 0,
    ),
  );
  for (let i = 1; i <= x.length; i++)
    for (let j = 1; j <= y.length; j++)
      D[i][j] = Math.min(
        D[i - 1][j] + 1,
        D[i][j - 1] + 1,
        D[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1),
      );
  return D;
}

const TABLE = editTable(X, Y);
const DIST = TABLE[X.length][Y.length];

/** Walk back from the corner, preferring the diagonal; returns cells and edit steps. */
function traceback(x: string, y: string, D: number[][]) {
  let i = x.length,
    j = y.length;
  const cells: [number, number][] = [[i, j]];
  const ops: {
    kind: "match" | "sub" | "del" | "ins";
    a?: string;
    b?: string;
  }[] = [];
  while (i > 0 || j > 0) {
    if (
      i > 0 &&
      j > 0 &&
      D[i][j] === D[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)
    ) {
      ops.push(
        x[i - 1] === y[j - 1]
          ? { kind: "match", a: x[i - 1] }
          : { kind: "sub", a: x[i - 1], b: y[j - 1] },
      );
      i--;
      j--;
    } else if (i > 0 && D[i][j] === D[i - 1][j] + 1) {
      ops.push({ kind: "del", a: x[i - 1] });
      i--;
    } else {
      ops.push({ kind: "ins", b: y[j - 1] });
      j--;
    }
    cells.push([i, j]);
  }
  return { cells, ops: ops.reverse() };
}

const TRACE = traceback(X, Y, TABLE);
const onPath = new Set(TRACE.cells.map(([i, j]) => `${i},${j}`));
const edits = TRACE.ops.filter((o) => o.kind !== "match");
const editsZh = edits
  .map((o) =>
    o.kind === "sub"
      ? `把 ${o.a} 改成 ${o.b}`
      : o.kind === "del"
        ? `删去 ${o.a}`
        : `插入 ${o.b}`,
  )
  .join("，");
const editsEn = edits
  .map((o) =>
    o.kind === "sub"
      ? `replace ${o.a} by ${o.b}`
      : o.kind === "del"
        ? `delete ${o.a}`
        : `insert ${o.b}`,
  )
  .join("; ");

/** Number of alignments (monotone lattice paths with steps (1,0), (0,1), (1,1)): Delannoy numbers. */
function delannoy(m: number, n: number) {
  const P: bigint[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) =>
      i === 0 || j === 0 ? BigInt(1) : BigInt(0),
    ),
  );
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      P[i][j] = P[i - 1][j] + P[i][j - 1] + P[i - 1][j - 1];
  return P[m][n];
}
const ALIGNMENTS = delannoy(X.length, Y.length);
const growth = [10, 20, 100].map((n) => {
  const count = delannoy(n, n).toString();
  return {
    n,
    cells: (n + 1) * (n + 1),
    alignments: n <= 20 ? count : `${count.length}-digit number`,
    digits: count.length,
  };
});

// Figure geometry.
const CELL = 38;
function EditGrid({ en }: { en: boolean }) {
  const m = X.length,
    n = Y.length;
  const cx = (j: number) => CELL * (j + 1);
  const cy = (i: number) => CELL * (i + 1);
  return (
    <svg
      viewBox={`0 0 ${CELL * (n + 2) + 4} ${CELL * (m + 2) + 4}`}
      role="img"
      fontFamily="var(--c-serif)"
      style={{
        width: "100%",
        maxWidth: 420,
        display: "block",
        margin: "0 auto",
      }}
    >
      <title>
        {en
          ? "Edit-distance table for kitten and sitting with the optimal path"
          : "kitten 与 sitting 的编辑距离表及最优路径"}
      </title>
      {["", ...Y.split("")].map((ch, j) => (
        <text
          key={`c${j}`}
          x={cx(j) + CELL / 2}
          y={CELL / 2 + 5}
          fontSize={16}
          fontStyle="italic"
          textAnchor="middle"
          fill="var(--r-text)"
        >
          {ch === "" ? "ε" : ch}
        </text>
      ))}
      {["", ...X.split("")].map((ch, i) => (
        <text
          key={`r${i}`}
          x={CELL / 2}
          y={cy(i) + CELL / 2 + 5}
          fontSize={16}
          fontStyle="italic"
          textAnchor="middle"
          fill="var(--r-text)"
        >
          {ch === "" ? "ε" : ch}
        </text>
      ))}
      {TABLE.map((row, i) =>
        row.map((v, j) => {
          const hot = onPath.has(`${i},${j}`);
          return (
            <g key={`${i},${j}`}>
              <rect
                x={cx(j)}
                y={cy(i)}
                width={CELL}
                height={CELL}
                fill={hot ? "var(--r-gold)" : "none"}
                fillOpacity={hot ? 0.28 : 0}
                stroke={hot ? "var(--r-gold)" : "var(--r-line)"}
                strokeWidth={hot ? 1.8 : 1}
              />
              <text
                x={cx(j) + CELL / 2}
                y={cy(i) + CELL / 2 + 5}
                fontSize={15}
                textAnchor="middle"
                fill={hot ? "var(--r-text)" : "var(--r-muted)"}
              >
                {v}
              </text>
            </g>
          );
        }),
      )}
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 算法设计", "Classic problem · Algorithm design"],
  meta: [
    "约 20 分钟 · 前置：递归、归纳法、渐近记号",
    "About 20 min · Needs: recursion, induction, asymptotic notation",
  ],
  neighbours: ["shortest-paths", "greedy-method", "seth", "eth"],
  history: [
    [
      "1957",
      "Bellman 出版《Dynamic Programming》，系统提出“最优性原理”，并给这一方法命名。",
      "Bellman publishes Dynamic Programming, stating the principle of optimality and giving the method its name.",
    ],
    [
      "1962",
      "Held–Karp 与 Bellman 各自用动态规划求解旅行商问题，时间 O(2ⁿ·n²)，远好于枚举全部 n! 条路线。",
      "Held–Karp and Bellman independently solve the travelling salesman problem by dynamic programming in O(2ⁿ·n²) time, far below the n! tours of brute force.",
    ],
    [
      "1965",
      "Levenshtein 引入允许插入、删除与替换的距离，后称编辑距离（俄文原文 1965，英译 1966）。",
      "Levenshtein introduces a distance allowing insertions, deletions and substitutions, now called edit distance (Russian original 1965, English translation 1966).",
    ],
    [
      "1970",
      "Needleman 与 Wunsch 把动态规划用于比对蛋白质序列，开启生物信息学中的序列比对。",
      "Needleman and Wunsch apply dynamic programming to aligning protein sequences, opening sequence alignment in bioinformatics.",
    ],
    [
      "1974",
      "Wagner 与 Fischer 给出计算编辑距离的 O(nm) 动态规划及其正确性证明。",
      "Wagner and Fischer give the O(nm) dynamic program for edit distance together with its correctness proof.",
    ],
    [
      "1980",
      "Masek 与 Paterson 用“四俄罗斯人”技巧把时间降到 O(n²/log n)，省下一个对数因子。",
      "Masek and Paterson use the Four Russians technique to reach O(n²/log n), saving one logarithmic factor.",
    ],
    [
      "2015",
      "Backurs 与 Indyk 证明：若 SETH 成立，则编辑距离没有 O(n^{2−ε}) 的算法。",
      "Backurs and Indyk prove that, assuming SETH, edit distance has no O(n^{2−ε}) algorithm.",
    ],
  ],
  papers: [
    [
      "1957",
      "R. Bellman. Dynamic Programming. Princeton University Press, 1957.",
    ],
    [
      "1974",
      "R. A. Wagner, M. J. Fischer. The string-to-string correction problem. Journal of the ACM 21(1).",
    ],
    [
      "1980",
      "W. J. Masek, M. S. Paterson. A faster algorithm computing string edit distances. Journal of Computer and System Sciences 20(1).",
    ],
    [
      "2001",
      "R. Impagliazzo, R. Paturi. On the complexity of k-SAT. Journal of Computer and System Sciences 62(2).",
    ],
    [
      "2015",
      "A. Backurs, P. Indyk. Edit distance cannot be computed in strongly subquadratic time (unless SETH is false). STOC 2015.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Two strings of length <M>n</M> can be aligned in exponentially many
        ways. How do we find the best alignment while looking at only <M>n</M>²
        things, and is that table the smallest possible?
      </>
    ) : (
      <>
        两个长为 <M>n</M> 的字符串，对齐方式有指数多种。怎样只看 <M>n</M>²
        个量就找到最好的一种？这张表还能再小吗？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en ? "Never solve the same question twice" : "同一个问题不解两遍"}
        </h2>
        <p>
          {en ? (
            <>
              Suppose you want the cheapest way to turn <i>kitten</i> into{" "}
              <i>sitting</i>. Look only at the last letters. Either the final{" "}
              <i>n</i> and <i>g</i> are fixed by one edit, or one of them is
              deleted or inserted, and in each case what remains is the same
              question for slightly shorter prefixes. The best answer is built
              from the best answers to smaller questions.
            </>
          ) : (
            <>
              要把 <i>kitten</i> 变成 <i>sitting</i>
              ，最省的办法是什么？只看最后一个字母：要么用一次编辑处理 <i>
                n
              </i>{" "}
              与 <i>g</i>
              ，要么删去或插入其中一个，而每种情形剩下的，都是前缀略短一点的同一个问题。最优解是由规模更小的最优解拼成的。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The catch is repetition. Expanded naively, the same pair of
              prefixes is asked again and again through different routes, and
              the number of routes grows exponentially. But there are only (
              <M>m</M> + 1)(<M>n</M> + 1) distinct pairs of prefixes. So write
              each answer into a table the first time it is computed, and look
              it up afterwards. This is <b>dynamic programming</b>: an
              exponential search space folds into a polynomial table.
            </>
          ) : (
            <>
              麻烦在于重复。按定义直接展开，同一对前缀会沿着不同路线被反复问到，路线条数指数增长。可是不同的前缀对只有
              (<M>m</M> + 1)(<M>n</M> + 1)
              个。于是每个答案第一次算出时就记进表里，之后直接查表。这就是
              <b>动态规划</b>：指数大的搜索空间折叠成多项式大小的表。
            </>
          )}
        </p>
        <p>
          {en
            ? "Two ingredients are needed: optimal substructure (an optimal solution is assembled from optimal solutions of subproblems) and few distinct subproblems. When both hold, the running time is roughly the number of subproblems times the work per subproblem."
            : "需要两个要素：最优子结构（最优解由子问题的最优解拼成），以及不同的子问题很少。两者兼备时，运行时间大致是子问题个数乘以每个子问题的工作量。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "Fill the table for kitten and sitting"
            : "给 kitten 与 sitting 填表"}
        </h2>
        <p>
          {en ? (
            <>
              Let the cell in row <M>i</M> and column <M>j</M> hold the edit
              distance between the first <M>i</M> letters of <i>{X}</i> and the
              first <M>j</M> letters of <i>{Y}</i>. The border is immediate:
              turning a prefix into the empty string costs its length, and vice
              versa. Every other cell is the smallest of three values: the cell
              above plus 1 (delete a letter), the cell to the left plus 1
              (insert a letter), or the diagonal cell plus 0 if the two last
              letters agree and plus 1 otherwise.
            </>
          ) : (
            <>
              设第 <M>i</M> 行第 <M>j</M> 列的格子，记录 <i>{X}</i> 前 <M>i</M>{" "}
              个字母与 <i>{Y}</i> 前 <M>j</M>{" "}
              个字母之间的编辑距离。边界立刻可知：把一个前缀变成空串，代价就是它的长度，反之亦然。其余每格取三个值中最小的：上方格子加
              1（删去一个字母）、左方格子加 1（插入一个字母）、斜上方格子加
              0（两个末位字母相同）或加 1（不同）。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The bottom-right cell is {DIST}: the edit distance is {DIST}. To
              recover an optimal script, walk back from that corner, each time
              to a neighbour that explains the value. The path in Figure 1
              reads, from the top left, {editsEn}. That is {edits.length} edits,
              matching the table.
            </>
          ) : (
            <>
              右下角的格子是 {DIST}，所以编辑距离是 {DIST}
              。要还原一个最优的编辑脚本，就从这个角落往回走，每次退到能解释当前数值的邻格。图
              1 中的路径，从左上角读起，依次是：{editsZh}
              ，共 {edits.length} 次编辑，与表中的数值一致。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The table has {(X.length + 1) * (Y.length + 1)} cells. The number
              of different ways to align these two words letter by letter is{" "}
              {ALIGNMENTS.toString()}. The gap widens quickly: for two strings
              of length 10 there are {growth[0].cells} cells and{" "}
              {growth[0].alignments} alignments; for length 20,{" "}
              {growth[1].cells} cells and {growth[1].alignments} alignments; for
              length 100, {growth[2].cells} cells and a {growth[2].digits}-digit
              number of alignments.
            </>
          ) : (
            <>
              这张表有 {(X.length + 1) * (Y.length + 1)}{" "}
              个格子，而把这两个词逐字母对齐的不同方式有 {ALIGNMENTS.toString()}{" "}
              种。差距增长得很快：长为 10 的两个串，表有 {growth[0].cells}{" "}
              格，对齐方式有 {growth[0].alignments} 种；长为 20，表有{" "}
              {growth[1].cells} 格，对齐方式有 {growth[1].alignments} 种；长为
              100，表有 {growth[2].cells} 格，对齐方式的数目是一个{" "}
              {growth[2].digits} 位数。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "The edit-distance table of kitten (rows) and sitting (columns); ε is the empty prefix. The gold cells are the traceback from the corner: diagonal steps are matches or substitutions, vertical steps deletions, horizontal steps insertions."
              : "kitten（行）与 sitting（列）的编辑距离表，ε 表示空前缀。金色格子是从右下角回溯的路径：斜向是匹配或替换，竖向是删除，横向是插入。"
          }
        >
          <EditGrid en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Edit distance, the recurrence, and a conditional lower bound"
            : "编辑距离、递推式与条件下界"}
        </h2>
        <p>
          {en ? (
            <>
              Let <M>x</M> = <M>x</M>₁…<M>x</M>
              <sub>m</sub> and <M>y</M> = <M>y</M>₁…<M>y</M>
              <sub>n</sub> be strings. The <i>edit distance</i> <M>ed</M>(
              <M>x</M>, <M>y</M>) is the least number of single-letter
              insertions, deletions and substitutions that turn <M>x</M> into{" "}
              <M>y</M>. Equivalently, it is the least cost of an{" "}
              <i>alignment</i>: write <M>x</M> and <M>y</M> in two rows,
              inserting gaps so that the rows have the same length and no column
              has two gaps; a column costs 0 if it holds two equal letters and 1
              otherwise. Let <M>D</M>(<M>i</M>, <M>j</M>) = <M>ed</M>(<M>x</M>₁…
              <M>x</M>
              <sub>i</sub>, <M>y</M>₁…<M>y</M>
              <sub>j</sub>).
            </>
          ) : (
            <>
              设 <M>x</M> = <M>x</M>₁…<M>x</M>
              <sub>m</sub>，<M>y</M> = <M>y</M>₁…<M>y</M>
              <sub>n</sub> 是两个字符串。<i>编辑距离</i> <M>ed</M>(<M>x</M>,{" "}
              <M>y</M>) 是把 <M>x</M> 变成 <M>y</M>{" "}
              所需的单字母插入、删除、替换的最少次数。等价地，它是<i>对齐</i>
              的最小代价：把 <M>x</M> 与 <M>y</M>{" "}
              写成两行，插入空位使两行等长，且任何一列不得有两个空位；一列的代价是：两个字母相同为
              0，否则为 1。记 <M>D</M>(<M>i</M>, <M>j</M>) = <M>ed</M>(<M>x</M>
              ₁…
              <M>x</M>
              <sub>i</sub>, <M>y</M>₁…<M>y</M>
              <sub>j</sub>)。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · The Wagner–Fischer recurrence (1974)"
              : "定理 · Wagner–Fischer 递推（1974）"
          }
        >
          <p>
            {en
              ? "D(i, 0) = i and D(0, j) = j, and for i, j ≥ 1:"
              : "D(i, 0) = i，D(0, j) = j，且对 i, j ≥ 1："}
          </p>
          <MathFormula
            value={String.raw`D(i,j) \;=\; \min\Big\{\, D(i-1,j)+1,\;\; D(i,j-1)+1,\;\; D(i-1,j-1)+\mathbf{1}[x_i \ne y_j] \,\Big\}.`}
          />
          <p>
            {en
              ? "Filling the (m + 1) × (n + 1) table row by row takes O(1) per cell, so ed(x, y) = D(m, n) is computed in O(mn) time, and in O(min(m, n)) space if only the value is needed."
              : "按行填 (m + 1) × (n + 1) 的表，每格 O(1)，所以 ed(x, y) = D(m, n) 可在 O(mn) 时间内算出；若只要数值，空间只需 O(min(m, n))。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              Is quadratic time necessary? The{" "}
              <i>Strong Exponential Time Hypothesis</i> (SETH) of Impagliazzo
              and Paturi says that SAT cannot be solved much faster than by
              trying all assignments:
            </>
          ) : (
            <>
              二次时间是必需的吗？Impagliazzo 与 Paturi 的<i>强指数时间假设</i>
              （SETH）断言，SAT 不可能比枚举全部赋值快多少：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\forall\, \varepsilon>0\ \ \exists\, k:\quad k\text{-SAT on } n \text{ variables cannot be solved in time } O\big(2^{(1-\varepsilon)n}\big).`}
        />
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Backurs–Indyk (2015)"
              : "定理 · Backurs–Indyk（2015）"
          }
        >
          <p>
            {en
              ? "If there is a constant ε > 0 and an algorithm that computes the edit distance of two strings of length n in time O(n^{2−ε}), then SETH is false."
              : "若存在常数 ε > 0 与一个算法，能在 O(n^{2−ε}) 时间内算出两个长为 n 的字符串的编辑距离，则 SETH 不成立。"}
          </p>
        </Box>
        <p>
          {en
            ? "So the table of the recurrence is, up to subpolynomial factors, the best one can hope for, unless k-SAT has algorithms barely better than brute force."
            : "所以，除非 k-SAT 有远快于暴力的算法，否则在忽略次多项式因子的意义下，这个递推所填的表已经是最好的了。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why the table is correct, and why it is hard to shrink"
            : "为什么这张表是对的，又为什么难以变小"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Look at the last column of an optimal alignment."
              : "看最优对齐的最后一列。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Take an optimal alignment of <M>x</M>₁…<M>x</M>
                <sub>i</sub> and <M>y</M>₁…<M>y</M>
                <sub>j</sub>. Its last column is one of three kinds: (<M>x</M>
                <sub>i</sub>, gap), (gap, <M>y</M>
                <sub>j</sub>), or (<M>x</M>
                <sub>i</sub>, <M>y</M>
                <sub>j</sub>), with cost 1, 1, and 0 or 1 respectively. Deleting
                that column leaves an alignment of the shorter prefixes.
              </>
            ) : (
              <>
                取 <M>x</M>₁…<M>x</M>
                <sub>i</sub> 与 <M>y</M>₁…<M>y</M>
                <sub>j</sub> 的一个最优对齐。它的最后一列只有三种：(<M>x</M>
                <sub>i</sub>, 空位)、(空位, <M>y</M>
                <sub>j</sub>) 或 (<M>x</M>
                <sub>i</sub>, <M>y</M>
                <sub>j</sub>)，代价依次是 1、1、以及 0 或
                1。去掉这一列，剩下的是更短前缀的一个对齐。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Optimal substructure: the remainder must itself be optimal."
              : "最优子结构：剩下的部分本身也必须最优。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose the last column is (<M>x</M>
                <sub>i</sub>, gap). The rest aligns <M>x</M>₁…<M>x</M>
                <sub>i−1</sub> with <M>y</M>₁…<M>y</M>
                <sub>j</sub>. If it were not optimal, replacing it by a cheaper
                alignment of those prefixes and appending the same column would
                give a cheaper alignment of the whole, a contradiction. Hence
                the cost is exactly <M>D</M>(<M>i</M> − 1, <M>j</M>) + 1. The
                other two cases are identical, giving <M>D</M>(<M>i</M>,{" "}
                <M>j</M>) ≥ the minimum in the recurrence.
              </>
            ) : (
              <>
                设最后一列是 (<M>x</M>
                <sub>i</sub>, 空位)，其余部分对齐 <M>x</M>₁…<M>x</M>
                <sub>i−1</sub> 与 <M>y</M>₁…<M>y</M>
                <sub>j</sub>
                。若它不是最优的，把它换成这两个前缀的一个更便宜的对齐，再接上同一列，就得到整体更便宜的对齐，矛盾。所以代价恰为{" "}
                <M>D</M>(<M>i</M> − 1, <M>j</M>) + 1。另外两种情形完全类似，于是{" "}
                <M>D</M>(<M>i</M>, <M>j</M>) 不小于递推式右边的最小值。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Conversely, each of the three values is achievable."
              : "反过来，三个候选值每一个都能取到。"
          }
        >
          <p>
            {en
              ? "Given an optimal alignment of any of the three shorter prefix pairs, append the matching last column; this produces an alignment of the full prefixes with the stated cost. So D(i, j) is at most each of the three values, hence at most their minimum. Together with step 2, equality holds. The border cases follow because aligning a string with the empty string uses only gaps. Induction on i + j makes this rigorous, and each cell depends only on cells of smaller i + j, so row-by-row filling is a valid order."
              : "对三种较短前缀对中的任一个，取其最优对齐再接上相应的最后一列，就得到整对前缀的一个对齐，代价正是所述的值。所以 D(i, j) 不超过三个值中的每一个，从而不超过它们的最小值。与第二步合起来，等号成立。边界情形是因为一个串与空串对齐时只能用空位。对 i + j 归纳使之严格；每格只依赖 i + j 更小的格子，因此按行填表是合法次序。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Counting: why the unfolded recursion is exponential."
              : "计数：为什么展开的递归是指数的。"
          }
        >
          <p>
            {en ? (
              <>
                Unfolding the recurrence without a table explores every
                alignment, that is, every lattice path from (0, 0) to (<M>m</M>,{" "}
                <M>n</M>) with steps right, down or diagonal. Their number{" "}
                <M>P</M>(<M>m</M>, <M>n</M>) satisfies <M>P</M>(<M>m</M>,{" "}
                <M>n</M>) = <M>P</M>(<M>m</M> − 1, <M>n</M>) + <M>P</M>(<M>m</M>
                , <M>n</M> − 1) + <M>P</M>(<M>m</M> − 1, <M>n</M> − 1): the
                Delannoy numbers, which for <M>m</M> = <M>n</M> grow like (3 +
                2√2)
                <sup>n</sup> ≈ 5.83<sup>n</sup>. The table replaces this
                exponential count by one entry per cell.
              </>
            ) : (
              <>
                不用表直接展开递推，会走遍所有对齐，也就是从 (0, 0) 到 (<M>m</M>
                , <M>n</M>)、每步向右、向下或斜走的格点路径。路径条数 <M>P</M>(
                <M>m</M>, <M>n</M>) 满足 <M>P</M>(<M>m</M>, <M>n</M>) = <M>P</M>
                (<M>m</M> − 1, <M>n</M>) + <M>P</M>(<M>m</M>, <M>n</M> − 1) +{" "}
                <M>P</M>(<M>m</M> − 1, <M>n</M> − 1)，即 Delannoy 数；当{" "}
                <M>m</M> = <M>n</M> 时它按 (3 + 2√2)
                <sup>n</sup> ≈ 5.83<sup>n</sup>{" "}
                增长。表把这个指数量级换成了每格一个条目。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "Sketch of the lower bound: SAT → orthogonal vectors → edit distance."
              : "下界梗概：SAT → 正交向量 → 编辑距离。"
          }
        >
          <p>
            {en ? (
              <>
                This step is a sketch; the gadgets are in the Backurs–Indyk
                paper. In the <i>Orthogonal Vectors</i> (OV) problem we get two
                lists <M>A</M>, <M>B</M> of <M>N</M> vectors in {"{0, 1}"}
                <sup>d</sup>, and must decide whether some <M>a</M> ∈ <M>A</M>{" "}
                and <M>b</M> ∈ <M>B</M> have no coordinate where both are 1.
              </>
            ) : (
              <>
                这一步只是梗概，具体的构件见 Backurs–Indyk 的论文。
                <i>正交向量</i>（OV）问题给出两个各含 <M>N</M> 个向量的列表{" "}
                <M>A</M>、<M>B</M>，向量取自 {"{0, 1}"}
                <sup>d</sup>，要判断是否存在 <M>a</M> ∈ <M>A</M>、<M>b</M> ∈{" "}
                <M>B</M>，使两者没有任何一个坐标同为 1。
              </>
            )}
          </p>
          <p>
            {en
              ? "(a) SETH implies that OV cannot be solved in N^{2−ε}·poly(d) time for any ε > 0 (Williams 2005). Split the n variables of a k-SAT formula into two halves; each half has N = 2^{n/2} partial assignments. Represent each by the vector recording which clauses it fails to satisfy. A pair is orthogonal exactly when together the two halves satisfy every clause. By the sparsification lemma the formula may be assumed to have O(n) clauses, so d = O(log N). An N^{2−ε} algorithm for OV would then solve k-SAT in about 2^{(1−ε/2)n} time, refuting SETH."
              : "（a）SETH 蕴含：对任何 ε > 0，OV 都不能在 N^{2−ε}·poly(d) 时间内解出（Williams 2005）。把 k-SAT 公式的 n 个变量分成两半，每半有 N = 2^{n/2} 个部分赋值，各用“它没有满足的子句”所组成的向量表示。一对向量正交，当且仅当两半合起来满足每条子句。由稀疏化引理，可设公式只有 O(n) 条子句，故 d = O(log N)。于是 OV 的 N^{2−ε} 算法会给出约 2^{(1−ε/2)n} 时间的 k-SAT 算法，与 SETH 矛盾。"}
          </p>
          <p>
            {en
              ? "(b) Backurs and Indyk then build, from such an instance, two strings of length N·poly(d), in nearly linear time, whose edit distance is below a threshold exactly when an orthogonal pair exists: each vector becomes a short gadget string, and the alignment is forced to match one gadget of A against one of B, with the cost of that match reflecting orthogonality. An O(n^{2−ε}) edit-distance algorithm would therefore decide OV in N^{2−ε′}·poly(d) time, contradicting (a)."
              : "（b）Backurs 与 Indyk 随后由这样的实例，在近线性时间内构造出两个长为 N·poly(d) 的字符串，使得它们的编辑距离低于某个阈值，当且仅当存在正交对：每个向量变成一小段构件串，对齐被迫把 A 的某一个构件与 B 的某一个构件配对，配对的代价反映两者是否正交。于是编辑距离的 O(n^{2−ε}) 算法会在 N^{2−ε′}·poly(d) 时间内判定 OV，与（a）矛盾。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "How many logarithmic factors can be shaved? Masek and Paterson saved one log n in 1980. Abboud, Hansen, Vassilevska Williams and Williams (2016) showed that saving a sufficiently large logarithmic factor would imply new lower bounds for circuits, so such speedups are not expected to be easy; no proof that they are impossible is known."
            : "还能省下多少个对数因子？Masek 与 Paterson 在 1980 年省下一个 log n。Abboud、Hansen、Vassilevska Williams 与 Williams（2016）证明，若能省下足够大的对数因子，就会推出电路复杂性的新下界，所以这类加速不被看好；但它们不可能，同样没有证明。"}
        </li>
        <li>
          {en
            ? "Approximation. Chakraborty, Das, Goldenberg, Koucký and Saks (2018) gave a constant-factor approximation in truly subquadratic time, and Andoni and Nosatzki (2020) improved this to time n^{1+ε} for every ε > 0, with a constant factor depending on ε. Is a constant-factor approximation possible in n·polylog(n) time?"
            : "近似。Chakraborty、Das、Goldenberg、Koucký 与 Saks（2018）给出真正亚二次时间的常数因子近似；Andoni 与 Nosatzki（2020）进一步对任意 ε > 0 做到 n^{1+ε} 时间，常数因子依赖于 ε。能否在 n·polylog(n) 时间内做到常数因子近似？"}
        </li>
        <li>
          {en
            ? "Other dynamic programs. The Held–Karp algorithm solves the travelling salesman problem in O(2ⁿ·n²) time, and for general edge weights no O((2 − ε)ⁿ) algorithm is known, although Hamiltonicity of undirected graphs can be decided faster (Björklund 2010). Is the table of the 1962 algorithm unimprovable, or can it be folded further?"
            : "其他动态规划。Held–Karp 算法在 O(2ⁿ·n²) 时间内解旅行商问题；对一般边权，至今没有 O((2 − ε)ⁿ) 的算法，尽管无向图的 Hamilton 性可以判定得更快（Björklund 2010）。1962 年这张表是否已不可改进，还是可以折叠得更小？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
