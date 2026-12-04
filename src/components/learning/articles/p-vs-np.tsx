"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// Search-to-decision on a small CNF, computed here so the figure cannot disagree with the formula.
// Literal +i is x_i, −i is ¬x_i.
const formula: number[][] = [
  [1, 2],
  [-2, 3],
  [-3, 1],
];
const vars = 3;
const sub = ["₁", "₂", "₃"];

function satisfiable(prefix: number[]): boolean {
  for (let mask = 0; mask < 1 << vars; mask++) {
    const value = (v: number) =>
      v <= prefix.length ? prefix[v - 1] : (mask >> (v - 1)) & 1;
    const ok = formula.every((clause) =>
      clause.some((l) => (l > 0 ? value(l) === 1 : value(-l) === 0)),
    );
    if (ok) return true;
  }
  return false;
}

const lit = (l: number) => `${l < 0 ? "¬" : ""}x${sub[Math.abs(l) - 1]}`;
const formulaText = formula
  .map((c) => `(${c.map(lit).join(" ∨ ")})`)
  .join(" ∧ ");
const showPrefix = (p: number[]) =>
  p.length === 0 ? "F" : `F | ${p.map((b, i) => `x${sub[i]}=${b}`).join(", ")}`;

type Row = { query: string; sat: boolean; set: string };
const rows: Row[] = [{ query: "F", sat: satisfiable([]), set: "" }];
const found: number[] = [];
for (let i = 0; i < vars; i++) {
  const zeroOk = satisfiable([...found, 0]);
  rows.push({
    query: showPrefix([...found, 0]),
    sat: zeroOk,
    set: `x${sub[i]} := ${zeroOk ? 0 : 1}`,
  });
  found.push(zeroOk ? 0 : 1);
}
const foundText = found.map((b, i) => `x${sub[i]}=${b}`).join(", ");

function SearchFigure({ en }: { en: boolean }) {
  const serif = "var(--c-serif)";
  const top = 62;
  const h = 44;
  return (
    <svg
      viewBox={`0 0 520 ${top + rows.length * h + 14}`}
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
      fontFamily={serif}
      role="img"
    >
      <text
        x="260"
        y="26"
        fontSize="16"
        fill="var(--r-text)"
        textAnchor="middle"
      >
        {formulaText}
      </text>
      <g fontSize="13" fill="var(--r-muted)">
        <text x="20" y={top - 10}>
          {en ? "call" : "调用"}
        </text>
        <text x="70" y={top - 10}>
          {en ? "ask the SAT decider" : "询问 SAT 判定器"}
        </text>
        <text x="320" y={top - 10}>
          {en ? "answer" : "回答"}
        </text>
        <text x="410" y={top - 10}>
          {en ? "decision" : "决定"}
        </text>
      </g>
      <line x1="14" x2="506" y1={top - 2} y2={top - 2} stroke="var(--r-line)" />
      {rows.map((r, i) => {
        const y = top + i * h;
        return (
          <g key={r.query}>
            <rect
              x="14"
              y={y + 6}
              width="492"
              height={h - 10}
              rx="6"
              fill="var(--r-paper)"
              stroke="var(--r-line)"
            />
            <text x="30" y={y + 28} fontSize="14" fill="var(--r-muted)">
              {i + 1}
            </text>
            <text x="70" y={y + 28} fontSize="15" fill="var(--r-text)">
              {r.query}
            </text>
            <text
              x="320"
              y={y + 28}
              fontSize="15"
              fill={r.sat ? "var(--r-accent)" : "var(--r-gold)"}
            >
              {r.sat ? (en ? "sat" : "可满足") : en ? "unsat" : "不可满足"}
            </text>
            <text x="410" y={y + 28} fontSize="15" fill="var(--r-text)">
              {r.set || (en ? "go on" : "继续")}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 复杂性与下界", "Classic problem · Complexity"],
  meta: [
    "约 25 分钟 · 前置：图灵机、多项式时间、布尔公式",
    "About 25 min · Needs: Turing machines, polynomial time, Boolean formulas",
  ],
  neighbours: [
    "sat-completeness",
    "eth",
    "descriptive-complexity",
    "many-one",
    "complexity",
  ],
  history: [
    [
      "1956",
      "Gödel 在给 von Neumann 的信中问：长度为 n 的证明，能否在约 n 或 n² 步内找到？",
      "In a letter to von Neumann, Gödel asks whether proofs of length n can be found in about n or n² steps.",
    ],
    [
      "1965",
      "Cobham 与 Edmonds 各自提出以多项式时间作为“高效”的标准。",
      "Cobham and Edmonds independently propose polynomial time as the standard of efficiency.",
    ],
    [
      "1971",
      "Cook 证明 SAT 是 NP 完全的，并提出 P 是否等于 NP 的问题。",
      "Cook proves SAT NP-complete and asks whether P equals NP.",
    ],
    [
      "1972",
      "Karp 把 21 个组合问题归约为 NP 完全问题，显示这个问题无处不在。",
      "Karp shows 21 combinatorial problems NP-complete, revealing how widespread the question is.",
    ],
    [
      "1975",
      "Baker、Gill 与 Solovay 构造出使 P = NP 与使 P ≠ NP 的两个谕示：相对化的方法无法解决问题。",
      "Baker, Gill and Solovay build oracles making P = NP and P ≠ NP: relativizing methods cannot settle it.",
    ],
    [
      "1994",
      "Razborov 与 Rudich 提出“自然证明”障碍：若存在强伪随机函数，一大类电路下界论证不可能证明 P ≠ NP。",
      "Razborov and Rudich identify the natural-proofs barrier: if strong pseudorandom functions exist, a broad class of circuit lower-bound arguments cannot prove P ≠ NP.",
    ],
    [
      "2000",
      "Clay 数学研究所把 P vs NP 列为七个千禧年大奖难题之一。",
      "The Clay Mathematics Institute lists P vs NP among its seven Millennium Prize Problems.",
    ],
  ],
  papers: [
    [
      "1971",
      "S. A. Cook. The complexity of theorem-proving procedures. Proceedings of the 3rd ACM STOC, 1971.",
    ],
    [
      "1975",
      "T. Baker, J. Gill, R. Solovay. Relativizations of the P =? NP question. SIAM Journal on Computing 4(4), 1975.",
    ],
    [
      "1997",
      "A. A. Razborov, S. Rudich. Natural proofs. Journal of Computer and System Sciences 55(1), 1997.",
    ],
    [
      "2009",
      "S. Aaronson, A. Wigderson. Algebrization: a new barrier in complexity theory. ACM Transactions on Computation Theory 1(1), 2009.",
    ],
  ],
  body: (en) => ({
    lede: en
      ? "If every yes-instance comes with a short certificate that can be checked quickly, can every instance also be decided quickly?"
      : "如果每个“是”实例都附带一份能快速核对的短证书，那么每个实例是否也都能快速判定？",
    intuition: (
      <>
        <h2>{en ? "Checking versus finding" : "核对与寻找"}</h2>
        <p>
          {en ? (
            <>
              A filled-in Sudoku is easy to check: scan each row, column and
              box. Filling in an empty one is another matter. Decision TSP is
              the same: is there a tour through all cities of total length at
              most <M>B</M>? Hand me an ordering and I can check it in a few
              additions; finding one seems to require searching through
              exponentially many orderings.
            </>
          ) : (
            <>
              填好的数独很好核对：逐行、逐列、逐宫扫一遍就行；从空盘填起却是另一回事。旅行商的判定版也一样：是否存在一条走遍所有城市、总长至多{" "}
              <M>B</M>{" "}
              的巡回路线？给我一个城市顺序，几次加法就能核对；要自己找，似乎得在指数多种顺序里搜索。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>NP</b> is the class of yes/no problems whose yes-answers have
              such short, efficiently checkable certificates; <b>P</b> is the
              class decidable outright in polynomial time. Every problem in P is
              in NP: the checker can ignore the certificate and solve the
              problem itself. The question is whether the converse holds, that
              is, whether the ability to recognise a solution ever helps less
              than we think.
            </>
          ) : (
            <>
              “是”答案总有这样一份短而易核对的证书的判定问题，构成 <b>NP</b>
              ；能在多项式时间内直接判定的，构成 <b>P</b>。P 中的问题都在 NP
              里：核对者可以不看证书，自己把问题解出来。问题在于反方向：会认答案，是否就等于会找答案？
            </>
          )}
        </p>
        <p>
          {en
            ? "Almost everyone believes P ≠ NP, because thousands of NP problems from scheduling, chip design and biology have resisted every polynomial algorithm. Yet no proof is in sight, and several broad proof strategies are known to be incapable of finding one."
            : "几乎所有人都相信 P ≠ NP：排程、芯片设计、生物学中成千上万个 NP 问题，都没能找到多项式算法。然而证明遥遥无期，而且已知好几大类证明策略注定无法给出证明。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "From a yes/no oracle to an actual solution"
            : "从“是/否”判定器到具体的解"}
        </h2>
        <p>
          {en
            ? "P vs NP is phrased with yes/no questions, but nothing is lost: for SAT, a fast decider gives a fast finder. Fix the variables one at a time. Try 0; ask the decider whether the formula with that prefix is still satisfiable; if not, 1 must work."
            : "P vs NP 用“是/否”问题表述，但并没有丢掉什么：对 SAT 而言，快速的判定器就能变成快速的求解器。逐个固定变量：先试 0，问判定器代入这一段前缀后公式是否仍可满足；若不可满足，那么 1 一定可以。"}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Self-reduction on F with ${vars} variables: ${rows.length} decider calls produce ${foundText}. Setting x₁ = 0 forces x₂ = 1, then x₃ = 1, and the last clause fails; so x₁ must be 1.`
              : `对含 ${vars} 个变量的 F 做自归约：${rows.length} 次判定调用得到 ${foundText}。若 x₁ = 0，则 x₂ 必为 1、x₃ 必为 1，最后一个子句不满足；所以 x₁ 只能取 1。`
          }
        >
          <SearchFigure en={en} />
        </Figure>
        <p>
          {en
            ? "Try it with your own formula: the invariant is that the current prefix always extends to a satisfying assignment, so after n + 1 calls the prefix is one."
            : "换一个公式自己试试：不变量是“当前前缀总能延拓成一个满足赋值”，所以 n + 1 次调用之后，前缀本身就是满足赋值。"}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Two classes and one question" : "两个类与一个问题"}</h2>
        <p>
          {en ? (
            <>
              P is the class of languages decided by a deterministic Turing
              machine in time O(<M>n</M>
              <sup>
                <M>k</M>
              </sup>
              ) for some constant <M>k</M>. A language <M>L</M> is in NP if
              there are a polynomial <M>p</M> and a polynomial-time verifier{" "}
              <M>V</M> such that
            </>
          ) : (
            <>
              P 是能被确定性图灵机在 O(<M>n</M>
              <sup>
                <M>k</M>
              </sup>
              ) 时间内判定的语言之类，<M>k</M> 为某个常数。语言 <M>L</M> 属于
              NP，当且仅当存在多项式 <M>p</M> 与多项式时间验证器 <M>V</M>，使得
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`x \in L \iff \exists\, w \in \{0,1\}^{\le p(|x|)} :\; V(x,w) = 1.`}
        />
        <p>
          {en
            ? "Equivalently, NP is the class decided by nondeterministic machines in polynomial time; the witness w records the guesses."
            : "等价地，NP 是非确定性图灵机在多项式时间内判定的语言之类，证书 w 记录的就是每一步的猜测。"}
        </p>
        <Box
          kind="theorem"
          title={en ? "Theorem · the easy inclusions" : "定理 · 容易的包含关系"}
        >
          <MathFormula
            value={String.raw`\mathrm{P} \subseteq \mathrm{NP} \subseteq \mathrm{EXP} = \bigcup_{k} \mathrm{TIME}\big(2^{n^k}\big)`}
          />
        </Box>
        <Box
          kind="conjecture"
          title={en ? "Conjecture · open since 1971" : "猜想 · 1971 年至今未决"}
        >
          <MathFormula value={String.raw`\mathrm{P} \ne \mathrm{NP}`} />
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Baker–Gill–Solovay 1975"
              : "定理 · Baker–Gill–Solovay 1975"
          }
        >
          <MathFormula
            value={String.raw`\exists A:\ \mathrm{P}^A = \mathrm{NP}^A, \qquad \exists B:\ \mathrm{P}^B \ne \mathrm{NP}^B`}
          />
        </Box>
        <p>
          {en
            ? "By the time hierarchy theorem P ≠ EXP, so at least one of the two inclusions in the first box is strict; nobody knows which."
            : "由时间层次定理，P ≠ EXP，所以第一个框里的两个包含至少有一个是严格的；但没人知道是哪一个。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "What can be proved" : "能证明的部分"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "P ⊆ NP ⊆ EXP: ignore the witness, or try them all."
              : "P ⊆ NP ⊆ EXP：不看证书，或者试遍证书。"
          }
          open
        >
          <p>
            {en ? (
              <>
                If <M>L</M> ∈ P, let <M>V</M>(<M>x</M>, <M>w</M>) run the
                decider on <M>x</M> and ignore <M>w</M>. If <M>L</M> ∈ NP, loop
                over all fewer than 2
                <sup>
                  <M>p</M>(<M>n</M>)+1
                </sup>{" "}
                strings <M>w</M> of length at most <M>p</M>(<M>n</M>) and run{" "}
                <M>V</M> on each: total time 2
                <sup>
                  <M>p</M>(<M>n</M>)+1
                </sup>{" "}
                · poly(<M>n</M>), which is 2
                <sup>
                  O(<M>n</M>
                  <sup>
                    <M>k</M>
                  </sup>
                  )
                </sup>{" "}
                for some <M>k</M>.
              </>
            ) : (
              <>
                若 <M>L</M> ∈ P，令 <M>V</M>(<M>x</M>, <M>w</M>) 直接在 <M>x</M>{" "}
                上运行判定器而不看 <M>w</M>。若 <M>L</M> ∈ NP，枚举所有长度至多{" "}
                <M>p</M>(<M>n</M>) 的串 <M>w</M>
                （不到 2
                <sup>
                  <M>p</M>(<M>n</M>)+1
                </sup>{" "}
                个），逐个运行 <M>V</M>：总时间 2
                <sup>
                  <M>p</M>(<M>n</M>)+1
                </sup>{" "}
                · poly(<M>n</M>)，对某个 <M>k</M> 是 2
                <sup>
                  O(<M>n</M>
                  <sup>
                    <M>k</M>
                  </sup>
                  )
                </sup>
                。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "If SAT ∈ P, satisfying assignments can be found in polynomial time."
              : "若 SAT ∈ P，满足赋值也能在多项式时间内找到。"
          }
        >
          <p>
            {en ? (
              <>
                Maintain a prefix <M>a</M>
                <sub>1</sub>…<M>a</M>
                <sub>
                  <M>i</M>
                </sub>{" "}
                with the invariant that <M>F</M> with these values substituted
                is satisfiable. Substituting <M>x</M>
                <sub>
                  <M>i</M>+1
                </sub>{" "}
                = 0 gives a formula no longer than <M>F</M>; if the decider says
                it is satisfiable keep 0, otherwise some satisfying extension of
                the prefix has <M>x</M>
                <sub>
                  <M>i</M>+1
                </sub>{" "}
                = 1, so the invariant holds with 1. After <M>n</M> steps the
                prefix is a full satisfying assignment: <M>n</M> + 1 decider
                calls in all.
              </>
            ) : (
              <>
                维护前缀 <M>a</M>
                <sub>1</sub>…<M>a</M>
                <sub>
                  <M>i</M>
                </sub>
                ，不变量是：把这些值代入 <M>F</M> 后仍可满足。再代入 <M>x</M>
                <sub>
                  <M>i</M>+1
                </sub>{" "}
                = 0，得到的公式不比 <M>F</M> 长；判定器若说可满足就保留
                0，否则前缀的某个满足延拓必有 <M>x</M>
                <sub>
                  <M>i</M>+1
                </sub>{" "}
                = 1，于是取 1 仍保持不变量。<M>n</M>{" "}
                步之后前缀就是完整的满足赋值，共调用判定器 <M>n</M> + 1 次。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "An oracle that makes P = NP: a PSPACE-complete set."
              : "使 P = NP 的谕示：一个 PSPACE 完全集。"
          }
        >
          <p>
            {en ? (
              <>
                Let <M>A</M> = TQBF, the true quantified Boolean formulas, which
                is PSPACE-complete. Then P<sup>A</sup> ⊆ NP<sup>A</sup>{" "}
                trivially. NP<sup>A</sup> ⊆ PSPACE: enumerate the witnesses one
                at a time in polynomial space, and answer each polynomial-length
                oracle query by evaluating the quantified formula recursively in
                polynomial space. PSPACE ⊆ P<sup>A</sup>: reduce the input to
                TQBF in polynomial time and ask the oracle once. The chain
                closes, so P<sup>A</sup> = NP
                <sup>A</sup>.
              </>
            ) : (
              <>
                取 <M>A</M> = TQBF，即为真的量化布尔公式之集，它是 PSPACE
                完全的。P<sup>A</sup> ⊆ NP<sup>A</sup> 显然。NP<sup>A</sup> ⊆
                PSPACE：在多项式空间里逐个枚举证书，每次多项式长的谕示询问都用递归求值量化公式回答，空间仍是多项式。PSPACE
                ⊆ P<sup>A</sup>：把输入在多项式时间内归约成 TQBF
                实例，再问一次谕示。链条闭合，P<sup>A</sup> = NP<sup>A</sup>。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Why that is a barrier, and what is omitted."
              : "这为什么是障碍；省略了什么。"
          }
        >
          <p>
            {en ? (
              <>
                The oracle <M>B</M> with P<sup>B</sup> ≠ NP<sup>B</sup> is built
                by diagonalization against every polynomial-time oracle machine;
                we omit it. Together the two oracles show that any argument
                which stays valid when every machine gets the same oracle, such
                as pure simulation and diagonalization, cannot decide P vs NP.
                Natural proofs (1994) and algebrization (2008) rule out two
                further families of techniques.
              </>
            ) : (
              <>
                使 P<sup>B</sup> ≠ NP<sup>B</sup> 的谕示 <M>B</M>{" "}
                要对每台多项式时间谕示机做对角化来构造，这里从略。两个谕示合起来说明：凡是“给所有机器配上同一个谕示后依然成立”的论证，比如单纯的模拟与对角化，都不可能解决
                P vs
                NP。自然证明（1994）与代数化（2008）又排除了另外两大类技术。
              </>
            )}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>{en ? "Is P equal to NP?" : "P 是否等于 NP？"}</li>
        <li>
          {en
            ? "Is NP closed under complement, i.e. do all unsatisfiable formulas have short refutations (NP = coNP)?"
            : "NP 对补运算封闭吗？即所有不可满足公式是否都有短的反驳（NP = coNP）？"}
        </li>
        <li>
          {en
            ? "Prove that some problem in NP needs Boolean circuits of size 5n; no such explicit lower bound is known."
            : "证明某个 NP 问题需要规模 5n 的布尔电路；目前连这样的显式下界都没有。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
