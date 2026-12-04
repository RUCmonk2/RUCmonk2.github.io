"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Huffman's algorithm on "abracadabra", computed at module level ──────

type HNode = {
  id: number;
  w: number;
  name: string;
  left?: HNode;
  right?: HNode;
};

const WORD = "abracadabra";
const counts = new Map<string, number>();
for (const ch of WORD) counts.set(ch, (counts.get(ch) ?? 0) + 1);

const leaves: HNode[] = [...counts].map(([name, w], id) => ({ id, w, name }));
const merges: { left: HNode; right: HNode; parent: HNode }[] = [];
let pool = [...leaves];
let nextId = leaves.length;
while (pool.length > 1) {
  // Smallest weight first; ties go to the node created earliest.
  pool.sort((a, b) => a.w - b.w || a.id - b.id);
  const [left, right] = pool;
  const parent: HNode = {
    id: nextId++,
    w: left.w + right.w,
    name: left.name + right.name,
    left,
    right,
  };
  merges.push({ left, right, parent });
  pool = [parent, ...pool.slice(2)];
}
const root = pool[0];

// Codewords (left = 0, right = 1) and a layout: leaves left to right, internal nodes centred.
const codes = new Map<string, string>();
type Placed = { node: HNode; x: number; y: number; depth: number };
const placed: Placed[] = [];
const edges: { a: Placed; b: Placed; bit: string }[] = [];
let leafIndex = 0;
function place(node: HNode, depth: number, code: string): Placed {
  if (!node.left || !node.right) {
    codes.set(node.name, code);
    const p = { node, x: 70 + 95 * leafIndex++, y: 45 + 70 * depth, depth };
    placed.push(p);
    return p;
  }
  const l = place(node.left, depth + 1, code + "0");
  const r = place(node.right, depth + 1, code + "1");
  const p = { node, x: (l.x + r.x) / 2, y: 45 + 70 * depth, depth };
  placed.push(p);
  edges.push({ a: p, b: l, bit: "0" }, { a: p, b: r, bit: "1" });
  return p;
}
place(root, 0, "");

const encoded = [...WORD].map((ch) => codes.get(ch) ?? "");
const huffmanBits = encoded.join("").length;
const fixedBits = WORD.length * Math.ceil(Math.log2(counts.size));
const entropyBits =
  WORD.length *
  [...counts.values()].reduce(
    (s, c) => s + (c / WORD.length) * Math.log2(WORD.length / c),
    0,
  );

function HuffmanFigure({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 520 350"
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
        {en ? "Huffman tree for abracadabra" : "abracadabra 的 Huffman 树"}
      </title>
      {edges.map(({ a, b, bit }) => (
        <g key={`${a.node.id}-${b.node.id}`}>
          <line
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="var(--r-line)"
            strokeWidth={1.5}
          />
          <text
            x={(a.x + b.x) / 2 + (bit === "0" ? -12 : 12)}
            y={(a.y + b.y) / 2}
            fontSize={14}
            textAnchor="middle"
            fill="var(--r-accent)"
          >
            {bit}
          </text>
        </g>
      ))}
      {placed.map(({ node, x, y }) => {
        const leaf = !node.left;
        return (
          <g key={node.id}>
            <circle
              cx={x}
              cy={y}
              r={17}
              fill="var(--r-paper)"
              stroke={leaf ? "var(--r-gold)" : "var(--r-text)"}
              strokeWidth={leaf ? 2 : 1.2}
            />
            <text
              x={x}
              y={y + 5}
              fontSize={14}
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {node.w}
            </text>
            {leaf && (
              <>
                <text
                  x={x}
                  y={y + 38}
                  fontSize={16}
                  fontStyle="italic"
                  textAnchor="middle"
                  fill="var(--r-text)"
                >
                  {node.name}
                </text>
                <text
                  x={x}
                  y={y + 56}
                  fontSize={14}
                  textAnchor="middle"
                  fill="var(--r-gold)"
                >
                  {codes.get(node.name)}
                </text>
              </>
            )}
          </g>
        );
      })}
      <text
        x={260}
        y={340}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-muted)"
      >
        {`${encoded.join(" ")}  (${huffmanBits} ${en ? "bits" : "比特"})`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 信息论与编码", "Classic problem · Information & coding"],
  meta: [
    "约 20 分钟 · 前置：二叉树、几何级数",
    "About 20 min · Needs: binary trees, geometric series",
  ],
  neighbours: [
    "entropy",
    "greedy-method",
    "error-correcting-codes",
    "information",
  ],
  history: [
    [
      "1948",
      "Shannon 用码长 ⌈log₂(1/p)⌉ 的码说明平均码长可以做到比熵多不到 1 比特。",
      "Shannon uses lengths ⌈log₂(1/p)⌉ to show the average length can come within one bit of the entropy.",
    ],
    [
      "1949",
      "Kraft 在硕士论文中给出前缀码码长的充要条件。",
      "Kraft's master's thesis characterises the possible lengths of prefix codes.",
    ],
    [
      "1952",
      "Huffman 在 Fano 的研究生课程中发现了自底向上合并的最优算法。",
      "Huffman, as a graduate student in Fano's course, finds the optimal bottom-up merging algorithm.",
    ],
    [
      "1956",
      "McMillan 证明唯一可译码也满足 Kraft 不等式，前缀码因此不吃亏。",
      "McMillan shows uniquely decodable codes obey Kraft's inequality too, so prefix codes lose nothing.",
    ],
    [
      "1971",
      "Hu 与 Tucker 解决了保持字母顺序的最优前缀码；Knuth 给出最优二叉搜索树的 O(n²) 算法。",
      "Hu and Tucker solve optimal order-preserving (alphabetic) codes; Knuth gives an O(n²) algorithm for optimal binary search trees.",
    ],
    [
      "1975",
      "Elias 提出给任意正整数编码的通用前缀码（γ 码与 δ 码）。",
      "Elias introduces universal prefix codes for the positive integers (the γ and δ codes).",
    ],
  ],
  papers: [
    [
      "1949",
      "L. G. Kraft. A device for quantizing, grouping, and coding amplitude-modulated pulses. MS thesis, MIT, 1949.",
    ],
    [
      "1952",
      "D. A. Huffman. A method for the construction of minimum-redundancy codes. Proceedings of the IRE 40(9).",
    ],
    [
      "1956",
      "B. McMillan. Two inequalities implied by unique decipherability. IRE Transactions on Information Theory 2(4).",
    ],
    [
      "1975",
      "P. Elias. Universal codeword sets and representations of the integers. IEEE Transactions on Information Theory 21(2).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Glue the codewords 0, 10, 11 together with no separators, say 0100110,
        and the message still reads back uniquely. Which sets of codeword
        lengths allow this, and which choice is cheapest?
      </>
    ) : (
      <>
        把码字 0、10、11 不加分隔符地串起来，比如
        0100110，读回来仍只有一种拆法。什么样的码长组合能做到这一点？哪一种最省？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "Codewords are leaves of a tree" : "码字是一棵树的叶子"}</h2>
        <p>
          {en ? (
            <>
              Draw a binary tree: go left on 0, right on 1. Put each codeword at
              the node its bits lead to. If no codeword sits on the path to
              another, the code is a <b>prefix code</b>: every codeword is a
              leaf. The decoder walks down from the root, and the moment it
              reaches a leaf it outputs that symbol and jumps back to the root.
              No lookahead, no separators.
            </>
          ) : (
            <>
              画一棵二叉树：读到 0 往左，读到 1
              往右。把每个码字放在它的比特串走到的结点上。如果没有一个码字位于另一个码字的路径上，这个码就是
              <b>前缀码</b>
              ：所有码字都是叶子。译码器从树根往下走，一碰到叶子就输出对应符号，再跳回树根。不必向后看，也不需要分隔符。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              A codeword of length ℓ claims a 2<sup>−ℓ</sup> share of the tree:
              below depth ℓ, all of its would-be descendants are now off-limits.
              Short codewords are expensive in this budget, long ones cheap, and
              the total share can never exceed 1. That one sentence is
              Kraft&apos;s inequality, and it is the whole constraint.
            </>
          ) : (
            <>
              一个长为 ℓ 的码字占掉整棵树 2<sup>−ℓ</sup>{" "}
              的份额：它下面所有可能的后代都不能再用。短码字在这份预算里很贵，长码字很便宜，总份额永远不超过
              1。这句话就是 Kraft 不等式，而且这就是全部约束。
            </>
          )}
        </p>
        <p>
          {en
            ? "So the design question becomes: spend the budget so that frequent symbols get short words. Huffman's answer is greedy: the two rarest symbols should become siblings at the bottom of the tree."
            : "于是设计问题变成：怎样花这份预算，让常见符号拿到短码字。Huffman 的答案是贪心的：最罕见的两个符号应当在树底做兄弟。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en ? "Huffman-code abracadabra" : "给 abracadabra 做 Huffman 编码"}
        </h2>
        <p>
          {en ? (
            <>
              Count the letters:{" "}
              {[...counts].map(([c, n]) => `${c} × ${n}`).join(", ")}. Treat
              each letter as a one-node tree weighted by its count, and
              repeatedly merge the two lightest trees:
            </>
          ) : (
            <>
              先数字母：{[...counts].map(([c, n]) => `${c} × ${n}`).join("，")}
              。把每个字母看成一棵以出现次数为权重的单点树，反复合并最轻的两棵：
            </>
          )}
        </p>
        <p>
          {merges
            .map(
              ({ left, right, parent }) =>
                `${left.name}(${left.w}) + ${right.name}(${right.w}) → ${parent.name}(${parent.w})`,
            )
            .join(en ? ";  " : "；  ")}
        </p>
        <p>
          {en ? (
            <>
              Reading 0 for left and 1 for right gives the codewords in Figure
              1. The word costs {huffmanBits} bits, against {fixedBits} for a
              fixed 3-bit code; the entropy bound is about{" "}
              {entropyBits.toFixed(2)} bits. To decode, start at the root: 0
              reaches <M>a</M> at once, 1-1-0 reaches <M>b</M>, and so on.
            </>
          ) : (
            <>
              左记 0、右记 1，就得到图 1 中的码字。整个单词共用 {huffmanBits}{" "}
              比特，定长 3 比特码要 {fixedBits} 比特，熵给出的下界约为{" "}
              {entropyBits.toFixed(2)} 比特。译码时从根出发：读到 0 立即到达{" "}
              <M>a</M>，读到 1-1-0 到达 <M>b</M>，依此类推。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "The Huffman tree for abracadabra (ties broken by creation order). Node labels are weights; gold leaves carry the letter and its codeword. Bottom: the encoded word."
              : "abracadabra 的 Huffman 树（权重相同时先建的结点优先）。结点中的数字是权重；金色叶子下方是字母和它的码字。底部是编码后的整个单词。"
          }
        >
          <HuffmanFigure en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en ? "Kraft–McMillan and Huffman" : "Kraft–McMillan 与 Huffman"}
        </h2>
        <p>
          {en ? (
            <>
              A binary code assigns each of <M>m</M> symbols a codeword of
              length ℓ<sub>i</sub>. It is <i>prefix-free</i> if no codeword is a
              prefix of another, and <i>uniquely decodable</i> if every finite
              concatenation of codewords has exactly one parse. Prefix-free
              codes are uniquely decodable; the converse fails (0, 01 is
              uniquely decodable but not prefix-free).
            </>
          ) : (
            <>
              二进制码给 <M>m</M> 个符号各分配一个长为 ℓ<sub>i</sub>{" "}
              的码字。若没有一个码字是另一个的前缀，称为<i>前缀码</i>
              ；若码字的任意有限串联都只有一种拆法，称为<i>唯一可译码</i>
              。前缀码必唯一可译；反之不然（0、01 唯一可译，却不是前缀码）。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Kraft 1949, McMillan 1956"
              : "定理 · Kraft 1949，McMillan 1956"
          }
        >
          <MathFormula
            value={String.raw`\text{uniquely decodable code with lengths } \ell_1,\dots,\ell_m \;\Longrightarrow\; \sum_{i=1}^{m} 2^{-\ell_i} \le 1,`}
          />
          <p>
            {en
              ? "and conversely, whenever lengths satisfy this inequality, a prefix code with exactly these lengths exists."
              : "反过来，只要码长满足这个不等式，就存在恰好具有这些码长的前缀码。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={en ? "Theorem · Huffman 1952" : "定理 · Huffman 1952"}
        >
          <p>
            {en
              ? "For probabilities p₁, …, pₘ, repeatedly merging the two least probable items yields a prefix code minimising the expected length over all uniquely decodable codes:"
              : "给定概率 p₁, …, pₘ，反复合并概率最小的两项，得到的前缀码在所有唯一可译码中使平均码长最小："}
          </p>
          <MathFormula
            value={String.raw`L_{\mathrm{Huff}} = \min\Big\{ \sum_{i} p_i \ell_i \;:\; \sum_i 2^{-\ell_i} \le 1,\ \ell_i \in \mathbb{Z}_{\ge 0} \Big\}.`}
          />
        </Box>
        <p>
          {en
            ? "The first theorem turns code design into integer optimisation over lengths alone; the second solves that optimisation greedily."
            : "第一条定理把编码设计化成只关于码长的整数优化；第二条定理用贪心把这个优化解掉。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Budgets, powers and an exchange" : "预算、乘方与交换"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Prefix codes: disjoint dyadic intervals."
              : "前缀码：互不相交的二进区间。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Map a codeword <M>w</M> of length ℓ to the interval [0.<M>w</M>,
                0.<M>w</M> + 2<sup>−ℓ</sup>) ⊂ [0, 1), reading <M>w</M> as a
                binary fraction. This interval is exactly the set of reals whose
                binary expansion starts with <M>w</M>. Two intervals overlap iff
                one codeword is a prefix of the other, so for a prefix code they
                are disjoint, and their lengths sum to at most 1.
              </>
            ) : (
              <>
                把长为 ℓ 的码字 <M>w</M> 当作二进制小数，对应区间 [0.<M>w</M>,
                0.<M>w</M> + 2<sup>−ℓ</sup>) ⊂ [0,
                1)。这个区间恰好是二进制展开以 <M>w</M>{" "}
                开头的实数全体。两个区间相交当且仅当一个码字是另一个的前缀，所以前缀码的区间互不相交，总长不超过
                1。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Converse: stack the intervals left to right."
              : "反方向：把区间从左往右排。"
          }
        >
          <p>
            {en ? (
              <>
                Sort ℓ<sub>1</sub> ≤ … ≤ ℓ<sub>m</sub> and put <M>a</M>
                <sub>i</sub> = Σ<sub>j&lt;i</sub> 2<sup>−ℓj</sup>. Every earlier
                term is a multiple of 2<sup>−ℓi</sup>, so <M>a</M>
                <sub>i</sub> has an exact ℓ<sub>i</sub>-bit expansion, and{" "}
                <M>a</M>
                <sub>i</sub> + 2<sup>−ℓi</sup> = <M>a</M>
                <sub>i+1</sub> ≤ 1 keeps it below 1. Take those ℓ<sub>i</sub>{" "}
                bits as codeword <M>i</M>. The intervals [<M>a</M>
                <sub>i</sub>, <M>a</M>
                <sub>i+1</sub>) are consecutive and disjoint, hence by step 1
                the code is prefix-free.
              </>
            ) : (
              <>
                将码长排序 ℓ<sub>1</sub> ≤ … ≤ ℓ<sub>m</sub>，令 <M>a</M>
                <sub>i</sub> = Σ<sub>j&lt;i</sub> 2<sup>−ℓj</sup>
                。前面每一项都是 2<sup>−ℓi</sup> 的整数倍，所以 <M>a</M>
                <sub>i</sub> 恰有 ℓ<sub>i</sub> 位二进制展开；又 <M>a</M>
                <sub>i</sub> + 2<sup>−ℓi</sup> = <M>a</M>
                <sub>i+1</sub> ≤ 1，保证它小于 1。取这 ℓ<sub>i</sub> 位作为第{" "}
                <M>i</M> 个码字。区间 [<M>a</M>
                <sub>i</sub>, <M>a</M>
                <sub>i+1</sub>) 首尾相接、互不相交，由第一步知这是前缀码。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "McMillan: raise the sum to the k-th power."
              : "McMillan：把和式取 k 次方。"
          }
        >
          <p>
            {en
              ? "Let S = Σ 2^(−ℓᵢ) and L = max ℓᵢ. Expanding the k-th power sums over all k-tuples of codewords; group the tuples by the total length t of their concatenation:"
              : "令 S = Σ 2^(−ℓᵢ)，L = max ℓᵢ。展开 k 次方就是对所有 k 元码字组求和；按串联后的总长 t 分组："}
          </p>
          <MathFormula
            value={String.raw`S^k = \sum_{t=k}^{kL} N_t\, 2^{-t} \;\le\; \sum_{t=k}^{kL} 2^{t}\, 2^{-t} \;\le\; kL.`}
          />
          <p>
            {en
              ? "Here N_t ≤ 2^t because unique decodability makes distinct tuples produce distinct strings of length t. So S ≤ (kL)^(1/k) for every k, and letting k → ∞ gives S ≤ 1."
              : "这里 N_t ≤ 2^t，因为唯一可译意味着不同的码字组串联出不同的长为 t 的串。于是对每个 k 都有 S ≤ (kL)^(1/k)，令 k → ∞ 得 S ≤ 1。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Huffman: the two rarest can be deepest siblings."
              : "Huffman：最罕见的两个可以做最深的兄弟。"
          }
        >
          <p>
            {en ? (
              <>
                By step 3 it suffices to beat all prefix codes. In an optimal
                code tree every internal node has two children (otherwise
                contract it), so a deepest leaf has a leaf sibling. Swapping the
                two least probable symbols <M>x</M>, <M>y</M> into these two
                deepest slots cannot increase Σ <M>p</M>
                <sub>i</sub>ℓ<sub>i</sub>, since it moves smaller probabilities
                down. Now merge <M>x</M>, <M>y</M> into one symbol of
                probability <M>p</M>
                <sub>x</sub> + <M>p</M>
                <sub>y</sub>: any tree <M>T</M> with <M>x</M>, <M>y</M> as
                siblings costs exactly <M>p</M>
                <sub>x</sub> + <M>p</M>
                <sub>y</sub> more than the contracted tree. Minimising over{" "}
                <M>T</M> is therefore the same as solving the smaller instance,
                which Huffman does by induction.
              </>
            ) : (
              <>
                由第三步，只需与所有前缀码比较。最优码树中每个内部结点都有两个孩子（否则可以收缩），所以最深的叶子必有一个叶子兄弟。把概率最小的两个符号{" "}
                <M>x</M>、<M>y</M> 换到这两个最深位置，不会增加 Σ <M>p</M>
                <sub>i</sub>ℓ<sub>i</sub>，因为这只是把较小的概率往下移。再把{" "}
                <M>x</M>、<M>y</M> 合并成概率为 <M>p</M>
                <sub>x</sub> + <M>p</M>
                <sub>y</sub> 的新符号：任何让 <M>x</M>、<M>y</M> 做兄弟的树{" "}
                <M>T</M>，代价恰好比收缩后的树多 <M>p</M>
                <sub>x</sub> + <M>p</M>
                <sub>y</sub>。因此对 <M>T</M>{" "}
                求最小，等价于解规模小一的同类问题，而 Huffman
                正是递归地这样做的。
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
            ? "Karp's problem (1961): when the code letters have unequal costs (say a dot is cheaper than a dash), is finding a minimum-cost prefix code solvable in polynomial time, or NP-hard? Neither is known."
            : "Karp 问题（1961）：若码元的代价不等（比如“点”比“划”便宜），求最小代价前缀码能否在多项式时间内完成，还是 NP 困难？两者都未知。"}
        </li>
        <li>
          {en
            ? "Order-preserving codes with weights on leaves only take O(n log n) (Hu–Tucker), but for optimal binary search trees with key and gap weights nothing faster than Knuth's O(n²) is known. Is o(n²) possible?"
            : "只在叶子上有权重的保序编码可在 O(n log n) 内求出（Hu–Tucker），但同时给键和间隙赋权的最优二叉搜索树，至今没有比 Knuth 的 O(n²) 更快的精确算法。能否做到 o(n²)？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
