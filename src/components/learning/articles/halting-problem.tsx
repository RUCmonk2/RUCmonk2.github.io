"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// A made-up verdict table: table[i][j] = "program P_i halts on input <P_j>".
// Any table works; the diagonal program D is computed from it, never hand-written.
const table: boolean[][] = [
  [true, false, true, true, false],
  [false, false, true, false, true],
  [true, true, true, false, false],
  [false, true, false, true, true],
  [true, false, false, true, false],
];
const diagonalRow = table.map((row, i) => !row[i]);

const CELL = 58;
const LEFT = 76;
const TOP = 44;

function DiagonalFigure({ en }: { en: boolean }) {
  const mark = (h: boolean) => (h ? (en ? "H" : "停") : en ? "L" : "转");
  const rowY = (i: number) => TOP + i * 44;
  const dY = rowY(table.length) + 18;
  return (
    <svg
      viewBox="0 0 520 330"
      role="img"
      fontFamily="var(--c-serif)"
      style={{
        width: "100%",
        maxWidth: 520,
        display: "block",
        margin: "0 auto",
      }}
      aria-label={
        en
          ? "Table of programs against inputs; the diagonal program D flips every diagonal entry"
          : "程序与输入的判定表；对角程序 D 把对角线上的每一格取反"
      }
    >
      {[...table.map((_, j) => `⟨P${j}⟩`), "⟨D⟩"].map((label, j) => (
        <text
          key={label}
          x={LEFT + j * CELL + CELL / 2}
          y={TOP - 14}
          fontSize="14"
          textAnchor="middle"
          fill={j === table.length ? "var(--r-accent)" : "var(--r-muted)"}
        >
          {label}
        </text>
      ))}
      {table.map((row, i) => (
        <g key={i}>
          <text
            x={LEFT - 14}
            y={rowY(i) + 27}
            fontSize="15"
            textAnchor="end"
            fill="var(--r-text)"
          >
            {`P${i}`}
          </text>
          {row.map((h, j) => (
            <g key={j}>
              <rect
                x={LEFT + j * CELL + 3}
                y={rowY(i) + 3}
                width={CELL - 6}
                height={38}
                rx={4}
                fill="none"
                stroke={i === j ? "var(--r-gold)" : "var(--r-line)"}
                strokeWidth={i === j ? 2.4 : 1}
              />
              <text
                x={LEFT + j * CELL + CELL / 2}
                y={rowY(i) + 27}
                fontSize="15"
                textAnchor="middle"
                fill={i === j ? "var(--r-gold)" : "var(--r-text)"}
              >
                {mark(h)}
              </text>
            </g>
          ))}
          <text
            x={LEFT + table.length * CELL + CELL / 2}
            y={rowY(i) + 27}
            fontSize="15"
            textAnchor="middle"
            fill="var(--r-muted)"
          >
            ·
          </text>
        </g>
      ))}
      <line
        x1={LEFT - 40}
        x2={LEFT + (table.length + 1) * CELL}
        y1={dY - 9}
        y2={dY - 9}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <text
        x={LEFT - 14}
        y={dY + 27}
        fontSize="15"
        textAnchor="end"
        fill="var(--r-accent)"
      >
        D
      </text>
      {diagonalRow.map((h, j) => (
        <g key={j}>
          <rect
            x={LEFT + j * CELL + 3}
            y={dY + 3}
            width={CELL - 6}
            height={38}
            rx={4}
            fill="none"
            stroke="var(--r-accent)"
            strokeWidth={1.6}
          />
          <text
            x={LEFT + j * CELL + CELL / 2}
            y={dY + 27}
            fontSize="15"
            textAnchor="middle"
            fill="var(--r-accent)"
          >
            {mark(h)}
          </text>
        </g>
      ))}
      <rect
        x={LEFT + table.length * CELL + 3}
        y={dY + 3}
        width={CELL - 6}
        height={38}
        rx={4}
        fill="none"
        stroke="var(--r-accent)"
        strokeWidth={2.4}
      />
      <text
        x={LEFT + table.length * CELL + CELL / 2}
        y={dY + 28}
        fontSize="17"
        textAnchor="middle"
        fill="var(--r-accent)"
      >
        ?
      </text>
      <text x={20} y={dY + 72} fontSize="13" fill="var(--r-muted)">
        {en
          ? "Row D flips the gold diagonal, so it differs from each Pᵢ in column i."
          : "D 这一行 = 金框对角线逐格取反，因此与每个 Pᵢ 都在第 i 列不同。"}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 自动机与可计算性", "Classic problem · Computability"],
  meta: [
    "约 20 分钟 · 前置：程序可以写成字符串、反证法",
    "About 20 min · Needs: programs as strings, proof by contradiction",
  ],
  neighbours: ["rice-theorem", "many-one", "computability", "finite-automata"],
  history: [
    [
      "1928",
      "Hilbert 与 Ackermann 提出判定问题（Entscheidungsproblem）：是否有算法判定任一一阶逻辑公式是否普遍有效。",
      "Hilbert and Ackermann pose the Entscheidungsproblem: is there an algorithm deciding whether a first-order formula is valid?",
    ],
    [
      "1936",
      "Church 用 λ 演算、Turing 用机器模型，各自独立证明判定问题不可解；Turing 的对角线论证正是停机问题的源头。",
      "Church (via the λ-calculus) and Turing (via machines) independently show the Entscheidungsproblem unsolvable; Turing's diagonal argument is the root of the halting problem.",
    ],
    [
      "1953",
      "Rice 证明：关于程序所计算函数的任何非平凡性质都不可判定。",
      "Rice proves that every nontrivial property of the function a program computes is undecidable.",
    ],
    [
      "1958",
      "Davis 的教科书《Computability and Unsolvability》以「停机问题」为名系统讲述这一结果，此后这个说法成为通行叫法。",
      "Davis's textbook Computability and Unsolvability presents the result under the name 'halting problem', which then becomes standard.",
    ],
    [
      "1962",
      "Radó 定义忙碌海狸函数 BB(n)，它增长得比任何可计算函数都快。",
      "Radó defines the busy beaver function BB(n), which outgrows every computable function.",
    ],
    [
      "1970",
      "Matiyasevich 在 Davis、Putnam、Robinson 工作的基础上完成证明：希尔伯特第十问题（整系数方程是否有整数解）不可判定。",
      "Building on Davis, Putnam and Robinson, Matiyasevich completes the proof that Hilbert's tenth problem (integer solutions of Diophantine equations) is undecidable.",
    ],
    [
      "2024",
      "bbchallenge 协作项目确定 BB(5) = 47,176,870，并给出 Coq 形式化验证。",
      "The bbchallenge collaboration determines BB(5) = 47,176,870, with a proof checked in Coq.",
    ],
  ],
  papers: [
    [
      "1936",
      "A. M. Turing. On computable numbers, with an application to the Entscheidungsproblem. Proceedings of the London Mathematical Society, s2-42, 1936–37.",
    ],
    [
      "1936",
      "A. Church. An unsolvable problem of elementary number theory. American Journal of Mathematics 58, 1936.",
    ],
    [
      "1953",
      "H. G. Rice. Classes of recursively enumerable sets and their decision problems. Transactions of the American Mathematical Society 74, 1953.",
    ],
    [
      "1962",
      "T. Radó. On non-computable functions. Bell System Technical Journal 41, 1962.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Could one program read any program <M>P</M> together with an input{" "}
        <M>x</M> and always answer, correctly and in finite time, whether{" "}
        <M>P</M> eventually stops on <M>x</M>? Turing showed in 1936 that no
        such program exists.
      </>
    ) : (
      <>
        能不能写一个程序，读入任意程序 <M>P</M> 和输入 <M>x</M>
        ，总在有限时间内正确回答：<M>P</M> 在 <M>x</M> 上最终会停下吗？图灵在
        1936 年证明：这样的程序不存在。
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "A program that reads programs" : "会读程序的程序"}</h2>
        <p>
          {en ? (
            <>
              A program is a string. Compilers, interpreters and virus scanners
              all take programs as input, so &ldquo;does <M>P</M> halt on{" "}
              <M>x</M>?&rdquo; is a well-posed question about two strings. The
              set of pairs for which the answer is yes is the{" "}
              <b>halting problem</b>.
            </>
          ) : (
            <>
              程序就是一串字符。编译器、解释器、杀毒软件都以程序为输入，所以「
              <M>P</M> 在 <M>x</M>{" "}
              上会不会停」是关于两个字符串的一个确定问题。答案为「会」的所有输入对，构成
              <b>停机问题</b>。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Half of it is easy. To confirm &ldquo;yes&rdquo;, just run{" "}
              <M>P</M> on <M>x</M> and wait: if it halts you will see it. The
              trouble is &ldquo;no&rdquo;. After a billion steps you still
              cannot tell a program that loops forever from one that halts at
              step one billion and one. A ten-line program that tries 1, 3, 5, …
              in turn and stops at the first odd perfect number halts exactly
              when such a number exists; a halting decider would settle that
              centuries-old question at once.
            </>
          ) : (
            <>
              有一半很容易：想确认「会停」，直接运行 <M>P</M>(<M>x</M>)
              等着就行，停了自然看得到。麻烦在「不会停」：跑了十亿步还没停，你仍分不清它是永远循环，还是第十亿零一步就停。一个十行的程序依次检查
              1、3、5、…，遇到第一个奇完全数就停机；它停机当且仅当奇完全数存在。有了停机判定器，这个悬置了几百年的问题立刻就能解决。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Turing&apos;s argument is Cantor&apos;s diagonal in disguise. List
              all programs as rows and all inputs as columns. Then build one
              program that disagrees with every row somewhere on the diagonal.
              Feeding a program its own text looks like a trick, but it is legal
              for a plain reason: the source code is just another input string.
            </>
          ) : (
            <>
              图灵的论证就是康托尔对角线法换了个外衣：把所有程序排成行，所有输入排成列，再造一个在对角线上与每一行都唱反调的程序。把程序自己的源码喂给它，看似取巧，其实完全合法：源码不过是又一个输入字符串。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en ? "Build the troublemaker by hand" : "亲手造出那个唱反调的程序"}
        </h2>
        <p>
          {en ? (
            <>
              Suppose someone hands you a decider <M>H</M>. Fill a table with
              its verdicts: row <M>P</M>
              <sub>i</sub>, column ⟨<M>P</M>
              <sub>j</sub>⟩ says whether <M>P</M>
              <sub>i</sub> halts when given the text of <M>P</M>
              <sub>j</sub>. Now write a new program <M>D</M>:
            </>
          ) : (
            <>
              假设有人给了你一个判定器 <M>H</M>。用它的判断填一张表：第 <M>i</M>{" "}
              行第 <M>j</M> 列记录 <M>P</M>
              <sub>i</sub> 读入 <M>P</M>
              <sub>j</sub> 的源码时会不会停。现在写一个新程序 <M>D</M>：
            </>
          )}
        </p>
        <ol>
          <li>{en ? "Read a program text P." : "读入一段程序文本 P。"}</li>
          <li>
            {en
              ? "Ask H whether P halts on its own text P."
              : "问 H：P 读入它自己的源码时会停吗？"}
          </li>
          <li>
            {en
              ? "If H says “halts”, loop forever; if H says “loops”, halt at once."
              : "若 H 答「会停」，就进入死循环；若答「不会停」，就立刻停机。"}
          </li>
        </ol>
        <Figure
          n={1}
          caption={
            en
              ? "A made-up verdict table (H = halts, L = loops). D's row is computed from the gold diagonal by flipping each entry, so D cannot equal any listed program. Yet D is a program, so it has a column of its own, and there its entry would have to be the opposite of itself."
              : "一张假想的判定表（停 = 会停，转 = 永远运行）。D 的行由金框对角线逐格取反算出，所以 D 不等于表中任何程序。可 D 本身也是程序，也有自己的一列；在那一格里，它的值必须与自己相反。"
          }
        >
          <DiagonalFigure en={en} />
        </Figure>
        <p>
          {en
            ? "Try changing any entry of the table in your head: the diagonal changes, D's row changes with it, and the clash in the last cell remains. The contradiction does not depend on what H says, only on H always saying something."
            : "随便改动表中哪一格：对角线跟着变，D 的行也跟着变，最后一格的矛盾却始终在。矛盾与 H 具体怎么回答无关，只依赖于它总能给出回答。"}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "Decidable versus recognizable" : "可判定与可识别"}</h2>
        <p>
          {en ? (
            <>
              Fix an encoding ⟨<M>M</M>⟩ of Turing machines as strings. A
              language <M>L</M> is <b>decidable</b> if some machine halts on
              every input and accepts exactly the strings of <M>L</M>; it is{" "}
              <b>recognizable</b> (recursively enumerable) if some machine
              accepts exactly the strings of <M>L</M>, possibly running forever
              on the others. Write R and RE for the two classes.
            </>
          ) : (
            <>
              取定把图灵机编码成字符串的方式 ⟨<M>M</M>
              ⟩。若某台机器在所有输入上都停机，并恰好接受 <M>
                L
              </M> 中的串，称 <M>L</M> <b>可判定</b>
              ；若某台机器恰好接受 <M>L</M>{" "}
              中的串，而在其余输入上允许永远运行，称 <M>L</M> <b>可识别</b>
              （递归可枚举）。两类分别记为 R 与 RE。
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\mathrm{HALT} = \{\, \langle M, x\rangle \;:\; M \text{ halts on input } x \,\}`}
        />
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Turing 1936 (modern form)"
              : "定理 · Turing 1936（现代表述）"
          }
        >
          <MathFormula
            value={String.raw`\mathrm{HALT} \in \mathsf{RE} \setminus \mathsf{R}, \qquad \overline{\mathrm{HALT}} \notin \mathsf{RE}`}
          />
          <p>
            {en
              ? "Some machine accepts exactly the halting pairs, but no machine that always halts can separate them from the rest, and no machine at all accepts exactly the non-halting pairs."
              : "有机器恰好接受所有会停机的输入对；但没有任何总会停机的机器能把它们与其余输入对分开，也没有任何机器恰好接受所有不停机的输入对。"}
          </p>
        </Box>
        <p>
          {en
            ? "By the Church–Turing thesis, “Turing machine” may be read as “program in any ordinary language”: the theorem holds for Python, C or the λ-calculus alike. Turing himself phrased the result through “circle-free” machines; the halting formulation is the later, cleaner standard."
            : "按丘奇—图灵论题，「图灵机」可以读作「任何常见语言写的程序」：定理对 Python、C 或 λ 演算同样成立。图灵原文是用「无循环（circle-free）机器」表述的，以停机来表述是后来更简洁的通行写法。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en ? "The diagonal argument, step by step" : "对角线论证，逐步展开"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Yes-instances can be confirmed: HALT ∈ RE."
              : "「会停」可以被确认：HALT ∈ RE。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Turing&apos;s universal machine <M>U</M> reads ⟨<M>M</M>,{" "}
                <M>x</M>⟩ and simulates <M>M</M> on <M>x</M> step by step. If
                the simulation halts, <M>U</M> accepts. So <M>U</M> accepts
                exactly HALT; on non-halting pairs it runs forever, which a
                recognizer is allowed to do.
              </>
            ) : (
              <>
                图灵的通用机 <M>U</M> 读入 ⟨<M>M</M>, <M>x</M>⟩，逐步模拟{" "}
                <M>M</M> 在 <M>x</M> 上的运行；模拟停机就接受。于是 <M>U</M>{" "}
                恰好接受
                HALT；在不停机的输入对上它永远运行，而识别器正被允许这样做。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Assume a decider H and build D."
              : "假设判定器 H 存在，构造 D。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose <M>H</M> halts on every input and accepts exactly HALT.
                Let <M>D</M> on input ⟨<M>M</M>⟩ run <M>H</M> on ⟨<M>M</M>, ⟨
                <M>M</M>⟩⟩; if <M>H</M> accepts, <M>D</M> enters an infinite
                loop, otherwise <M>D</M> halts. Because <M>H</M> always halts,{" "}
                <M>D</M> is a well-defined machine, and for every <M>M</M>:{" "}
                <M>D</M> halts on ⟨<M>M</M>⟩ ⇔ <M>M</M> does not halt on ⟨
                <M>M</M>⟩.
              </>
            ) : (
              <>
                设 <M>H</M> 在所有输入上停机，且恰好接受 HALT。令 <M>D</M>{" "}
                在输入 ⟨<M>M</M>⟩ 上运行 <M>H</M>(⟨<M>M</M>, ⟨<M>M</M>⟩⟩) ：
                <M>H</M> 接受，<M>D</M> 就死循环；否则 <M>D</M> 停机。因为{" "}
                <M>H</M> 总会停机，<M>D</M> 是一台定义良好的机器，且对每个{" "}
                <M>M</M>：<M>D</M> 在 ⟨<M>M</M>⟩ 上停机 ⇔ <M>M</M> 在 ⟨<M>M</M>⟩
                上不停机。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={en ? "Feed D its own description." : "把 D 自己的描述喂给 D。"}
        >
          <p>
            {en ? (
              <>
                Take <M>M</M> = <M>D</M>: then <M>D</M> halts on ⟨<M>D</M>⟩ ⇔{" "}
                <M>D</M> does not halt on ⟨<M>D</M>⟩. This is impossible, so{" "}
                <M>H</M> does not exist and HALT ∉ R. The proof used only two
                facts: a program can be passed as data, and a program can call
                another as a subroutine and then do the opposite. That is why it
                survives in every reasonable model of computation.
              </>
            ) : (
              <>
                取 <M>M</M> = <M>D</M>，得到：<M>D</M> 在 ⟨<M>D</M>⟩ 上停机 ⇔{" "}
                <M>D</M> 在 ⟨<M>D</M>⟩ 上不停机。这不可能，所以 <M>H</M>{" "}
                不存在，HALT ∉
                R。证明只用了两件事：程序可以当作数据传递；一个程序可以把另一个当子程序调用，然后反着做。正因如此，它在任何合理的计算模型里都成立。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "R = RE ∩ co-RE, so the complement is not recognizable."
              : "R = RE ∩ co-RE，所以补集不可识别。"
          }
        >
          <p>
            {en ? (
              <>
                If both <M>L</M> and its complement are recognizable, run the
                two recognizers alternately, one step each. Every input lies in
                exactly one of the two sets, so exactly one recognizer
                eventually accepts, and we answer accordingly: <M>L</M> is
                decidable. Since HALT ∈ RE but HALT ∉ R, its complement cannot
                be in RE. The same diagonal idea, packaged as reductions from
                HALT, gives Rice&apos;s theorem: every nontrivial property of
                the computed function is undecidable.
              </>
            ) : (
              <>
                若 <M>L</M>{" "}
                与它的补集都可识别，就把两台识别器交替运行，各走一步。每个输入恰好属于两者之一，所以恰有一台迟早接受，据此作答即可：
                <M>L</M> 可判定。既然 HALT ∈ RE 而 HALT ∉
                R，它的补集就不可能属于 RE。把同样的思想包装成从 HALT
                出发的归约，就得到 Rice
                定理：程序所计算函数的任何非平凡性质都不可判定。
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
            ? "BB(5) is now known, but BB(6) is not: some six-state machines iterate Collatz-like maps whose halting nobody knows how to decide."
            : "BB(5) 已经确定，BB(6) 仍然未知：一些六状态机器在迭代类似 Collatz 的映射，没人知道如何判定它们是否停机。"}
        </li>
        <li>
          {en
            ? "Yedidia and Aaronson (2016) built a Turing machine whose halting is independent of ZFC; later work cut its size to a few hundred states. What is the smallest such n?"
            : "Yedidia 与 Aaronson（2016）造出一台停机与否独立于 ZFC 的图灵机，后续工作把状态数降到几百。这样的最小状态数是多少？"}
        </li>
        <li>
          {en
            ? "Hilbert's tenth problem over the rationals: is it decidable whether a polynomial equation with integer coefficients has a rational solution?"
            : "有理数上的希尔伯特第十问题：整系数多项式方程是否有有理解，可以判定吗？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
