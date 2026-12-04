"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";
import { TcsKW } from "../tcs-kw";

// Polynomial fingerprints for equality over F_13, evaluated in code.
const p = 13;
const xs = "101101";
const ys = "100111";
function evalPoly(bits: string, r: number) {
  let v = 0;
  let power = 1;
  for (const b of bits) {
    v = (v + Number(b) * power) % p;
    power = (power * r) % p;
  }
  return v;
}
const points = Array.from({ length: p }, (_, r) => ({
  r,
  a: evalPoly(xs, r),
  b: evalPoly(ys, r),
}));
const collisions = points.filter((q) => q.a === q.b).map((q) => q.r);
const colW = 36;
const x0 = 72;

function FingerprintFigure({ en }: { en: boolean }) {
  const rows: [string, (q: (typeof points)[number]) => number, number][] = [
    ["r", (q) => q.r, 40],
    ["A(r)", (q) => q.a, 84],
    ["B(r)", (q) => q.b, 124],
  ];
  return (
    <svg
      viewBox="0 0 548 190"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
      role="img"
      aria-label={
        en
          ? "Fingerprints of two strings at every point of the field with 13 elements"
          : "两个串在 13 元域每一点上的指纹"
      }
    >
      {collisions.map((r) => (
        <rect
          key={r}
          x={x0 + r * colW + 2}
          y={60}
          width={colW - 4}
          height={78}
          rx={4}
          fill="var(--r-gold)"
          fillOpacity={0.3}
          stroke="var(--r-gold)"
        />
      ))}
      {rows.map(([label, get, y]) => (
        <g key={label}>
          <text
            x={12}
            y={y + 5}
            fontSize={14}
            fill="var(--r-muted)"
            fontFamily="var(--c-serif)"
            fontStyle="italic"
          >
            {label}
          </text>
          {points.map((q) => (
            <text
              key={q.r}
              x={x0 + q.r * colW + colW / 2}
              y={y + 5}
              fontSize={label === "r" ? 13 : 15}
              textAnchor="middle"
              fill={label === "r" ? "var(--r-muted)" : "var(--r-text)"}
            >
              {get(q)}
            </text>
          ))}
        </g>
      ))}
      <line x1={x0} y1={58} x2={x0 + p * colW} y2={58} stroke="var(--r-line)" />
      <text x={12} y={176} fontSize={14} fill="var(--r-text)">
        {en
          ? `x = ${xs}, y = ${ys}: equal at ${collisions.length} of ${p} points (at most 5 possible)`
          : `x = ${xs}，y = ${ys}：在 ${p} 个点中有 ${collisions.length} 个相等（至多 5 个）`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: [
    "学科分支 · 数据流与受限模型",
    "Branch · Streaming & resource models",
  ],
  meta: [
    "约 25 分钟 · 前置：二叉树、有限域上的多项式、布尔公式",
    "About 25 min · Needs: binary trees, polynomials over finite fields, Boolean formulas",
  ],
  neighbours: [
    "index",
    "log-rank",
    "decision-trees",
    "rectangles",
    "information-complexity",
  ],
  history: [
    [
      "1979",
      "Yao 提出两方通信模型。",
      "Yao introduces the two-party communication model.",
    ],
    [
      "1986",
      "Babai、Frankl 与 Simon 定义通信复杂性中的复杂度类，如 Pᶜᶜ、NPᶜᶜ 与多项式谱系。",
      "Babai, Frankl and Simon define communication complexity classes such as Pᶜᶜ, NPᶜᶜ and the polynomial hierarchy.",
    ],
    [
      "1988",
      "Karchmer 与 Wigderson 把公式深度刻画为一个通信游戏，并证明单调 st-连通性需要 Ω(log² n) 深度。",
      "Karchmer and Wigderson characterize formula depth by a communication game and prove that monotone st-connectivity needs depth Ω(log² n).",
    ],
    [
      "1991",
      "Newman 证明私有随机数只比公共随机数多 O(log n) 比特。",
      "Newman shows private coins cost only O(log n) more bits than public coins.",
    ],
    [
      "1997",
      "Raz 与 McKenzie 证明第一个查询到通信的“提升”定理，分离单调 NC 谱系。",
      "Raz and McKenzie prove the first query-to-communication lifting theorem, separating the monotone NC hierarchy.",
    ],
    [
      "1997",
      "Kushilevitz 与 Nisan 出版教科书《Communication Complexity》。",
      "Kushilevitz and Nisan publish the textbook Communication Complexity.",
    ],
    [
      "2015",
      "Göös、Pitassi 与 Watson 用提升定理分离确定性通信与划分数。",
      "Göös, Pitassi and Watson use lifting to separate deterministic communication from the partition number.",
    ],
  ],
  papers: [
    [
      "1979",
      "A. C.-C. Yao. Some complexity questions related to distributive computing. STOC, 1979.",
    ],
    [
      "1990",
      "M. Karchmer, A. Wigderson. Monotone circuits for connectivity require super-logarithmic depth. SIAM Journal on Discrete Mathematics 3(2), 1990.",
    ],
    [
      "1991",
      "I. Newman. Private vs. common random bits in communication complexity. Information Processing Letters 39(2), 1991.",
    ],
    [
      "1997",
      "E. Kushilevitz, N. Nisan. Communication Complexity. Cambridge University Press, 1997.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Two parties each hold half of the input and want the value of a
        function. Counting only the bits they exchange, how cheap can it be, and
        why do these counts bound so many other models?
      </>
    ) : (
      <>
        两个人各握一半输入，要算出一个函数值。只数他们交换的比特，最少要多少？为什么这个数能给那么多别的模型定下界？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "Charge only for talking" : "只为说话付费"}</h2>
        <p>
          {en ? (
            <>
              In <b>communication complexity</b> Alice gets <M>x</M>, Bob gets{" "}
              <M>y</M>, and both have unlimited computing power. The only cost
              is the number of bits sent. Sending all of <M>x</M> always works,
              so <M>n</M> + 1 bits suffice for any function of two <M>n</M>
              -bit inputs; the question is when one can do much better.
            </>
          ) : (
            <>
              在<b>通信复杂性</b>中，Alice 拿到 <M>x</M>，Bob 拿到 <M>y</M>
              ，两人的计算能力不受限制，唯一的代价是发出的比特数。把 <M>
                x
              </M>{" "}
              全部发过去总是可行的，所以对两个 <M>n</M> 位输入的任何函数，
              <M>n</M> + 1 比特都够了；问题是什么时候能大大少于它。
            </>
          )}
        </p>
        <p>
          {en
            ? "Ignoring computation makes lower bounds provable. Many resource-bounded machines secretly contain a conversation: a streaming algorithm hands its memory from one half of the stream to the other; a circuit or formula can be split between two players; a data structure query talks to its table. Whenever a machine can be cut in two and the traffic across the cut is small, a communication lower bound becomes a lower bound for the machine."
            : "不计计算量，正是为了让下界可证。许多受限的机器里都藏着一场对话：流算法把内存从数据流的前半段交给后半段；电路或公式可以拆给两个人执行；数据结构的查询与存储表来回问答。只要机器能切成两半、跨越切口的信息很少，通信下界就变成了这台机器的下界。"}
        </p>
        <p>
          {en
            ? "Randomness changes the picture sharply. Deciding whether x = y costs n + 1 bits deterministically, but only a constant number with shared random bits."
            : "随机性让局面大变。判定 x = y 在确定性协议下要 n + 1 比特，若双方共享随机数，只需常数个比特。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en ? "Compare fingerprints, not strings" : "比较指纹，而不是整串"}
        </h2>
        <p>
          {en ? (
            <>
              Read <M>x</M> = <M>x</M>
              <sub>0</sub>…<M>x</M>
              <sub>n−1</sub> as the polynomial <M>A</M>(<M>z</M>) = Σ <M>x</M>
              <sub>k</sub>
              <M>z</M>
              <sup>k</sup> over a prime field F<sub>p</sub>, and <M>y</M> as{" "}
              <M>B</M>(<M>z</M>). Alice picks a random <M>r</M>, sends <M>r</M>{" "}
              and <M>A</M>(<M>r</M>), and Bob compares with <M>B</M>(<M>r</M>
              ). Below, <M>n</M> = 6 and <M>p</M> = 13; every column is one
              possible <M>r</M>.
            </>
          ) : (
            <>
              把 <M>x</M> = <M>x</M>
              <sub>0</sub>…<M>x</M>
              <sub>n−1</sub> 读成素域 F<sub>p</sub> 上的多项式 <M>A</M>(<M>z</M>
              ) = Σ <M>x</M>
              <sub>k</sub>
              <M>z</M>
              <sup>k</sup>，<M>y</M> 同样读成 <M>B</M>(<M>z</M>)。Alice 随机取{" "}
              <M>r</M>，发送 <M>r</M> 与 <M>A</M>(<M>r</M>)，Bob 与 <M>B</M>(
              <M>r</M>) 比较。下图中 <M>n</M> = 6，<M>p</M> =
              13，每一列是一个可能的 <M>r</M>。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Gold columns are the r where A(r) = B(r) although x ≠ y: r = ${collisions.join(", ")}. A − B is a nonzero polynomial of degree ≤ 5, so it has at most 5 roots; the protocol errs with probability ${collisions.length}/${p} here, ≤ 5/13 always.`
              : `金色列是 x ≠ y 却有 A(r) = B(r) 的 r：r = ${collisions.join("、")}。A − B 是次数 ≤ 5 的非零多项式，至多 5 个根；这里出错概率是 ${collisions.length}/${p}，任何情况下都 ≤ 5/13。`
          }
        >
          <FingerprintFigure en={en} />
        </Figure>
        <p>
          {en
            ? "Communication games also run in reverse, turning circuits into conversations. Try one move of the Karchmer–Wigderson game below; the proof section shows that the length of this game is exactly formula depth."
            : "通信游戏还能反过来，把电路变成对话。在下面走一步 Karchmer–Wigderson 游戏；证明一节会说明，这个游戏的长度恰好等于公式深度。"}
        </p>
        <TcsKW en={en} />
      </>
    ),
    formal: (
      <>
        <h2>
          {en ? "Models and two landmark theorems" : "模型与两个里程碑定理"}
        </h2>
        <p>
          {en ? (
            <>
              A <i>protocol</i> is a binary tree: each internal node is owned by
              Alice or Bob and labelled by a function of the owner&apos;s input
              choosing the child; each leaf is labelled by an output. D(<M>f</M>
              ) is the least depth of a protocol computing <M>f</M>. R
              <sup>pub</sup>
              <sub>ε</sub>(<M>f</M>) allows shared random bits and error ≤ ε on
              every input; R<sup>priv</sup>
              <sub>ε</sub>(<M>f</M>) allows only private ones. EQ
              <sub>n</sub>(<M>x</M>, <M>y</M>) = 1 iff <M>x</M> = <M>y</M>.
            </>
          ) : (
            <>
              <i>协议</i>是一棵二叉树：每个内部节点归 Alice 或 Bob
              所有，由所有者输入的某个函数决定走向哪个孩子；每片叶子标一个输出。D(
              <M>f</M>) 是计算 <M>f</M> 的协议的最小深度。R<sup>pub</sup>
              <sub>ε</sub>(<M>f</M>) 允许共享随机数、对每个输入出错 ≤ ε；R
              <sup>priv</sup>
              <sub>ε</sub>(<M>f</M>) 只允许私有随机数。EQ<sub>n</sub>(<M>x</M>,{" "}
              <M>y</M>) = 1 当且仅当 <M>x</M> = <M>y</M>。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={en ? "Theorem · equality" : "定理 · 相等函数"}
        >
          <MathFormula
            value={String.raw`D(\mathrm{EQ}_n) = n+1, \qquad R^{\mathrm{priv}}_{1/3}(\mathrm{EQ}_n) = \Theta(\log n), \qquad R^{\mathrm{pub}}_{2^{-k}}(\mathrm{EQ}_n) \le k+1`}
          />
        </Box>
        <p>
          {en ? (
            <>
              For a Boolean <M>f</M> on {"{0,1}"}
              <sup>n</sup>, the <i>Karchmer–Wigderson game</i> KW<sub>f</sub>{" "}
              gives Alice some <M>x</M> with <M>f</M>(<M>x</M>) = 1 and Bob some{" "}
              <M>y</M> with <M>f</M>(<M>y</M>) = 0; they must agree on a
              coordinate <M>i</M> with <M>x</M>
              <sub>i</sub> ≠ <M>y</M>
              <sub>i</sub>. Let depth(<M>f</M>) be the least depth of a formula
              with fan-in-two AND and OR gates over literals <M>x</M>
              <sub>i</sub>, ¬<M>x</M>
              <sub>i</sub>.
            </>
          ) : (
            <>
              对 {"{0,1}"}
              <sup>n</sup> 上的布尔函数 <M>f</M>，<i>Karchmer–Wigderson 游戏</i>{" "}
              KW<sub>f</sub> 给 Alice 某个 <M>f</M>(<M>x</M>) = 1 的 <M>x</M>
              ，给 Bob 某个 <M>f</M>(<M>y</M>) = 0 的 <M>y</M>
              ，两人须商定一个坐标 <M>i</M> 使 <M>x</M>
              <sub>i</sub> ≠ <M>y</M>
              <sub>i</sub>。记 depth(<M>f</M>) 为以文字 <M>x</M>
              <sub>i</sub>、¬<M>x</M>
              <sub>i</sub> 为叶、用二元与门和或门搭成的公式的最小深度。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Karchmer–Wigderson 1988"
              : "定理 · Karchmer–Wigderson 1988"
          }
        >
          <MathFormula
            value={String.raw`\operatorname{depth}(f) = D(\mathrm{KW}_f)`}
          />
          <p>
            {en
              ? "The monotone version holds too: in the game where the answer must satisfy xᵢ = 1, yᵢ = 0, the cost equals monotone formula depth."
              : "单调版本同样成立：若要求答案满足 xᵢ = 1、yᵢ = 0，游戏的代价等于单调公式深度。"}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Fingerprints and formula games" : "指纹与公式游戏"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Fingerprinting: a nonzero polynomial has few roots."
              : "指纹：非零多项式的根很少。"
          }
          open
        >
          <p>
            {en
              ? "Choose a prime p with 3n < p ≤ 6n (Bertrand's postulate). If x = y the protocol always accepts. If x ≠ y, A − B is a nonzero polynomial of degree at most n − 1 over F_p, so it vanishes on at most n − 1 of the p points, and the error is below 1/3. The message (r, A(r)) has 2⌈log₂ p⌉ = O(log n) bits, using only Alice's private coin. With shared coins, Alice can instead send k parities ⟨x, s_j⟩ mod 2 for public random strings s_j; each differs from Bob's with probability exactly 1/2 when x ≠ y, giving error 2^(−k)."
              : "取素数 p 满足 3n < p ≤ 6n（Bertrand 公设保证存在）。若 x = y，协议总是接受。若 x ≠ y，A − B 是 F_p 上次数至多 n − 1 的非零多项式，在 p 个点中至多 n − 1 个点取零，所以出错概率小于 1/3。消息 (r, A(r)) 只有 2⌈log₂p⌉ = O(log n) 比特，只用到 Alice 的私有随机数。若共享随机数，Alice 可以改发 k 个奇偶位 ⟨x, s_j⟩ mod 2，s_j 是公共随机串；x ≠ y 时每一位与 Bob 的不同的概率恰为 1/2，出错概率为 2^(−k)。"}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Formula → protocol: walk down from the root."
              : "公式 → 协议：从根往下走。"
          }
        >
          <p>
            {en
              ? "Keep the invariant: the current gate g has g(x) = 1 and g(y) = 0. It holds at the root. At g = g₁ ∨ g₂, both children are 0 on y and at least one is 1 on x, so Alice names that child (one bit). At g = g₁ ∧ g₂, both are 1 on x and one is 0 on y, so Bob names it. At a leaf, a literal true on x and false on y, i.e. xᵢ or ¬xᵢ, forces xᵢ ≠ yᵢ. The number of bits is the depth of the formula."
              : "保持不变式：当前门 g 满足 g(x) = 1、g(y) = 0。在根处成立。若 g = g₁ ∨ g₂，两个孩子在 y 上都为 0，在 x 上至少一个为 1，由 Alice 指出那个孩子（1 比特）。若 g = g₁ ∧ g₂，两个孩子在 x 上都为 1，在 y 上至少一个为 0，由 Bob 指出。走到叶子时，文字 xᵢ 或 ¬xᵢ 在 x 上为真、在 y 上为假，所以 xᵢ ≠ yᵢ。发送的比特数就是公式深度。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Protocol → formula: turn each node into a gate."
              : "协议 → 公式：把每个节点变成一个门。"
          }
        >
          <p>
            {en
              ? "Each protocol node v carries a rectangle X_v × Y_v ⊆ f⁻¹(1) × f⁻¹(0). Build F_v with F_v = 1 on X_v and 0 on Y_v, by induction from the leaves. At a leaf answering i, all pairs differ at i; for x, x′ ∈ X_v and any y ∈ Y_v, x_i ≠ y_i ≠ x′_i forces x_i = x′_i, so x_i is constant on X_v and y_i is the opposite constant on Y_v. Take F_v = xᵢ or ¬xᵢ accordingly. At an Alice node X_v splits into X₀ ∪ X₁ with Y unchanged: set F_v = F₀ ∨ F₁. At a Bob node set F_v = F₀ ∧ F₁. At the root F equals f on all inputs, with depth equal to the protocol depth."
              : "协议的每个节点 v 对应一块矩形 X_v × Y_v ⊆ f⁻¹(1) × f⁻¹(0)。从叶子往上归纳，构造 F_v 使它在 X_v 上为 1、在 Y_v 上为 0。在输出 i 的叶子处，所有输入对都在第 i 位不同；对 x, x′ ∈ X_v 和任一 y ∈ Y_v，由 x_i ≠ y_i ≠ x′_i 得 x_i = x′_i，所以 x_i 在 X_v 上恒定，y_i 在 Y_v 上取相反的常值，相应地取 F_v = xᵢ 或 ¬xᵢ。在 Alice 节点，X_v 分成 X₀ ∪ X₁ 而 Y 不变，令 F_v = F₀ ∨ F₁；在 Bob 节点令 F_v = F₀ ∧ F₁。到根时 F 在所有输入上等于 f，深度等于协议深度。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "What the equivalence buys, and what is omitted."
              : "这个等价带来了什么，又省略了什么。"
          }
        >
          <p>
            {en
              ? "Formula lower bounds become communication lower bounds for a search problem. Karchmer and Wigderson used the monotone game to show that st-connectivity needs monotone depth Ω(log² n), matching the O(log² n) of repeated squaring. We omit that argument, as well as the lower bound R^priv(EQ) = Ω(log n) and D(EQ) ≥ n + 1, whose proof is the fooling-set argument in the rectangle article."
              : "公式下界由此化为一个搜索问题的通信下界。Karchmer 与 Wigderson 用单调游戏证明 st-连通性需要 Ω(log² n) 的单调深度，与反复平方的 O(log² n) 相符。这个论证从略；R^priv(EQ) = Ω(log n) 与 D(EQ) ≥ n + 1 的证明也从略，后者即“单色矩形”一文中的迷惑集论证。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "Karchmer–Raz–Wigderson conjecture: is the KW game of a composed function f ∘ g about as hard as the two games played in sequence? It would imply P ⊄ NC¹."
            : "Karchmer–Raz–Wigderson 猜想：复合函数 f ∘ g 的 KW 游戏是否几乎和依次玩两个游戏一样难？它将推出 P ⊄ NC¹。"}
        </li>
        <li>
          {en
            ? "Query-to-communication lifting is known with gadgets of about log n bits. Does it hold with a constant-size gadget?"
            : "查询到通信的提升定理目前需要约 log n 比特的小部件。用常数大小的小部件是否也成立？"}
        </li>
        <li>
          {en
            ? "Is deterministic communication polynomial in the logarithm of the rank? (See the log-rank conjecture.)"
            : "确定性通信是否被秩的对数的多项式所控制？（见 log-rank 猜想。）"}
        </li>
      </ol>
    ),
  }),
};

export default article;
