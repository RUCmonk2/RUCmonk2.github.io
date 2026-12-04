"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// The INDEX → distinct-elements reduction, computed so the figure cannot disagree with itself.
const xBits = "1011001";
const query = 2; // Bob's index, 1-based
const aliceTokens = [...xBits]
  .map((b, k) => (b === "1" ? k + 1 : 0))
  .filter((k) => k > 0);
const before = new Set(aliceTokens).size;
const after = new Set([...aliceTokens, query]).size;
const decoded = after > before ? 0 : 1;
const step = 52;
const left = 150;
const cx = (k: number) => left + (k - 1) * step + step / 2;

function ReductionFigure({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 540 300"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
      role="img"
      aria-label={
        en
          ? "Reducing INDEX to counting distinct elements"
          : "把 INDEX 归约到不同元素计数"
      }
    >
      <text x={16} y={42} fontSize={14} fill="var(--r-text)">
        {en ? "Alice: x =" : "Alice：x ="}
      </text>
      {[...xBits].map((b, k) => (
        <g key={k}>
          <rect
            x={left + k * step + 4}
            y={20}
            width={step - 8}
            height={34}
            fill={b === "1" ? "var(--r-gold)" : "var(--r-paper)"}
            fillOpacity={b === "1" ? 0.35 : 1}
            stroke={k + 1 === query ? "var(--r-accent)" : "var(--r-line)"}
            strokeWidth={k + 1 === query ? 2.5 : 1}
          />
          <text
            x={cx(k + 1)}
            y={43}
            fontSize={16}
            textAnchor="middle"
            fill="var(--r-text)"
            fontFamily="var(--c-serif)"
          >
            {b}
          </text>
          <text
            x={cx(k + 1)}
            y={72}
            fontSize={13}
            textAnchor="middle"
            fill="var(--r-muted)"
          >
            {k + 1}
          </text>
        </g>
      ))}
      <text x={16} y={128} fontSize={14} fill="var(--r-text)">
        {en ? "stream:" : "数据流："}
      </text>
      {aliceTokens.map((k) => (
        <g key={k}>
          <line x1={cx(k)} y1={78} x2={cx(k)} y2={106} stroke="var(--r-line)" />
          <circle
            cx={cx(k)}
            cy={123}
            r={16}
            fill="var(--r-paper)"
            stroke="var(--r-gold)"
            strokeWidth={2}
          />
          <text
            x={cx(k)}
            y={128}
            fontSize={14}
            textAnchor="middle"
            fill="var(--r-text)"
          >
            {k}
          </text>
        </g>
      ))}
      <circle
        cx={cx(query)}
        cy={123}
        r={16}
        fill="var(--r-paper)"
        stroke="var(--r-accent)"
        strokeWidth={2}
        strokeDasharray="4 3"
      />
      <text
        x={cx(query)}
        y={128}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-accent)"
      >
        {query}
      </text>
      <text
        x={cx(query)}
        y={160}
        fontSize={13}
        textAnchor="middle"
        fill="var(--r-accent)"
      >
        {en ? "Bob's item" : "Bob 追加"}
      </text>
      <rect
        x={16}
        y={196}
        width={226}
        height={70}
        rx={6}
        fill="none"
        stroke="var(--r-gold)"
      />
      <text x={30} y={224} fontSize={14} fill="var(--r-text)">
        {en ? "memory state: s bits" : "内存状态：s 比特"}
      </text>
      <text x={30} y={250} fontSize={14} fill="var(--r-muted)">
        {en ? `plus count F₀ = ${before}` : `外加计数 F₀ = ${before}`}
      </text>
      <line
        x1={248}
        y1={231}
        x2={294}
        y2={231}
        stroke="var(--r-text)"
        markerEnd="url(#idx-arrow)"
      />
      <defs>
        <marker
          id="idx-arrow"
          viewBox="0 0 10 10"
          refX={9}
          refY={5}
          markerWidth={7}
          markerHeight={7}
          orient="auto"
        >
          <path d="M0,0 L10,5 L0,10 z" fill="var(--r-text)" />
        </marker>
      </defs>
      <text x={302} y={224} fontSize={14} fill="var(--r-text)">
        {en ? `Bob resumes: F₀ = ${after}` : `Bob 续跑：F₀ = ${after}`}
      </text>
      <text x={302} y={250} fontSize={14} fill="var(--r-accent)">
        {after > before
          ? en
            ? `grew ⇒ x${query} = ${decoded}`
            : `变大了 ⇒ x${query} = ${decoded}`
          : en
            ? `unchanged ⇒ x${query} = ${decoded}`
            : `没变 ⇒ x${query} = ${decoded}`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: [
    "经典问题 · 数据流与受限模型",
    "Classic problem · Streaming & resource models",
  ],
  meta: [
    "约 20 分钟 · 前置：熵与互信息、流算法的概念",
    "About 20 min · Needs: entropy and mutual information, the streaming model",
  ],
  neighbours: [
    "rectangles",
    "graph-streams",
    "communication",
    "information-complexity",
  ],
  history: [
    [
      "1979",
      "Yao 提出两方通信模型。",
      "Yao introduces the two-party communication model.",
    ],
    [
      "1996",
      "Alon、Matias 与 Szegedy 研究频率矩的流算法，并用通信复杂性证明空间下界。",
      "Alon, Matias and Szegedy study frequency moments in streams and prove space lower bounds through communication complexity.",
    ],
    [
      "1999",
      "Kremer、Nisan 与 Ron 用 VC 维刻画乘积分布下的单向随机通信；下界正是把 INDEX 嵌进被打散的集合。",
      "Kremer, Nisan and Ron characterize one-way randomized communication under product distributions by VC dimension; the lower bound embeds INDEX into a shattered set.",
    ],
    [
      "1999",
      "Nayak 证明量子随机访问码同样需要 (1 − H(p))n 个量子比特：换成量子消息也帮不上忙。",
      "Nayak proves quantum random access codes also need (1 − H(p))n qubits: quantum messages do not help.",
    ],
    [
      "2003",
      "Indyk 与 Woodruff 用单向 Gap-Hamming 证明近似不同元素计数需要 Ω(1/ε²) 空间。",
      "Indyk and Woodruff use one-way Gap-Hamming to show that approximate distinct-element counting needs Ω(1/ε²) space.",
    ],
    [
      "2011",
      "Chakrabarti 与 Regev 证明 Gap-Hamming 即使允许任意交互也需要 Ω(n) 比特。",
      "Chakrabarti and Regev prove that Gap-Hamming needs Ω(n) bits even with unlimited interaction.",
    ],
  ],
  papers: [
    [
      "1999",
      "N. Alon, Y. Matias, M. Szegedy. The space complexity of approximating the frequency moments. Journal of Computer and System Sciences 58(1), 1999.",
    ],
    [
      "1999",
      "I. Kremer, N. Nisan, D. Ron. On randomized one-round communication complexity. Computational Complexity 8(1), 1999.",
    ],
    [
      "1999",
      "A. Nayak. Optimal lower bounds for quantum automata and random access codes. FOCS, 1999.",
    ],
    [
      "2012",
      "A. Chakrabarti, O. Regev. An optimal lower bound on the communication complexity of gap-Hamming-distance. SIAM Journal on Computing 41(5), 2012.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Alice holds <M>n</M> bits, Bob holds one position, and only Alice may
        speak, once. How much must she say so that Bob can read off his bit?
      </>
    ) : (
      <>
        Alice 手里有 <M>n</M> 个比特，Bob 只想知道其中一位，而且只有 Alice
        能说话，只说一次。她得说多少，Bob 才能读出自己要的那一位？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en ? "A message that must be a memory" : "这条消息只能是一份备忘录"}
        </h2>
        <p>
          {en ? (
            <>
              In <b>INDEX</b> Alice has <M>x</M> ∈ {"{0,1}"}
              <sup>n</sup>, Bob has <M>i</M> ∈ {"{1, …, n}"}, and Bob must
              output <M>x</M>
              <sub>i</sub>. If Bob could talk first the problem would be
              trivial: he sends <M>i</M> in about log₂ <M>n</M> bits and Alice
              answers. Forbid that, and Alice has no idea which bit matters, so
              her message must let Bob recover <i>whichever</i> bit he wants.
            </>
          ) : (
            <>
              在 <b>INDEX</b> 问题里，Alice 持有 <M>x</M> ∈ {"{0,1}"}
              <sup>n</sup>，Bob 持有 <M>i</M> ∈ {"{1, …, n}"}，Bob 要输出{" "}
              <M>x</M>
              <sub>i</sub>。如果 Bob 能先开口，问题就很简单：他用约 log₂
              <M>n</M> 比特报出 <M>i</M>，Alice 回答即可。禁止这样做，Alice
              就不知道哪一位重要，她的消息必须让 Bob 能取出<i>任意</i>一位。
            </>
          )}
        </p>
        <p>
          {en
            ? "Such a message is a compressed copy of x that supports random access, and random access to n independent fair bits cannot be compressed. Even if Bob may err with probability ε, Alice still needs a constant fraction of n bits."
            : "这样的消息相当于 x 的一份可随机访问的压缩副本，而 n 个独立均匀比特的随机访问是压缩不了的。即使允许 Bob 以 ε 的概率出错，Alice 仍得发送 n 的常数比例那么多比特。"}
        </p>
        <p>
          {en
            ? "Why care? A one-pass streaming algorithm is exactly such a speaker. Let Alice feed the first half of a stream into the algorithm, mail its memory to Bob, and let Bob feed the second half. If the final answer reveals xᵢ, the memory must be large."
            : "为什么关心它？单遍流算法恰好就是这样一个“只说一次”的人。让 Alice 把数据流的前半段喂给算法，把内存原样寄给 Bob，Bob 接着喂后半段。只要最终答案能透露 xᵢ，内存就必须很大。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "Turn a stream algorithm into a message"
            : "把流算法变成一条消息"}
        </h2>
        <p>
          {en ? (
            <>
              Suppose an algorithm reports exactly how many <i>distinct</i>{" "}
              items appeared, F<sub>0</sub>. Alice streams every position{" "}
              <M>j</M> with <M>x</M>
              <sub>j</sub> = 1, then sends Bob the memory and the count so far.
              Bob streams his index <M>i</M> and reads the new count. It grows
              exactly when <M>i</M> was new, i.e. when <M>x</M>
              <sub>i</sub> = 0.
            </>
          ) : (
            <>
              设某个算法能精确报出出现过多少个<i>不同</i>的元素，记为 F
              <sub>0</sub>。Alice 把所有满足 <M>x</M>
              <sub>j</sub> = 1 的位置 <M>j</M>{" "}
              依次送进算法，然后把内存和当前计数发给 Bob。Bob 再送入自己的下标{" "}
              <M>i</M>，读出新的计数。计数增加，当且仅当 <M>i</M>{" "}
              是新元素，也就是 <M>x</M>
              <sub>i</sub> = 0。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `x = ${xBits}. Alice's items are ${aliceTokens.join(", ")}; Bob appends ${query}. The count moves from ${before} to ${after}, so Bob learns x${query} = ${decoded}. A memory of s bits thus yields an INDEX message of s + ⌈log₂(n+1)⌉ bits.`
              : `x = ${xBits}。Alice 送入 ${aliceTokens.join("、")}，Bob 追加 ${query}。计数从 ${before} 变为 ${after}，Bob 由此得知 x${query} = ${decoded}。所以 s 比特的内存给出一条 s + ⌈log₂(n+1)⌉ 比特的 INDEX 消息。`
          }
        >
          <ReductionFigure en={en} />
        </Figure>
        <p>
          {en
            ? "Check the deterministic case by hand. If two different strings x ≠ x′ produced the same message, pick a position where they differ; Bob, given that position, would answer the same for both and be wrong on one. So the 2ⁿ strings need 2ⁿ different messages: n bits."
            : "先手算确定性情形。若两个不同的串 x ≠ x′ 产生同一条消息，取它们不同的一位；Bob 拿到这一位时，对两者给出同样的回答，必错其一。所以 2ⁿ 个串需要 2ⁿ 条不同消息，即 n 比特。"}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "The one-way bound" : "单向通信下界"}</h2>
        <p>
          {en ? (
            <>
              INDEX<sub>n</sub>(<M>x</M>, <M>i</M>) = <M>x</M>
              <sub>i</sub>. Let R<sup>A→B</sup>
              <sub>ε</sub> be the cost of one-message protocols from Alice to
              Bob that may share public random bits and must be correct with
              probability ≥ 1 − ε on every input. Let <M>H</M>
              <sub>2</sub> be the binary entropy function.
            </>
          ) : (
            <>
              INDEX<sub>n</sub>(<M>x</M>, <M>i</M>) = <M>x</M>
              <sub>i</sub>。记 R<sup>A→B</sup>
              <sub>ε</sub> 为只允许 Alice 向 Bob
              发一条消息、可共享公共随机数、且对每个输入正确概率 ≥ 1 − ε
              的协议的最小代价。<M>H</M>
              <sub>2</sub> 是二元熵函数。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={en ? "Theorem · one-way INDEX" : "定理 · 单向 INDEX"}
        >
          <MathFormula
            value={String.raw`R^{A\to B}_{\varepsilon}(\mathrm{INDEX}_n) \ge \bigl(1-H_2(\varepsilon)\bigr)\,n \quad (0\le\varepsilon\le\tfrac12), \qquad D(\mathrm{INDEX}_n) \le \lceil \log_2 n\rceil + 1`}
          />
          <MathFormula
            value={String.raw`H_2(p) = -p\log_2 p-(1-p)\log_2(1-p)`}
          />
        </Box>
        <p>
          {en
            ? "The second inequality is two-way: Bob speaks first. So INDEX separates one-way from two-way communication exponentially."
            : "第二个不等式允许双向交流：让 Bob 先说。可见 INDEX 把单向与双向通信分开了指数倍。"}
        </p>
        <Box
          kind="lemma"
          title={
            en
              ? "Lemma · streams are one-way protocols"
              : "引理 · 流算法就是单向协议"
          }
        >
          <p>
            {en
              ? "If a one-pass streaming algorithm with s bits of memory solves P with error ε, and inputs of a communication problem g can be mapped to a stream (Alice's part, then Bob's part) whose answer to P determines g, then R^{A→B}_ε(g) ≤ s. With p passes the memory crosses 2p − 1 times, giving a (2p − 1)-message protocol of cost (2p − 1)s."
              : "若单遍流算法用 s 比特内存以误差 ε 解决问题 P，而通信问题 g 的输入可以映射成一个数据流（先 Alice 的部分，后 Bob 的部分），且 P 的答案决定 g 的值，则 R^{A→B}_ε(g) ≤ s。若扫描 p 遍，内存来回传递 2p − 1 次，得到 2p − 1 条消息、总代价 (2p − 1)s 的协议。"}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Proof by counting information" : "用信息量来证明"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={en ? "Make the input random." : "让输入随机。"}
          open
        >
          <p>
            {en ? (
              <>
                Let <M>X</M> be uniform on {"{0,1}"}
                <sup>n</sup>, let <M>R</M> be the public random string and{" "}
                <M>M</M> Alice&apos;s message, of at most <M>c</M> bits. Bob may
                also use private coins <M>B</M>, independent of everything else.
                Since <M>X</M> and <M>R</M> are independent,
              </>
            ) : (
              <>
                令 <M>X</M> 在 {"{0,1}"}
                <sup>n</sup> 上均匀分布，<M>R</M> 为公共随机串，<M>M</M> 为
                Alice 的消息，至多 <M>c</M> 比特。Bob 还可以用私有随机数{" "}
                <M>B</M>，它与其余一切独立。由于 <M>X</M> 与 <M>R</M> 独立，
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`c \ge H(M\mid R) \ge I(X;M\mid R) = n - H(X\mid M,R) \ge n - \sum_{i=1}^{n} H(X_i\mid M,R)`}
          />
          <p>
            {en
              ? "The last step is subadditivity of entropy."
              : "最后一步用的是熵的次可加性。"}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Each bit is almost determined by the message: Fano."
              : "每一位几乎由消息决定：Fano 不等式。"
          }
        >
          <p>
            {en ? (
              <>
                Fix <M>i</M>. Bob&apos;s guess is a function of (<M>M</M>,{" "}
                <M>R</M>, <M>B</M>) and is wrong with probability <M>p</M>
                <sub>i</sub> ≤ ε, since the protocol errs with probability at
                most ε on each input. As <M>B</M> is independent of (<M>X</M>,{" "}
                <M>M</M>, <M>R</M>), Fano&apos;s inequality for a binary
                variable gives
              </>
            ) : (
              <>
                固定 <M>i</M>。Bob 的猜测是 (<M>M</M>, <M>R</M>, <M>B</M>)
                的函数，因为协议在每个输入上出错概率至多 ε，猜错的概率 <M>p</M>
                <sub>i</sub> ≤ ε。由于 <M>B</M> 与 (<M>X</M>, <M>M</M>, <M>R</M>
                ) 独立，对二值变量用 Fano 不等式得
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`H(X_i\mid M,R) = H(X_i\mid M,R,B) \le H_2(p_i) \le H_2(\varepsilon)`}
          />
          <p>
            {en
              ? "using that H₂ increases on [0, 1/2]. Summing over i: c ≥ (1 − H₂(ε))n."
              : "最后一步用到 H₂ 在 [0, 1/2] 上单调递增。对 i 求和：c ≥ (1 − H₂(ε))n。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Consequence: exact distinct counting needs linear space."
              : "推论：精确的不同元素计数需要线性空间。"
          }
        >
          <p>
            {en
              ? "By the reduction of Figure 1, a one-pass algorithm computing F₀ exactly with error ε and s bits gives s + ⌈log₂(n+1)⌉ ≥ (1 − H₂(ε))n, so s = Ω(n) for any constant ε < 1/2. The same template, with a graph built from x and i, shows that one-pass connectivity needs Ω(n) bits (see graph streams)."
              : "按图 1 的归约，若单遍算法用 s 比特、以误差 ε 精确计算 F₀，则 s + ⌈log₂(n+1)⌉ ≥ (1 − H₂(ε))n，对任何常数 ε < 1/2 都有 s = Ω(n)。同一模板换成由 x 与 i 搭出的图，就能证明单遍判定连通性需要 Ω(n) 比特（见“图流与 Sketch”）。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Approximation needs a subtler source problem."
              : "近似问题需要更精巧的源问题。"
          }
        >
          <p>
            {en
              ? "Approximating F₀ within 1 ± ε does not reveal one bit exactly, so INDEX alone is too blunt. Gap-Hamming asks whether two n-bit strings are at distance ≥ n/2 + √n or ≤ n/2 − √n; with n ≈ 1/ε² a (1 ± ε)-estimate of F₀ answers it. Indyk and Woodruff proved its one-way complexity is Ω(n), giving Ω(1/ε²) space; Chakrabarti and Regev extended Ω(n) to interactive protocols, so the bound survives multiple passes (divided by the number of messages). We omit both proofs."
              : "把 F₀ 近似到 1 ± ε，并不会精确透露某一位，所以单靠 INDEX 不够细。Gap-Hamming 问两个 n 位串的汉明距离是 ≥ n/2 + √n 还是 ≤ n/2 − √n；取 n ≈ 1/ε²，F₀ 的 (1 ± ε) 估计就能回答它。Indyk 与 Woodruff 证明它的单向复杂度是 Ω(n)，于是得到 Ω(1/ε²) 的空间下界；Chakrabarti 与 Regev 把 Ω(n) 推广到交互协议，所以多遍扫描时下界依然成立（除以消息条数）。两个证明从略。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "Approximating the longest increasing subsequence in one pass: deterministic algorithms need about √n space (Gál–Gopalan); can randomized ones use polylog n?"
            : "单遍近似最长上升子序列：确定性算法需要约 √n 的空间（Gál–Gopalan）；随机算法能否只用 polylog n？"}
        </li>
        <li>
          {en
            ? "Quantum messages do not help for INDEX. Are randomized and quantum communication complexity polynomially related for every total function?"
            : "对 INDEX 来说量子消息帮不上忙。对所有全函数，随机与量子通信复杂度是否多项式相关？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
