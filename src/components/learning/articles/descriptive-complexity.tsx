"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data: 3-colourability as an existential second-order sentence ──

type Graph = { n: number; edges: [number, number][] };

/** Wheel W_k: a k-cycle (vertices 0..k-1) plus a hub (vertex k) joined to every rim vertex. */
function wheel(k: number): Graph {
  const edges: [number, number][] = [];
  for (let i = 0; i < k; i++) {
    edges.push([i, (i + 1) % k]);
    edges.push([i, k]);
  }
  return { n: k + 1, edges };
}

const inSet = (s: number, x: number) => (s >> x) & 1;

/** Literal evaluation of the first-order matrix psi_1 & psi_2 & psi_3 on the triple (R, G, B). */
function matrixHolds(g: Graph, R: number, G: number, B: number) {
  for (let x = 0; x < g.n; x++) {
    const r = inSet(R, x),
      gr = inSet(G, x),
      b = inSet(B, x);
    if (!(r || gr || b)) return false; // psi_1: some colour
    if ((r && gr) || (r && b) || (gr && b)) return false; // psi_2: at most one
  }
  for (const [x, y] of g.edges) {
    for (const s of [R, G, B]) if (inSet(s, x) && inSet(s, y)) return false; // psi_3
  }
  return true;
}

/** Try every witness (R, G, B) of 3n bits; count those that satisfy the matrix. */
function search(g: Graph) {
  let count = 0;
  let first: [number, number, number] | null = null;
  const all = 1 << g.n;
  for (let R = 0; R < all; R++)
    for (let G = 0; G < all; G++)
      for (let B = 0; B < all; B++)
        if (matrixHolds(g, R, G, B)) {
          count++;
          first ??= [R, G, B];
        }
  return { count, first, total: all * all * all };
}

/** The 3-colouring (one class index per vertex) read off a satisfying triple. */
function classesOf(g: Graph, t: [number, number, number]) {
  return Array.from({ length: g.n }, (_, v) =>
    inSet(t[0], v) ? 0 : inSet(t[1], v) ? 1 : 2,
  );
}

/** Colouring of g with fewest monochromatic edges, by brute force over 3^n assignments. */
function bestAttempt(g: Graph) {
  let best: { cls: number[]; bad: number } | null = null;
  const total = 3 ** g.n;
  for (let code = 0; code < total; code++) {
    const cls: number[] = [];
    let c = code;
    for (let v = 0; v < g.n; v++) {
      cls.push(c % 3);
      c = Math.floor(c / 3);
    }
    const bad = g.edges.filter(([x, y]) => cls[x] === cls[y]).length;
    if (!best || bad < best.bad) best = { cls, bad };
  }
  return best as { cls: number[]; bad: number };
}

const W4 = wheel(4);
const W5 = wheel(5);
const res4 = search(W4);
const res5 = search(W5);
const cls4 = classesOf(W4, res4.first as [number, number, number]);
const try5 = bestAttempt(W5);

// ── Figure: the two wheels ──────────────────────────────────────────────

const NODE_FILL = ["var(--r-paper)", "var(--r-gold)", "var(--r-text)"];
const NODE_OPACITY = [1, 0.6, 0.3];
const SET_NAME = ["R", "G", "B"];

function pos(g: Graph, cx: number, cy: number, v: number) {
  const k = g.n - 1;
  if (v === k) return [cx, cy] as const;
  const a = -Math.PI / 2 + (2 * Math.PI * v) / k;
  return [cx + 85 * Math.cos(a), cy + 85 * Math.sin(a)] as const;
}

function Wheel({
  g,
  cls,
  cx,
  cy,
}: {
  g: Graph;
  cls: number[];
  cx: number;
  cy: number;
}) {
  return (
    <g>
      {g.edges.map(([x, y], i) => {
        const [x1, y1] = pos(g, cx, cy, x);
        const [x2, y2] = pos(g, cx, cy, y);
        const bad = cls[x] === cls[y];
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={bad ? "var(--r-accent)" : "var(--r-text)"}
            strokeWidth={bad ? 4 : 1.5}
          />
        );
      })}
      {cls.map((c, v) => {
        const [x, y] = pos(g, cx, cy, v);
        return (
          <g key={v}>
            <circle
              cx={x}
              cy={y}
              r={15}
              fill={NODE_FILL[c]}
              fillOpacity={NODE_OPACITY[c]}
              stroke="var(--r-text)"
              strokeWidth={1.5}
            />
            <text
              x={x}
              y={y + 5}
              fontSize={14}
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {SET_NAME[c]}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function WheelFigure({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 560 290"
      role="img"
      fontFamily="var(--c-serif)"
      style={{
        width: "100%",
        maxWidth: 560,
        display: "block",
        margin: "0 auto",
      }}
    >
      <title>
        {en
          ? "A 3-colouring of the 4-wheel, and the best attempt on the 5-wheel"
          : "4 轮的一种三染色，以及 5 轮上最好的一次尝试"}
      </title>
      <Wheel g={W4} cls={cls4} cx={140} cy={125} />
      <Wheel g={W5} cls={try5.cls} cx={420} cy={125} />
      <text
        x={140}
        y={253}
        fontSize={13}
        textAnchor="middle"
        fill="var(--r-text)"
      >
        {en
          ? `W₄: ${res4.count} of ${res4.total} triples work`
          : `W₄：${res4.total} 组 (R,G,B) 中有 ${res4.count} 组成立`}
      </text>
      <text
        x={140}
        y={273}
        fontSize={13}
        textAnchor="middle"
        fill="var(--r-muted)"
      >
        {en ? "a valid colouring" : "这是其中一种合法染色"}
      </text>
      <text
        x={420}
        y={253}
        fontSize={13}
        textAnchor="middle"
        fill="var(--r-text)"
      >
        {en
          ? `W₅: ${res5.count} of ${res5.total} triples work`
          : `W₅：${res5.total} 组 (R,G,B) 中有 ${res5.count} 组成立`}
      </text>
      <text
        x={420}
        y={273}
        fontSize={13}
        textAnchor="middle"
        fill="var(--r-muted)"
      >
        {en
          ? `best attempt: ${try5.bad} bad edge (heavy)`
          : `最好的尝试仍有 ${try5.bad} 条冲突边（粗线）`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 复杂性与逻辑", "Classic problem · Complexity & logic"],
  meta: [
    "约 25 分钟 · 前置：一阶逻辑、NP 的定义、图的基本概念",
    "About 25 min · Needs: first-order logic, the definition of NP, basic graph theory",
  ],
  neighbours: [
    "p-vs-np",
    "sat-completeness",
    "finite-automata",
    "circuit-lower-bounds",
    "turing-machines",
  ],
  history: [
    [
      "1960",
      "Büchi（Elgot、Trakhtenbrot 各自独立）证明：字上的单变量二阶逻辑恰好定义正则语言，这是逻辑刻画计算模型的最早例子。",
      "Büchi (with Elgot and Trakhtenbrot independently) shows that monadic second-order logic on words defines exactly the regular languages, the first logical characterisation of a machine model.",
    ],
    [
      "1974",
      "Fagin 证明有限结构上 NP 恰好等于存在二阶逻辑所能表达的性质。",
      "Fagin proves that on finite structures NP is exactly the class of properties expressible in existential second-order logic.",
    ],
    [
      "1976",
      "Stockmeyer 引入多项式层级，并指出它对应有限结构上的完整二阶逻辑。",
      "Stockmeyer introduces the polynomial-time hierarchy and observes that it corresponds to full second-order logic on finite structures.",
    ],
    [
      "1982",
      "Immerman 与 Vardi 各自独立证明：在有序结构上，P 等于带最小不动点的一阶逻辑。",
      "Immerman and Vardi independently prove that on ordered structures P equals first-order logic with least fixed points.",
    ],
    [
      "1987",
      "Immerman 证明有序结构上 NL 对应带传递闭包的一阶逻辑；描述复杂性成为一个系统的研究方向。",
      "Immerman shows that on ordered structures NL corresponds to first-order logic with transitive closure; descriptive complexity becomes a systematic programme.",
    ],
    [
      "1988",
      "Gurevich 提出：是否存在一种在全体有限结构上恰好捕获 P 的逻辑？并猜想答案是否定的。",
      "Gurevich asks whether some logic captures P on all finite structures, and conjectures that none does.",
    ],
    [
      "1992",
      "Cai、Fürer 与 Immerman 构造 CFI 图，证明带计数的不动点逻辑也不能捕获 P。",
      "Cai, Fürer and Immerman construct the CFI graphs and prove that fixed-point logic with counting does not capture P either.",
    ],
  ],
  papers: [
    [
      "1974",
      "R. Fagin. Generalized first-order spectra and polynomial-time recognizable sets. In Complexity of Computation, SIAM–AMS Proceedings 7, 1974, pp. 43–73.",
    ],
    [
      "1982",
      "M. Y. Vardi. The complexity of relational query languages. Proceedings of the 14th ACM Symposium on Theory of Computing (STOC), 1982, pp. 137–146.",
    ],
    [
      "1986",
      "N. Immerman. Relational queries computable in polynomial time. Information and Control 68(1–3), 1986, pp. 86–104.",
    ],
    [
      "1992",
      "J.-Y. Cai, M. Fürer, N. Immerman. An optimal lower bound on the number of variables for graph identification. Combinatorica 12(4), 1992, pp. 389–410.",
    ],
    ["1999", "N. Immerman. Descriptive Complexity. Springer, 1999."],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Complexity classes are defined by machines, time and space. Can they be
        defined instead by what it takes to <i>say</i> a property in logic, with
        no machine in sight?
      </>
    ) : (
      <>
        复杂度类通常用机器、时间和空间来定义。能不能完全撇开机器，只看一个性质在逻辑里要多“费口舌”才说得清楚？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "Describing versus computing" : "描述与计算"}</h2>
        <p>
          {en ? (
            <>
              Take a graph as a database: a finite set of vertices and a table{" "}
              <M>E</M> of edges. A first-order sentence is a query over it, and
              its quantifiers are just nested loops over the vertices:
              &ldquo;every vertex has a neighbour&rdquo; is a loop inside a
              loop. Checking such a sentence takes polynomial time, with the
              degree set by the number of nested quantifiers.
            </>
          ) : (
            <>
              把图看成一个数据库：一个有限的顶点集，加上一张边表 <M>E</M>
              。一阶逻辑的句子就是对它的一次查询，量词不过是对顶点的嵌套循环：“每个顶点都有邻居”就是两层循环。检查这样的句子只需多项式时间，次数由嵌套的量词个数决定。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Now allow the sentence to start with &ldquo;there exist sets of
              vertices&hellip;&rdquo;. That single sentence-opening guess is
              exactly a nondeterministic certificate: &ldquo;there exist three
              sets of vertices such that every vertex lies in exactly one of
              them and no edge lies inside one&rdquo; says a graph is
              3-colourable without saying how to find the colours. Fagin&apos;s
              theorem states that this is no coincidence: such sentences define
              all of NP, and nothing more.
            </>
          ) : (
            <>
              现在允许句子以“存在若干顶点集合……”开头。这一个开头恰恰就是非确定性的证书：“存在三个顶点集合，每个顶点恰属于其中一个，且没有一条边落在同一个集合内”，这句话说出了“图可三染色”，却只字不提如何找到染色。Fagin
              定理说这并非巧合：这类句子定义的正好是全体 NP，不多也不少。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Recursion plays the same role for P: a query such as &ldquo;is{" "}
              <M>t</M> reachable from <M>s</M>&rdquo; needs a rule that feeds on
              its own output, a <i>fixed point</i>. First-order logic plus fixed
              points is polynomial time, once the computer is allowed to see the
              vertices in some order. That caveat is where the whole difficulty
              lives: a machine always reads its input in some order, while a
              logical formula must not.
            </>
          ) : (
            <>
              对 P 来说，扮演同样角色的是递归：“从 <M>s</M> 能否到达 <M>t</M>
              ”这样的查询需要一条以自身输出为输入的规则，也就是<i>不动点</i>
              。一阶逻辑加上不动点恰好是多项式时间，前提是允许计算机以某种顺序看见顶点。整个难点就藏在这个前提里：机器读入数据总有先后，而逻辑公式不许有。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "3-colourability, written as a sentence"
            : "把三染色写成一个句子"}
        </h2>
        <p>
          {en ? (
            <>
              Over a graph with edge relation <M>E</M>, three-colourability is
              the sentence
            </>
          ) : (
            <>
              在边关系为 <M>E</M> 的图上，“可三染色”就是下面这个句子
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\exists R\,\exists G\,\exists B\;(\psi_1\land\psi_2\land\psi_3)`}
        />
        <p>
          {en ? (
            <>
              where <M>R</M>, <M>G</M>, <M>B</M> are unary relations (sets of
              vertices) and the matrix is first-order:
            </>
          ) : (
            <>
              其中 <M>R</M>、<M>G</M>、<M>B</M>{" "}
              是一元关系（顶点集合），句子其余部分是一阶的：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\psi_1=\forall x\,\bigl(R(x)\lor G(x)\lor B(x)\bigr)`}
        />
        <MathFormula
          value={String.raw`\psi_2=\forall x\,\bigwedge_{X\ne Y}\neg\bigl(X(x)\land Y(x)\bigr)`}
        />
        <MathFormula
          value={String.raw`\psi_3=\forall x\forall y\,\bigl(E(x,y)\to\bigwedge_{X}\neg(X(x)\land X(y))\bigr)`}
        />
        <p>
          {en ? (
            <>
              (<M>X</M>, <M>Y</M> range over the names <M>R</M>, <M>G</M>,{" "}
              <M>B</M>.) Reading it aloud: every vertex gets a colour, never two
              colours, and no edge has both ends in the same set. To <i>test</i>{" "}
              the sentence on a graph with <M>n</M> vertices, a machine guesses
              the 3<M>n</M> bits of (<M>R</M>, <M>G</M>, <M>B</M>) and then runs
              the loops of <M>ψ</M>₁, <M>ψ</M>₂, <M>ψ</M>₃, which takes
              polynomial time.
            </>
          ) : (
            <>
              （<M>X</M>、<M>Y</M> 取遍名字 <M>R</M>、<M>G</M>、<M>B</M>
              。）读出来就是：每个顶点有颜色，且不会有两种颜色，每条边的两端不在同一集合里。要在一个有{" "}
              <M>n</M> 个顶点的图上<i>检验</i>这个句子，机器先猜出 (<M>R</M>、
              <M>G</M>、<M>B</M>) 的 3<M>n</M> 个比特，再运行 <M>ψ</M>₁、
              <M>ψ</M>₂、<M>ψ</M>₃ 的循环，只需多项式时间。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Try it on two wheels: <M>W</M>
              <sub>k</sub> is a <M>k</M>-cycle plus a hub adjacent to every rim
              vertex. For <M>W</M>₄ the hub takes any of 3 colours and the rim,
              a 4-cycle, alternates the other two in 2 ways, so we expect 3 · 2
              = 6 colourings. Enumerating all {res4.total} triples of subsets
              and evaluating the matrix literally gives {res4.count}. For{" "}
              <M>W</M>₅ the 5-cycle already needs all three colours, leaving
              none for the hub; all {res5.total} triples fail, and the best
              colouring still has {try5.bad} monochromatic edge.
            </>
          ) : (
            <>
              拿两个轮子试试：<M>W</M>
              <sub>k</sub> 是一个 <M>k</M>-圈外加一个与圈上每点相邻的中心点。对{" "}
              <M>W</M>₄，中心点可取 3 种颜色，外圈是
              4-圈，只能用剩下两色交替，有 2 种方式，所以应有 3 · 2 = 6
              种染色。把全部 {res4.total} 组子集三元组逐一代入，按字面求值，恰有{" "}
              {res4.count} 组成立。对 <M>W</M>
              ₅，5-圈自己就要用满三种颜色，中心点无色可用；全部 {
                res5.total
              }{" "}
              组都不成立，最好的染色也仍有 {try5.bad} 条同色边。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Left: a satisfying triple (R, G, B) for W₄, drawn as three shades. Right: the colouring of W₅ with the fewest conflicts; the heavy edge joins two vertices in the same set. The counts under each wheel come from checking every triple of vertex subsets against the first-order matrix."
              : "左：W₄ 的一组满足句子的 (R, G, B)，用三种底色表示。右：W₅ 中冲突最少的染色，粗线连接同一集合里的两个点。每个轮子下方的计数，来自把所有顶点子集三元组逐一代入一阶部分检验。"
          }
        >
          <WheelFigure en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Structures, logics and the two capture theorems"
            : "结构、逻辑与两条“捕获”定理"}
        </h2>
        <p>
          {en ? (
            <>
              A <i>finite structure</i> <M>𝒜</M> has a finite universe of size{" "}
              <M>n</M> and finitely many relations over it. A <i>property</i> is
              a class of structures closed under isomorphism. First-order logic
              FO has the connectives, equality and the quantifiers ∃, ∀ over
              elements. <i>Existential second-order logic</i> ESO also lets the
              sentence begin with existentially quantified relations:
            </>
          ) : (
            <>
              一个<i>有限结构</i> <M>𝒜</M> 由大小为 <M>n</M>{" "}
              的有限论域及其上有限多个关系组成。一个<i>性质</i>
              是在同构下封闭的结构类。一阶逻辑 FO
              含联结词、等词，以及对元素的量词 ∃、∀。<i>存在二阶逻辑</i> ESO
              还允许句子开头存在量化若干关系：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\exists R_1\cdots\exists R_m\;\varphi,\qquad \varphi\in\mathrm{FO}`}
        />
        <p>
          {en ? (
            <>
              Full second-order logic SO may quantify relations anywhere. For
              recursion, let φ(<M>S</M>, <M>x̄</M>) be first-order with the{" "}
              <M>k</M>-ary symbol <M>S</M> occurring only positively. Over{" "}
              <M>𝒜</M> it defines a monotone operator, and iterating it from the
              empty set,
            </>
          ) : (
            <>
              完整的二阶逻辑 SO 可以在任意位置量化关系。为了表达递归，设 φ(
              <M>S</M>, <M>x̄</M>) 是一阶公式，<M>k</M> 元符号 <M>S</M>{" "}
              只出现在正位置。它在 <M>𝒜</M> 上定义一个单调算子，从空集出发迭代，
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`S^{0}=\varnothing,\qquad S^{i+1}=\varphi^{\mathcal A}(S^{i})`}
        />
        <p>
          {en ? (
            <>
              stabilises after at most <M>n</M>
              <sup>k</sup> rounds, since every round before the last adds a
              tuple. Its limit is the least fixed point, written LFP[<M>S</M>,{" "}
              <M>x̄</M>. φ]. Closing FO under this operator gives FO(LFP).
              Reachability from <M>s</M> to <M>t</M> is the least fixed point of
            </>
          ) : (
            <>
              至多 <M>n</M>
              <sup>k</sup>{" "}
              轮后就会稳定，因为最后一轮之前每轮都至少新增一个元组。极限就是最小不动点，记作
              LFP[<M>S</M>, <M>x̄</M>. φ]。把 FO 对此算子封闭起来得到 FO(LFP)。从{" "}
              <M>s</M> 到 <M>t</M> 的可达性就是下式的最小不动点
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`S(x,y)\;\leftarrow\;x=y\;\lor\;\exists z\,\bigl(E(x,z)\land S(z,y)\bigr)`}
        />
        <p>
          {en ? (
            <>
              A structure is <i>ordered</i> if one of its relations is a linear
              order of the universe. Fagin&apos;s theorem needs no order;
              Immerman and Vardi&apos;s does.
            </>
          ) : (
            <>
              若结构中有一个关系是论域上的线性序，就称它是<i>有序</i>
              的。Fagin 定理不需要序，Immerman–Vardi 定理需要。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={en ? "Theorem · Fagin (1974)" : "定理 · Fagin（1974）"}
        >
          <p>
            {en
              ? "A property of finite structures is decidable in nondeterministic polynomial time if and only if some ESO sentence defines it:"
              : "有限结构的一个性质能在非确定性多项式时间内判定，当且仅当它能被某个 ESO 句子定义："}
          </p>
          <MathFormula value={String.raw`\mathsf{NP}=\mathrm{ESO}`} />
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Immerman, Vardi (1982)"
              : "定理 · Immerman、Vardi（1982）"
          }
        >
          <p>
            {en
              ? "On finite ordered structures, a property is decidable in deterministic polynomial time if and only if some FO(LFP) sentence defines it:"
              : "在有限有序结构上，一个性质能在确定性多项式时间内判定，当且仅当它能被某个 FO(LFP) 句子定义："}
          </p>
          <MathFormula value={String.raw`\mathsf{P}=\mathrm{FO(LFP)}`} />
        </Box>
        <p>
          {en ? (
            <>
              These two are the first of a family. The following hold, in the
              same sense (the first four on ordered structures only):
            </>
          ) : (
            <>
              这两条只是其中的头两个。以下结论含义相同（前四条都仅限有序结构）：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\begin{aligned}\mathsf{AC}^0&=\mathrm{FO}\\ \mathsf{NL}&=\mathrm{FO(TC)}\\ \mathsf{P}&=\mathrm{FO(LFP)}\\ \mathsf{PSPACE}&=\mathrm{FO(PFP)}\\ \mathsf{PH}&=\mathrm{SO}\end{aligned}`}
        />
        <p>
          {en ? (
            <>
              Here TC adds transitive closure, PFP adds <i>partial</i> fixed
              points (iterations that need not be monotone), and the first line
              takes FO with the built-in predicates BIT (or +, ×) and DLOGTIME
              uniformity (Barrington–Immerman–Straubing 1990). The last line
              holds without an order (Stockmeyer 1976). Time is measured in the
              size <M>n</M> of the universe, space and circuit depth in its
              logarithm.
            </>
          ) : (
            <>
              其中 TC 是传递闭包，PFP 是<i>部分</i>
              不动点（迭代不必单调）；第一行指带内置谓词 BIT（或 +、 ×）的
              FO，对应 DLOGTIME 一致的 AC⁰（Barrington–Immerman–Straubing
              1990）。最后一行不需要序（Stockmeyer 1976）。时间按论域大小{" "}
              <M>n</M> 计，空间与电路深度按它的对数计。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Two consequences are immediate. Since ESO captures NP and FO(LFP)
              captures P on ordered structures, P = NP holds exactly when
              FO(LFP) and ESO define the same ordered properties. And NP = coNP
              holds exactly when the complement of every ESO-definable property
              is again ESO-definable, a question Fagin posed in 1974.
            </>
          ) : (
            <>
              由此立刻得到两个推论。既然 ESO 捕获 NP，FO(LFP) 在有序结构上捕获
              P，那么 P = NP 当且仅当 FO(LFP) 与 ESO
              在有序结构上定义同样的性质。又，NP = coNP 当且仅当每个 ESO
              可定义性质的补仍可由 ESO 定义；这是 Fagin 在 1974 年就提出的问题。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why a sentence is a machine in disguise"
            : "为什么句子是披着外衣的机器"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "ESO ⊆ NP: guess the relations, then evaluate."
              : "ESO ⊆ NP：猜出关系，再求值。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Given ∃<M>R</M>₁…∃<M>R</M>
                <sub>m</sub> φ and a structure with <M>n</M> elements, a
                relation of arity <M>a</M> has <M>n</M>
                <sup>a</sup> positions, so the whole guess takes polynomially
                many bits. A first-order sentence with <M>q</M> quantifiers is
                evaluated by <M>q</M> nested loops, in time <M>O</M>(<M>n</M>
                <sup>q</sup>) times the size of φ. The sentence is true iff some
                guess is accepted.
              </>
            ) : (
              <>
                给定 ∃<M>R</M>₁…∃<M>R</M>
                <sub>m</sub> φ 与一个有 <M>n</M> 个元素的结构。<M>a</M> 元关系有{" "}
                <M>n</M>
                <sup>a</sup> 个位置，所以整个猜测只含多项式个比特。含 <M>q</M>{" "}
                个量词的一阶句子用 <M>q</M> 层嵌套循环求值，时间为 <M>O</M>(
                <M>n</M>
                <sup>q</sup>) 乘以 φ 的长度。句子为真当且仅当存在被接受的猜测。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "NP ⊆ ESO: guess the whole computation table (sketch)."
              : "NP ⊆ ESO：猜出整张计算表格（概要）。"
          }
        >
          <p>
            {en ? (
              <>
                Let a nondeterministic machine <M>N</M> decide the property in
                time <M>n</M>
                <sup>k</sup> (large enough <M>k</M>, with <M>n</M> the universe
                size). Index time steps and tape cells by <M>k</M>-tuples of
                elements, ordered lexicographically; with a linear order on the
                universe, 0̄ and &ldquo;next tuple&rdquo; are first-order
                definable. Quantify existentially over relations <M>Q</M>
                <sub>s</sub>(<M>t̄</M>) (state <M>s</M> at time <M>t̄</M>),{" "}
                <M>H</M>(<M>t̄</M>, <M>p̄</M>) (head at cell <M>p̄</M>), <M>T</M>
                <sub>a</sub>(<M>t̄</M>, <M>p̄</M>) (cell <M>p̄</M> holds symbol{" "}
                <M>a</M>) and one relation recording which transition fires at
                each step. A first-order matrix then says: row 0 spells out the
                encoding of the input, where each input bit is a first-order
                function of the order and the relations; consecutive rows differ
                only at the head, according to the chosen transition; the last
                row is in an accepting state. A model of the matrix is exactly
                an accepting computation.
              </>
            ) : (
              <>
                设非确定性机器 <M>N</M>
                在时间 <M>n</M>
                <sup>k</sup> 内判定该性质（<M>k</M> 足够大，<M>n</M>{" "}
                为论域大小）。用元素的 <M>k</M>{" "}
                元组（按字典序）给时间步和带格编号；有了论域上的线性序，0̄
                与“下一个元组”都能用一阶公式定义。再对下列关系做存在量化：
                <M>Q</M>
                <sub>s</sub>(<M>t̄</M>)（时刻 <M>t̄</M> 处于状态 <M>s</M>）、
                <M>H</M>(<M>t̄</M>, <M>p̄</M>)（读写头在格 <M>p̄</M>）、<M>T</M>
                <sub>a</sub>(<M>t̄</M>, <M>p̄</M>)（格 <M>p̄</M> 上是符号 <M>a</M>
                ），以及一个记录每一步用哪条转移的关系。一阶部分随后断言：第 0
                行写出输入的编码，输入的每一位都是序与各关系的一阶函数；相邻两行只在读写头处按所选转移改变；最后一行处于接受状态。该一阶部分的模型恰好就是一次接受计算。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en ? "Without an order: guess one." : "没有序怎么办：把序也猜出来。"
          }
        >
          <p>
            {en
              ? "Step 2 used a linear order only to address the table. If the input structure has none, the sentence simply begins with one more existential relation ≤ and a first-order clause saying that ≤ is a linear order of the universe. Any order works, since the property is invariant under relabelling the elements. This is why Fagin's theorem needs no order while the theorem for P does: guessing is allowed, choosing canonically is not."
              : "第二步里线性序只用来给表格编址。若输入结构没有序，句子就在开头多存在量化一个关系 ≤，再加一条一阶子句说明 ≤ 是论域上的线性序。任何序都行，因为性质在元素重命名下不变。这也是为什么 Fagin 定理不需要序而 P 的定理需要：猜测是允许的，规范地选取却不行。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "P = FO(LFP) on ordered structures (sketch)."
              : "有序结构上 P = FO(LFP)（概要）。"
          }
        >
          <p>
            {en ? (
              <>
                <b>FO(LFP) ⊆ P.</b> A least fixed point of arity <M>k</M> is
                reached in at most <M>n</M>
                <sup>k</sup> rounds, each round is a first-order evaluation, so
                every sentence is evaluated in polynomial time by induction on
                its structure (nesting fixed points multiplies the exponents).{" "}
                <b>P ⊆ FO(LFP).</b> Let a deterministic machine run in time{" "}
                <M>n</M>
                <sup>k</sup>. Define the same tables <M>Q</M>, <M>H</M>,{" "}
                <M>T</M> as in step 2, but now by induction on the time <M>t̄</M>
                : the configuration at <M>t̄</M>+1 is a first-order function of
                the one at <M>t̄</M>. Positivity of the recursion is arranged by
                deriving each fact together with its negation, both stage by
                stage. The order supplies the clock <M>t̄</M>, the initial row
                and the head positions. Without it, no clock is available.
              </>
            ) : (
              <>
                <b>FO(LFP) ⊆ P。</b>
                <M>k</M> 元最小不动点至多 <M>n</M>
                <sup>k</sup>{" "}
                轮就到达，每轮是一次一阶求值，所以按句子结构归纳，每个句子都能在多项式时间内求值（不动点嵌套会让指数相乘）。
                <b>P ⊆ FO(LFP)。</b>设确定性机器在时间 <M>n</M>
                <sup>k</sup> 内运行。像第二步那样定义表格 <M>Q</M>、<M>H</M>、
                <M>T</M>，但这次对时间 <M>t̄</M> 归纳：时刻 <M>t̄</M>+1
                的格局是时刻 <M>t̄</M>{" "}
                格局的一阶函数。递归的“正出现”要求，靠同时逐阶推出每个事实及其否定来满足。序提供了时钟{" "}
                <M>t̄</M>、初始行与读写头位置；没有它就没有时钟可用。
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
            ? "Is there a logic that captures P on all finite structures, not only ordered ones? Gurevich (1988) conjectured there is none, and since ESO captures NP, proving that conjecture would imply P ≠ NP. Known partial results are positive: fixed-point logic with counting captures P on planar graphs, on graphs of bounded tree-width (Grohe–Mariño 1999) and on every class of graphs excluding a fixed minor (Grohe 2010), yet not on all graphs (Cai–Fürer–Immerman 1992)."
            : "有没有一种逻辑，在全体有限结构而不只是有序结构上捕获 P？Gurevich（1988）猜想没有；而由于 ESO 捕获 NP，证明这一猜想将推出 P ≠ NP。已知的部分结果都是正面的：带计数的不动点逻辑在平面图、有界树宽图（Grohe–Mariño 1999）以及排除某个固定子式的任意图类（Grohe 2010）上捕获 P，但在全体图上不行（Cai–Fürer–Immerman 1992）。"}
        </li>
        <li>
          {en
            ? "Stronger candidates keep being tested and refuted. Rank logic, which adds matrix rank over finite fields, does not capture P (Lichter 2021). Choiceless polynomial time, introduced by Blass, Gurevich and Shelah in 1999, is a natural candidate for which no separation from P is known."
            : "更强的候选逻辑不断被检验，也不断被否定。加入有限域上矩阵秩运算的秩逻辑不能捕获 P（Lichter 2021）。Blass、Gurevich 与 Shelah 在 1999 年引入的无选择多项式时间（choiceless polynomial time）是一个自然的候选，至今没有人证明它与 P 不同。"}
        </li>
        <li>
          {en
            ? "Do FO(LFP) and ESO differ on ordered structures? That is P versus NP, and the usual tool for separating logics, Ehrenfeucht–Fraïssé games, breaks down once a linear order is present, because the order makes every element distinguishable."
            : "在有序结构上 FO(LFP) 与 ESO 是否不同？这就是 P 对 NP 问题；而区分逻辑的常用工具 Ehrenfeucht–Fraïssé 博弈，一旦有了线性序就失效，因为序会让每个元素彼此可区分。"}
        </li>
        <li>
          {en
            ? "Is ESO closed under complement, that is, NP = coNP? Equivalently, can every property definable by an existential second-order sentence also be defined by a universal one? Fagin raised this in 1974 and it remains open."
            : "ESO 对补运算封闭吗，也就是 NP = coNP？等价地，每个能用存在二阶句子定义的性质，是否也能用全称二阶句子定义？Fagin 在 1974 年提出这一问题，至今未解。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
