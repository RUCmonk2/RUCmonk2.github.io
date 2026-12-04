"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the worked examples and the figures ───────────────

type Adj = number[][];

/** Second-largest (sign +1) or smallest (sign -1) adjacency eigenvalue of a d-regular multigraph, by power iteration on 1-perp. */
function extremeEigenvalue(adj: Adj, d: number, sign: 1 | -1, iters = 3000) {
  const n = adj.length;
  let x = Array.from({ length: n }, (_, i) => Math.sin(1.7 * i + 0.3));
  const normalise = () => {
    const mean = x.reduce((a, b) => a + b, 0) / n;
    x = x.map((v) => v - mean);
    const norm = Math.hypot(...x);
    x = x.map((v) => v / norm);
  };
  const apply = (v: number[]) =>
    v.map((vi, i) => d * vi + sign * adj[i].reduce((sum, j) => sum + v[j], 0));
  normalise();
  for (let t = 0; t < iters; t++) {
    x = apply(x);
    normalise();
  }
  const y = apply(x);
  const rayleigh = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  return sign === 1 ? rayleigh - d : d - rayleigh;
}

// The Petersen graph: outer 5-cycle 0..4, spokes i - (i+5), inner pentagram 5..9.
const PETERSEN_N = 10;
const petersenEdges: [number, number][] = [];
for (let i = 0; i < 5; i++) {
  petersenEdges.push([i, (i + 1) % 5]);
  petersenEdges.push([i, i + 5]);
  petersenEdges.push([5 + i, 5 + ((i + 2) % 5)]);
}
const petersen: Adj = Array.from({ length: PETERSEN_N }, () => []);
for (const [a, b] of petersenEdges) {
  petersen[a].push(b);
  petersen[b].push(a);
}
const D_P = 3;

/** Brute-force edge expansion h(G) = min over |S| <= n/2 of |E(S, S^c)| / |S|. */
let hPetersen = Infinity;
let bestMask = 0;
for (let mask = 1; mask < 1 << PETERSEN_N; mask++) {
  let size = 0;
  for (let i = 0; i < PETERSEN_N; i++) if ((mask >> i) & 1) size++;
  if (size > PETERSEN_N / 2) continue;
  let cut = 0;
  for (let i = 0; i < PETERSEN_N; i++)
    if ((mask >> i) & 1)
      for (const j of petersen[i]) if (!((mask >> j) & 1)) cut++;
  if (cut / size < hPetersen) {
    hPetersen = cut / size;
    bestMask = mask;
  }
}
const bestSet = Array.from({ length: PETERSEN_N }, (_, i) => i).filter(
  (i) => (bestMask >> i) & 1,
);
const bestCut = petersenEdges.filter(
  ([a, b]) => bestSet.includes(a) !== bestSet.includes(b),
);
const mu2P = extremeEigenvalue(petersen, D_P, 1, 400);
const muMinP = extremeEigenvalue(petersen, D_P, -1, 400);
const lambdaP = Math.max(Math.abs(mu2P), Math.abs(muMinP));
const cheegerLow = (D_P - mu2P) / 2;
const cheegerHigh = Math.sqrt(2 * D_P * (D_P - mu2P));

// Expander mixing lemma on S = T = the outer 5-cycle.
const eSS = bestSet.reduce(
  (sum, i) => sum + petersen[i].filter((j) => bestSet.includes(j)).length,
  0,
);
const expectedSS = (D_P * bestSet.length * bestSet.length) / PETERSEN_N;
const mixingBound = lambdaP * bestSet.length;

// The 8-regular Margulis–Gabber–Galil graph on Z_m x Z_m, against a cycle of the same size.
const M_GG = 15;
const N_GG = M_GG * M_GG;
const idx = (x: number, y: number) =>
  (((x % M_GG) + M_GG) % M_GG) * M_GG + (((y % M_GG) + M_GG) % M_GG);
const margulis: Adj = Array.from({ length: N_GG }, () => []);
for (let x = 0; x < M_GG; x++)
  for (let y = 0; y < M_GG; y++)
    margulis[idx(x, y)] = [
      idx(x + 2 * y, y),
      idx(x - 2 * y, y),
      idx(x + 2 * y + 1, y),
      idx(x - 2 * y - 1, y),
      idx(x, y + 2 * x),
      idx(x, y - 2 * x),
      idx(x, y + 2 * x + 1),
      idx(x, y - 2 * x - 1),
    ];
const D_GG = 8;
const mu2GG = extremeEigenvalue(margulis, D_GG, 1);
const muMinGG = extremeEigenvalue(margulis, D_GG, -1);
const lambdaGG = Math.max(Math.abs(mu2GG), Math.abs(muMinGG));
const stepsBound = Math.ceil(
  Math.log(2 * Math.sqrt(N_GG)) / Math.log(D_GG / lambdaGG),
);
const cycle: Adj = Array.from({ length: N_GG }, (_, i) => [
  (i + 1) % N_GG,
  (i + N_GG - 1) % N_GG,
]);

/** Total-variation distance to uniform after t = 0..T steps of the simple random walk from vertex 0. */
function tvCurve(adj: Adj, T: number) {
  const n = adj.length;
  let p = new Array<number>(n).fill(0);
  p[0] = 1;
  const out: number[] = [];
  for (let t = 0; t <= T; t++) {
    out.push(0.5 * p.reduce((s, v) => s + Math.abs(v - 1 / n), 0));
    const q = new Array<number>(n).fill(0);
    for (let i = 0; i < n; i++)
      for (const j of adj[i]) q[j] += p[i] / adj[i].length;
    p = q;
  }
  return out;
}
const T_PLOT = 40;
const tvGG = tvCurve(margulis, T_PLOT);
const tvCycle = tvCurve(cycle, T_PLOT);
const mixGG = tvGG.findIndex((v) => v <= 0.25);
const mixCycle = tvCurve(cycle, 20000).findIndex((v) => v <= 0.25);

// Geometry of figure 1 (Petersen graph).
const CX = 150,
  CY = 150,
  R_OUT = 105,
  R_IN = 50;
const vertexPos = (i: number) => {
  const angle = (-90 + 72 * (i % 5)) * (Math.PI / 180);
  const r = i < 5 ? R_OUT : R_IN;
  return { x: CX + r * Math.cos(angle), y: CY + r * Math.sin(angle) };
};

function PetersenFigure({ en }: { en: boolean }) {
  const inS = (i: number) => bestSet.includes(i);
  const isCut = (a: number, b: number) => inS(a) !== inS(b);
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
          ? "The Petersen graph with its sparsest cut"
          : "Petersen 图及其最稀疏的割"}
      </title>
      {petersenEdges.map(([a, b]) => {
        const p = vertexPos(a),
          q = vertexPos(b);
        const cut = isCut(a, b);
        return (
          <line
            key={`${a}-${b}`}
            x1={p.x}
            y1={p.y}
            x2={q.x}
            y2={q.y}
            stroke={cut ? "var(--r-gold)" : "var(--r-text)"}
            strokeWidth={cut ? 3 : 1.5}
            strokeDasharray={cut ? "5 4" : undefined}
            opacity={cut ? 1 : 0.7}
          />
        );
      })}
      {Array.from({ length: PETERSEN_N }, (_, i) => {
        const p = vertexPos(i);
        return (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={9}
            fill={inS(i) ? "var(--r-gold)" : "var(--r-paper)"}
            stroke="var(--r-text)"
            strokeWidth={1.5}
          />
        );
      })}
      <text x={300} y={105} fontSize={15} fill="var(--r-text)">
        {en
          ? `S = outer cycle, |S| = ${bestSet.length}`
          : `S = 外圈，|S| = ${bestSet.length}`}
      </text>
      <text x={300} y={135} fontSize={15} fill="var(--r-text)">
        {en
          ? `edges leaving S: ${bestCut.length}`
          : `离开 S 的边：${bestCut.length}`}
      </text>
      <text x={300} y={165} fontSize={15} fill="var(--r-gold)">
        {`${bestCut.length} / ${bestSet.length} = ${hPetersen.toFixed(2)}`}
      </text>
    </svg>
  );
}

// Geometry of figure 2 (mixing curves).
const X0 = 70,
  X1 = 490,
  Y0 = 250,
  Y1 = 40;
const px = (t: number) => X0 + ((X1 - X0) * t) / T_PLOT;
const py = (v: number) => Y0 - (Y0 - Y1) * v;
const pathOf = (ys: number[]) =>
  ys
    .map((v, t) => `${t ? "L" : "M"}${px(t).toFixed(1)},${py(v).toFixed(1)}`)
    .join(" ");

function MixingFigure({ en }: { en: boolean }) {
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
          ? "Distance to uniform of a random walk on an expander and on a cycle"
          : "扩张图与圈上随机游走到均匀分布的距离"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[0, 10, 20, 30, 40].map((t) => (
        <text
          key={t}
          x={px(t)}
          y={Y0 + 22}
          fontSize={14}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {t}
        </text>
      ))}
      {[0, 0.5, 1].map((v) => (
        <text
          key={v}
          x={X0 - 10}
          y={py(v) + 5}
          fontSize={14}
          textAnchor="end"
          fill="var(--r-muted)"
        >
          {v}
        </text>
      ))}
      <text
        x={X1 + 8}
        y={Y0 + 5}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        t
      </text>
      <text x={X0 + 8} y={Y1 - 16} fontSize={14} fill="var(--r-text)">
        {en ? "distance to uniform" : "到均匀分布的距离"}
      </text>
      <line
        x1={X0}
        y1={py(0.25)}
        x2={X1}
        y2={py(0.25)}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <path
        d={pathOf(tvCycle)}
        fill="none"
        stroke="var(--r-muted)"
        strokeWidth={2.5}
      />
      <path
        d={pathOf(tvGG)}
        fill="none"
        stroke="var(--r-gold)"
        strokeWidth={2.5}
      />
      <circle cx={px(mixGG)} cy={py(tvGG[mixGG])} r={5} fill="var(--r-gold)" />
      <text
        x={px(mixGG) + 14}
        y={py(0.25) - 20}
        fontSize={14}
        fill="var(--r-gold)"
      >
        {en ? `expander: ${mixGG} steps to 1/4` : `扩张图：${mixGG} 步降到 1/4`}
      </text>
      <text x={px(8)} y={py(0.8)} fontSize={14} fill="var(--r-muted)">
        {en
          ? `${N_GG}-cycle: ${mixCycle} steps`
          : `${N_GG} 圈：需要 ${mixCycle} 步`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 图论与随机性", "Classic problem · Graphs & randomness"],
  meta: [
    "约 25 分钟 · 前置：线性代数（对称矩阵的特征值）、图的基本概念、随机游走",
    "About 25 min · Needs: linear algebra (eigenvalues of symmetric matrices), basic graph theory, random walks",
  ],
  neighbours: [
    "derandomization",
    "markov-chains",
    "error-correcting-codes",
    "pcp-theorem",
    "sorting-networks",
  ],
  history: [
    [
      "1973",
      "Pinsker 证明随机图是良好的扩张图（“集中器”）；同年 Margulis 给出第一个显式构造。",
      "Pinsker proves that random graphs are good expanders (concentrators); in the same year Margulis gives the first explicit construction.",
    ],
    [
      "1983",
      "Ajtai、Komlós 与 Szemerédi 借助扩张图造出深度 O(log n) 的排序网络。",
      "Ajtai, Komlós and Szemerédi use expanders to build a sorting network of depth O(log n).",
    ],
    [
      "1984–86",
      "Alon 与 Milman、Dodziuk 等人建立图的离散 Cheeger 不等式，把边扩张与第二特征值联系起来。",
      "Alon, Milman, Dodziuk and others establish the discrete Cheeger inequality for graphs, tying edge expansion to the second eigenvalue.",
    ],
    [
      "1988",
      "Lubotzky–Phillips–Sarnak 与 Margulis 构造出谱间隙最优的 Ramanujan 图；同年 Alon 与 Chung 给出扩张混合引理。",
      "Lubotzky–Phillips–Sarnak and Margulis construct Ramanujan graphs, whose spectral gap is optimal; in the same year Alon and Chung state the expander mixing lemma.",
    ],
    [
      "1996",
      "Sipser 与 Spielman 用扩张图构造线性时间可译码的渐近好码。",
      "Sipser and Spielman use expanders to build asymptotically good codes with linear-time decoding.",
    ],
    [
      "2005",
      "Reingold 证明无向连通性可在对数空间判定，即 SL = L；证明依赖他与 Vadhan、Wigderson 于 2000 年提出的 zig-zag 积。",
      "Reingold proves that undirected connectivity is decidable in log space, SL = L, using the zig-zag product he introduced with Vadhan and Wigderson in 2000.",
    ],
    [
      "2015",
      "Marcus、Spielman 与 Srivastava 证明每个度数都存在无穷多个二部 Ramanujan 图。",
      "Marcus, Spielman and Srivastava prove that infinite families of bipartite Ramanujan graphs exist for every degree.",
    ],
  ],
  papers: [
    [
      "2006",
      "S. Hoory, N. Linial, A. Wigderson. Expander graphs and their applications. Bulletin of the AMS 43(4): 439–561.",
    ],
    [
      "2008",
      "O. Reingold. Undirected connectivity in log-space. Journal of the ACM 55(4): Article 17.",
    ],
    [
      "2002",
      "O. Reingold, S. Vadhan, A. Wigderson. Entropy waves, the zig-zag graph product, and new constant-degree expanders. Annals of Mathematics 155(1): 157–187.",
    ],
    [
      "1988",
      "A. Lubotzky, R. Phillips, P. Sarnak. Ramanujan graphs. Combinatorica 8(3): 261–277.",
    ],
    [
      "2015",
      "A. W. Marcus, D. A. Spielman, N. Srivastava. Interlacing families I: Bipartite Ramanujan graphs of all degrees. Annals of Mathematics 182(1): 307–325.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A graph with only a constant number of edges per vertex has very few
        edges, yet some such graphs are as hard to cut and as quick to mix as
        the complete graph. How can sparsity and connectivity coexist?
      </>
    ) : (
      <>
        每个顶点只有常数条边的图边数极少，却有一些这样的图，像完全图一样难以切开、一样很快混合。稀疏与连通如何能共存？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "No bottleneck anywhere, with three edges per vertex"
            : "每点只有三条边，却处处没有瓶颈"}
        </h2>
        <p>
          {en ? (
            <>
              A long cycle is sparse and badly connected: cut two edges and it
              falls into two big pieces. The complete graph is perfectly
              connected but has about <M>n</M>
              <sup>2</sup>/2 edges. An <b>expander</b> sits between them: the
              degree stays fixed, say 3 or 8, yet every set of at most half the
              vertices has a constant fraction of its size in edges leaving it.
              There is no bottleneck to find, however you look.
            </>
          ) : (
            <>
              长圈很稀疏，连通性却很差：剪断两条边就裂成两大块。完全图连得再好不过，却有约{" "}
              <M>n</M>
              <sup>2</sup>/2 条边。<b>扩张图</b>
              介于二者之间：度数固定，比如 3 或
              8，但任何不超过一半顶点的集合，向外伸出的边数都是其大小的一个常数比例。
              无论从哪个角度看，都找不到瓶颈。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The same property shows up in several guises. Walk randomly on an
              expander and after about log <M>n</M> steps you are almost
              uniformly distributed; the walk forgets where it started. The
              edges between any two vertex sets are about as many as in a random
              graph. A path of length log <M>n</M> can start anywhere and reach
              anywhere. A random-looking object is hiding inside a graph that
              you could write down in a few lines.
            </>
          ) : (
            <>
              同一个性质有好几种面目。在扩张图上随机游走，大约 log <M>n</M>{" "}
              步后位置几乎均匀分布，游走忘掉了起点。任意两个顶点集合之间的边数，与随机图里差不多。长度为
              log <M>n</M>{" "}
              的路径可以从任何地方出发、到达任何地方。一个看上去随机的对象，藏在几行就能写完的图里。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              That is why expanders are everywhere in theoretical computer
              science. A random walk on one recycles random bits: instead of
              fresh bits for each trial of a randomized algorithm, spend a few
              bits per step. Expanders make good error-correcting codes and fast
              sorting networks, and they underlie the proof that undirected
              connectivity needs only logarithmic memory. And although a random
              graph is an expander with high probability, writing one down
              explicitly takes real number theory or a clever recursion.
            </>
          ) : (
            <>
              这就是扩张图在理论计算机科学里无处不在的原因。在上面随机游走可以循环利用随机比特：随机算法的每次试验不必再用全新的比特，每走一步只花几个比特。扩张图可以造出好的纠错码和快速的排序网络，并支撑了“无向连通性只需对数空间”的证明。随机图以高概率就是扩张图，但要把一个显式地写出来，却需要真正的数论，或者巧妙的递归。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "The Petersen graph, then a walk that mixes"
            : "Petersen 图，再看一次混合的游走"}
        </h2>
        <p>
          {en ? (
            <>
              The Petersen graph has 10 vertices, is 3-regular, and has an outer
              5-cycle joined by five spokes to an inner pentagram. Its edge
              expansion is the smallest ratio |<M>E</M>(<M>S</M>, <M>S</M>ᶜ)| /
              |<M>S</M>| over sets with at most 5 vertices. Checking all subsets
              by brute force gives <M>h</M> = {hPetersen.toFixed(2)}, attained
              by the outer cycle: its {bestSet.length} vertices send out exactly{" "}
              {bestCut.length} edges, the spokes (Figure 1).
            </>
          ) : (
            <>
              Petersen 图有 10 个顶点，是 3 正则的：一个外圈
              5-圈，通过五条辐条连到内圈的五角星。它的边扩张是所有不超过 5
              个顶点的集合上 |<M>E</M>(<M>S</M>, <M>S</M>ᶜ)| / |<M>S</M>|
              的最小值。逐个检查全部子集，得 <M>h</M> = {hPetersen.toFixed(2)}
              ，由外圈取到：它的 {bestSet.length} 个顶点恰好向外伸出{" "}
              {bestCut.length} 条边，也就是那些辐条（图 1）。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "The Petersen graph. The gold vertices S form the outer cycle; the five dashed gold spokes are all the edges leaving S. No set of at most five vertices does better, so h = 1."
              : "Petersen 图。金色顶点 S 是外圈；五条金色虚线辐条就是离开 S 的全部边。没有任何不超过五个顶点的集合做得更好，所以 h = 1。"
          }
        >
          <PetersenFigure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              Its adjacency eigenvalues are 3, then 1 (five times) and −2 (four
              times); a power iteration returns <M>μ</M>₂ ≈ {mu2P.toFixed(2)}{" "}
              and <M>μ</M>ₙ ≈ {muMinP.toFixed(2)}, so <M>λ</M> ={" "}
              {lambdaP.toFixed(2)}. The Cheeger inequality below then brackets{" "}
              <M>h</M> between {cheegerLow.toFixed(2)} and{" "}
              {cheegerHigh.toFixed(2)}, and the lower end is exactly the true
              value. The mixing lemma predicts for the outer cycle <M>S</M> ={" "}
              <M>T</M> about 3·5·5/10 = {expectedSS} ordered pairs joined by an
              edge, with an error of at most <M>λ</M>·5 ={" "}
              {mixingBound.toFixed(0)}; the actual count is {eSS}.
            </>
          ) : (
            <>
              它的邻接特征值是 3、1（五重）与 −2（四重）；幂迭代给出 <M>μ</M>₂ ≈{" "}
              {mu2P.toFixed(2)}、<M>μ</M>ₙ ≈ {muMinP.toFixed(2)}，故 <M>λ</M> ={" "}
              {lambdaP.toFixed(2)}。下面的 Cheeger 不等式于是把 <M>h</M> 夹在{" "}
              {cheegerLow.toFixed(2)} 与 {cheegerHigh.toFixed(2)}{" "}
              之间，下端恰是真值。混合引理预言：对外圈 <M>S</M> = <M>T</M>
              ，被一条边连接的有序点对约有 3·5·5/10 = {
                expectedSS
              } 个，误差至多 <M>λ</M>·5 = {mixingBound.toFixed(0)}；实际数出来是{" "}
              {eSS}。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Now a bigger test. Take the 8-regular Margulis–Gabber–Galil graph
              on ℤ<sub>{M_GG}</sub> × ℤ<sub>{M_GG}</sub> ({N_GG} vertices),
              where (<M>x</M>, <M>y</M>) is joined to (<M>x</M> ± 2<M>y</M>,{" "}
              <M>y</M>), (<M>x</M> ± (2<M>y</M> + 1), <M>y</M>), (<M>x</M>,{" "}
              <M>y</M> ± 2<M>x</M>) and (<M>x</M>, <M>y</M> ± (2<M>x</M> + 1)).
              Numerically <M>λ</M> ≈ {lambdaGG.toFixed(2)}, well below the
              degree 8. Start a simple random walk at one vertex and track its
              total-variation distance to uniform (Figure 2). It drops below 1/4
              after {mixGG} steps; the spectral bound (<M>λ</M>/<M>d</M>)
              <sup>t</sup> guarantees it by step {stepsBound}. On a cycle with
              the same {N_GG} vertices the same distance needs {mixCycle} steps.
            </>
          ) : (
            <>
              再来一个更大的测试。取 ℤ<sub>{M_GG}</sub> × ℤ<sub>{M_GG}</sub>（
              {N_GG} 个顶点）上的 8 正则 Margulis–Gabber–Galil 图：(<M>x</M>,{" "}
              <M>y</M>) 与 (<M>x</M> ± 2<M>y</M>, <M>y</M>)、(<M>x</M> ± (2
              <M>y</M> + 1), <M>y</M>)、(<M>x</M>, <M>y</M> ± 2<M>x</M>)、(
              <M>x</M>, <M>y</M> ± (2<M>x</M> + 1)) 相连。数值上 <M>λ</M> ≈{" "}
              {lambdaGG.toFixed(2)}，远低于度数
              8。从某个顶点出发做简单随机游走，记录它到均匀分布的全变差距离（图
              2）：{mixGG} 步后降到 1/4 以下；谱界 (<M>λ</M>/<M>d</M>)
              <sup>t</sup> 保证它在第 {stepsBound} 步前一定做到。同样有 {N_GG}{" "}
              个顶点的圈，同样的距离要走 {mixCycle} 步。
            </>
          )}
        </p>
        <Figure
          n={2}
          caption={
            en
              ? "Total-variation distance to the uniform distribution after t steps of a random walk from one vertex. Gold: the Margulis–Gabber–Galil expander. Grey: a cycle with the same number of vertices. The dashed line marks distance 1/4."
              : "从某一顶点出发的随机游走，t 步后到均匀分布的全变差距离。金色：Margulis–Gabber–Galil 扩张图；灰色：顶点数相同的圈；虚线标出距离 1/4。"
          }
        >
          <MixingFigure en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Spectral gap, edge expansion, and what they imply"
            : "谱间隙、边扩张及其推论"}
        </h2>
        <p>
          {en ? (
            <>
              Let <M>G</M> be a <M>d</M>-regular (multi)graph on <M>n</M>{" "}
              vertices with adjacency matrix <M>A</M>. Its eigenvalues are real,
              and
            </>
          ) : (
            <>
              设 <M>G</M> 是 <M>n</M> 个顶点上的 <M>d</M>{" "}
              正则（多重）图，邻接矩阵为 <M>A</M>。它的特征值都是实数，且
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`d = \mu_1 \ge \mu_2 \ge \cdots \ge \mu_n \ge -d.`}
        />
        <p>
          {en ? (
            <>
              Write <M>λ</M>(<M>G</M>) = max(|<M>μ</M>₂|, |<M>μ</M>ₙ|). The{" "}
              <i>edge expansion</i> is
            </>
          ) : (
            <>
              记 <M>λ</M>(<M>G</M>) = max(|<M>μ</M>₂|, |<M>μ</M>ₙ|)。
              <i>边扩张</i>为
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`h(G) = \min_{|S| \le n/2} \frac{|E(S, \bar S)|}{|S|}.`}
        />
        <p>
          {en ? (
            <>
              A family of <M>d</M>-regular graphs with <M>d</M> fixed and{" "}
              <M>n</M> → ∞ is an <i>expander family</i> if <M>h</M>(<M>G</M>) is
              bounded below by a positive constant; the theorem below shows this
              is the same as <M>λ</M>(<M>G</M>) ≤ <M>d</M> − ε for a constant ε
              &gt; 0. The best possible <M>λ</M> is known: an{" "}
              <i>Ramanujan graph</i> has every eigenvalue other than ±<M>d</M>{" "}
              of absolute value at most 2√(<M>d</M> − 1), and no infinite family
              does better than this asymptotically (Alon–Boppana).
            </>
          ) : (
            <>
              固定度数 <M>d</M>、顶点数 <M>n</M> → ∞ 的一族 <M>d</M> 正则图，若{" "}
              <M>h</M>(<M>G</M>) 有正的常数下界，就称为<i>扩张图族</i>
              ；下面的定理表明这与 <M>λ</M>(<M>G</M>) ≤ <M>d</M> − ε（ε
              为正常数）等价。<M>λ</M> 的最优值已知：<i>Ramanujan 图</i>
              的每个不等于 ±<M>d</M> 的特征值，绝对值都至多为 2√(<M>d</M> −
              1)，而任何无穷图族渐近地都无法做得更好（Alon–Boppana）。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Cheeger inequality (Dodziuk; Alon–Milman; Alon)"
              : "定理 · Cheeger 不等式（Dodziuk；Alon–Milman；Alon）"
          }
        >
          <p>{en ? "For every d-regular graph G:" : "对任意 d 正则图 G："}</p>
          <MathFormula
            value={String.raw`\frac{d - \mu_2}{2} \;\le\; h(G) \;\le\; \sqrt{2d\,(d - \mu_2)}.`}
          />
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Expander mixing lemma (Alon–Chung 1988)"
              : "定理 · 扩张混合引理（Alon–Chung 1988）"
          }
        >
          <p>
            {en
              ? "Let e(S, T) be the number of ordered pairs (u, v) in S × T with uv an edge. For all vertex sets S and T of a d-regular graph with n vertices:"
              : "设 e(S, T) 为 S × T 中使 uv 是边的有序点对个数。对 n 个顶点的 d 正则图的任意顶点集 S、T："}
          </p>
          <MathFormula
            value={String.raw`\left| e(S,T) - \frac{d\,|S|\,|T|}{n} \right| \le \lambda \sqrt{|S|\,|T|}.`}
          />
        </Box>
        <Box
          kind="theorem"
          title={en ? "Theorem · Walks on expanders" : "定理 · 扩张图上的游走"}
        >
          <p>
            {en
              ? "Write ν = λ/d. Let X₀ be a uniform vertex and X₀, X₁, … a random walk. For any set B containing a β fraction of the vertices:"
              : "记 ν = λ/d。设 X₀ 是均匀随机顶点，X₀, X₁, … 为随机游走。对含有 β 比例顶点的任意集合 B："}
          </p>
          <MathFormula
            value={String.raw`\Pr[X_0, \dots, X_t \in B] \le \beta\,\big(\beta + \nu(1-\beta)\big)^{t}.`}
          />
          <p>
            {en
              ? "From any starting distribution, the walk is within ℓ₂-distance ν^t of uniform after t steps."
              : "从任意初始分布出发，t 步之后游走分布与均匀分布的 ℓ₂ 距离至多为 ν^t。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              The last box is why expanders save randomness. Suppose a
              randomized algorithm with <M>m</M> random bits has one-sided error
              1/2, so the bad seeds form a set <M>B</M> with β ≤ 1/2. Put an
              explicit expander with ν ≤ 1/4 on the 2<sup>m</sup> seeds and run
              the algorithm on <M>t</M> + 1 consecutive vertices of a walk. All
              runs fail with probability at most (1/2)(5/8)
              <sup>t</sup>, using <M>m</M> + <M>O</M>(<M>t</M>) random bits
              instead of (<M>t</M> + 1)<M>m</M>.
            </>
          ) : (
            <>
              最后一个方框说明了扩张图为何能省随机性。设某随机算法用 <M>m</M>{" "}
              个随机比特，单侧错误率为 1/2，于是坏种子构成集合 <M>B</M>，β ≤
              1/2。在 2<sup>m</sup> 个种子上放一个 ν ≤ 1/4
              的显式扩张图，把算法在游走的 <M>t</M> + 1
              个相继顶点上各运行一次。所有运行都失败的概率至多为 (1/2)(5/8)
              <sup>t</sup>，而只用 <M>m</M> + <M>O</M>(<M>t</M>)
              个随机比特，不必用 (<M>t</M> + 1)<M>m</M> 个。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Three short proofs, and the idea behind SL = L"
            : "三个短证明，以及 SL = L 背后的想法"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "The mixing lemma: split indicator vectors into a constant part and an orthogonal part."
              : "混合引理：把示性向量拆成常数部分与正交部分。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Let 1 be the all-ones vector, so <M>A</M>1 = <M>d</M>1 and 1ᵀ
                <M>A</M>1 = <M>dn</M>. Write the indicator vectors as 1
                <sub>S</sub> = (|<M>S</M>|/<M>n</M>)1 + <M>s</M> and 1
                <sub>T</sub> = (|<M>T</M>|/<M>n</M>)1 + <M>t</M>, with <M>s</M>,{" "}
                <M>t</M> orthogonal to 1. Then
              </>
            ) : (
              <>
                设 1 是全 1 向量，则 <M>A</M>1 = <M>d</M>1，1ᵀ<M>A</M>1 ={" "}
                <M>dn</M>
                。把示性向量写成 1<sub>S</sub> = (|<M>S</M>|/<M>n</M>)1 +{" "}
                <M>s</M>，1
                <sub>T</sub> = (|<M>T</M>|/<M>n</M>)1 + <M>t</M>，其中 <M>s</M>
                、<M>t</M> 与 1 正交。于是
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`e(S,T) = \mathbf 1_S^{\top} A\, \mathbf 1_T = \frac{d|S||T|}{n} + s^{\top} A\, t.`}
          />
          <p>
            {en ? (
              <>
                The cross terms vanish because <M>A</M>1 = <M>d</M>1 and{" "}
                <M>s</M>, <M>t</M> ⟂ 1. On the space orthogonal to 1 the matrix{" "}
                <M>A</M> has operator norm <M>λ</M>, so |<M>s</M>ᵀ<M>At</M>| ≤{" "}
                <M>λ</M>‖<M>s</M>‖‖<M>t</M>‖. Finally ‖<M>s</M>‖² = |<M>S</M>| −
                |<M>S</M>|²/<M>n</M> ≤ |<M>S</M>|, and likewise for <M>t</M>.
              </>
            ) : (
              <>
                交叉项消失，因为 <M>A</M>1 = <M>d</M>1 且 <M>s</M>、<M>t</M> ⟂
                1。在与 1 正交的子空间上，<M>A</M> 的算子范数是 <M>λ</M>，所以 |
                <M>s</M>ᵀ<M>At</M>| ≤ <M>λ</M>‖<M>s</M>‖‖<M>t</M>‖。最后 ‖
                <M>s</M>‖² = |<M>S</M>| − |<M>S</M>|²/<M>n</M> ≤ |<M>S</M>|，
                <M>t</M> 同理。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Cheeger, easy side: a cut is a Rayleigh quotient."
              : "Cheeger 不等式的容易一侧：割就是一个 Rayleigh 商。"
          }
        >
          <p>
            {en ? (
              <>
                Take <M>S</M> with |<M>S</M>| ≤ <M>n</M>/2 and put <M>x</M> = 1
                <sub>S</sub> − (|<M>S</M>|/<M>n</M>)1, which is orthogonal to 1.
                For a regular graph <M>x</M>ᵀ(<M>dI</M> − <M>A</M>)<M>x</M> = Σ
                <sub>uv∈E</sub> (<M>x</M>
                <sub>u</sub> − <M>x</M>
                <sub>v</sub>)², and only the edges leaving <M>S</M> contribute,
                each exactly 1. Hence this quantity equals |<M>E</M>(<M>S</M>,{" "}
                <M>S</M>ᶜ)|. Since <M>x</M> ⟂ 1, <M>x</M>ᵀ<M>Ax</M> ≤ <M>μ</M>₂
                ‖<M>x</M>‖², so
              </>
            ) : (
              <>
                取 |<M>S</M>| ≤ <M>n</M>/2，令 <M>x</M> = 1<sub>S</sub> − (|
                <M>S</M>
                |/<M>n</M>)1，它与 1 正交。对正则图，<M>x</M>ᵀ(<M>dI</M> −{" "}
                <M>A</M>)<M>x</M> = Σ<sub>uv∈E</sub> (<M>x</M>
                <sub>u</sub> − <M>x</M>
                <sub>v</sub>)²，只有离开 <M>S</M> 的边有贡献，每条恰为
                1。所以这个量等于 |<M>E</M>(<M>S</M>, <M>S</M>ᶜ)|。又因 <M>x</M>{" "}
                ⟂ 1，<M>x</M>ᵀ<M>Ax</M> ≤ <M>μ</M>₂‖<M>x</M>‖²，故
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`|E(S,\bar S)| \ge (d-\mu_2)\,\|x\|^2 = (d-\mu_2)\,\frac{|S|(n-|S|)}{n}.`}
          />
          <p>
            {en
              ? "Since n − |S| ≥ n/2, the right side is at least (d − μ₂)|S|/2, which is the lower bound on h. The upper bound is harder: it sorts the vertices by an eigenvector and sweeps a threshold; it is omitted here."
              : "又因 n − |S| ≥ n/2，右端至少为 (d − μ₂)|S|/2，这就是 h 的下界。上界较难：要按特征向量给顶点排序，再扫描阈值，这里从略。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "A walk that stays in B is a product of projections."
              : "停留在 B 中的游走是一串投影的乘积。"
          }
        >
          <p>
            {en ? (
              <>
                Let <M>W</M> = <M>A</M>/<M>d</M> and let <M>P</M> be the
                diagonal 0/1 projection onto <M>B</M>. Then Pr[<M>X</M>
                <sub>0</sub>, …, <M>X</M>
                <sub>t</sub> ∈ <M>B</M>] = ⟨<M>Pu</M>, (<M>PWP</M>)<sup>t</sup>
                <M>Pu</M>⟩ with <M>u</M> = 1/√<M>n</M> · 1 (sum over all paths
                that stay in <M>B</M>, using <M>P</M>² = <M>P</M>). It suffices
                to bound the norm of the symmetric matrix <M>PWP</M>, and ‖
                <M>Pu</M>‖² = β.
              </>
            ) : (
              <>
                令 <M>W</M> = <M>A</M>/<M>d</M>，<M>P</M> 为投影到 <M>B</M>{" "}
                上的对角 0/1 矩阵。则 Pr[<M>X</M>
                <sub>0</sub>, …, <M>X</M>
                <sub>t</sub> ∈ <M>B</M>] = ⟨<M>Pu</M>, (<M>PWP</M>)<sup>t</sup>
                <M>Pu</M>⟩，其中 <M>u</M> = 1/√<M>n</M> · 1（对所有留在 <M>B</M>{" "}
                内的路径求和，用到 <M>P</M>² = <M>P</M>）。只需估计对称矩阵{" "}
                <M>PWP</M> 的范数，而 ‖<M>Pu</M>‖² = β。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                Take a unit vector <M>x</M> supported on <M>B</M> and write{" "}
                <M>x</M> = <M>a</M>
                <M>u</M> + <M>y</M> with <M>y</M> ⟂ 1. By Cauchy–Schwarz{" "}
                <M>a</M>² ≤ β, and on the space orthogonal to 1 the walk matrix
                has norm ν, so
              </>
            ) : (
              <>
                取支撑在 <M>B</M> 上的单位向量 <M>x</M>，写成 <M>x</M> ={" "}
                <M>a</M>
                <M>u</M> + <M>y</M>，其中 <M>y</M> ⟂ 1。由 Cauchy–Schwarz，
                <M>a</M>² ≤ β；而在与 1 正交的空间上，游走矩阵的范数是 ν，于是
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`|x^{\top} W x| \le a^2 + \nu\,(1-a^2) \le \beta + \nu(1-\beta).`}
          />
          <p>
            {en
              ? "So ‖PWP‖ ≤ β + ν(1 − β), and the probability is at most β(β + ν(1 − β))^t. The ℓ₂ statement is the same computation: W^t shrinks the component orthogonal to 1 by ν each step."
              : "所以 ‖PWP‖ ≤ β + ν(1 − β)，概率至多为 β(β + ν(1 − β))^t。ℓ₂ 的陈述是同一个计算：W^t 每步把与 1 正交的分量压缩 ν 倍。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Sketch of Reingold's theorem SL = L: improve the gap, keep the degree."
              : "Reingold 定理 SL = L 的概要：改善间隙，保持度数。"
          }
        >
          <p>
            {en ? (
              <>
                This is only an outline. Two operations act on a regular graph.
                The power <M>G</M>
                <sup>k</sup> (walks of length <M>k</M>) improves the gap, since{" "}
                <M>λ</M> becomes <M>λ</M>
                <sup>k</sup>, but multiplies the degree by <M>k</M>. The{" "}
                <i>zig-zag product</i> with a fixed small expander <M>H</M> of
                the right size brings the degree back down to a constant while
                costing only a bounded amount in the normalized λ: if <M>G</M>{" "}
                has normalized eigenvalue α and <M>H</M> has β, then Z(<M>G</M>,{" "}
                <M>H</M>) has at most α + β + β² (Reingold–Vadhan– Wigderson).
              </>
            ) : (
              <>
                这只是一个提纲。有两个作用在正则图上的运算。幂 <M>G</M>
                <sup>k</sup>（长为 <M>k</M> 的游走）改善间隙，因为 <M>λ</M> 变成{" "}
                <M>λ</M>
                <sup>k</sup>，但度数乘以了 <M>k</M>
                。与一个大小合适的固定小扩张图 <M>H</M> 做 <i>zig-zag 积</i>
                ，则把度数拉回常数，同时对规范化的 λ 只有有界的代价：若 <M>
                  G
                </M>{" "}
                的规范化特征值为 α、<M>H</M> 的为 β，则 Z(<M>G</M>, <M>H</M>)
                的至多为 α + β + β²（Reingold–Vadhan–Wigderson）。
              </>
            )}
          </p>
          <p>
            {en ? (
              <>
                Reingold first turns the input into a regular graph whose
                components have spectral gap at least 1/poly(<M>n</M>), then
                alternates powering and zig-zag. Each round enlarges the gap by
                a constant factor, so after <M>O</M>(log <M>n</M>) rounds every
                component has constant gap, hence diameter <M>O</M>(log <M>n</M>
                ). A path of that length is described by <M>O</M>(log <M>n</M>)
                bits, so the algorithm tries them all from <M>s</M> and checks
                whether one ends at <M>t</M>. Neighbours in the final graph are
                computed recursively, level by level, with <M>O</M>(1) extra
                bits per level, which keeps the space at <M>O</M>(log <M>n</M>).
                The fine print, including the parameters, is in Reingold&apos;s
                paper.
              </>
            ) : (
              <>
                Reingold 先把输入变成一个正则图，使每个连通分量的谱间隙至少为
                1/poly(
                <M>n</M>)，然后交替做幂与
                zig-zag。每一轮把间隙放大一个常数倍，因此经过 <M>O</M>(log{" "}
                <M>n</M>) 轮，每个连通分量都有常数间隙，从而直径为 <M>O</M>(log{" "}
                <M>n</M>)。这样长的路径可用 <M>O</M>(log <M>n</M>)
                个比特描述，所以算法从 <M>s</M>{" "}
                出发把它们全部试一遍，看有没有一条终止于 <M>t</M>
                。最终图里的邻居按层递归计算，每层只多用 <M>O</M>(1)
                个比特，空间因此保持在 <M>O</M>(log <M>n</M>)。参数等细节见
                Reingold 的原文。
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
            ? "Do non-bipartite Ramanujan graphs exist for every degree d ≥ 3? Marcus–Spielman–Srivastava settled the bipartite case. Explicit Ramanujan graphs, bipartite or not, are known when d − 1 is a prime power (Lubotzky–Phillips–Sarnak, Margulis, Morgenstern), and Friedman proved that random d-regular graphs are almost Ramanujan, with λ ≤ 2√(d − 1) + ε with high probability. Whether the exact bound is attained for all d without the bipartite assumption is open."
            : "对每个度数 d ≥ 3，是否都存在非二部的 Ramanujan 图？Marcus–Spielman–Srivastava 解决了二部情形。当 d − 1 为素数幂时，显式的 Ramanujan 图（二部与否）已知（Lubotzky–Phillips–Sarnak、Margulis、Morgenstern）；Friedman 证明了随机 d 正则图几乎是 Ramanujan 图，即以高概率有 λ ≤ 2√(d − 1) + ε。能否对所有 d 在不假定二部的前提下取到精确界，仍然未决。"}
        </li>
        <li>
          {en
            ? "Babai's conjecture: does every connected Cayley graph of a non-abelian finite simple group G have diameter polylogarithmic in |G|? Diameter is the weaker cousin of expansion. It is known for groups of Lie type of bounded rank, but for alternating groups the best bound is quasi-polynomial in the degree (Helfgott–Seress)."
            : "Babai 猜想：非交换有限单群 G 的每个连通 Cayley 图，直径是否都是 |G| 的多对数函数？直径是扩张的较弱版本。有界秩的李型群已知成立；而对交错群，已知的最好上界对次数而言只是拟多项式的（Helfgott–Seress）。"}
        </li>
        <li>
          {en
            ? "Is L = NL? Reingold's method handles undirected graphs, but directed s–t connectivity is NL-complete and the best known space bound is Savitch's O(log² n). Expander techniques have not so far lifted to general directed graphs."
            : "L = NL 吗？Reingold 的方法处理的是无向图；有向 s–t 连通性是 NL 完全问题，已知的最好空间上界仍是 Savitch 的 O(log² n)。扩张图的技术至今没能推广到一般有向图。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
