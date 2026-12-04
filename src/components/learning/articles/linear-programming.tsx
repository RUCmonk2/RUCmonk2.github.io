"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the worked example ────────────────────────────────
// maximise 5x + 4y  subject to  6x + 4y ≤ 24,  x + 2y ≤ 6,  x ≥ 0,  y ≥ 0.

type Half = [number, number, number]; // a·x + b·y ≤ r
const HALF: Half[] = [
  [6, 4, 24],
  [1, 2, 6],
  [-1, 0, 0],
  [0, -1, 0],
];
const OBJ: [number, number] = [5, 4];

function solve2(h1: Half, h2: Half): [number, number] | null {
  const det = h1[0] * h2[1] - h2[0] * h1[1];
  if (Math.abs(det) < 1e-9) return null;
  return [
    (h1[2] * h2[1] - h2[2] * h1[1]) / det,
    (h1[0] * h2[2] - h2[0] * h1[2]) / det,
  ];
}

/** All feasible intersections of two constraint lines, sorted around their centroid. */
const vertices = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i < HALF.length; i++)
    for (let j = i + 1; j < HALF.length; j++) {
      const p = solve2(HALF[i], HALF[j]);
      if (!p) continue;
      const ok = HALF.every(([a, b, r]) => a * p[0] + b * p[1] <= r + 1e-9);
      const dup = pts.some(
        (q) => Math.abs(q[0] - p[0]) < 1e-9 && Math.abs(q[1] - p[1]) < 1e-9,
      );
      if (ok && !dup) pts.push(p);
    }
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  pts.sort(
    (p, q) =>
      Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx),
  );
  return pts.map((p) => ({
    x: p[0],
    y: p[1],
    v: OBJ[0] * p[0] + OBJ[1] * p[1],
  }));
})();
const best = vertices.reduce((a, b) => (b.v > a.v ? b : a));

/** Dual certificate: multipliers (u, v) on the two real constraints with Aᵀy = c. */
const dual = (() => {
  // 6u + 1v = 5 ;  4u + 2v = 4
  const det = 6 * 2 - 1 * 4;
  const u = (OBJ[0] * 2 - 1 * OBJ[1]) / det;
  const v = (6 * OBJ[1] - 4 * OBJ[0]) / det;
  return { u, v, value: 24 * u + 6 * v };
})();

const fmt = (t: number) =>
  Number.isInteger(t) ? `${t}` : t.toFixed(2).replace(/0$/, "");

// Plot geometry: x in [0, 5], y in [0, 4].
const X0 = 60,
  Y0 = 270,
  SX = 84,
  SY = 58;
const px = (x: number) => X0 + SX * x;
const py = (y: number) => Y0 - SY * y;

/** Clip the line a·x + b·y = r to the box [0,5]×[0,4]. */
function clipLine([a, b, r]: Half): [number, number][] {
  const pts: [number, number][] = [];
  const add = (x: number, y: number) => {
    if (x >= -1e-9 && x <= 5 + 1e-9 && y >= -1e-9 && y <= 4 + 1e-9)
      pts.push([x, y]);
  };
  if (b !== 0) {
    add(0, r / b);
    add(5, (r - 5 * a) / b);
  }
  if (a !== 0) {
    add(r / a, 0);
    add((r - 4 * b) / a, 4);
  }
  return pts.slice(0, 2);
}

function FeasibleRegion({ en }: { en: boolean }) {
  const poly = vertices
    .map(
      (p, i) => `${i ? "L" : "M"}${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`,
    )
    .join(" ");
  const obj = clipLine([OBJ[0], OBJ[1], best.v]);
  const c1 = clipLine(HALF[0]);
  const c2 = clipLine(HALF[1]);
  return (
    <svg
      viewBox="0 0 540 310"
      role="img"
      fontFamily="var(--c-serif)"
      style={{
        width: "100%",
        maxWidth: 540,
        display: "block",
        margin: "0 auto",
      }}
    >
      <title>
        {en
          ? "Feasible region of a two-variable linear program"
          : "二元线性规划的可行域"}
      </title>
      <line x1={px(0)} y1={Y0} x2={px(5)} y2={Y0} stroke="var(--r-line)" />
      <line x1={px(0)} y1={Y0} x2={px(0)} y2={py(4)} stroke="var(--r-line)" />
      {[1, 2, 3, 4, 5].map((t) => (
        <text
          key={`x${t}`}
          x={px(t)}
          y={Y0 + 20}
          fontSize={13}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {t}
        </text>
      ))}
      {[1, 2, 3, 4].map((t) => (
        <text
          key={`y${t}`}
          x={X0 - 10}
          y={py(t) + 5}
          fontSize={13}
          textAnchor="end"
          fill="var(--r-muted)"
        >
          {t}
        </text>
      ))}
      <text
        x={px(5) + 6}
        y={Y0 + 5}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        x
      </text>
      <text
        x={X0 - 4}
        y={py(4) - 10}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        y
      </text>
      <path
        d={poly + " Z"}
        fill="var(--r-text)"
        fillOpacity={0.08}
        stroke="var(--r-text)"
        strokeWidth={2}
      />
      <line
        x1={px(c1[0][0])}
        y1={py(c1[0][1])}
        x2={px(c1[1][0])}
        y2={py(c1[1][1])}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <line
        x1={px(c2[0][0])}
        y1={py(c2[0][1])}
        x2={px(c2[1][0])}
        y2={py(c2[1][1])}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <text
        x={px(1.5)}
        y={py(3.5)}
        fontSize={13}
        fill="var(--r-muted)"
        fontStyle="italic"
      >
        6x + 4y = 24
      </text>
      <text
        x={px(4.25)}
        y={py(1.2)}
        fontSize={13}
        fill="var(--r-muted)"
        fontStyle="italic"
      >
        x + 2y = 6
      </text>
      <line
        x1={px(obj[0][0])}
        y1={py(obj[0][1])}
        x2={px(obj[1][0])}
        y2={py(obj[1][1])}
        stroke="var(--r-gold)"
        strokeWidth={2}
      />
      <text
        x={px(obj[1][0]) - 8}
        y={py(obj[1][1]) + 12}
        fontSize={13}
        textAnchor="end"
        fill="var(--r-gold)"
      >
        {`5x + 4y = ${fmt(best.v)}`}
      </text>
      {vertices.map((p) => {
        const isBest = p === best;
        return (
          <g key={`${p.x}-${p.y}`}>
            <circle
              cx={px(p.x)}
              cy={py(p.y)}
              r={isBest ? 6 : 4}
              fill={isBest ? "var(--r-gold)" : "var(--r-text)"}
            />
            <text
              x={px(p.x) + (isBest ? -10 : p.x === 0 ? 10 : 8)}
              y={py(p.y) + (p.y === 0 ? -9 : isBest ? 22 : 16)}
              textAnchor={isBest ? "end" : undefined}
              fontSize={13}
              fill={isBest ? "var(--r-gold)" : "var(--r-text)"}
            >
              {`(${fmt(p.x)}, ${fmt(p.y)}) → ${fmt(p.v)}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const article: Article = {
  kicker: [
    "经典问题 · 优化与算法",
    "Classic problem · Optimization & algorithms",
  ],
  meta: [
    "约 25 分钟 · 前置：矩阵与向量、不等式、最大流的基本概念",
    "About 25 min · Needs: vectors and matrices, inequalities, the basics of max-flow",
  ],
  neighbours: [
    "max-flow",
    "vertex-cover",
    "shortest-paths",
    "online-algorithms",
  ],
  history: [
    [
      "1939",
      "Kantorovich 在列宁格勒研究生产计划问题，写下了线性规划的早期形式。",
      "Kantorovich, working on production planning in Leningrad, writes down an early form of linear programming.",
    ],
    [
      "1947",
      "Dantzig 提出单纯形法；von Neumann 指出线性规划与矩阵博弈之间存在对偶关系。",
      "Dantzig introduces the simplex method; von Neumann points out the duality between linear programs and matrix games.",
    ],
    [
      "1951",
      "Gale、Kuhn 与 Tucker 在线性规划与博弈论的论文中给出对偶定理的严格证明。",
      "Gale, Kuhn and Tucker publish a rigorous proof of the duality theorem in their paper on linear programming and games.",
    ],
    [
      "1972",
      "Klee 与 Minty 构造出使单纯形法（经典枢轴规则）走遍指数多个顶点的“扭曲立方体”。",
      "Klee and Minty build deformed cubes on which the simplex method with the classical pivot rule visits exponentially many vertices.",
    ],
    [
      "1979",
      "Khachiyan 用椭球法首次证明线性规划属于 P。",
      "Khachiyan proves with the ellipsoid method that linear programming is in P.",
    ],
    [
      "1984",
      "Karmarkar 提出内点法，多项式时间且在实践中可与单纯形法竞争。",
      "Karmarkar introduces an interior-point method that is polynomial and competitive with simplex in practice.",
    ],
    [
      "2004",
      "Spielman 与 Teng 的平滑分析解释了单纯形法为何在实践中几乎总是很快。",
      "Spielman and Teng's smoothed analysis explains why the simplex method is almost always fast in practice.",
    ],
  ],
  papers: [
    [
      "1951",
      "D. Gale, H. W. Kuhn, A. W. Tucker. Linear programming and the theory of games. In Activity Analysis of Production and Allocation, Wiley, 1951.",
    ],
    [
      "1972",
      "V. Klee, G. J. Minty. How good is the simplex algorithm? In Inequalities III, Academic Press, 1972.",
    ],
    [
      "1979",
      "L. G. Khachiyan. A polynomial algorithm in linear programming. Doklady Akademii Nauk SSSR 244(5), 1979.",
    ],
    [
      "1984",
      "N. Karmarkar. A new polynomial-time algorithm for linear programming. Combinatorica 4(4), 1984.",
    ],
    [
      "2004",
      "D. A. Spielman, S.-H. Teng. Smoothed analysis of algorithms: why the simplex algorithm usually takes polynomial time. Journal of the ACM 51(3), 2004.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        To find the best value of a linear objective under linear constraints,
        you can search the feasible region. Is there also a short proof that no
        better value exists, and does it always come with the problem?
      </>
    ) : (
      <>
        在一组线性约束下求线性目标的最大值，可以到可行域里去找。那么有没有一份简短的证明，保证再没有更好的值？这样的证明是否总是随问题一同存在？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "A bound you can read off the constraints"
            : "从约束直接读出来的上界"}
        </h2>
        <p>
          {en ? (
            <>
              A factory makes two products; each uses limited amounts of two
              resources, and each unit sold earns a fixed profit. Every
              production plan satisfies the resource inequalities, so any{" "}
              <i>non-negative</i> combination of those inequalities is again
              true for every plan. If the combination happens to have the profit
              on its left-hand side, its right-hand side is a ceiling on what
              the factory can ever earn.
            </>
          ) : (
            <>
              工厂生产两种产品，各自消耗有限的两种资源，每卖出一件获得固定利润。任何生产方案都满足资源不等式，所以这些不等式的任意
              <i>非负</i>
              组合对所有方案同样成立。如果某个组合的左边恰好就是利润，右边便是工厂能赚到的钱的天花板。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Choosing the multipliers so that the ceiling is as low as possible
              is itself an optimization problem, and it is again linear. This is
              the <b>dual</b>. Its meaning is economic: the multipliers are
              prices for the resources, and the dual asks for the cheapest
              prices at which a rival could buy the whole factory and still be
              sure not to lose to its output.
            </>
          ) : (
            <>
              把乘子选得使天花板尽可能低，本身又是一个优化问题，而且仍然是线性的，这就是
              <b>对偶</b>
              。它有经济含义：乘子是资源的价格，对偶问题问的是，竞争者出什么最低价把全部资源买下，才能保证不亏给工厂的产出。
            </>
          )}
        </p>
        <p>
          {en
            ? "The surprise, and the content of the duality theorem, is that the lowest ceiling is not just an upper bound: it touches the true maximum. Every linear program therefore carries its own optimality certificate."
            : "令人意外、也正是对偶定理内容的是：最低的天花板不只是个上界，它恰好碰到真正的最大值。因此每个线性规划都自带一张最优性证书。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "One small program, and its certificate"
            : "一个小例子和它的证书"}
        </h2>
        <p>
          {en ? (
            <>
              Maximise 5<M>x</M> + 4<M>y</M> subject to 6<M>x</M> + 4<M>y</M> ≤
              24, <M>x</M> + 2<M>y</M> ≤ 6, <M>x</M>, <M>y</M> ≥ 0. The feasible
              region is a polygon, and a linear function attains its maximum at
              a corner, so it is enough to compare corners. They are{" "}
              {vertices
                .map((p) => `(${fmt(p.x)}, ${fmt(p.y)}) with value ${fmt(p.v)}`)
                .join("; ")}
              . The best is (<M>{fmt(best.x)}</M>, <M>{fmt(best.y)}</M>) with
              value {fmt(best.v)}.
            </>
          ) : (
            <>
              在 6<M>x</M> + 4<M>y</M> ≤ 24、<M>x</M> + 2<M>y</M> ≤ 6、
              <M>x</M>, <M>y</M> ≥ 0 下最大化 5<M>x</M> + 4<M>y</M>
              。可行域是一个多边形，线性函数在顶点处取到最大值，所以只需比较顶点。它们是{" "}
              {vertices
                .map((p) => `(${fmt(p.x)}, ${fmt(p.y)})，值 ${fmt(p.v)}`)
                .join("；")}
              。最好的是 (<M>{fmt(best.x)}</M>, <M>{fmt(best.y)}</M>)，值为{" "}
              {fmt(best.v)}。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              How can we convince a sceptic that {fmt(best.v)} cannot be beaten
              without listing corners? Multiply the first constraint by{" "}
              {fmt(dual.u)} and the second by {fmt(dual.v)} and add:{" "}
              {fmt(dual.u)}·(6<M>x</M> + 4<M>y</M>) + {fmt(dual.v)}·(
              <M>x</M> + 2<M>y</M>) = 5<M>x</M> + 4<M>y</M> ≤ {fmt(dual.u)}·24 +{" "}
              {fmt(dual.v)}·6 = {fmt(dual.value)}. The left side is exactly the
              objective, so no feasible point exceeds {fmt(dual.value)}, and (3,
              1.5) reaches it. The pair ({fmt(dual.u)}, {fmt(dual.v)}) is the
              whole proof.
            </>
          ) : (
            <>
              怎样不列举顶点就说服怀疑者“{fmt(best.v)}{" "}
              不可能被超过”？把第一条约束乘
              {fmt(dual.u)}、第二条乘 {fmt(dual.v)}，然后相加：{fmt(dual.u)}·(6
              <M>x</M> + 4<M>y</M>) + {fmt(dual.v)}·(<M>x</M> + 2<M>y</M>) = 5
              <M>x</M> + 4<M>y</M> ≤ {fmt(dual.u)}·24 + {fmt(dual.v)}·6 ={" "}
              {fmt(dual.value)}。左边正好是目标函数，所以没有可行点能超过{" "}
              {fmt(dual.value)}，而 (3, 1.5) 恰好达到它。数对 ({fmt(dual.u)},{" "}
              {fmt(dual.v)}) 就是全部证明。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The multipliers were not guessed. Demanding that the combination
              reproduce the objective gives 6<M>u</M> + <M>v</M> = 5 and 4
              <M>u</M> + 2<M>v</M> = 4, a 2×2 system, and minimising the ceiling
              24<M>u</M> + 6<M>v</M> over all non-negative solutions of &quot;at
              least&quot; versions of these equations is the dual program. Both
              programs have value {fmt(best.v)}.
            </>
          ) : (
            <>
              这对乘子不是猜出来的。要求组合恰好还原目标，得到 6<M>u</M> +{" "}
              <M>v</M> = 5 与 4<M>u</M> + 2<M>v</M> = 4
              这个二元方程组；把这些等式改成“不小于”，在所有非负解上最小化天花板
              24<M>u</M> + 6<M>v</M>，就是对偶规划。两个规划的最优值都是{" "}
              {fmt(best.v)}。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "The feasible region of the example. Each corner is labelled with its coordinates and objective value; the gold line is the level set of the objective through the best corner, and no feasible point lies beyond it."
              : "例子的可行域。每个顶点标出坐标与目标值；金色直线是通过最优顶点的目标函数等值线，可行域上没有任何点越过它。"
          }
        >
          <FeasibleRegion en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en ? "Primal, dual, and strong duality" : "原问题、对偶与强对偶定理"}
        </h2>
        <p>
          {en ? (
            <>
              For a matrix <M>A</M> ∈ ℝ<sup>m×n</sup> and vectors <M>b</M> ∈ ℝ
              <sup>m</sup>, <M>c</M> ∈ ℝ<sup>n</sup>, the primal and dual linear
              programs are
            </>
          ) : (
            <>
              给定矩阵 <M>A</M> ∈ ℝ<sup>m×n</sup> 与向量 <M>b</M> ∈ ℝ
              <sup>m</sup>、<M>c</M> ∈ ℝ<sup>n</sup>，原问题与对偶问题是
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`(\mathrm{P})\;\; \max\ c^{\top}x \ \text{ s.t. }\ Ax \le b,\ x \ge 0, \qquad (\mathrm{D})\;\; \min\ b^{\top}y \ \text{ s.t. }\ A^{\top}y \ge c,\ y \ge 0.`}
        />
        <p>
          {en ? (
            <>
              Every linear program with equalities or free variables can be put
              in this form, and the dual of (D) is (P). The value of a program
              is −∞ or +∞ if it is infeasible or unbounded in the respective
              direction.
            </>
          ) : (
            <>
              含等式约束或自由变量的线性规划都能化成这种形式，而 (D) 的对偶就是
              (P)。规划不可行或无界时，其值按方向取 −∞ 或 +∞。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Linear programming duality"
              : "定理 · 线性规划对偶定理"
          }
        >
          <p>
            {en
              ? "Weak duality: if x is feasible for (P) and y is feasible for (D), then"
              : "弱对偶：若 x 是 (P) 的可行解，y 是 (D) 的可行解，则"}
          </p>
          <MathFormula
            value={String.raw`c^{\top}x \;\le\; y^{\top}Ax \;\le\; b^{\top}y.`}
          />
          <p>
            {en
              ? "Strong duality: if both (P) and (D) are feasible, both attain their optima and the optimal values are equal. Moreover, feasible x and y are both optimal exactly when complementary slackness holds:"
              : "强对偶：若 (P) 与 (D) 都可行，则两者都能取到最优值，且最优值相等。进一步，可行解 x 与 y 同为最优，当且仅当互补松弛条件成立："}
          </p>
          <MathFormula
            value={String.raw`y_i\,(b - Ax)_i = 0 \ \text{ for all } i, \qquad x_j\,(A^{\top}y - c)_j = 0 \ \text{ for all } j.`}
          />
        </Box>
        <p>
          {en ? (
            <>
              Complementary slackness says that a constraint with a positive
              price must be tight, and a slack constraint must be free. In the
              example both resources are tight at (3, 1.5) and both prices are
              positive; both variables are positive, so both dual constraints
              hold with equality.
            </>
          ) : (
            <>
              互补松弛的意思是：价格为正的约束必须取等号，有余量的约束价格必为零。例子中两种资源在
              (3, 1.5)
              处都用尽，两个价格都为正；两个变量都为正，所以两条对偶约束都取等号。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>Algorithms.</b> Simplex walks along edges of the polytope from
              corner to corner. It is very fast in practice, yet Klee–Minty
              cubes make the classical pivot rule visit all 2<sup>n</sup>{" "}
              corners. The ellipsoid method (Khachiyan 1979) and interior-point
              methods (Karmarkar 1984) run in polynomial time in the bit size of
              the input, though not in the number of variables and constraints
              alone.
            </>
          ) : (
            <>
              <b>算法。</b>
              单纯形法沿多面体的棱从一个顶点走到另一个顶点，实践中极快，但
              Klee–Minty 立方体能让经典枢轴规则走遍全部 2<sup>n</sup>{" "}
              个顶点。椭球法（Khachiyan 1979）与内点法（Karmarkar
              1984）的运行时间是输入比特长度的多项式，而不只取决于变量和约束的个数。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>Approximation.</b> Vertex Cover has the integer program min Σ
              <M>x</M>
              <sub>v</sub> subject to <M>x</M>
              <sub>u</sub> + <M>x</M>
              <sub>v</sub> ≥ 1 on every edge, <M>x</M>
              <sub>v</sub> ∈ {"{0,1}"}. Relaxing to 0 ≤ <M>x</M>
              <sub>v</sub> ≤ 1 gives a linear program whose value is a lower
              bound for the optimum, and rounding up every <M>x</M>
              <sub>v</sub> ≥ 1/2 gives a cover of size at most twice that value:
              a 2-approximation.
            </>
          ) : (
            <>
              <b>近似。</b>
              顶点覆盖的整数规划是：最小化 Σ <M>x</M>
              <sub>v</sub>，每条边满足 <M>x</M>
              <sub>u</sub> + <M>x</M>
              <sub>v</sub> ≥ 1，<M>x</M>
              <sub>v</sub> ∈ {"{0,1}"}。把它松弛为 0 ≤ <M>x</M>
              <sub>v</sub> ≤ 1 就得到线性规划，其值是最优解的下界；把所有{" "}
              <M>x</M>
              <sub>v</sub> ≥ 1/2 的顶点取整为 1，得到的覆盖至多是该值的两倍，即
              2-近似。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "From Farkas to duality, and on to min-cut"
            : "从 Farkas 引理到对偶，再到最小割"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en ? "Weak duality: multiply and add." : "弱对偶：乘一乘，加一加。"
          }
          open
        >
          <p>
            {en
              ? "Let x, y be feasible. Since x ≥ 0 and A^T y ≥ c, we get c^T x ≤ (A^T y)^T x = y^T (Ax). Since y ≥ 0 and Ax ≤ b, we get y^T (Ax) ≤ y^T b. This is the chain in the theorem. In particular, if x and y reach the same value, both are optimal, and every inequality in the chain is an equality, which is complementary slackness."
              : "设 x、y 可行。由 x ≥ 0 与 Aᵀy ≥ c 得 cᵀx ≤ (Aᵀy)ᵀx = yᵀ(Ax)；由 y ≥ 0 与 Ax ≤ b 得 yᵀ(Ax) ≤ yᵀb。这就是定理中的不等式链。特别地，若 x 与 y 的值相等，则两者都最优，且链中每个不等号都取等号，这正是互补松弛。"}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Farkas' lemma: an infeasible system has a certificate."
              : "Farkas 引理：无解的不等式组有证书。"
          }
        >
          <p>
            {en
              ? "Farkas' lemma (inequality form): the system Mx ≤ q, x ≥ 0 has no solution if and only if there is w ≥ 0 with M^T w ≥ 0 and q^T w < 0. One direction is the multiply-and-add argument of step 1. For the other, the set {Mx + s : x, s ≥ 0} is a closed convex cone; if q is outside it, a separating hyperplane gives w. We take the lemma as known."
              : "Farkas 引理（不等式形式）：方程组 Mx ≤ q、x ≥ 0 无解，当且仅当存在 w ≥ 0，使 Mᵀw ≥ 0 且 qᵀw < 0。一个方向就是第一步“乘一乘，加一加”；另一个方向用分离超平面：集合 {Mx + s : x, s ≥ 0} 是闭凸锥，若 q 不在其中，分离超平面给出 w。这里把引理当作已知。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Strong duality: apply Farkas to “objective at least z* + ε”."
              : "强对偶：对“目标至少为 z* + ε”用 Farkas。"
          }
        >
          <p>
            {en
              ? "Assume (P) and (D) are feasible. By weak duality (P) is bounded, so it has an optimum z* (a bounded linear program attains its optimum). For any ε > 0 the system Ax ≤ b, −c^T x ≤ −(z* + ε), x ≥ 0 has no solution. Farkas gives y ≥ 0 and λ ≥ 0 with"
              : "设 (P) 与 (D) 都可行。由弱对偶 (P) 有上界，故有最优值 z*（有界的线性规划能取到最优值）。对任意 ε > 0，方程组 Ax ≤ b、−cᵀx ≤ −(z* + ε)、x ≥ 0 无解。由 Farkas 引理，存在 y ≥ 0 与 λ ≥ 0，使"}
          </p>
          <MathFormula
            value={String.raw`A^{\top}y \ge \lambda c, \qquad b^{\top}y < \lambda\,(z^{*} + \varepsilon).`}
          />
          <p>
            {en
              ? "If λ = 0 then A^T y ≥ 0 and b^T y < 0, and Farkas applied to the feasible system Ax ≤ b, x ≥ 0 forbids this. So λ > 0, and y/λ is feasible for (D) with value below z* + ε. Letting ε → 0 and using weak duality, the infimum of (D) equals z*; as (D) is bounded below it attains this infimum."
              : "若 λ = 0，则 Aᵀy ≥ 0 且 bᵀy < 0，而对可行的方程组 Ax ≤ b、x ≥ 0 用 Farkas 引理，这不可能。所以 λ > 0，y/λ 是 (D) 的可行解，值小于 z* + ε。令 ε → 0，再由弱对偶知 (D) 的下确界等于 z*；(D) 有下界，故能取到这个下确界。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Special case: the dual of max-flow is a fractional cut."
              : "特例：最大流的对偶是分数割。"
          }
        >
          <p>
            {en
              ? "Write max-flow over s–t paths: maximise Σ_P f_P subject to Σ_{P∋e} f_P ≤ c_e for every edge e and f ≥ 0. Its dual is"
              : "把最大流写成路径形式：最大化 Σ_P f_P，约束为每条边 e 满足 Σ_{P∋e} f_P ≤ c_e，且 f ≥ 0。其对偶是"}
          </p>
          <MathFormula
            value={String.raw`\min \sum_{e} c_e\,y_e \quad \text{s.t.} \quad \sum_{e \in P} y_e \ge 1 \ \text{ for every } s\text{-}t \text{ path } P,\quad y \ge 0.`}
          />
          <p>
            {en
              ? "An integral 0/1 solution y is exactly an s–t cut. The dual has fractional solutions too, but they cost no less than the best cut, as the next step shows. So duality gives max-flow = (fractional cut), and the rounding gives max-flow = min-cut."
              : "整数的 0/1 解 y 恰好是一个 s–t 割。对偶还有分数解，但下一步将说明它们的代价不低于最小割。于是对偶性给出 最大流 = 分数割，再经取整得到 最大流 = 最小割。"}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "Rounding: a random threshold turns lengths into a cut."
              : "取整：随机阈值把长度变成割。"
          }
        >
          <p>
            {en
              ? "Treat y as edge lengths, and let d(v) be the shortest distance from s to v, so d(s) = 0 and d(t) ≥ 1. For θ uniform in [0, 1) let S be the set of vertices with d(v) ≤ θ. Then s ∈ S, t ∉ S, so S defines an s–t cut. A directed edge (u, v) leaves S only if d(u) ≤ θ < d(v); since d(v) ≤ d(u) + y_uv, this interval has length at most y_uv. Hence"
              : "把 y 看作边长，令 d(v) 为 s 到 v 的最短距离，于是 d(s) = 0，d(t) ≥ 1。取 θ 在 [0, 1) 上均匀分布，令 S 为满足 d(v) ≤ θ 的顶点集。则 s ∈ S、t ∉ S，S 定义一个 s–t 割。有向边 (u, v) 仅当 d(u) ≤ θ < d(v) 时才离开 S；由 d(v) ≤ d(u) + y_uv，这个区间的长度至多为 y_uv。因此"}
          </p>
          <MathFormula
            value={String.raw`\mathbb{E}\,\bigl[c(\delta^{+}(S))\bigr] \;=\; \sum_{(u,v)} c_{uv}\Pr[\,d(u) \le \theta < d(v)\,] \;\le\; \sum_{(u,v)} c_{uv}\,y_{uv}.`}
          />
          <p>
            {en
              ? "Some threshold therefore gives an s–t cut of capacity at most the dual value, which equals the maximum flow by strong duality. Every cut is at least the flow value, so min-cut = max-flow."
              : "所以存在某个阈值，使所得 s–t 割的容量不超过对偶值，而由强对偶它等于最大流值。又每个割的容量都不小于流值，故最小割 = 最大流。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "Is there a strongly polynomial algorithm for linear programming, one whose number of arithmetic operations depends only on the number of variables and constraints? Tardos (1986) gave an algorithm whose running time is polynomial in the size of A alone, independent of b and c; the general case is Smale's 9th problem."
            : "线性规划有没有强多项式算法，即算术运算次数只取决于变量与约束个数？Tardos（1986）给出的算法，运行时间只是 A 的规模的多项式，与 b、c 无关；一般情形即 Smale 的第九问题。"}
        </li>
        <li>
          {en
            ? "Polynomial Hirsch conjecture: how large can the diameter of a polytope with n facets in dimension d be? Santos (2012) disproved the original bound n − d; the best known upper bound is quasi-polynomial, n^{O(log d)} (Kalai–Kleitman 1992), and a polynomial bound is open."
            : "多项式 Hirsch 猜想：d 维、n 个面的多面体，其图的直径最大能有多大？Santos（2012）推翻了最初的 n − d 界；目前最好的上界是拟多项式的 n^{O(log d)}（Kalai–Kleitman 1992），多项式上界尚未解决。"}
        </li>
        <li>
          {en
            ? "Is there a pivot rule for the simplex method with polynomially many steps in the worst case? Randomised rules with subexponential upper bounds are known (Kalai 1992; Matoušek–Sharir–Welzl 1996), but no polynomial rule, and none is ruled out."
            : "单纯形法有没有最坏情形下多项式步的枢轴规则？带随机性的规则已有次指数上界（Kalai 1992；Matoušek–Sharir–Welzl 1996），但还没有多项式规则，也没有证明不存在。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
