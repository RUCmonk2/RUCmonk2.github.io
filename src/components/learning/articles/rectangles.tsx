"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// EQ on two bits: the 4×4 identity table. The fooling pair below is checked in code.
const rLabels = ["00", "01", "10", "11"];
const eq = (i: number, j: number) => (i === j ? 1 : 0);
const pair: [number, number] = [0, 2];
const cross = [
  [pair[0], pair[1]],
  [pair[1], pair[0]],
].filter(([i, j]) => eq(i, j) !== eq(pair[0], pair[0]));
const cell = 52;
const ox = 70;
const oy = 46;

function FoolingFigure({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 540 290"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
      role="img"
      aria-label={
        en
          ? "Equality table with a fooling pair"
          : "相等函数的答案表与一对迷惑格"
      }
    >
      <text
        x={ox - 14}
        y={oy - 14}
        fontSize={14}
        textAnchor="end"
        fill="var(--r-muted)"
        fontFamily="var(--c-serif)"
      >
        x∖y
      </text>
      {rLabels.map((l, k) => (
        <g key={l}>
          <text
            x={ox + k * cell + cell / 2}
            y={oy - 12}
            fontSize={14}
            textAnchor="middle"
            fill="var(--r-muted)"
          >
            {l}
          </text>
          <text
            x={ox - 12}
            y={oy + k * cell + cell / 2 + 5}
            fontSize={14}
            textAnchor="end"
            fill="var(--r-muted)"
          >
            {l}
          </text>
        </g>
      ))}
      {rLabels.map((_, i) =>
        rLabels.map((__, j) => {
          const inRect = pair.includes(i) && pair.includes(j);
          return (
            <g key={`${i}-${j}`}>
              <rect
                x={ox + j * cell}
                y={oy + i * cell}
                width={cell}
                height={cell}
                fill={eq(i, j) ? "var(--r-gold)" : "var(--r-paper)"}
                fillOpacity={eq(i, j) ? 0.35 : 1}
                stroke={inRect ? "var(--r-accent)" : "var(--r-line)"}
                strokeWidth={inRect ? 2.5 : 1}
                strokeDasharray={inRect ? "5 4" : undefined}
              />
              <text
                x={ox + j * cell + cell / 2}
                y={oy + i * cell + cell / 2 + 6}
                fontSize={17}
                textAnchor="middle"
                fill="var(--r-text)"
                fontFamily="var(--c-serif)"
              >
                {eq(i, j)}
              </text>
            </g>
          );
        }),
      )}
      {cross.map(([i, j]) => (
        <text
          key={`x${i}${j}`}
          x={ox + j * cell + cell - 10}
          y={oy + i * cell + 17}
          fontSize={15}
          textAnchor="middle"
          fill="var(--r-accent)"
        >
          ×
        </text>
      ))}
      <g fontSize={14} fill="var(--r-text)">
        <text x={310} y={70}>
          {en ? "Fooling set S = {(x, x)}" : "迷惑集 S = {(x, x)}"}
        </text>
        <text x={310} y={98} fill="var(--r-muted)">
          {en ? "|S| = 4, all value 1" : "|S| = 4，值都是 1"}
        </text>
        <text x={310} y={140}>
          {en
            ? `Rows ${rLabels[pair[0]]}, ${rLabels[pair[1]]} ×`
            : `行 ${rLabels[pair[0]]}、${rLabels[pair[1]]} ×`}
        </text>
        <text x={310} y={162}>
          {en
            ? `columns ${rLabels[pair[0]]}, ${rLabels[pair[1]]}`
            : `列 ${rLabels[pair[0]]}、${rLabels[pair[1]]}`}
        </text>
        <text x={310} y={190} fill="var(--r-accent)">
          {en
            ? `${cross.length} cells marked × hold 0`
            : `标 × 的 ${cross.length} 格是 0`}
        </text>
        <text x={310} y={232} fill="var(--r-muted)">
          {en ? "⇒ ≥ 4 one-rectangles" : "⇒ 至少 4 块 1-矩形"}
        </text>
        <text x={310} y={256} fill="var(--r-muted)">
          {en ? "⇒ D(EQ₂) ≥ log₂ 5 > 2" : "⇒ D(EQ₂) ≥ log₂5 > 2"}
        </text>
      </g>
    </svg>
  );
}

const article: Article = {
  kicker: ["研究方法 · 复杂性与下界", "Method · Complexity & lower bounds"],
  meta: [
    "约 25 分钟 · 前置：矩阵、概率分布、柯西不等式",
    "About 25 min · Needs: matrices, probability distributions, Cauchy–Schwarz",
  ],
  neighbours: ["log-rank", "index", "communication", "rank-lower-bound"],
  history: [
    [
      "1979",
      "Yao 提出两方通信模型，并指出协议的每片叶子对应一块单色矩形。",
      "Yao introduces the two-party model and observes that every protocol leaf is a monochromatic rectangle.",
    ],
    [
      "1982",
      "Mehlhorn 与 Schmidt 用矩阵的秩给出下界。",
      "Mehlhorn and Schmidt use matrix rank as a lower bound.",
    ],
    [
      "1988",
      "Chor 与 Goldreich 证明内积函数的差异度很小，从而随机通信需要线性比特。",
      "Chor and Goldreich show inner product has tiny discrepancy, so even randomized protocols need linear communication.",
    ],
    [
      "1992",
      "Razborov 用分布式的“腐蚀”论证，简洁地重证 Kalyanasundaram–Schnitger 的不交性 Ω(n) 随机下界。",
      "Razborov's distributional corruption argument gives a short proof of the Ω(n) randomized bound for disjointness, first shown by Kalyanasundaram and Schnitger.",
    ],
    [
      "1997",
      "Kushilevitz 与 Nisan 的教科书把这些方法整理成标准工具箱。",
      "The Kushilevitz–Nisan textbook organizes these methods into the standard toolbox.",
    ],
    [
      "2007",
      "Linial 与 Shraibman 用分解范数 γ₂ 把秩与差异度纳入同一个框架。",
      "Linial and Shraibman place rank and discrepancy in one framework via the factorization norm γ₂.",
    ],
  ],
  papers: [
    [
      "1979",
      "A. C.-C. Yao. Some complexity questions related to distributive computing. STOC, 1979.",
    ],
    [
      "1988",
      "B. Chor, O. Goldreich. Unbiased bits from sources of weak randomness and probabilistic communication complexity. SIAM Journal on Computing 17(2), 1988.",
    ],
    [
      "1992",
      "A. A. Razborov. On the distributional complexity of disjointness. Theoretical Computer Science 106(2), 1992.",
    ],
    [
      "1997",
      "E. Kushilevitz, N. Nisan. Communication Complexity. Cambridge University Press, 1997.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A transcript traps a set of inputs in a rectangle. If no large rectangle
        is monochromatic, or nearly so, every protocol must have many leaves.
        How do we prove that?
      </>
    ) : (
      <>
        一次对话的记录，把一批输入困在同一块矩形里。若答案表中找不到大的单色矩形，甚至找不到接近单色的矩形，协议就必须有很多叶子。怎样证明这一点？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "Lower bounds are statements about tiles"
            : "下界其实是关于“铺砖”的命题"}
        </h2>
        <p>
          {en ? (
            <>
              A deterministic protocol of <M>c</M> bits tiles the answer table{" "}
              <M>M</M>
              <sub>f</sub> with at most 2<sup>c</sup> monochromatic rectangles{" "}
              <M>A</M> × <M>B</M>. The log-rank article explains why. Here we
              turn it around: to show that <M>f</M> is expensive, show that{" "}
              <M>M</M>
              <sub>f</sub> cannot be tiled cheaply. That is the{" "}
              <b>rectangle method</b>, and it comes as a small toolbox.
            </>
          ) : (
            <>
              一段 <M>c</M> 比特的确定性协议，会把答案表 <M>M</M>
              <sub>f</sub> 铺成至多 2<sup>c</sup> 块单色矩形 <M>A</M> × <M>B</M>
              ，原因见 log-rank 一文。这里反过来用：要证明 <M>f</M>{" "}
              很贵，只需证明 <M>M</M>
              <sub>f</sub> 没法用少量单色矩形铺满。这就是<b>矩形方法</b>
              ，它有好几件工具。
            </>
          )}
        </p>
        <p>
          {en
            ? "A fooling set exhibits many cells that no two can share a tile. Rank counts how many rank-one pieces any tiling needs. Both only fight deterministic protocols. Randomized protocols may err, so their leaves are only mostly one colour; discrepancy shows that every rectangle is nearly balanced, so no leaf can be much more right than wrong."
            : "迷惑集找出一批格子，任何两格都不能放进同一块砖。秩数的是铺砖至少需要几块秩 1 的砖。这两件工具只对付确定性协议。随机协议允许出错，叶子只需“大致同色”；差异度则证明每块矩形里两种颜色几乎一样多，于是没有哪片叶子能对得比错得多很多。"}
        </p>
        <p>
          {en
            ? "Each tool sees a different obstruction. Picking the right one for a function is most of the work."
            : "每件工具看到的障碍各不相同。面对一个函数，挑对工具往往就完成了大半。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Fool a protocol for equality" : "用迷惑集骗过相等判定"}</h2>
        <p>
          {en ? (
            <>
              Take EQ on two bits: Alice and Bob each hold <M>x</M>, <M>y</M> ∈{" "}
              {"{00, 01, 10, 11}"} and must decide whether <M>x</M> = <M>y</M>.
              The table is the 4 × 4 identity. Put the four diagonal cells in a
              set <M>S</M>.
            </>
          ) : (
            <>
              看两比特的相等函数 EQ：Alice 与 Bob 各持 <M>x</M>、<M>y</M> ∈{" "}
              {"{00, 01, 10, 11}"}，要判断 <M>x</M> = <M>y</M>{" "}
              是否成立。答案表是 4 × 4 单位阵。把对角线上的四格放进集合 <M>S</M>
              。
            </>
          )}
        </p>
        <p>
          {en
            ? "Suppose two diagonal cells, say (00, 00) and (10, 10), landed in the same leaf. A leaf is a rectangle, so it also contains the two crossing cells (00, 10) and (10, 00). Those hold 0, so the leaf is not monochromatic. Hence the four 1-cells need four different leaves, and at least one more leaf answers 0."
            : "假如两格对角格，比如 (00, 00) 与 (10, 10)，落在同一片叶子里。叶子是矩形，于是它也包含两个交叉格 (00, 10) 与 (10, 00)。这两格是 0，叶子就不再单色。所以四个 1 格要占四片不同的叶子，再加上至少一片输出 0 的叶子。"}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Any rectangle holding two diagonal cells also holds the two crossing cells, which are 0. Five leaves are needed, so every protocol sends at least ⌈log₂ 5⌉ = 3 bits; for n-bit equality the same argument gives n + 1."
              : "任何同时含两个对角格的矩形，也含两个交叉格，而它们是 0。至少需要 5 片叶子，所以任何协议至少发 ⌈log₂5⌉ = 3 比特；对 n 比特相等函数，同样的论证给出 n + 1。"
          }
        >
          <FoolingFigure en={en} />
        </Figure>
        <p>
          {en
            ? "The bound is tight: Alice sends her two bits and Bob answers with one. Now try the same trick on the matrix of x ≥ y. Its fooling sets are also large, but its rank is what makes the argument short."
            : "这个下界是紧的：Alice 发出两位，Bob 回一位答案。再对「x ≥ y」的表试一试：它也有很大的迷惑集，不过用秩来论证更快。"}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>
          {en ? "Four tools, one inequality each" : "四件工具，各是一条不等式"}
        </h2>
        <p>
          {en ? (
            <>
              Let χ(<M>f</M>) be the fewest monochromatic rectangles that
              partition <M>M</M>
              <sub>f</sub>. A set <M>S</M> of inputs is a <i>fooling set</i> if{" "}
              <M>f</M> equals some <M>z</M> on all of <M>S</M>, and for any two
              (<M>x</M>, <M>y</M>) ≠ (<M>x</M>′, <M>y</M>′) in <M>S</M> at least
              one of <M>f</M>(<M>x</M>, <M>y</M>′), <M>f</M>(<M>x</M>′, <M>y</M>
              ) differs from <M>z</M>. For a distribution μ on inputs, the
              discrepancy is the largest imbalance any rectangle can hold:
            </>
          ) : (
            <>
              记 χ(<M>f</M>) 为把 <M>M</M>
              <sub>f</sub> 分割成单色矩形所需的最少块数。若 <M>f</M> 在输入集{" "}
              <M>S</M> 上恒等于某个 <M>z</M>，且对 <M>S</M> 中任意两个不同的 (
              <M>x</M>, <M>y</M>)、(<M>x</M>′, <M>y</M>′)，<M>f</M>(<M>x</M>,{" "}
              <M>y</M>′) 与 <M>f</M>(<M>x</M>′, <M>y</M>) 至少有一个不等于{" "}
              <M>z</M>，就称 <M>S</M> 为<i>迷惑集</i>。对输入上的分布 μ，
              差异度是任一矩形里两种答案的最大概率差：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\operatorname{disc}_\mu(f) = \max_{A,B}\ \bigl|\,\mu\bigl((A\times B)\cap f^{-1}(0)\bigr) - \mu\bigl((A\times B)\cap f^{-1}(1)\bigr)\bigr|`}
        />
        <Box
          kind="theorem"
          title={
            en ? "Theorem · the rectangle toolbox" : "定理 · 矩形方法工具箱"
          }
        >
          <MathFormula
            value={String.raw`D(f) \ge \log_2 \chi(f), \qquad \chi(f) \ge |S|, \qquad \chi(f) \ge \operatorname{rank}(M_f)`}
          />
          <MathFormula
            value={String.raw`R^{\mathrm{pub}}_{\varepsilon}(f) \ge \log_2 \frac{1-2\varepsilon}{\operatorname{disc}_\mu(f)} \quad \text{for every distribution } \mu \text{ and } 0 \le \varepsilon < \tfrac12`}
          />
        </Box>
        <p>
          {en ? (
            <>
              Here R<sup>pub</sup>
              <sub>ε</sub> is public-coin randomized complexity with error at
              most ε on every input. The flagship application is the inner
              product IP<sub>n</sub>(<M>x</M>, <M>y</M>) = Σ <M>x</M>
              <sub>i</sub>
              <M>y</M>
              <sub>i</sub> mod 2:
            </>
          ) : (
            <>
              其中 R<sup>pub</sup>
              <sub>ε</sub> 是公共随机数下、对每个输入出错概率至多 ε
              的随机通信复杂度。最有代表性的应用是内积函数 IP<sub>n</sub>(
              <M>x</M>, <M>y</M>) = Σ <M>x</M>
              <sub>i</sub>
              <M>y</M>
              <sub>i</sub> mod 2：
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en ? "Theorem · Chor–Goldreich 1988" : "定理 · Chor–Goldreich 1988"
          }
        >
          <MathFormula
            value={String.raw`\operatorname{disc}_{U}(\mathrm{IP}_n) \le 2^{-n/2} \quad\Longrightarrow\quad R^{\mathrm{pub}}_{\varepsilon}(\mathrm{IP}_n) \ge \frac{n}{2} - \log_2 \frac{1}{1-2\varepsilon}`}
          />
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Why each tool works" : "每件工具为什么成立"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Fooling sets: two cells of S never share a tile."
              : "迷惑集：S 中任意两格不能同砖。"
          }
          open
        >
          <p>
            {en ? (
              <>
                If (<M>x</M>, <M>y</M>) and (<M>x</M>′, <M>y</M>′) from <M>S</M>{" "}
                lay in one monochromatic <M>A</M> × <M>B</M>, then <M>x</M>,{" "}
                <M>x</M>′ ∈ <M>A</M> and <M>y</M>, <M>y</M>′ ∈ <M>B</M>, so (
                <M>x</M>, <M>y</M>′) and (<M>x</M>′, <M>y</M>) are in it too and
                all four cells equal <M>z</M>. That contradicts the definition.
                So a partition needs at least |<M>S</M>| rectangles of colour{" "}
                <M>z</M>. The rank bound is the log-rank article&apos;s Step 2:
                the 1-rectangles sum to <M>M</M>
                <sub>f</sub>, each with rank one.
              </>
            ) : (
              <>
                若 <M>S</M> 中的 (<M>x</M>, <M>y</M>) 与 (<M>x</M>′, <M>y</M>
                ′) 落在同一块单色 <M>A</M> × <M>B</M> 里，则 <M>x</M>、<M>x</M>′
                ∈ <M>A</M>，<M>y</M>、<M>y</M>′ ∈ <M>B</M>，于是 (<M>x</M>,{" "}
                <M>y</M>′) 与 (<M>x</M>′, <M>y</M>) 也在其中，四格都等于{" "}
                <M>z</M>，与定义矛盾。所以任何分割至少有 |<M>S</M>| 块颜色为{" "}
                <M>z</M> 的矩形。秩的下界就是 log-rank 一文的第二步：所有
                1-矩形相加得到 <M>M</M>
                <sub>f</sub>，每块的秩都是 1。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Discrepancy: each leaf contributes at most disc to the advantage."
              : "差异度：每片叶子对“对减错”的贡献不超过 disc。"
          }
        >
          <p>
            {en ? (
              <>
                Fix μ. A public-coin protocol with error ε on every input has
                μ-error at most ε on average over its random string, so some
                fixed string gives a deterministic protocol of the same cost{" "}
                <M>c</M> with μ-error ≤ ε. Its leaves are rectangles <M>R</M>
                <sub>1</sub>, …, <M>R</M>
                <sub>t</sub> with <M>t</M> ≤ 2<sup>c</sup> and outputs <M>o</M>
                <sub>ℓ</sub>. Then
              </>
            ) : (
              <>
                固定 μ。公共随机协议对每个输入出错至多 ε，对随机串取平均后
                μ-误差也至多 ε，所以存在某个固定的随机串，得到同样代价 <M>c</M>{" "}
                的确定性协议，μ-误差 ≤ ε。它的叶子是矩形 <M>R</M>
                <sub>1</sub>, …, <M>R</M>
                <sub>t</sub>，<M>t</M> ≤ 2<sup>c</sup>，输出分别是 <M>o</M>
                <sub>ℓ</sub>。于是
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`1-2\varepsilon \le \Pr[\text{right}]-\Pr[\text{wrong}] = \sum_{\ell=1}^{t}\Bigl(\mu\bigl(R_\ell\cap f^{-1}(o_\ell)\bigr)-\mu\bigl(R_\ell\cap f^{-1}(1-o_\ell)\bigr)\Bigr) \le 2^{c}\operatorname{disc}_\mu(f)`}
          />
          <p>
            {en
              ? "Taking logarithms gives the bound. Note that nothing required the leaves to be monochromatic."
              : "取对数即得下界。注意这里完全不要求叶子单色。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Inner product: the Hadamard matrix spreads every rectangle evenly."
              : "内积：Hadamard 矩阵让每块矩形都正负均匀。"
          }
        >
          <p>
            {en ? (
              <>
                Let <M>H</M> be the 2<sup>n</sup> × 2<sup>n</sup> matrix with
                entries (−1)<sup>⟨x,y⟩</sup>. Distinct rows are orthogonal, so{" "}
                <M>HH</M>
                <sup>T</sup> = 2<sup>n</sup>
                <M>I</M> and ‖<M>H</M>‖ = 2<sup>n/2</sup>. For a rectangle{" "}
                <M>A</M> × <M>B</M>, Cauchy–Schwarz gives
              </>
            ) : (
              <>
                设 <M>H</M> 为 2<sup>n</sup> × 2<sup>n</sup> 矩阵，元素是 (−1)
                <sup>⟨x,y⟩</sup>。不同的行彼此正交，所以 <M>HH</M>
                <sup>T</sup> = 2<sup>n</sup>
                <M>I</M>，谱范数 ‖<M>H</M>‖ = 2<sup>n/2</sup>。对矩形 <M>A</M> ×{" "}
                <M>B</M>，由柯西不等式
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\Bigl|\sum_{x\in A,\,y\in B} H_{xy}\Bigr| = \bigl|\mathbf 1_A^{\top} H \mathbf 1_B\bigr| \le \|\mathbf 1_A\|\,\|H\|\,\|\mathbf 1_B\| \le 2^{n/2}\sqrt{|A|\,|B|} \le 2^{3n/2}`}
          />
          <p>
            {en
              ? "Under the uniform distribution the imbalance of A × B is this sum divided by 4ⁿ, at most 2^(−n/2). Step 2 finishes the proof."
              : "在均匀分布下，A × B 的不平衡度就是这个和除以 4ⁿ，至多 2^(−n/2)。再用第二步即得。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={en ? "Where the tools stop." : "工具的边界。"}
        >
          <p>
            {en
              ? "Equality has a fooling set of size 2ⁿ, yet a public-coin protocol solves it with O(1) bits by comparing random parities. By Step 2, its discrepancy is therefore large under every μ: fooling sets and rank see only deterministic cost."
              : "相等函数有大小为 2ⁿ 的迷惑集，可公共随机协议只需比较几个随机奇偶位，O(1) 比特就够。由第二步，它在任何 μ 下的差异度都不小：迷惑集与秩只看得见确定性代价。"}
          </p>
          <p>
            {en
              ? "Disjointness shows the opposite gap. Intersecting inputs are covered by the n monochromatic rectangles {xᵢ = 1} × {yᵢ = 1}. If they carry mass q ≥ 1/4, one has mass ≥ 1/(4n); otherwise the whole table has imbalance > 1/2. So disc ≥ 1/(4n) and Step 2 can never prove more than log₂ n + O(1). Razborov's corruption bound repairs this: it only asks that every large rectangle contain a constant fraction of the minority answer, one-sidedly. We omit that proof."
              : "不交性函数显示了另一种缺口。相交的输入被 n 块单色矩形 {xᵢ = 1} × {yᵢ = 1} 覆盖。若它们的总质量 q ≥ 1/4，其中一块的质量 ≥ 1/(4n)；否则整张表的不平衡度 > 1/2。所以 disc ≥ 1/(4n)，第二步至多证明 log₂n + O(1)。Razborov 的腐蚀界修补了这一点：它只要求每块大矩形里少数答案占常数比例，是单侧的条件。这一证明从略。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "Number-on-forehead with log₂ n or more players: no explicit function is known to need superpolylogarithmic communication. With polylog(n) players this would place it outside ACC⁰."
            : "额头上的数（NOF）模型中，玩家数达到 log₂n 以上时，尚不知道哪个显式函数需要超多项对数的通信；若对 polylog(n) 个玩家做到，就能把该函数排除在 ACC⁰ 之外。"}
        </li>
        <li>
          {en
            ? "Prove that some explicit function lies outside Σ₂ᶜᶜ, the second level of the communication polynomial hierarchy (Babai–Frankl–Simon 1986). Rectangle-based measures are not yet strong enough."
            : "证明某个显式函数不在通信多项式谱系的第二层 Σ₂ᶜᶜ 中（Babai–Frankl–Simon 1986）。现有基于矩形的度量还不够强。"}
        </li>
        <li>
          {en
            ? "The converse of the rank tool, the log-rank conjecture, remains open (see that article)."
            : "秩这件工具的逆命题，即 log-rank 猜想，仍未解决（见该条目）。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
