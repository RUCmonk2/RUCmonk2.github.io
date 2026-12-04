"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data: stack-height traces and counts ───────────────────────

type Trace = {
  s: string;
  heights: number[];
  used: number;
  verdict: "accept" | "left" | "underflow";
};

/** Run the one-counter stack machine for balanced parentheses. */
function run(s: string): Trace {
  const heights = [0];
  let verdict: Trace["verdict"] = "accept";
  for (const c of s) {
    const next = heights[heights.length - 1] + (c === "(" ? 1 : -1);
    heights.push(next);
    if (next < 0) {
      verdict = "underflow";
      break;
    }
  }
  if (verdict === "accept" && heights[heights.length - 1] !== 0) {
    verdict = "left";
  }
  return { s, heights, used: heights.length - 1, verdict };
}

const traces = ["(()())", "(()", "())("].map(run);

/** Number of balanced strings of length 2n, by dynamic programming over heights. */
function balancedCount(n: number) {
  let ways = [1];
  for (let step = 0; step < 2 * n; step++) {
    const next: number[] = new Array(ways.length + 1).fill(0);
    ways.forEach((w, h) => {
      next[h + 1] += w;
      if (h > 0) next[h - 1] += w;
    });
    ways = next;
  }
  return ways[0];
}
const counts = [1, 2, 3, 4, 5, 6].map((n) => ({ n, count: balancedCount(n) }));

/** States of the minimal DFA for balanced strings of nesting depth at most k. */
const dfaStates = (k: number) => k + 1 + 1; // heights 0..k, plus one dead state
const depthStates = [1, 2, 3, 4, 5].map((k) => ({ k, states: dfaStates(k) }));

// Geometry for the stack-height figure.
const PATH_X0 = 170,
  STEP = 44,
  UNIT = 22,
  PITCH = 110,
  BASE0 = 70;
const baseOf = (row: number) => BASE0 + row * PITCH;

function StackFigure({ en }: { en: boolean }) {
  const label = (v: Trace["verdict"]) =>
    v === "accept"
      ? en
        ? "accept"
        : "接受"
      : v === "left"
        ? en
          ? "reject: stack left"
          : "拒绝：栈未空"
        : en
          ? "reject: underflow"
          : "拒绝：下溢";
  return (
    <svg
      viewBox="0 0 520 340"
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
          ? "Stack height while reading three strings"
          : "读入三个串时栈高的变化"}
      </title>
      {traces.map((t, row) => {
        const base = baseOf(row);
        const failed = t.verdict !== "accept";
        const color = failed ? "var(--r-accent)" : "var(--r-gold)";
        const pts = t.heights.map((h, i) => [
          PATH_X0 + i * STEP,
          base - h * UNIT,
        ]);
        return (
          <g key={t.s}>
            <line
              x1={PATH_X0}
              y1={base}
              x2={PATH_X0 + 6 * STEP}
              y2={base}
              stroke="var(--r-line)"
              strokeDasharray="4 4"
            />
            <text
              x={PATH_X0 - 10}
              y={base + 5}
              fontSize={13}
              textAnchor="end"
              fill="var(--r-muted)"
            >
              0
            </text>
            <text x={8} y={base - 4} fontSize={18} fill="var(--r-text)">
              {t.s}
            </text>
            <text x={8} y={base + 16} fontSize={13} fill={color}>
              {label(t.verdict)}
            </text>
            <path
              d={pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ")}
              fill="none"
              stroke={color}
              strokeWidth={2}
            />
            {pts.map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={failed && i === pts.length - 1 ? 6 : 4}
                fill={color}
              />
            ))}
            {[...t.s].map((c, j) => (
              <text
                key={j}
                x={PATH_X0 + j * STEP + STEP / 2}
                y={base + 44}
                fontSize={15}
                textAnchor="middle"
                fill={j < t.used ? "var(--r-text)" : "var(--r-muted)"}
              >
                {c}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

const article: Article = {
  kicker: [
    "经典模型 · 自动机与形式语言",
    "Classic model · Automata & formal languages",
  ],
  meta: [
    "约 20 分钟 · 前置：有限自动机、上下文无关文法",
    "About 20 min · Needs: finite automata, context-free grammars",
  ],
  neighbours: [
    "finite-automata",
    "turing-machines",
    "halting-problem",
    "rice-theorem",
  ],
  history: [
    [
      "1956",
      "Chomsky 提出文法的层次，其中上下文无关文法后来成为描述程序设计语言语法的标准工具。",
      "Chomsky introduces his hierarchy of grammars; context-free grammars later become the standard tool for describing the syntax of programming languages.",
    ],
    [
      "1960",
      "ALGOL 60 报告用 Backus–Naur 范式定义语法，实质上就是上下文无关文法。",
      "The ALGOL 60 report defines its syntax in Backus–Naur form, which is in effect a context-free grammar.",
    ],
    [
      "1962",
      "Chomsky 证明上下文无关语言恰是下推存储器所接受的语言。",
      "Chomsky shows that context-free languages are exactly those accepted with a pushdown store.",
    ],
    [
      "1963",
      "Schützenberger 独立给出下推自动机与上下文无关语言的等价性，并与 Chomsky 合作证明了以二人命名的表示定理。",
      "Schützenberger independently proves the equivalence of pushdown automata and context-free languages, and with Chomsky proves the representation theorem that bears their names.",
    ],
    [
      "1965",
      "Knuth 提出 LR(k) 语法分析，由确定型下推机驱动，并证明 LR(k) 文法恰好产生确定型上下文无关语言。",
      "Knuth introduces LR(k) parsing, driven by a deterministic pushdown machine, and shows that LR(k) grammars generate exactly the deterministic context-free languages.",
    ],
    [
      "1975",
      "Valiant 把一般上下文无关文法的分析归约到布尔矩阵乘法，时间达到 O(n^ω)。",
      "Valiant reduces general context-free parsing to Boolean matrix multiplication, reaching time O(n^ω).",
    ],
    [
      "1997",
      "Sénizergues 证明确定型下推自动机的等价性可判定，该工作获 2002 年哥德尔奖。",
      "Sénizergues proves that equivalence of deterministic pushdown automata is decidable, work that wins the 2002 Gödel Prize.",
    ],
  ],
  papers: [
    [
      "1962",
      "N. Chomsky. Context-free grammars and pushdown storage. MIT Research Laboratory of Electronics, Quarterly Progress Report 65.",
    ],
    [
      "1963",
      "M. P. Schützenberger. On context-free languages and pushdown automata. Information and Control 6(3).",
    ],
    [
      "1965",
      "D. E. Knuth. On the translation of languages from left to right. Information and Control 8(6).",
    ],
    [
      "1975",
      "L. G. Valiant. General context-free recognition in less than cubic time. Journal of Computer and System Sciences 10(2).",
    ],
    [
      "2001",
      "G. Sénizergues. L(A) = L(B)? Decidability results from complete formal systems. Theoretical Computer Science 251(1–2).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A finite automaton forgets almost everything it has read. What does one
        extra piece of memory, a stack, let a machine do? Can it check that
        parentheses are balanced?
      </>
    ) : (
      <>
        有限自动机几乎会忘掉读过的一切。再给它一块记忆——一个栈——它就多了什么本领？比如，它能检查括号是否配对吗？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "A pile of plates" : "一摞盘子"}</h2>
        <p>
          {en ? (
            <>
              To check that parentheses nest correctly you only need to keep
              track of how many are still open. Each <b>(</b> adds a plate to a
              pile; each <b>)</b> takes one off. If you must take a plate from
              an empty pile, a closing parenthesis has appeared too early. If
              plates remain at the end, some parenthesis was never closed.
            </>
          ) : (
            <>
              检查括号嵌套是否正确，只需记住还有几个没有闭合。每读到 <b>(</b>{" "}
              就往一摞盘子上加一个，每读到 <b>)</b>{" "}
              就拿走一个。若得从空盘堆里拿，说明闭括号来早了；读完后若还剩盘子，说明有括号始终没闭合。
            </>
          )}
        </p>
        <p>
          {en
            ? "A finite automaton cannot do this: it has a fixed number of states, while nesting can be arbitrarily deep. A pile of plates has no fixed bound, but it can only be accessed at the top. That one restriction, last in, first out, is exactly right for nested structure, because the most recently opened bracket is the first that must close."
            : "有限自动机做不到：它的状态数固定，而嵌套可以任意深。一摞盘子没有固定上限，但只能在最上面存取。这条“后进先出”的限制恰好适合嵌套结构，因为最近打开的括号必须最先闭合。"}
        </p>
        <p>
          {en
            ? "The same idea runs every function call and every parser: the stack remembers where to resume. Pushdown automata are finite automata plus this one stack, and they accept exactly the languages generated by context-free grammars."
            : "每次函数调用、每个语法分析器背后都是这个想法：栈记着该从哪里继续。下推自动机就是有限自动机加上这一个栈，它们接受的恰好是上下文无关文法产生的语言。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Trace the stack by hand" : "手工追踪栈"}</h2>
        <p>
          {en ? (
            <>
              Run the stack machine on three strings, writing down the stack
              height after each symbol. Figure 1 shows the results: (()()) rises
              to height 2 and returns to 0, so it is accepted; (() ends at
              height {traces[1].heights[traces[1].used]}, so a parenthesis was
              left open; ())( has two of each symbol yet fails at its third
              symbol, where the height would become −1. Counting parentheses
              alone is not enough; the order matters.
            </>
          ) : (
            <>
              在三个串上运行栈机，写下每读一个符号后的栈高。图 1
              给出结果：(()()) 升到高度 2 又回到 0，被接受；(() 结束时栈高为{" "}
              {traces[1].heights[traces[1].used]}
              ，有括号没闭合；())(
              两种括号各两个，却在第三个符号处失败，因为那里栈高会变成
              −1。只数括号个数不够，顺序也要对。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Stack height after each symbol. Gold paths are accepted; red paths are rejected, and the larger red dot marks where the machine stops. Unread symbols are grey."
              : "读入每个符号后的栈高。金色路径被接受；红色路径被拒绝，较大的红点标出机器停下的位置。未读的符号显示为灰色。"
          }
        >
          <StackFigure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              How many strings of length 2<M>n</M> pass? Counting height paths
              by dynamic programming gives, for <M>n</M> = 1, …, 6:{" "}
              {counts.map((c) => c.count).join(", ")}. These are the Catalan
              numbers. Meanwhile a finite automaton that only has to handle
              nesting depth at most <M>k</M> already needs <M>k</M> + 2 states
              (heights 0 to <M>k</M>, and one dead state):{" "}
              {depthStates.map((d) => `k = ${d.k}: ${d.states}`).join("; ")}.
              The state count grows with the allowed depth, which is why no
              fixed finite automaton handles all depths.
            </>
          ) : (
            <>
              长度为 2<M>n</M> 的串有多少个通过？用动态规划数栈高路径，<M>n</M>{" "}
              = 1, …, 6 时依次是：{counts.map((c) => c.count).join("、")}
              ，这就是 Catalan 数。而只要求处理嵌套深度不超过 <M>k</M>{" "}
              的有限自动机，就已经需要 <M>k</M> + 2 个状态（栈高 0 到 <M>k</M>
              ，再加一个死状态）：
              {depthStates.map((d) => `k = ${d.k}：${d.states}`).join("；")}
              。允许的深度越大，状态数越多，所以没有任何固定的有限自动机能处理所有深度。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              A palindrome language shows what nondeterminism adds. To accept
              strings of the form <M>w</M>
              <M>w</M>
              <sup>R</sup>, such as abba, push each symbol of the first half,
              then guess that the middle has been reached and match the second
              half against the stack by popping. On abba: push a, push b, guess
              the middle, pop b against b, pop a against a, stack empty, accept.
              A machine that is not allowed to guess cannot know where the
              middle is.
            </>
          ) : (
            <>
              回文语言展示了非确定性多带来的能力。要接受形如 <M>w</M>
              <M>w</M>
              <sup>R</sup> 的串（如
              abba），先把前半的符号逐个入栈，再“猜”中点已到，然后边出栈边与后半匹配。以
              abba 为例：入 a，入 b，猜中点，b 与 b 抵消，a 与 a
              抵消，栈空，接受。不许猜的机器无从知道中点在哪里。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Pushdown automata and context-free languages"
            : "下推自动机与上下文无关语言"}
        </h2>
        <p>
          {en ? (
            <>
              A (nondeterministic) <b>pushdown automaton</b> is a tuple <M>M</M>{" "}
              = (<M>Q</M>, Σ, Γ, δ, <M>q</M>
              <sub>0</sub>, <M>Z</M>
              <sub>0</sub>, <M>F</M>): a finite set of states <M>Q</M>, an input
              alphabet Σ, a stack alphabet Γ, a start state, an initial stack
              symbol, and accepting states <M>F</M>. The transition function δ(
              <M>q</M>, <M>a</M>, <M>Z</M>) gives a finite set of pairs (
              <M>p</M>, β), where <M>a</M> is an input symbol or the empty word
              ε and β is a string of stack symbols. A configuration is a triple
              of state, unread input, and stack (top on the left); one move is
            </>
          ) : (
            <>
              一个（非确定型）<b>下推自动机</b>是一个七元组 <M>M</M> = (<M>Q</M>
              , Σ, Γ, δ, <M>q</M>
              <sub>0</sub>, <M>Z</M>
              <sub>0</sub>, <M>F</M>)：有限状态集 <M>Q</M>、输入字母表
              Σ、栈字母表 Γ、起始状态、初始栈符号和接受状态集 <M>F</M>。转移函数
              δ(<M>q</M>, <M>a</M>, <M>Z</M>) 给出若干对 (<M>p</M>, β)，其中{" "}
              <M>a</M> 是输入符号或空串 ε，β
              是栈符号串。格局是（状态，未读输入，栈）三元组，栈顶在左；一步转移是
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`(q,\, aw,\, Z\gamma) \;\vdash\; (p,\, w,\, \beta\gamma)`}
        />
        <p>
          {en ? (
            <>
              whenever (<M>p</M>, β) ∈ δ(<M>q</M>, <M>a</M>, <M>Z</M>). The
              machine accepts <M>w</M> if some sequence of moves leads from (
              <M>q</M>
              <sub>0</sub>, <M>w</M>, <M>Z</M>
              <sub>0</sub>) to a configuration with no input left and an
              accepting state. Accepting by empty stack defines the same class
              of languages. The machine is <i>deterministic</i> if every
              configuration has at most one applicable move, counting ε-moves.
              The language of balanced parentheses is generated by the grammar
            </>
          ) : (
            <>
              条件是 (<M>p</M>, β) ∈ δ(<M>q</M>, <M>a</M>, <M>Z</M>
              )。若存在一串转移把 (<M>q</M>
              <sub>0</sub>, <M>w</M>, <M>Z</M>
              <sub>0</sub>) 带到输入读尽且处于接受状态的格局，机器就接受{" "}
              <M>w</M>
              。改用“栈空”接受，得到同样的语言类。若每个格局至多有一种可用的转移（包括
              ε 转移），它就是<i>确定型</i>的。括号配对的语言由文法
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`S \to \varepsilon \;\mid\; (\,S\,)\,S`}
        />
        <p>
          {en
            ? "and is accepted by a one-state machine that pushes on ( and pops on ), as in the figure."
            : "产生，也被一个单状态机接受：读 ( 入栈，读 ) 出栈，正如图中所示。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Pushdown = context-free (Chomsky 1962, Schützenberger 1963)"
              : "定理 · 下推 = 上下文无关（Chomsky 1962，Schützenberger 1963）"
          }
        >
          <p>
            {en
              ? "A language is context-free if and only if some nondeterministic pushdown automaton accepts it. Deterministic pushdown automata accept a strictly smaller class, the deterministic context-free languages. For example, the palindromes below are context-free but not deterministic:"
              : "一个语言是上下文无关的，当且仅当某个非确定型下推自动机接受它。确定型下推自动机接受的是严格更小的一类，即确定型上下文无关语言。例如下面的回文语言是上下文无关的，却不是确定型的："}
          </p>
          <MathFormula
            value={String.raw`\{\, w\,w^{R} : w \in \{a,b\}^{*} \,\}`}
          />
        </Box>
        <p>
          {en ? (
            <>
              A different view of the same class is the{" "}
              <b>Chomsky–Schützenberger representation theorem</b>: a language{" "}
              <M>L</M> is context-free iff there are a number <M>k</M>, a
              regular language <M>R</M> and a homomorphism <M>h</M> with
            </>
          ) : (
            <>
              同一类语言的另一种面貌是 <b>Chomsky–Schützenberger 表示定理</b>
              ：语言 <M>L</M> 上下文无关，当且仅当存在数 <M>k</M>、正则语言{" "}
              <M>R</M> 和同态 <M>h</M>，使得
            </>
          )}
        </p>
        <MathFormula value={String.raw`L = h\,(D_k \cap R)`} />
        <p>
          {en
            ? "where D_k is the language of balanced brackets with k kinds of bracket. Every context-free language is a regular filter and a relabelling of nested brackets."
            : "其中 D_k 是含 k 种括号的括号配对语言。换句话说，每个上下文无关语言都是“嵌套括号”经过正则过滤和重新命名的结果。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en ? "Why the stack matches the grammar" : "为什么栈与文法相配"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Balanced means: no prefix goes below zero, and the end is zero."
              : "配对等价于：没有前缀低于零，且终点为零。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Let <M>h</M>(<M>w</M>) be the number of ( minus the number of ){" "}
                in <M>w</M>. Claim: <M>w</M> is generated by <M>S</M> → ε | (
                <M>S</M>) <M>S</M> iff <M>h</M>(<M>w</M>) = 0 and <M>h</M>(
                <M>u</M>) ≥ 0 for every prefix <M>u</M>. (⇒) By induction on
                derivations: a word (<M>x</M>)<M>y</M> with <M>x</M>, <M>y</M>{" "}
                balanced has height at least 1 inside <M>x</M>, returns to 0
                after the closing bracket, and continues through <M>y</M>. (⇐) A
                nonempty such word starts with (. Cut at the first time its
                height returns to 0; this writes the word as (<M>x</M>)<M>y</M>{" "}
                with <M>x</M>, <M>y</M> satisfying the same conditions and
                shorter, so induction applies. This is exactly the stack
                discipline: push on (, pop on ), fail on underflow, and accept
                with an empty stack.
              </>
            ) : (
              <>
                记 <M>h</M>(<M>w</M>) 为 <M>w</M> 中 ( 的个数减 ) 的个数。断言：{" "}
                <M>w</M> 由 <M>S</M> → ε | (<M>S</M>) <M>S</M> 产生，当且仅当{" "}
                <M>h</M>(<M>w</M>) = 0 且每个前缀 <M>u</M> 都有 <M>h</M>(
                <M>u</M>) ≥ 0。（⇒）对推导归纳：若 <M>x</M>、<M>y</M> 配对，则 (
                <M>x</M>)<M>y</M> 在 <M>x</M> 内部高度至少为 1，闭括号后回到
                0，再经过 <M>y</M>。（⇐）这样的非空串必以 (
                开头，在其高度第一次回到 0 处切开，把它写成 (<M>x</M>)<M>y</M>
                ，其中 <M>x</M>、<M>y</M>{" "}
                满足同样条件且更短，归纳即可。这正是栈的纪律：读 ( 入栈，读 )
                出栈，下溢则失败，栈空则接受。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Grammar to automaton: the stack holds the unfinished part of a derivation."
              : "文法到自动机：栈里存放推导中尚未完成的部分。"
          }
        >
          <p>
            {en ? (
              <>
                Given a grammar, build a one-state machine whose stack starts
                with the start variable. If the top is a variable <M>A</M>,
                nondeterministically replace it by the right-hand side of a
                production <M>A</M> → α, pushing α so its first symbol is on top
                (no input is read). If the top is a terminal, it must equal the
                next input symbol, and both are consumed. A leftmost derivation
                of <M>w</M> corresponds to an accepting run on <M>w</M> with
                empty stack, and conversely every accepting run reads off a
                leftmost derivation. So every context-free language is accepted
                by a pushdown automaton.
              </>
            ) : (
              <>
                给定文法，构造单状态机，栈中初始只有起始变量。若栈顶是变量{" "}
                <M>A</M>，就非确定地选一条产生式 <M>A</M> → α，把它换成 α（使 α
                的首符号在栈顶，不读输入）；若栈顶是终结符，它必须等于下一个输入符号，二者同时消去。
                <M>w</M> 的一条最左推导对应一次读完 <M>w</M>
                、栈为空的接受运行；反过来，每次接受运行都读出一条最左推导。所以每个上下文无关语言都被某个下推自动机接受。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Automaton to grammar: one variable per pair of states (sketch)."
              : "自动机到文法：每对状态一个变量（概要）。"
          }
        >
          <p>
            {en ? (
              <>
                First normalise the machine: a single accepting state, the stack
                empty when it accepts, and every move either pushes exactly one
                symbol or pops exactly one. For states <M>p</M>, <M>q</M> let
                the variable <M>A</M>
                <sub>
                  <M>pq</M>
                </sub>{" "}
                generate all inputs that take the machine from <M>p</M> with
                some stack to <M>q</M> with the same stack, never touching what
                lay beneath. The productions are <M>A</M>
                <sub>
                  <M>pp</M>
                </sub>{" "}
                → ε; <M>A</M>
                <sub>
                  <M>pq</M>
                </sub>{" "}
                → <M>A</M>
                <sub>
                  <M>pr</M>
                </sub>
                <M>A</M>
                <sub>
                  <M>rq</M>
                </sub>
                ; and <M>A</M>
                <sub>
                  <M>pq</M>
                </sub>{" "}
                → <M>a</M> <M>A</M>
                <sub>
                  <M>p′q′</M>
                </sub>{" "}
                <M>b</M> whenever reading <M>a</M> moves <M>p</M> to <M>p′</M>{" "}
                pushing a symbol <M>t</M> and reading <M>b</M> moves <M>q′</M>{" "}
                to <M>q</M> popping that same <M>t</M>. The reason is a case
                split on a run from <M>p</M> to <M>q</M>: either the stack
                returns to its starting height at some intermediate state{" "}
                <M>r</M> (use the second rule), or the first pushed symbol stays
                until the very last move, when it is popped (use the third). The
                start variable pairs the start state with the accepting state,
                and induction on the length of the run proves the grammar and
                the machine agree. This is a sketch of the standard
                construction.
              </>
            ) : (
              <>
                先把机器规范化：只有一个接受状态，接受时栈为空，每步转移恰好压入一个符号或恰好弹出一个符号。对状态{" "}
                <M>p</M>、<M>q</M>，令变量 <M>A</M>
                <sub>
                  <M>pq</M>
                </sub>{" "}
                产生所有这样的输入：它们把机器从 <M>p</M>（带某个栈）带到{" "}
                <M>q</M>（栈与开始时相同），且不碰栈下面的内容。产生式有：
                <M>A</M>
                <sub>
                  <M>pp</M>
                </sub>{" "}
                → ε；<M>A</M>
                <sub>
                  <M>pq</M>
                </sub>{" "}
                → <M>A</M>
                <sub>
                  <M>pr</M>
                </sub>
                <M>A</M>
                <sub>
                  <M>rq</M>
                </sub>
                ；以及 <M>A</M>
                <sub>
                  <M>pq</M>
                </sub>{" "}
                → <M>a</M> <M>A</M>
                <sub>
                  <M>p′q′</M>
                </sub>{" "}
                <M>b</M>，条件是读 <M>a</M> 使 <M>p</M> 变为 <M>p′</M>{" "}
                并压入某符号 <M>t</M>，读 <M>b</M> 使 <M>q′</M> 变为 <M>q</M>{" "}
                并弹出同一个 <M>t</M>。理由是对从 <M>p</M> 到 <M>q</M>{" "}
                的运行分情形：要么栈在中间某状态 <M>r</M>{" "}
                回到起始高度（用第二条规则），要么第一个压入的符号一直留到最后一步才被弹出（用第三条）。起始变量对应（起始状态，接受状态）这一对，对运行长度归纳即可证明文法与机器一致。这里只给出标准构造的概要。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={en ? "Finite memory is not enough." : "有限记忆不够用。"}
        >
          <p>
            {en ? (
              <>
                The strings (<sup>i</sup> for <M>i</M> = 0, 1, 2, … are pairwise
                distinguishable: for <M>i</M> ≠ <M>j</M>, appending )
                <sup>i</sup> gives a balanced string after (<sup>i</sup> but not
                after (<sup>j</sup>. A deterministic finite automaton must reach
                different states after them, so it needs infinitely many states.
                Hence the balanced parentheses are context-free but not regular,
                and pushdown automata are strictly stronger than finite ones.
              </>
            ) : (
              <>
                串 (<sup>i</sup>（<M>i</M> = 0, 1, 2, …）两两可区分：当 <M>i</M>{" "}
                ≠ <M>j</M> 时，接上 )<sup>i</sup>{" "}
                后，前者配对而后者不配对。确定型有限自动机读完它们后必须处于不同状态，所以需要无穷多个状态。于是括号配对语言是上下文无关的、却不是正则的，下推自动机严格强于有限自动机。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "Determinism costs power (sketch)."
              : "确定性要付出能力的代价（概要）。"
          }
        >
          <p>
            {en
              ? "Two standard facts. The deterministic context-free languages are closed under complement (after normalising a machine so that it always reads all of its input). The context-free languages are closed under union but not under intersection, since {aⁿbⁿcᵐ} ∩ {aᵐbⁿcⁿ} = {aⁿbⁿcⁿ} is not context-free; so by De Morgan's law they cannot be closed under complement either. Therefore some context-free language has a non-context-free complement, and it cannot be deterministic. This is a sketch; closure under complement needs care with machines that loop on ε-moves."
              : "两个标准事实。确定型上下文无关语言对补运算封闭（先把机器规范化，使它总能读完全部输入）。上下文无关语言对并运算封闭、对交运算不封闭，因为 {aⁿbⁿcᵐ} ∩ {aᵐbⁿcⁿ} = {aⁿbⁿcⁿ} 不是上下文无关的；于是由 De Morgan 律，它们对补运算也不封闭。因此存在补集不是上下文无关的上下文无关语言，它不可能是确定型的。这只是概要；补运算封闭性需要小心处理在 ε 转移上循环的机器。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "The exact complexity of equivalence for deterministic pushdown automata. Sénizergues (1997) proved it decidable and Stirling (2002) gave a primitive recursive upper bound, but known upper and lower bounds remain far apart."
            : "确定型下推自动机等价性问题的精确复杂度。Sénizergues（1997）证明它可判定，Stirling（2002）给出原始递归上界，但已知的上界与下界仍相距甚远。"}
        </li>
        <li>
          {en
            ? "How fast can context-free grammars be parsed? Valiant's algorithm runs in the time of Boolean matrix multiplication. Lee (2002) showed that a truly subcubic combinatorial parser would give a truly subcubic combinatorial Boolean matrix multiplication algorithm, and Abboud, Backurs and Vassilevska Williams (2015) tied faster-than-Valiant parsing to faster clique algorithms. Whether Valiant's bound can be beaten is open."
            : "上下文无关文法的分析能有多快？Valiant 的算法与布尔矩阵乘法同阶。Lee（2002）证明：真正次立方的组合式分析器会给出真正次立方的组合式布尔矩阵乘法；Abboud、Backurs 与 Vassilevska Williams（2015）又把比 Valiant 更快的分析与更快的团算法联系起来。Valiant 的界能否被突破，仍是公开问题。"}
        </li>
        <li>
          {en
            ? "Space. Context-free languages can be recognised deterministically in O(log² n) space (Lewis, Stearns and Hartmanis, 1965). Whether logarithmic space suffices is not known."
            : "空间。上下文无关语言可以在 O(log² n) 空间内被确定型地识别（Lewis、Stearns 与 Hartmanis，1965）。对数空间是否足够，尚属未知。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
