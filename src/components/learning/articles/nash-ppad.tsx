"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data: a 2×2 game and a tiny End-of-Line instance ───────────

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const frac = (n: number, d: number) => {
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  return `${n / g}/${d / g}`;
};

/** Battle of the sexes: A is the row player's payoff, B the column player's. Rows: Top/Bottom; columns: Left/Right. */
const A = [
  [2, 0],
  [0, 1],
];
const B = [
  [1, 0],
  [0, 2],
];

// Row plays Top with probability p, making the column player indifferent.
const pNum = B[1][1] - B[1][0];
const pDen = B[0][0] - B[1][0] - B[0][1] + B[1][1];
// Column plays Left with probability q, making the row player indifferent.
const qNum = A[1][1] - A[0][1];
const qDen = A[0][0] - A[0][1] - A[1][0] + A[1][1];
const P = pNum / pDen;
const Q = qNum / qDen;
const rowPayoff = Q * A[0][0] + (1 - Q) * A[0][1];
const colPayoff = P * B[0][0] + (1 - P) * B[1][0];
const pureNash: [number, number][] = [];
for (let i = 0; i < 2; i++)
  for (let j = 0; j < 2; j++)
    if (A[i][j] >= A[1 - i][j] && B[i][j] >= B[i][1 - j]) pureNash.push([i, j]);

// Best-response diagram geometry (x axis: p = Pr[Top], y axis: q = Pr[Left]).
const X0 = 70,
  X1 = 470,
  Y0 = 250,
  Y1 = 40;
const px = (p: number) => X0 + (X1 - X0) * p;
const py = (q: number) => Y0 - (Y0 - Y1) * q;

function BestResponses({ en }: { en: boolean }) {
  const rowBR = `M${px(0)},${py(0)} L${px(0)},${py(Q)} L${px(1)},${py(Q)} L${px(1)},${py(1)}`;
  const colBR = `M${px(0)},${py(0)} L${px(P)},${py(0)} L${px(P)},${py(1)} L${px(1)},${py(1)}`;
  const crossings: [number, number][] = [
    [0, 0],
    [P, Q],
    [1, 1],
  ];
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
          ? "Best-response correspondences of battle of the sexes"
          : "性别之战的最优反应对应"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1} stroke="var(--r-line)" />
      {[
        [0, "0"],
        [P, frac(pNum, pDen)],
        [1, "1"],
      ].map(([t, label]) => (
        <text
          key={`x${label}`}
          x={px(t as number)}
          y={Y0 + 22}
          fontSize={14}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {label}
        </text>
      ))}
      {[
        [0, "0"],
        [Q, frac(qNum, qDen)],
        [1, "1"],
      ].map(([t, label]) => (
        <text
          key={`y${label}`}
          x={X0 - 10}
          y={py(t as number) + 5}
          fontSize={14}
          textAnchor="end"
          fill="var(--r-muted)"
        >
          {label}
        </text>
      ))}
      <text
        x={X1 + 10}
        y={Y0 + 5}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        p
      </text>
      <text
        x={X0 + 10}
        y={Y1 - 14}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        q
      </text>
      <path d={rowBR} fill="none" stroke="var(--r-text)" strokeWidth={2} />
      <path
        d={colBR}
        fill="none"
        stroke="var(--r-muted)"
        strokeWidth={2}
        strokeDasharray="7 5"
      />
      <text x={X0 + 14} y={py(Q) - 9} fontSize={14} fill="var(--r-text)">
        {en ? "row's best reply" : "行玩家的最优反应"}
      </text>
      <text x={px(0.27)} y={Y0 - 9} fontSize={14} fill="var(--r-muted)">
        {en ? "column's best reply" : "列玩家的最优反应"}
      </text>
      {crossings.map(([p, q]) => (
        <circle
          key={`${p}-${q}`}
          cx={px(p)}
          cy={py(q)}
          r={5}
          fill="var(--r-gold)"
        />
      ))}
      <text x={px(P) + 12} y={py(Q) + 24} fontSize={14} fill="var(--r-gold)">
        {`(${frac(pNum, pDen)}, ${frac(qNum, qDen)})`}
      </text>
    </svg>
  );
}

// A toy End-of-Line instance on 3-bit vertex names.
const EOL_BITS = 3;
const succ = new Map<number, number>([
  [0, 3],
  [3, 5],
  [5, 6],
  [1, 2],
  [2, 4],
  [4, 1],
]);
/** Walk from the source 000 along S until no successor is left. */
const walk: number[] = [0];
while (succ.has(walk[walk.length - 1]))
  walk.push(succ.get(walk[walk.length - 1])!);
const walkSet = new Set(walk);
const eolEnd = walk[walk.length - 1];
const vname = (v: number) => v.toString(2).padStart(EOL_BITS, "0");
const eolPos: Record<number, [number, number]> = {
  0: [70, 60],
  3: [200, 60],
  5: [330, 60],
  6: [460, 60],
  1: [100, 230],
  2: [220, 230],
  4: [160, 145],
  7: [400, 190],
};
const NODE_R = 17;

function Arrow({
  from,
  to,
  hot,
}: {
  from: [number, number];
  to: [number, number];
  hot: boolean;
}) {
  const dx = to[0] - from[0],
    dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  const ux = dx / len,
    uy = dy / len;
  const sx = from[0] + ux * NODE_R,
    sy = from[1] + uy * NODE_R;
  const ex = to[0] - ux * NODE_R,
    ey = to[1] - uy * NODE_R;
  const bx = ex - ux * 10,
    by = ey - uy * 10;
  const col = hot ? "var(--r-gold)" : "var(--r-muted)";
  return (
    <g>
      <line
        x1={sx}
        y1={sy}
        x2={bx}
        y2={by}
        stroke={col}
        strokeWidth={hot ? 2 : 1.2}
      />
      <polygon
        points={`${ex},${ey} ${bx - uy * 4.5},${by + ux * 4.5} ${bx + uy * 4.5},${by - ux * 4.5}`}
        fill={col}
      />
    </g>
  );
}

function EndOfLine({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 520 275"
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
          ? "A toy End-of-Line graph with one path, one cycle and one isolated vertex"
          : "一个玩具 End-of-Line 图：一条路径、一个圈和一个孤立点"}
      </title>
      {[...succ].map(([u, v]) => (
        <Arrow
          key={`${u}-${v}`}
          from={eolPos[u]}
          to={eolPos[v]}
          hot={walkSet.has(u) && walkSet.has(v)}
        />
      ))}
      {Object.entries(eolPos).map(([k, [x, y]]) => {
        const v = Number(k);
        const hot = walkSet.has(v);
        return (
          <g key={k}>
            <circle
              cx={x}
              cy={y}
              r={NODE_R}
              fill="none"
              stroke={hot ? "var(--r-gold)" : "var(--r-line)"}
              strokeWidth={hot ? 2 : 1}
            />
            <text
              x={x}
              y={y + 4.5}
              fontSize={13}
              textAnchor="middle"
              fill={hot ? "var(--r-gold)" : "var(--r-text)"}
            >
              {vname(v)}
            </text>
          </g>
        );
      })}
      <text
        x={eolPos[0][0]}
        y={eolPos[0][1] + 38}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-muted)"
      >
        {en ? "given source" : "给定的源"}
      </text>
      <text
        x={eolPos[eolEnd][0]}
        y={eolPos[eolEnd][1] + 38}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-gold)"
      >
        {en ? "sink: a solution" : "汇：一个解"}
      </text>
      <text
        x={eolPos[4][0] - 70}
        y={eolPos[4][1] + 4}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-muted)"
      >
        {en ? "cycle" : "圈"}
      </text>
      <text
        x={eolPos[7][0]}
        y={eolPos[7][1] + 38}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-muted)"
      >
        {en ? "isolated" : "孤立点"}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: [
    "经典问题 · 算法博弈论与复杂性",
    "Classic problem · Algorithmic game theory & complexity",
  ],
  meta: [
    "约 25 分钟 · 前置：线性规划、NP 与归约、Brouwer 不动点定理的陈述",
    "About 25 min · Needs: linear programming, NP and reductions, the statement of Brouwer's fixed-point theorem",
  ],
  neighbours: ["linear-programming", "p-vs-np", "sat-completeness", "many-one"],
  history: [
    [
      "1928",
      "von Neumann 证明零和博弈的极小极大定理，两人零和博弈的均衡由此成为线性规划问题。",
      "Von Neumann proves the minimax theorem for zero-sum games; equilibria of two-player zero-sum games later become a linear program.",
    ],
    [
      "1950",
      "Nash 用不动点定理证明任何有限博弈都有混合策略均衡（PNAS 1950；1951 年 Annals 发表完整版）。",
      "Nash proves with a fixed-point theorem that every finite game has an equilibrium in mixed strategies (PNAS 1950; full version in the Annals, 1951).",
    ],
    [
      "1964",
      "Lemke 与 Howson 给出两人博弈的路径跟踪算法，同时给出一个构造性的存在性证明。",
      "Lemke and Howson give a path-following algorithm for two-player games, which is also a constructive proof of existence.",
    ],
    [
      "1991",
      "Megiddo 与 Papadimitriou 提出全函数搜索问题类 TFNP，并指出 TFNP 中的问题除非 NP = coNP 不可能是 NP 难的。",
      "Megiddo and Papadimitriou introduce the class TFNP of total search problems and observe that none of them can be NP-hard unless NP = coNP.",
    ],
    [
      "1994",
      "Papadimitriou 定义 PPAD 等类，把“靠奇偶论证保证存在”的搜索问题分门别类，并指出 Nash 与 Brouwer 型问题在其中（会议版 1990）。",
      "Papadimitriou defines PPAD and related classes, sorting search problems whose existence rests on parity arguments, and places Nash and Brouwer-type problems in them (conference version 1990).",
    ],
    [
      "2006",
      "Daskalakis、Goldberg 与 Papadimitriou 证明四人博弈的纳什均衡是 PPAD 完全的；随后三人情形（Daskalakis–Papadimitriou；Chen–Deng）与两人情形（Chen–Deng）相继完成。",
      "Daskalakis, Goldberg and Papadimitriou prove four-player Nash PPAD-complete; the three-player case (Daskalakis–Papadimitriou; Chen–Deng) and then the two-player case (Chen–Deng) follow.",
    ],
    [
      "2016",
      "Rubinstein 证明：在“PPAD 版指数时间假设”下，常数精度的两人近似纳什均衡本质上需要拟多项式时间，与 Lipton–Markakis–Mehta 的算法相匹配。",
      "Rubinstein proves that, under an exponential-time hypothesis for PPAD, constant-precision approximate two-player equilibria essentially require quasi-polynomial time, matching the Lipton–Markakis–Mehta algorithm.",
    ],
  ],
  papers: [
    ["1951", "J. Nash. Non-cooperative games. Annals of Mathematics 54(2)."],
    [
      "1964",
      "C. E. Lemke, J. T. Howson Jr. Equilibrium points of bimatrix games. Journal of the Society for Industrial and Applied Mathematics 12(2).",
    ],
    [
      "1994",
      "C. H. Papadimitriou. On the complexity of the parity argument and other inefficient proofs of existence. Journal of Computer and System Sciences 48(3).",
    ],
    [
      "2009",
      "C. Daskalakis, P. W. Goldberg, C. H. Papadimitriou. The complexity of computing a Nash equilibrium. SIAM Journal on Computing 39(1).",
    ],
    [
      "2009",
      "X. Chen, X. Deng, S.-H. Teng. Settling the complexity of computing two-player Nash equilibria. Journal of the ACM 56(3).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Nash proved that every finite game has an equilibrium, but his proof
        points at a fixed point without saying how to reach it. How hard is it
        to find one?
      </>
    ) : (
      <>
        Nash
        证明了每个有限博弈都有均衡，但他的证明只是指出有个不动点，没说怎样走到它。找到一个均衡有多难？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en ? "A problem whose answer is always yes" : "答案永远是“有”的问题"}
        </h2>
        <p>
          {en ? (
            <>
              In matching pennies each player hides a coin, and the row player
              wins if the two faces match. Whatever pure choice the players
              make, one of them wants to switch, so there is no pure
              equilibrium. If both flip a fair coin, neither can gain by
              changing the odds: that is a <b>Nash equilibrium</b>, a profile of
              (possibly randomised) strategies in which nobody can profit from a
              unilateral change. Nash&apos;s theorem says such a resting point
              exists in every finite game.
            </>
          ) : (
            <>
              猜硬币游戏里，双方各藏一枚硬币，正反面一致则行玩家赢。无论双方选哪种纯策略，总有一方想改，所以没有纯策略均衡。若双方都抛公平硬币，谁改变概率都占不到便宜：这就是
              <b>纳什均衡</b>
              ，一组（可能是随机化的）策略，没有人能靠单方面改变获利。Nash
              定理说：每个有限博弈都有这样的静止点。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              This makes the problem unlike SAT. A formula may have no
              satisfying assignment, so for NP the hard question is whether a
              solution exists at all. A game always has an equilibrium, so the
              only difficulty is <i>finding</i> one. Problems whose solutions
              are guaranteed are called <b>total</b>, and a short argument shows
              that a total problem cannot be NP-complete unless NP = coNP. Yet
              nobody has an efficient algorithm. Something subtler than NP is
              going on.
            </>
          ) : (
            <>
              这使它与 SAT 截然不同。公式可能没有满足赋值，所以对 NP
              问题来说，难的是解到底存不存在。博弈却永远有均衡，难点只在于
              <i>找到</i>
              。解有保证的问题叫<b>全问题</b>，一个简短的论证表明：除非 NP =
              coNP，全问题不可能是 NP
              完全的。可是谁也没有高效算法。这里发生的事比 NP 更微妙。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The subtlety is the <b>path-following argument</b> behind
              existence. Picture a graph in which every vertex has at most one
              incoming and one outgoing edge, so it is a union of paths and
              cycles. If you stand at a known starting end of a path, you can
              walk along it, and the walk must stop at another end. The end is
              guaranteed, yet the path may be exponentially long and you can see
              only one step at a time. PPAD is the class of search problems
              whose existence proof is of this kind, and finding a Nash
              equilibrium is its flagship complete problem.
            </>
          ) : (
            <>
              微妙之处在于存在性背后的<b>路径跟踪论证</b>
              。设想一张图，每个顶点至多一条入边、一条出边，于是它是若干路径与圈的并。你站在某条路径已知的起点，就可以顺着走下去，走到头必然停在另一个端点。终点有保证，可路径可能长达指数级，而且你每次只能看见一步。PPAD
              就是存在性证明属于这一类的搜索问题的类，求纳什均衡是它的旗舰完全问题。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "An equilibrium by hand, and a path by hand"
            : "手算一个均衡，手走一条路径"}
        </h2>
        <p>
          {en ? (
            <>
              Battle of the sexes: the row and column players pick (Top, Left)
              with payoffs (2, 1), (Bottom, Right) with payoffs (1, 2), and get
              (0, 0) for any mismatch. There are {pureNash.length} pure
              equilibria, namely (Top, Left) and (Bottom, Right). For a mixed
              one, each player must make the other indifferent. If the row
              player plays Top with probability <M>p</M>, the column player gets{" "}
              <M>p</M> from Left and 2(1 − <M>p</M>) from Right, which are equal
              at <M>p</M> = {frac(pNum, pDen)}. Symmetrically the column player
              plays Left with probability <M>q</M> = {frac(qNum, qDen)}. Each
              player then earns {rowPayoff.toFixed(3)} and{" "}
              {colPayoff.toFixed(3)}, less than in either pure equilibrium, but
              no one can improve alone.
            </>
          ) : (
            <>
              性别之战：行、列玩家选 (上, 左) 时收益为 (2, 1)，选 (下, 右)
              时收益为 (1, 2)，不一致则都是 (0, 0)。纯策略均衡有{" "}
              {pureNash.length} 个，即 (上, 左) 与 (下,
              右)。要找混合均衡，每个玩家都要让对方无差异。设行玩家以概率{" "}
              <M>p</M> 选上，则列玩家选左得 <M>p</M>、选右得 2(1 − <M>p</M>
              )，二者在 <M>p</M> = {frac(pNum, pDen)}{" "}
              时相等。对称地，列玩家以概率 <M>q</M> = {frac(qNum, qDen)}{" "}
              选左。此时双方的期望收益是 {rowPayoff.toFixed(3)} 与{" "}
              {colPayoff.toFixed(3)}
              ，比任一纯均衡都低，但没人能单独改善。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Figure 1 shows why these three are exactly the equilibria. Each
              player&apos;s best reply is a correspondence; an equilibrium is a
              point lying on both, a fixed point of the combined best-reply map.
              This is the form to which Brouwer&apos;s theorem applies, and the
              reason finding an equilibrium looks like finding a fixed point.
            </>
          ) : (
            <>
              图 1
              说明了为何恰是这三个点。每个玩家的最优反应是一个对应；均衡就是同时落在两条曲线上的点，即合并后的最优反应映射的不动点。Brouwer
              定理正是作用于这种形式，这也是求均衡看起来像求不动点的原因。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Best replies in battle of the sexes. The row player plays Top with probability p, the column player Left with probability q. Solid: the row player's best reply (p as a function of q); dashed: the column player's. The ${pureNash.length + 1} gold points where they meet are the equilibria; the one inside the square is the mixed equilibrium (${frac(pNum, pDen)}, ${frac(qNum, qDen)}).`
              : `性别之战的最优反应。行玩家以概率 p 选上，列玩家以概率 q 选左。实线：行玩家的最优反应（p 作为 q 的函数）；虚线：列玩家的最优反应。两线相交的 ${pureNash.length + 1} 个金色点就是均衡，位于方块内部的是混合均衡 (${frac(pNum, pDen)}, ${frac(qNum, qDen)})。`
          }
        >
          <BestResponses en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              Now the path-following picture, in miniature. In the{" "}
              <b>End-of-Line</b> problem the graph has 2<sup>{EOL_BITS}</sup> ={" "}
              {1 << EOL_BITS} vertices named by {EOL_BITS}-bit strings, and two
              circuits tell us each vertex&apos;s successor and predecessor. We
              are promised that 000 has a successor but no predecessor, and must
              output any <i>other</i> vertex that has exactly one of the two.
              Starting at 000 and applying the successor circuit we visit{" "}
              {walk.map(vname).join(" → ")} after {walk.length - 1} steps and
              stop at {vname(eolEnd)}, which has no successor: a solution. The
              cycle 001 → 010 → 100 and the isolated vertex 111 are never
              reached and never needed. With <M>n</M> = 128 the same walk could
              take 2<sup>128</sup> steps.
            </>
          ) : (
            <>
              再看看路径跟踪的缩影。<b>End-of-Line</b> 问题里，图有 2
              <sup>{EOL_BITS}</sup> = {1 << EOL_BITS} 个顶点，以 {EOL_BITS}{" "}
              位串命名，两个电路分别给出每个顶点的后继与前驱。题目保证 000
              有后继而没有前驱，要求输出<i>另一个</i>
              恰有后继或前驱之一的顶点。从 000 出发反复用后继电路，我们依次经过{" "}
              {walk.map(vname).join(" → ")}，走了 {walk.length - 1}{" "}
              步，停在没有后继的 {vname(eolEnd)}
              ：这就是一个解。圈 001 → 010 → 100 和孤立点 111
              从来碰不到，也用不着。当 <M>n</M> = 128 时，同样的行走可能要走 2
              <sup>128</sup> 步。
            </>
          )}
        </p>
        <Figure
          n={2}
          caption={
            en
              ? `A toy End-of-Line instance on ${EOL_BITS}-bit names; an arrow u → v means S(u) = v and P(v) = u. Following the successor circuit from the given source (gold) reaches the sink. Real instances are given by circuits on n bits and have 2^n vertices, so the walk cannot be afforded.`
              : `${EOL_BITS} 位顶点名上的玩具 End-of-Line 实例；箭头 u → v 表示 S(u) = v 且 P(v) = u。从给定的源（金色）出发沿后继电路走，就到达汇。真实实例由 n 位电路给出，有 2^n 个顶点，走不起这条路。`
          }
        >
          <EndOfLine en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Equilibria, End-of-Line and PPAD-completeness"
            : "均衡、End-of-Line 与 PPAD 完全性"}
        </h2>
        <p>
          {en ? (
            <>
              A <b>bimatrix game</b> is a pair of <M>m</M> × <M>n</M> payoff
              matrices (<M>A</M>, <M>B</M>) for the row and column player. A
              mixed strategy is a probability vector, <M>x</M> ∈ Δ
              <sub>
                <M>m</M>
              </sub>{" "}
              for the row player and <M>y</M> ∈ Δ
              <sub>
                <M>n</M>
              </sub>{" "}
              for the column player. A pair (<M>x</M>, <M>y</M>) is a{" "}
              <b>Nash equilibrium</b> if neither side gains by deviating:
            </>
          ) : (
            <>
              <b>双矩阵博弈</b>是一对 <M>m</M> × <M>n</M> 的收益矩阵 (<M>A</M>,{" "}
              <M>B</M>)，分别属于行、列玩家。混合策略是概率向量：行玩家的{" "}
              <M>x</M> ∈ Δ
              <sub>
                <M>m</M>
              </sub>
              ，列玩家的 <M>y</M> ∈ Δ
              <sub>
                <M>n</M>
              </sub>
              。若双方都无法靠偏离获利，(<M>x</M>, <M>y</M>) 就是<b>纳什均衡</b>
              ：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`x^{\top}Ay\ \ge\ x'^{\top}Ay\quad\text{for all }x'\in\Delta_m,`}
        />
        <MathFormula
          value={String.raw`x^{\top}By\ \ge\ x^{\top}By'\quad\text{for all }y'\in\Delta_n.`}
        />
        <p>
          {en ? (
            <>
              Because payoffs are linear in a player&apos;s own strategy, it is
              enough to check pure deviations, which gives the support condition
            </>
          ) : (
            <>
              收益对玩家自己的策略是线性的，所以只需检查纯策略的偏离，这给出支撑条件
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`x_i>0\ \Longrightarrow\ (Ay)_i=\max_{k}\,(Ay)_k,`}
        />
        <p>
          {en ? (
            <>
              and the same for <M>y</M> with <M>x</M>
              <sup>⊤</sup>
              <M>B</M>. Guessing the supports leaves a linear system, so for two
              players an equilibrium can always be taken rational and of
              polynomial bit length.
            </>
          ) : (
            <>
              对 <M>y</M> 同理，用 <M>x</M>
              <sup>⊤</sup>
              <M>B</M>
              。猜出支撑后只剩一个线性方程组，所以两人博弈的均衡总可以取成有理数，位数是多项式的。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={en ? "Theorem · Nash (1950)" : "定理 · Nash（1950）"}
        >
          <p>
            {en
              ? "Every finite game, with any number of players, has a Nash equilibrium in mixed strategies."
              : "任意人数的有限博弈都存在混合策略纳什均衡。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              The complexity side needs a notion of search problem. A relation{" "}
              <M>R</M>(<M>x</M>, <M>y</M>), decidable in polynomial time with{" "}
              <M>y</M> of polynomial length, is <b>total</b> if every <M>x</M>{" "}
              has some solution <M>y</M>; the class of such search problems is{" "}
              <b>TFNP</b>. The prototype of PPAD is:
            </>
          ) : (
            <>
              复杂性一侧需要搜索问题的概念。关系 <M>R</M>(<M>x</M>, <M>y</M>)
              若可在多项式时间内判定，且 <M>y</M> 长度为多项式，并且每个{" "}
              <M>x</M> 都有解 <M>y</M>，就称它是<b>全</b>的；这类搜索问题构成{" "}
              <b>TFNP</b>。PPAD 的原型问题是：
            </>
          )}
        </p>
        <Box
          kind="lemma"
          title={
            en
              ? "Definition · End-of-Line and PPAD"
              : "定义 · End-of-Line 与 PPAD"
          }
        >
          <p>
            {en
              ? "Input: Boolean circuits S and P on n bits, with S(0ⁿ) ≠ 0ⁿ and P(0ⁿ) = 0ⁿ. Define a directed graph on {0,1}ⁿ whose edges are"
              : "输入：n 位上的布尔电路 S 与 P，满足 S(0ⁿ) ≠ 0ⁿ 且 P(0ⁿ) = 0ⁿ。在 {0,1}ⁿ 上定义有向图，边为"}
          </p>
          <MathFormula
            value={String.raw`u\to v\iff u\neq v,\ S(u)=v,\ P(v)=u.`}
          />
          <p>
            {en
              ? "Every vertex has in-degree and out-degree at most one, and 0ⁿ has out-degree one and in-degree zero. Output: a vertex other than 0ⁿ whose in-degree plus out-degree equals one. A solution always exists, since a graph of paths and cycles has an even number of path ends. PPAD is the class of search problems that reduce to End-of-Line in polynomial time."
              : "每个顶点的入度、出度都至多为一，而 0ⁿ 出度为一、入度为零。输出：除 0ⁿ 外入度与出度之和等于一的顶点。解一定存在，因为由路径与圈构成的图，其路径端点数是偶数。PPAD 是能在多项式时间内归约到 End-of-Line 的搜索问题的类。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Nash is PPAD-complete (2006)"
              : "定理 · 纳什均衡是 PPAD 完全的（2006）"
          }
        >
          <p>
            {en
              ? "Finding a Nash equilibrium of a two-player game with rational payoffs is PPAD-complete (Chen–Deng 2006; Chen–Deng–Teng 2009). For three players and four players the corresponding statements, for equilibria computed to inverse-exponential precision, are due to Daskalakis–Papadimitriou, Chen–Deng and Daskalakis–Goldberg–Papadimitriou."
              : "求有理收益的两人博弈的一个纳什均衡是 PPAD 完全的（Chen–Deng 2006；Chen–Deng–Teng 2009）。三人与四人博弈的对应结论（均衡计算到逆指数精度）分别由 Daskalakis–Papadimitriou、Chen–Deng 与 Daskalakis–Goldberg–Papadimitriou 得到。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              Consequences: a polynomial-time algorithm for Nash would put all
              of PPAD in P, and Nash cannot be NP-hard unless NP = coNP (step 3
              below). Two special cases are easy: in a zero-sum game (<M>B</M> =
              −<M>A</M>) equilibria are the solutions of a linear program, so
              they are found in polynomial time. And the Lemke–Howson algorithm
              always terminates, but it needs exponentially many steps on some
              games (Savani–von Stengel 2006). With three or more players
              equilibria may be irrational; one then asks for approximate ones,
              and the exact problem is complete for a larger class, FIXP
              (Etessami–Yannakakis).
            </>
          ) : (
            <>
              推论：若 Nash 有多项式时间算法，整个 PPAD 都落在 P 里；而除非 NP =
              coNP，Nash 不可能是 NP
              难的（见下面第三步）。有两个特例是容易的：零和博弈（<M>B</M> = −
              <M>A</M>
              ）的均衡是线性规划的解，因此可在多项式时间内求出。Lemke–Howson
              算法总会终止，但在某些博弈上需要指数步（Savani–von Stengel
              2006）。三人及以上时均衡可能是无理数，这时只问近似均衡，而精确问题对一个更大的类
              FIXP 完全（Etessami–Yannakakis）。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why the equilibrium exists, and why the problem sits where it does"
            : "均衡为何存在，这个问题又为何落在这里"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Existence: a continuous map whose fixed points are equilibria."
              : "存在性：一个连续映射，它的不动点就是均衡。"
          }
          open
        >
          <p>
            {en
              ? "Given (x, y), let the row player's gain from pure strategy i be"
              : "给定 (x, y)，设行玩家改用纯策略 i 的增益为"}
          </p>
          <MathFormula
            value={String.raw`g_i(x,y)=\max\{0,\ (Ay)_i-x^{\top}Ay\},`}
          />
          <p>
            {en
              ? "and define the new strategy by shifting weight towards profitable pure strategies:"
              : "并通过把权重推向有利可图的纯策略来定义新策略："}
          </p>
          <MathFormula
            value={String.raw`x'_i=\frac{x_i+g_i(x,y)}{1+\sum_k g_k(x,y)}.`}
          />
          <p>
            {en ? (
              <>
                Define <M>y</M>′ in the same way with the column player&apos;s
                gains. The map (<M>x</M>, <M>y</M>) ↦ (<M>x</M>′, <M>y</M>′) is
                continuous from the compact convex set Δ
                <sub>
                  <M>m</M>
                </sub>{" "}
                × Δ
                <sub>
                  <M>n</M>
                </sub>{" "}
                to itself, so Brouwer&apos;s theorem gives a fixed point. At a
                fixed point, <M>x</M>
                <sub>
                  <M>i</M>
                </sub>
                Σ
                <sub>
                  <M>k</M>
                </sub>{" "}
                <M>g</M>
                <sub>
                  <M>k</M>
                </sub>{" "}
                = <M>g</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                for all <M>i</M>. If some gain were positive, then <M>g</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                &gt; 0 exactly when <M>x</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                &gt; 0. But <M>x</M>
                <sup>⊤</sup>
                <M>Ay</M> is the <M>x</M>-weighted average of the (<M>Ay</M>)
                <sub>
                  <M>i</M>
                </sub>
                , so some <M>i</M> with <M>x</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                &gt; 0 has (<M>Ay</M>)
                <sub>
                  <M>i</M>
                </sub>{" "}
                ≤ <M>x</M>
                <sup>⊤</sup>
                <M>Ay</M>, i.e. <M>g</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                = 0, a contradiction. So all gains vanish, no pure deviation
                helps, and by linearity no deviation helps: an equilibrium. The
                same argument works for any number of players.
              </>
            ) : (
              <>
                用列玩家的增益同样定义 <M>y</M>′。映射 (<M>x</M>, <M>y</M>) ↦ (
                <M>x</M>′, <M>y</M>′) 是紧凸集 Δ
                <sub>
                  <M>m</M>
                </sub>{" "}
                × Δ
                <sub>
                  <M>n</M>
                </sub>{" "}
                到自身的连续映射，由 Brouwer 定理有不动点。在不动点处，对所有{" "}
                <M>i</M> 有 <M>x</M>
                <sub>
                  <M>i</M>
                </sub>
                Σ
                <sub>
                  <M>k</M>
                </sub>{" "}
                <M>g</M>
                <sub>
                  <M>k</M>
                </sub>{" "}
                = <M>g</M>
                <sub>
                  <M>i</M>
                </sub>
                。若有某个增益为正，则 <M>g</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                &gt; 0 当且仅当 <M>x</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                &gt; 0。但 <M>x</M>
                <sup>⊤</sup>
                <M>Ay</M> 是 (<M>Ay</M>)
                <sub>
                  <M>i</M>
                </sub>{" "}
                按 <M>x</M> 加权的平均，所以必有某个 <M>x</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                &gt; 0 的 <M>i</M> 满足 (<M>Ay</M>)
                <sub>
                  <M>i</M>
                </sub>{" "}
                ≤ <M>x</M>
                <sup>⊤</sup>
                <M>Ay</M>，即 <M>g</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                =
                0，矛盾。因此所有增益为零，没有纯策略偏离有利可图，由线性性任何偏离都无利可图：这是均衡。同样的论证适用于任意人数。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Sketch: the problem is in PPAD, because existence is a path-following argument."
              : "（概要）问题属于 PPAD，因为存在性是一个路径跟踪论证。"
          }
        >
          <p>
            {en ? (
              <>
                <i>Sketch.</i> Brouwer&apos;s theorem itself follows from
                Sperner&apos;s lemma: in a triangulated simplex with a Sperner
                colouring, one walks from the boundary through triangles that
                share a two-coloured face, and the walk can only end in a fully
                coloured triangle. Making this effective gives an End-of-Line
                graph whose vertices are the small simplices. For two-player
                games the Lemke–Howson algorithm provides the path directly: fix
                one label; the vertices of the two best-reply polytopes that
                miss only that label form paths and cycles whose one known end
                is the artificial equilibrium, and every other end is a true
                equilibrium. An orientation rule (due to Todd) makes every path
                run consistently, and a small perturbation removes degeneracy.
                Papadimitriou (1994) turned this into a polynomial-time
                reduction to End-of-Line.
              </>
            ) : (
              <>
                <i>概要。</i>Brouwer 定理本身可由 Sperner 引理推出：在带 Sperner
                染色的三角剖分单纯形中，从边界出发，穿过共享双色面的三角形，走到头只能停在全彩三角形。把这个过程有效化，就得到一张以小单纯形为顶点的
                End-of-Line 图。对两人博弈，Lemke–Howson
                算法直接给出路径：固定一个标号，在两个最优反应多面体中，只缺该标号的顶点构成路径与圈，其中已知的一个端点是人为设定的“平凡均衡”，其余端点都是真正的均衡。一条定向规则（归功于
                Todd）使每条路径方向一致，再加一个小扰动消去退化情形。Papadimitriou（1994）把这些整理成到
                End-of-Line 的多项式时间归约。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "A total problem that is NP-hard would force NP = coNP."
              : "NP 难的全问题会迫使 NP = coNP。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose a total search problem <M>R</M> is NP-hard in the
                following sense: there are polynomial-time maps <M>f</M>,{" "}
                <M>g</M> such that for every formula φ, and every solution{" "}
                <M>y</M> of <M>R</M>(<M>f</M>(φ), ·), the string <M>g</M>(φ,{" "}
                <M>y</M>) is a satisfying assignment of φ if one exists, and the
                symbol ⊥ otherwise. Then φ is unsatisfiable if and only if there
                is a <M>y</M> of polynomial length with <M>R</M>(<M>f</M>(φ),{" "}
                <M>y</M>) and <M>g</M>(φ, <M>y</M>) = ⊥. (If φ is unsatisfiable,
                such a <M>y</M> exists because <M>R</M> is total; if φ is
                satisfiable, every solution is mapped to an assignment.) That is
                a short certificate of unsatisfiability, so UNSAT ∈ NP and NP =
                coNP. This is the Megiddo–Papadimitriou observation: the natural
                home for Nash is a class below NP-hardness, not NP-completeness.
              </>
            ) : (
              <>
                设全搜索问题 <M>R</M> 在如下意义下是 NP 难的：存在多项式时间映射{" "}
                <M>f</M>、<M>g</M>，对每个公式 φ 以及 <M>R</M>(<M>f</M>(φ), ·)
                的每个解 <M>y</M>，若 φ 可满足，则 <M>g</M>(φ, <M>y</M>)
                是它的一个满足赋值，否则输出 ⊥。那么 φ
                不可满足当且仅当存在长度为多项式的 <M>y</M> 使 <M>R</M>(<M>f</M>
                (φ), <M>y</M>) 成立且 <M>g</M>(φ, <M>y</M>) = ⊥。（若 φ
                不可满足，由于 <M>R</M> 是全的，这样的 <M>y</M> 存在；若 φ
                可满足，则每个解都被映成一个赋值。）这就是不可满足性的一个短证书，所以
                UNSAT ∈ NP，即 NP = coNP。这是 Megiddo–Papadimitriou
                的观察：Nash 的天然归宿是比 NP 难更低一层的类，而不是 NP 完全。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Sketch: End-of-Line reduces to Nash through arithmetic gadgets."
              : "（概要）End-of-Line 通过算术小工具归约到 Nash。"
          }
        >
          <p>
            {en ? (
              <>
                <i>Sketch of the hardness proof.</i> The route of
                Daskalakis–Goldberg–Papadimitriou has three stages. First,
                End-of-Line is turned into a discrete Brouwer problem: a
                colouring of a three-dimensional grid, computed by a circuit,
                whose fully coloured cubes mark the ends of lines. Second, such
                a Brouwer function is simulated by a network of arithmetic gates
                (addition, scaling by a constant, comparison, Boolean
                operations), each realised as a small game on a few players
                whose equilibrium conditions force the gate&apos;s input–output
                relation; an equilibrium of the whole game therefore encodes a
                fixed point. Third, the many-player graphical game is compressed
                to a normal-form game, first with four players, by colouring the
                interaction graph so that the players of one colour act as one.
                Reducing the number of players to three and then two (Chen–Deng)
                needs new gadgets and a careful control of approximation errors,
                since a two-player game must be solved exactly rather than
                approximately; the details are long and are omitted here.
              </>
            ) : (
              <>
                <i>硬度证明概要。</i>Daskalakis–Goldberg–Papadimitriou
                的路线分三步。第一步，把 End-of-Line 变成离散的 Brouwer
                问题：用电路计算一个三维网格的染色，全彩的小方块标记线的端点。第二步，用算术门（加法、乘常数、比较、布尔运算）的网络模拟这样的
                Brouwer
                函数；每个门实现为一个少数玩家的小博弈，其均衡条件强迫门的输入输出关系成立，于是整个博弈的均衡编码了一个不动点。第三步，把多玩家的图博弈压缩成标准型博弈：先压到四人，办法是给相互作用图着色，让同色的玩家合并成一个。再把人数降到三人、两人（Chen–Deng）则需要新的小工具，并要仔细控制近似误差，因为两人博弈要求精确求解而不是近似；细节很长，这里从略。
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
            ? "What is PPAD-hardness based on? Hardness has been derived from sub-exponentially secure indistinguishability obfuscation (Bitansky–Paneth–Rosen 2015), from assumptions tied to the Fiat–Shamir transform (Choudhuri et al. 2019) and from sub-exponential LWE (Jawale–Kalai–Khurana–Zhang 2021). Whether PPAD is hard under weaker or more standard assumptions, such as one-way functions alone, is unknown, and so is whether PPAD ⊆ P."
            : "PPAD 难到底建立在什么之上？目前的硬度来自亚指数安全的不可区分混淆（Bitansky–Paneth–Rosen 2015）、与 Fiat–Shamir 变换相关的假设（Choudhuri 等 2019），以及亚指数的 LWE（Jawale–Kalai–Khurana–Zhang 2021）。PPAD 能否建立在更弱、更标准的假设（例如仅仅单向函数）之上，不知道；PPAD ⊆ P 是否成立也不知道。"}
        </li>
        <li>
          {en
            ? "Approximate equilibria of two-player games. Lipton, Markakis and Mehta gave an n^{O(log n/ε²)} algorithm for ε-approximate equilibria, and Rubinstein showed that for some constant ε it is essentially optimal under an exponential-time hypothesis for PPAD. The best precision achievable in polynomial time is still a constant around one third (about 0.34, Tsaknakis–Spirakis), and the true threshold between 0 and that constant is unknown."
            : "两人博弈的近似均衡。Lipton、Markakis 与 Mehta 给出时间 n^{O(log n/ε²)} 的 ε 近似算法；Rubinstein 证明，对某个常数 ε，在 PPAD 版指数时间假设下它本质上是最优的。多项式时间所能达到的最好精度仍是约三分之一的常数（约 0.34，Tsaknakis–Spirakis），而介于 0 与该常数之间的真实阈值未知。"}
        </li>
        <li>
          {en
            ? "Exponential-time hypothesis for PPAD. Rubinstein's lower bound assumes that End-of-Line on circuits with n input bits needs time 2^{Ω(n)}. It is a conjecture, neither proved nor refuted, and every conditional hardness result for approximate equilibria rests on it."
            : "PPAD 的指数时间假设。Rubinstein 的下界假定输入为 n 位的电路上的 End-of-Line 需要 2^{Ω(n)} 时间。它是一个猜想，既未被证明也未被推翻，而近似均衡的所有条件性硬度结果都建立在它之上。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
