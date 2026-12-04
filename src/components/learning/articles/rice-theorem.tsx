"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

/** The index set I_P written inline. */
function IP() {
  return (
    <M>
      I<sub>P</sub>
    </M>
  );
}

// ── Computed data: the Collatz program used as the running example ──────

/** The orbit of x under the Collatz map, ending at 1. */
function collatz(x: number) {
  const orbit = [x];
  let n = x;
  while (n !== 1) {
    n = n % 2 === 0 ? n / 2 : 3 * n + 1;
    orbit.push(n);
  }
  return orbit;
}

const examples = [6, 7, 9, 27, 97, 871].map((x) => {
  const orbit = collatz(x);
  return { x, steps: orbit.length - 1, peak: Math.max(...orbit) };
});

const ORBIT_X = 27;
const orbit = collatz(ORBIT_X);
const orbitSteps = orbit.length - 1;
const orbitPeak = Math.max(...orbit);
const orbitPeakStep = orbit.indexOf(orbitPeak);

// Plot geometry for the orbit.
const X0 = 70,
  X1 = 470,
  Y0 = 250,
  Y1 = 50;
const px = (i: number) => X0 + ((X1 - X0) * i) / orbitSteps;
const py = (v: number) => Y0 - ((Y0 - Y1) * v) / orbitPeak;
const orbitPath = orbit
  .map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(1)},${py(v).toFixed(1)}`)
  .join(" ");

function OrbitFigure({ en }: { en: boolean }) {
  const cx = px(orbitPeakStep),
    cy = py(orbitPeak);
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
        {en ? `The Collatz orbit of ${ORBIT_X}` : `${ORBIT_X} 的 Collatz 轨道`}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[0, 50, 100].map((t) => (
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
      <text
        x={X0 - 10}
        y={Y0 + 5}
        fontSize={14}
        textAnchor="end"
        fill="var(--r-muted)"
      >
        0
      </text>
      <text
        x={X1 + 8}
        y={Y0 + 5}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        {en ? "step" : "步"}
      </text>
      <text
        x={X0 + 8}
        y={Y1 - 16}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        n
      </text>
      <path
        d={orbitPath}
        fill="none"
        stroke="var(--r-text)"
        strokeWidth={1.5}
      />
      <line
        x1={X0}
        y1={cy}
        x2={cx}
        y2={cy}
        stroke="var(--r-gold)"
        strokeDasharray="4 4"
      />
      <circle cx={cx} cy={cy} r={5} fill="var(--r-gold)" />
      <text
        x={cx}
        y={cy - 12}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-gold)"
      >
        {en
          ? `peak ${orbitPeak} at step ${orbitPeakStep}`
          : `第 ${orbitPeakStep} 步达到峰值 ${orbitPeak}`}
      </text>
      <circle cx={px(orbitSteps)} cy={py(1)} r={5} fill="var(--r-accent)" />
      <text
        x={X1}
        y={Y0 - 60}
        fontSize={14}
        textAnchor="end"
        fill="var(--r-accent)"
      >
        {en ? `reaches 1 at step ${orbitSteps}` : `第 ${orbitSteps} 步到达 1`}
      </text>
    </svg>
  );
}

function ReductionFigure({ en }: { en: boolean }) {
  const boxes: [number, string, string][] = en
    ? [
        [30, "input y", ""],
        [195, "simulate M", "on input x"],
        [360, "run M_f", "on input y"],
      ]
    : [
        [30, "输入 y", ""],
        [195, "模拟 M", "在输入 x 上运行"],
        [360, "运行 M_f", "在输入 y 上"],
      ];
  return (
    <svg
      viewBox="0 0 520 240"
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
        {en ? "The program R built from M and x" : "由 M 和 x 构造出的程序 R"}
      </title>
      <rect
        x={14}
        y={34}
        width={492}
        height={86}
        rx={6}
        fill="none"
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <text x={22} y={26} fontSize={15} fontStyle="italic" fill="var(--r-text)">
        R = R(M, x)
      </text>
      {boxes.map(([x, a, b], i) => (
        <g key={x}>
          <rect
            x={x}
            y={50}
            width={130}
            height={54}
            rx={5}
            fill="var(--r-paper)"
            stroke={i === 1 ? "var(--r-gold)" : "var(--r-line)"}
            strokeWidth={i === 1 ? 2 : 1}
          />
          <text
            x={x + 65}
            y={b ? 73 : 82}
            fontSize={15}
            textAnchor="middle"
            fill="var(--r-text)"
          >
            {a}
          </text>
          {b && (
            <text
              x={x + 65}
              y={92}
              fontSize={13}
              textAnchor="middle"
              fill="var(--r-muted)"
            >
              {b}
            </text>
          )}
        </g>
      ))}
      {[160, 325].map((x) => (
        <g key={x}>
          <line x1={x} y1={77} x2={x + 30} y2={77} stroke="var(--r-text)" />
          <path
            d={`M${x + 30},77 l-7,-4 v8 z`}
            fill="var(--r-text)"
            stroke="none"
          />
        </g>
      ))}
      <circle cx={30} cy={160} r={5} fill="var(--r-gold)" />
      <text x={46} y={165} fontSize={14} fill="var(--r-text)">
        {en
          ? "M halts on x: R computes f, and f ∈ P."
          : "M 在 x 上停机：R 计算 f，而 f ∈ P。"}
      </text>
      <circle cx={30} cy={196} r={5} fill="var(--r-accent)" />
      <text x={46} y={201} fontSize={14} fill="var(--r-text)">
        {en
          ? "M runs forever on x: R never outputs, so R computes ⊥ ∉ P."
          : "M 在 x 上永不停机：R 永不输出，计算的是 ⊥ ∉ P。"}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典定理 · 可计算性", "Classic theorem · Computability"],
  meta: [
    "约 20 分钟 · 前置：图灵机、停机问题、多一归约",
    "About 20 min · Needs: Turing machines, the halting problem, many-one reductions",
  ],
  neighbours: ["halting-problem", "turing-machines", "many-one", "kolmogorov"],
  history: [
    [
      "1936",
      "Turing 与 Church 各自证明判定问题不可解，Turing 的停机问题成为此后所有不可判定性证明的源头。",
      "Turing and Church independently show the Entscheidungsproblem unsolvable; Turing's halting problem becomes the source of later undecidability proofs.",
    ],
    [
      "1938",
      "Kleene 证明递归定理：程序可以在计算中使用自己的代码。它后来给出 Rice 定理的另一种证明。",
      "Kleene proves the recursion theorem: a program may use its own code during a computation. It later yields a second proof of Rice's theorem.",
    ],
    [
      "1951",
      "Rice 在博士论文中研究递归可枚举集的类及其判定问题，得到以他命名的定理。",
      "Rice's doctoral thesis studies classes of recursively enumerable sets and their decision problems, containing the theorem that bears his name.",
    ],
    [
      "1953",
      "Rice 在《美国数学会汇刊》发表该结果：关于所计算函数的任何非平凡性质都不可判定。",
      "Rice publishes the result in the Transactions of the AMS: every nontrivial property of the function computed is undecidable.",
    ],
    [
      "1967",
      "Rogers 的教科书把 Rice 定理放进指标集的框架，成为标准叙述方式。",
      "Rogers's textbook casts Rice's theorem in the language of index sets, the standard presentation ever since.",
    ],
    [
      "1977",
      "Cousot 夫妇提出抽象解释：既然精确分析不可能，就设计保守但可证明可靠的近似。",
      "The Cousots introduce abstract interpretation: since exact analysis is impossible, design approximations that are conservative but provably sound.",
    ],
  ],
  papers: [
    [
      "1936",
      "A. M. Turing. On computable numbers, with an application to the Entscheidungsproblem. Proceedings of the London Mathematical Society, Series 2, 42.",
    ],
    [
      "1953",
      "H. G. Rice. Classes of recursively enumerable sets and their decision problems. Transactions of the American Mathematical Society 74(2).",
    ],
    [
      "1967",
      "H. Rogers Jr. Theory of Recursive Functions and Effective Computability. McGraw-Hill, 1967.",
    ],
    [
      "1977",
      "P. Cousot, R. Cousot. Abstract interpretation: a unified lattice model for static analysis of programs by construction or approximation of fixpoints. POPL 1977.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Whether a program contains a loop can be read off its text. But can any
        program decide a question about what another program <i>does</i>, such
        as whether it only ever prints even numbers?
      </>
    ) : (
      <>
        程序里有没有循环，扫一遍源码就知道。可是关于另一个程序“做什么”的问题，比如它是否永远只输出偶数，有没有哪个程序能总是答对？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "What it does, not how it is written"
            : "“做什么”，而非“怎么写”"}
        </h2>
        <p>
          {en ? (
            <>
              Some questions about a program are <b>syntactic</b>: does it have
              more than 100 lines, does it mention the variable <M>x</M>? A scan
              of the text answers them. Others are <b>semantic</b>: does it ever
              print 7, does it halt on every input, does it compute the same
              thing as another program? These concern the input–output
              behaviour, so two programs with different code but the same
              behaviour must receive the same answer.
            </>
          ) : (
            <>
              关于程序的问题，有些是<b>语法性</b>的：它超过 100 行吗？它用到变量{" "}
              <M>x</M> 吗？扫一遍文本就能回答。另一些是<b>语义性</b>
              的：它会打印 7
              吗？它在每个输入上都停机吗？它和另一个程序算的是同一个东西吗？这些问题只看输入输出行为，所以代码不同、行为相同的两个程序必须得到同一个答案。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>Rice&apos;s theorem</b> says that every semantic question which
              some programs satisfy and some do not is undecidable. There is no
              list of separate proofs for each question; one argument covers
              them all.
            </>
          ) : (
            <>
              <b>Rice 定理</b>
              说：只要某个语义性质有的程序满足、有的不满足，它就不可判定。不用为每个问题各写一个证明，一个论证全部覆盖。
            </>
          )}
        </p>
        <p>
          {en
            ? "Why believe it? Take any program Q and wrap it: first run some machine M on some input, and only if that finishes, behave like Q. The wrapped program behaves like Q exactly when M halts, and never produces output otherwise. A checker for the property would therefore have to tell whether M halts."
            : "为什么可信？任取一个程序 Q，给它套个壳：先运行某台机器 M，只有它停机了，才照 Q 的方式行动。M 停机时，套壳程序的行为就和 Q 一样；M 不停机时，它什么也不输出。于是一个检查该性质的程序，实际上必须回答 M 会不会停机。"}
        </p>
        <p>
          {en
            ? "This is not a verdict that program analysis is hopeless. It says no analyser can be correct, complete and always terminating at once. Real tools give up one of the three: they over-approximate, they time out, or they restrict the language. Properties about the run itself, such as halting within 1000 steps on input 0, are decidable, because two programs with the same function can differ in running time."
            : "这并不意味着程序分析没有希望。它只说，没有分析器能同时做到正确、完备、总会终止。实际工具必须放弃其中一项：做保守近似、设超时，或限制语言。关于运行过程本身的性质则可判定，例如“在输入 0 上 1000 步内停机”，因为函数相同的两个程序运行时间可以不同。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "A tiny program that nobody can analyse"
            : "一个没人能分析透的小程序"}
        </h2>
        <p>
          {en ? (
            <>
              Consider the property <M>P</M>: “on some input, the program prints
              an odd number”. Its complement, “only ever prints even numbers”,
              is the question from the node. For each <M>x</M>, let <M>C</M>
              <sub>
                <M>x</M>
              </sub>{" "}
              be this program, which ignores its input: set <M>n</M> ← <M>x</M>;
              while <M>n</M> ≠ 1, replace <M>n</M> by <M>n</M>/2 if it is even
              and by 3<M>n</M> + 1 otherwise; then print 1.
            </>
          ) : (
            <>
              考虑性质 <M>P</M>
              ：“在某个输入上打印出奇数”。它的补就是节点里的问题：“只输出偶数”。对每个{" "}
              <M>x</M>，令 <M>C</M>
              <sub>
                <M>x</M>
              </sub>{" "}
              是下面这个忽略输入的程序：令 <M>n</M> ← <M>x</M>；当 <M>n</M> ≠ 1
              时，偶数就把 <M>n</M> 换成 <M>n</M>/2，奇数就换成 3<M>n</M> +
              1；最后打印 1。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              If the orbit of <M>x</M> reaches 1, <M>C</M>
              <sub>
                <M>x</M>
              </sub>{" "}
              prints 1 and has property <M>P</M>. If it never does, the program
              loops forever, prints nothing, and does not. So deciding <M>P</M>{" "}
              for <M>C</M>
              <sub>
                <M>x</M>
              </sub>{" "}
              is the same as deciding whether the orbit of <M>x</M> reaches 1.
              Computed orbits, as (start: steps, peak):{" "}
              {examples.map((e) => `${e.x}: ${e.steps}, ${e.peak}`).join("; ")}.
              Figure 1 draws the orbit of {ORBIT_X}.
            </>
          ) : (
            <>
              若 <M>x</M> 的轨道到达 1，<M>C</M>
              <sub>
                <M>x</M>
              </sub>{" "}
              就打印 1，具有性质 <M>P</M>；若永远到不了
              1，程序无限循环、什么也不打印，就不具有。于是对 <M>C</M>
              <sub>
                <M>x</M>
              </sub>{" "}
              判定 <M>P</M>，等价于判定 <M>x</M> 的轨道会不会到达
              1。算出的轨道，格式为（起点：步数，峰值）：
              {examples.map((e) => `${e.x}：${e.steps}，${e.peak}`).join("；")}
              。图 1 画出了 {ORBIT_X} 的轨道。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `The Collatz orbit of ${ORBIT_X}: it climbs to ${orbitPeak} before falling to 1 after ${orbitSteps} steps. Whether every start eventually reaches 1 is the Collatz conjecture, still open.`
              : `${ORBIT_X} 的 Collatz 轨道：先爬升到 ${orbitPeak}，再在第 ${orbitSteps} 步落到 1。是否每个起点最终都到达 1，就是至今未解的 Collatz 猜想。`
          }
        >
          <OrbitFigure en={en} />
        </Figure>
        <p>
          {en
            ? "If a program could decide P for every program, it would in particular decide this for every x, and so settle the Collatz conjecture in one stroke. Rice's theorem says no such decider exists. The same trick works with any machine M in place of the Collatz loop, as the figure below shows."
            : "如果有程序能对所有程序判定 P，它就能对每个 x 回答这个问题，从而一举解决 Collatz 猜想。Rice 定理说这样的判定程序不存在。把 Collatz 循环换成任意机器 M，同样的做法依然成立，见下图。"}
        </p>
        <Figure
          n={2}
          caption={
            en
              ? "The wrapper R(M, x). Given M and x, write down a program that ignores its own work until M has halted on x, and then behaves like a fixed program M_f whose function f has the property."
              : "套壳程序 R(M, x)。给定 M 和 x，写出一个程序：在 M 于 x 上停机之前什么也不做，停机之后才照固定程序 M_f 的方式行动，其中 M_f 的函数 f 具有该性质。"
          }
        >
          <ReductionFigure en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Index sets and Rice's theorem" : "指标集与 Rice 定理"}</h2>
        <p>
          {en ? (
            <>
              Fix an effective list of all programs <M>M</M>
              <sub>0</sub>, <M>M</M>
              <sub>1</sub>, … and let φ
              <sub>
                <M>e</M>
              </sub>{" "}
              be the partial function computed by <M>M</M>
              <sub>
                <M>e</M>
              </sub>
              . Write ⊥ for the nowhere-defined function. Let <M>P</M> be a set
              of partial computable functions. Its <i>index set</i> collects all
              programs whose function lies in <M>P</M>:
            </>
          ) : (
            <>
              固定所有程序的一个有效枚举 <M>M</M>
              <sub>0</sub>、<M>M</M>
              <sub>1</sub>、…，记 φ
              <sub>
                <M>e</M>
              </sub>{" "}
              为 <M>M</M>
              <sub>
                <M>e</M>
              </sub>{" "}
              计算的部分函数，⊥ 为处处无定义的函数。设 <M>P</M>{" "}
              是一些部分可计算函数构成的集合。它的<i>指标集</i>
              收集所有函数落在 <M>P</M> 中的程序：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`I_P = \{\, e \in \mathbb{N} : \varphi_e \in P \,\}`}
        />
        <p>
          {en ? (
            <>
              A set <M>S</M> of programs is <i>semantic</i> if programs that
              compute the same function agree on membership; semantic sets are
              exactly the index sets. The property is <i>nontrivial</i> if{" "}
              <M>P</M> is neither empty nor everything. Let <M>K</M> be the
              halting set
            </>
          ) : (
            <>
              若计算同一函数的程序在 <M>S</M> 中的归属相同，就称程序集合{" "}
              <M>S</M> 是<i>语义性</i>的；语义性集合恰是指标集。若 <M>P</M>{" "}
              既不空也不是全部函数，性质就是<i>非平凡</i>的。记 <M>K</M>{" "}
              为停机集：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`K = \{\, \langle M, x\rangle : M \text{ halts on } x \,\}`}
        />
        <Box
          kind="theorem"
          title={en ? "Theorem · Rice (1951/1953)" : "定理 · Rice（1951/1953）"}
        >
          <p>
            {en
              ? "If P is a nontrivial set of partial computable functions, then I_P is undecidable. More precisely, the halting set reduces to it or to its complement:"
              : "若 P 是部分可计算函数的非平凡集合，则 I_P 不可判定。更精确地，停机集多一归约到 I_P 或它的补集："}
          </p>
          <MathFormula
            value={String.raw`K \le_m I_P \quad \text{or} \quad K \le_m \overline{I_P}`}
          />
        </Box>
        <p>
          {en
            ? "The same proof gives the version for languages: any nontrivial property of the language that a Turing machine recognises is undecidable. Since the reduction makes the index set at least as hard as halting, no nontrivial index set is easier than the halting problem."
            : "同一证明给出语言版本：图灵机所识别语言的任何非平凡性质都不可判定。由于归约使指标集至少和停机问题一样难，没有哪个非平凡指标集比停机问题更容易。"}
        </p>
        <p>
          {en ? (
            <>
              The theorem has a sharper companion about semi-decidability. If{" "}
              <IP /> is computably enumerable, then membership in <M>P</M> is
              witnessed by a finite piece of the function:
            </>
          ) : (
            <>
              它还有一个关于半可判定性的加强版本。若 <IP />{" "}
              是可计算枚举的，则函数是否属于 <M>P</M> 可由其有限片段见证：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`f \in P \iff \exists\, \theta \subseteq f \text{ finite},\ \theta \in P`}
        />
        <p>
          {en
            ? "This is the Rice–Shapiro theorem (stated here as a necessary condition). It shows, for example, that the set of programs that halt on every input is neither semi-decidable nor co-semi-decidable: a finite function lies below both total and non-total functions."
            : "这就是 Rice–Shapiro 定理（此处只写必要条件）。例如它说明：对每个输入都停机的程序集既不是半可判定的，其补集也不是——一个有限函数既可以包含于全函数，也可以包含于非全函数。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Embedding the halting problem" : "把停机问题嵌进去"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Assume the nowhere-defined function is not in P."
              : "不妨设处处无定义的函数 ⊥ 不在 P 中。"
          }
          open
        >
          <p>
            {en ? (
              <>
                If ⊥ ∈ <M>P</M>, replace <M>P</M> by the set of all other
                partial computable functions. It is still nontrivial, it does
                not contain ⊥, and its index set is the complement of <IP />. A
                decider for one is a decider for the other after flipping the
                answer. So assume ⊥ ∉ <M>P</M>; since <M>P</M> is nonempty, fix{" "}
                <M>f</M> ∈ <M>P</M> and a program <M>M</M>
                <sub>
                  <M>f</M>
                </sub>{" "}
                for it.
              </>
            ) : (
              <>
                若 ⊥ ∈ <M>P</M>，就把 <M>P</M>{" "}
                换成其余所有部分可计算函数的集合。它仍然非平凡、不含
                ⊥，且指标集恰是 <IP />{" "}
                的补集。判定其中一个，翻转答案就判定了另一个。因此不妨设 ⊥ ∉{" "}
                <M>P</M>；又因 <M>P</M> 非空，取 <M>f</M> ∈ <M>P</M>{" "}
                和计算它的程序 <M>M</M>
                <sub>
                  <M>f</M>
                </sub>
                。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={en ? "Build the wrapper R(M, x)." : "构造套壳程序 R(M, x)。"}
        >
          <p>
            {en
              ? "Given a machine M and input x, let R(M, x) be the program that on input y first simulates M on x, ignoring y, and if the simulation ever halts, then runs M_f on y and outputs its result. The map taking (M, x) to the code of R(M, x) is computable: it pastes M, x and M_f into a fixed template (this is the s-m-n theorem). Its behaviour is"
              : "给定机器 M 和输入 x，令 R(M, x) 为这样的程序：对输入 y，先忽略 y 去模拟 M 在 x 上的运行；若模拟停机，再在 y 上运行 M_f 并输出其结果。把 (M, x) 变成 R(M, x) 的代码的映射是可计算的：只需把 M、x 和 M_f 填进一个固定模板（这就是 s-m-n 定理）。它的行为是"}
          </p>
          <MathFormula
            value={String.raw`\varphi_{R(M,x)}(y) = \begin{cases} f(y) & \text{if } M \text{ halts on } x,\\ \text{undefined} & \text{otherwise.} \end{cases}`}
          />
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={en ? "The wrapper is a reduction." : "套壳构成一个归约。"}
        >
          <p>
            {en ? (
              <>
                If <M>M</M> halts on <M>x</M>, then <M>R</M>(<M>M</M>, <M>x</M>)
                computes <M>f</M>, which is in <M>P</M>, so its code is in{" "}
                <IP />. If <M>M</M> does not halt on <M>x</M>, then <M>R</M>(
                <M>M</M>, <M>x</M>) is undefined on every input, so it computes
                ⊥ ∉ <M>P</M>, and its code is not in <IP />. Hence
              </>
            ) : (
              <>
                若 <M>M</M> 在 <M>x</M> 上停机，<M>R</M>(<M>M</M>, <M>x</M>)
                计算的是 <M>f</M> ∈ <M>P</M>，它的代码属于 <IP />
                。若 <M>M</M> 在 <M>x</M> 上不停机，<M>R</M>(<M>M</M>, <M>x</M>)
                对每个输入都无定义，计算的是 ⊥ ∉ <M>P</M>，它的代码不属于 <IP />
                。因此
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\langle M, x\rangle \in K \iff \langle R(M,x)\rangle \in I_P`}
          />
        </Step>
        <Step n={en ? "4" : "四"} idea={en ? "Conclude." : "得出结论。"}>
          <p>
            {en
              ? "A decider for I_P, composed with the computable map of step 2, would decide the halting set K, which is undecidable. So I_P is undecidable. Undoing the replacement of step 1 gives K ≤ₘ complement of I_P in the case where ⊥ ∈ P, which is the second alternative of the theorem."
              : "把 I_P 的判定程序与第二步的可计算映射复合，就会判定停机集 K，而这是不可能的，所以 I_P 不可判定。撤销第一步的替换，在 ⊥ ∈ P 的情形就得到 K ≤ₘ I_P 的补集，这是定理的第二种可能。"}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "A second proof from the recursion theorem (sketch)."
              : "由递归定理得到的另一个证明（概要）。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose <IP /> were decidable, and pick <M>a</M> ∈ <IP /> and{" "}
                <M>b</M> ∉ <IP />. By Kleene&apos;s recursion theorem there is a
                program <M>Q</M> that can read its own code <M>e</M>. Let{" "}
                <M>Q</M> decide whether <M>e</M> ∈ <IP />; if so it behaves like{" "}
                <M>M</M>
                <sub>
                  <M>b</M>
                </sub>
                , otherwise like <M>M</M>
                <sub>
                  <M>a</M>
                </sub>
                . Then <M>e</M> ∈ <IP /> forces φ
                <sub>
                  <M>e</M>
                </sub>{" "}
                = φ
                <sub>
                  <M>b</M>
                </sub>{" "}
                ∉ <M>P</M>, and <M>e</M> ∉ <IP /> forces φ
                <sub>
                  <M>e</M>
                </sub>{" "}
                = φ
                <sub>
                  <M>a</M>
                </sub>{" "}
                ∈ <M>P</M>. Both cases are contradictions. This sketch relies on
                the recursion theorem, which we do not prove here.
              </>
            ) : (
              <>
                设 <IP /> 可判定，取 <M>a</M> ∈ <IP /> 和 <M>b</M> ∉ <IP />
                。由 Kleene 递归定理，存在程序 <M>Q</M> 能读取自己的代码{" "}
                <M>e</M>。让 <M>Q</M> 先判定 <M>e</M> ∈ <IP />
                ：若是，就照 <M>M</M>
                <sub>
                  <M>b</M>
                </sub>{" "}
                的方式行动，否则照 <M>M</M>
                <sub>
                  <M>a</M>
                </sub>
                。于是 <M>e</M> ∈ <IP /> 推出 φ
                <sub>
                  <M>e</M>
                </sub>{" "}
                = φ
                <sub>
                  <M>b</M>
                </sub>{" "}
                ∉ <M>P</M>，而 <M>e</M> ∉ <IP /> 推出 φ
                <sub>
                  <M>e</M>
                </sub>{" "}
                = φ
                <sub>
                  <M>a</M>
                </sub>{" "}
                ∈ <M>P</M>，两种情形都矛盾。这个概要依赖递归定理，此处不再证明。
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
            ? "The Collatz conjecture: does the orbit of every positive integer reach 1? Rice's theorem is no help for a single program. Conway showed in 1972 that natural generalisations of the Collatz map have undecidable behaviour, and Kurtz and Simon (2007) proved a related generalised problem undecidable, but the original map is not known to be either provable or undecidable."
            : "Collatz 猜想：每个正整数的轨道最终都到达 1 吗？Rice 定理对单个程序无能为力。Conway 在 1972 年指出 Collatz 映射的自然推广有不可判定的行为，Kurtz 与 Simon（2007）证明了相关的广义问题不可判定，但原始映射本身是否可证、是否不可判定，仍然未知。"}
        </li>
        <li>
          {en
            ? "The Skolem problem: given an integer linear recurrence sequence, does it ever take the value 0? Its decidability is open in general; it is known to be decidable for recurrences of order up to 4. It is a question about a tiny, very structured class of programs where Rice's theorem does not apply."
            : "Skolem 问题：给定整系数线性递推数列，它会不会取到 0？一般情形下的可判定性是公开问题；阶数不超过 4 的情形已知可判定。这是关于一类极小、结构极强的程序的问题，Rice 定理对它不适用。"}
        </li>
        <li>
          {en
            ? "Natural intermediate degrees. Every nontrivial index set is at least as hard as the halting set, so Rice-style sets never fall strictly between decidable and halting-hard. Whether any naturally occurring computably enumerable set has intermediate Turing degree is an informal but long-standing open question."
            : "自然的中间度。每个非平凡指标集都至少和停机集一样难，所以 Rice 型集合永远不会落在“可判定”与“停机级”之间。是否存在自然出现的、图灵度居中的可计算枚举集，是一个表述不够形式化却由来已久的公开问题。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
