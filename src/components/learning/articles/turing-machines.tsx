"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── A tiny Turing-machine simulator, used for the figures and the numbers ──

type Move = -1 | 1;
/** A rule: [next state, symbol to write, head move]. */
type Rule = [string, string, Move];
type Delta = Record<string, Record<string, Rule>>;
type Snapshot = {
  state: string;
  cells: string[];
  head: number;
  fired: string;
};

const BLANK = "_";

function run(
  delta: Delta,
  input: string,
  halting: string[],
  width: number,
  limit = 1_000_000,
) {
  const tape = new Map<number, string>();
  [...input].forEach((ch, i) => tape.set(i, ch));
  let state = "start";
  let head = 0;
  let steps = 0;
  const trace: Snapshot[] = [];
  const snap = (fired: string) =>
    trace.push({
      state,
      cells: Array.from({ length: width }, (_, i) => tape.get(i) ?? BLANK),
      head,
      fired,
    });
  while (!halting.includes(state) && steps < limit) {
    const read = tape.get(head) ?? BLANK;
    const rule = delta[state][read];
    if (width > 0) {
      snap(`${read} → ${rule[1]}, ${rule[2] > 0 ? "R" : "L"}, ${rule[0]}`);
    }
    tape.set(head, rule[1]);
    head += rule[2];
    state = rule[0];
    steps++;
  }
  if (width > 0) snap("");
  return { state, steps, trace };
}

/** Binary increment: run to the right end, then propagate the carry leftwards. */
const INCREMENT: Delta = {
  start: {
    "0": ["start", "0", 1],
    "1": ["start", "1", 1],
    [BLANK]: ["carry", BLANK, -1],
  },
  carry: {
    "1": ["carry", "0", -1],
    "0": ["halt", "1", 1],
    [BLANK]: ["halt", "1", 1],
  },
};

/**
 * Palindrome test on one tape. Erase the first symbol, remember it, walk to the
 * right end, compare with the last symbol, erase it, walk back, repeat.
 */
const PALINDROME: Delta = {
  start: {
    [BLANK]: ["accept", BLANK, 1],
    "0": ["seek0", BLANK, 1],
    "1": ["seek1", BLANK, 1],
  },
  seek0: {
    "0": ["seek0", "0", 1],
    "1": ["seek0", "1", 1],
    [BLANK]: ["cmp0", BLANK, -1],
  },
  seek1: {
    "0": ["seek1", "0", 1],
    "1": ["seek1", "1", 1],
    [BLANK]: ["cmp1", BLANK, -1],
  },
  cmp0: {
    "0": ["back", BLANK, -1],
    "1": ["reject", "1", 1],
    [BLANK]: ["accept", BLANK, 1],
  },
  cmp1: {
    "1": ["back", BLANK, -1],
    "0": ["reject", "0", 1],
    [BLANK]: ["accept", BLANK, 1],
  },
  back: {
    "0": ["back", "0", -1],
    "1": ["back", "1", -1],
    [BLANK]: ["start", BLANK, 1],
  },
};

const incTrace = run(INCREMENT, "1011", ["halt"], 5);
const incResult = incTrace.trace[incTrace.trace.length - 1].cells
  .join("")
  .replace(/_/g, "");

const palSteps = (w: string) => run(PALINDROME, w, ["accept", "reject"], 0);
const palRows = [8, 16, 32, 64].map((n) => {
  const r = palSteps("0".repeat(n));
  return {
    n,
    steps: r.steps,
    ratio: r.steps / (n * n),
    ok: r.state === "accept",
  };
});
const palVerdict = (w: string) => palSteps(w).state;
const palYes = "01100110";
const palNo = "0100";
const palCurve = Array.from({ length: 40 }, (_, i) => {
  const n = i + 1;
  return { n, steps: palSteps("0".repeat(n)).steps };
});
const palFinal = palCurve[palCurve.length - 1];
const palC = palFinal.steps / (palFinal.n * palFinal.n);

// ── Figure 1: the configuration trace of the incrementer on 1011 ───────────

function TraceFigure({ en }: { en: boolean }) {
  const rowH = 27,
    top = 44,
    cellW = 36,
    cx0 = 128;
  const H = top + incTrace.trace.length * rowH + 14;
  return (
    <svg
      viewBox={`0 0 520 ${H}`}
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
          ? "Run of the binary incrementer on input 1011"
          : "二进制加一机器在输入 1011 上的运行过程"}
      </title>
      <g fontSize={13} fill="var(--r-muted)">
        <text x={20} y={28}>
          {en ? "step" : "步"}
        </text>
        <text x={62} y={28}>
          {en ? "state" : "状态"}
        </text>
        <text x={cx0} y={28}>
          {en ? "tape" : "纸带"}
        </text>
        <text x={cx0 + 5 * cellW + 18} y={28}>
          {en ? "rule applied" : "所用规则"}
        </text>
      </g>
      {incTrace.trace.map((s, t) => {
        const y = top + t * rowH;
        return (
          <g key={t}>
            <text x={20} y={y + 4} fontSize={14} fill="var(--r-muted)">
              {t}
            </text>
            <text x={62} y={y + 4} fontSize={14} fill="var(--r-text)">
              {s.state}
            </text>
            {s.cells.map((c, i) => (
              <g key={i}>
                <rect
                  x={cx0 + i * cellW}
                  y={y - 15}
                  width={cellW}
                  height={24}
                  fill={i === s.head ? "var(--r-gold)" : "none"}
                  fillOpacity={i === s.head ? 0.25 : 0}
                  stroke={i === s.head ? "var(--r-gold)" : "var(--r-line)"}
                  strokeWidth={i === s.head ? 1.6 : 1}
                />
                <text
                  x={cx0 + i * cellW + cellW / 2}
                  y={y + 3}
                  fontSize={15}
                  textAnchor="middle"
                  fill={c === BLANK ? "var(--r-muted)" : "var(--r-text)"}
                >
                  {c === BLANK ? "␣" : c}
                </text>
              </g>
            ))}
            <text
              x={cx0 + 5 * cellW + 18}
              y={y + 4}
              fontSize={13}
              fill="var(--r-muted)"
            >
              {s.fired}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Figure 2: steps of the one-tape palindrome machine on 0^n ──────────────

function QuadraticFigure({ en }: { en: boolean }) {
  const X0 = 70,
    X1 = 490,
    Y0 = 250,
    Y1 = 40;
  const nMax = palFinal.n;
  const sMax = palFinal.steps * 1.05;
  const px = (n: number) => X0 + ((X1 - X0) * n) / nMax;
  const py = (s: number) => Y0 - ((Y0 - Y1) * s) / sMax;
  const data = palCurve
    .map(
      (d, i) =>
        `${i ? "L" : "M"}${px(d.n).toFixed(1)},${py(d.steps).toFixed(1)}`,
    )
    .join(" ");
  const ref = Array.from({ length: 41 }, (_, i) => {
    const n = (i * nMax) / 40;
    return `${i ? "L" : "M"}${px(n).toFixed(1)},${py(palC * n * n).toFixed(1)}`;
  }).join(" ");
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
          ? "Running time of the one-tape palindrome machine"
          : "单带回文机器的运行时间"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 10} stroke="var(--r-line)" />
      {[0, nMax / 2, nMax].map((n) => (
        <text
          key={n}
          x={px(n)}
          y={Y0 + 22}
          fontSize={14}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {n}
        </text>
      ))}
      {[0, Math.round(palFinal.steps / 2), palFinal.steps].map((s) => (
        <text
          key={s}
          x={X0 - 10}
          y={py(s) + 5}
          fontSize={14}
          textAnchor="end"
          fill="var(--r-muted)"
        >
          {s}
        </text>
      ))}
      <text
        x={X1 + 8}
        y={Y0 + 5}
        fontSize={15}
        fontStyle="italic"
        fill="var(--r-text)"
      >
        n
      </text>
      <text x={X0 + 8} y={Y1 - 16} fontSize={14} fill="var(--r-text)">
        {en ? "steps" : "步数"}
      </text>
      <path
        d={ref}
        fill="none"
        stroke="var(--r-gold)"
        strokeWidth={1.5}
        strokeDasharray="5 4"
      />
      <path d={data} fill="none" stroke="var(--r-text)" strokeWidth={2} />
      <text
        x={px(nMax * 0.42)}
        y={py(palC * (nMax * 0.42) ** 2) - 14}
        fontSize={14}
        fill="var(--r-gold)"
      >
        {`≈ ${palC.toFixed(2)}·n²`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 可计算性", "Classic problem · Computability"],
  meta: [
    "约 22 分钟 · 前置：有限自动机、集合与函数、渐近记号",
    "About 22 min · Needs: finite automata, sets and functions, asymptotic notation",
  ],
  neighbours: [
    "halting-problem",
    "finite-automata",
    "pushdown-automata",
    "kolmogorov",
    "p-vs-np",
  ],
  history: [
    [
      "1936",
      "Church 以 λ 演算刻画“有效可计算”，并证明判定问题（Entscheidungsproblem）没有算法解。",
      "Church characterises effective calculability by the λ-calculus and shows the Entscheidungsproblem has no algorithmic solution.",
    ],
    [
      "1936",
      "Turing 在《论可计算数》中引入图灵机与通用机，用停机问题的不可判定性独立得到同一结论。",
      "In On Computable Numbers Turing introduces the machine and the universal machine, and reaches the same negative answer through the undecidability of halting.",
    ],
    [
      "1962",
      "Radó 提出“忙海狸”函数，它的增长超过任何可计算函数。",
      "Radó introduces the busy beaver function, which outgrows every computable function.",
    ],
    [
      "1965",
      "Hartmanis 与 Stearns 以多带图灵机的运行时间定义复杂度，并证明时间层级定理。",
      "Hartmanis and Stearns define complexity by the running time of multitape machines and prove the time hierarchy theorem.",
    ],
    [
      "1965",
      "Hennie 证明单带机器判定回文需要 Ω(n²) 步，多带机器的二次开销因此不可避免。",
      "Hennie proves that one-tape machines need Ω(n²) steps for palindromes, so the quadratic overhead of going from many tapes to one is unavoidable.",
    ],
    [
      "1966",
      "Hennie 与 Stearns 证明任意多带机器可用双带机器模拟，仅多出 O(log t) 倍时间。",
      "Hennie and Stearns show that any multitape machine can be simulated by a two-tape machine with an O(log t) factor of overhead.",
    ],
    [
      "2024",
      "bbchallenge 合作项目证明 BB(5) = 47,176,870，并用 Coq 形式化验证。",
      "The bbchallenge collaboration proves BB(5) = 47,176,870, with a Coq-verified proof.",
    ],
  ],
  papers: [
    [
      "1936",
      "A. M. Turing. On computable numbers, with an application to the Entscheidungsproblem. Proceedings of the London Mathematical Society, Series 2, 42.",
    ],
    [
      "1962",
      "T. Radó. On non-computable functions. Bell System Technical Journal 41(3).",
    ],
    [
      "1965",
      "J. Hartmanis, R. E. Stearns. On the computational complexity of algorithms. Transactions of the American Mathematical Society 117.",
    ],
    [
      "1965",
      "F. C. Hennie. One-tape, off-line Turing machine computations. Information and Control 8(6).",
    ],
    [
      "1966",
      "F. C. Hennie, R. E. Stearns. Two-tape simulation of multitape Turing machines. Journal of the ACM 13(4).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        What is the smallest machine that can still carry out every computation
        we would ever call mechanical? And if we allow it more tapes, does it
        compute more, or only faster?
      </>
    ) : (
      <>
        什么样的机器已经小到不能再小，却仍能完成一切我们称之为“机械”的计算？再给它多加几条纸带，它是算得更多，还是只算得更快？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "A clerk with a pencil" : "一位手握铅笔的职员"}</h2>
        <p>
          {en ? (
            <>
              Turing asked what a human computer actually does with pencil and
              paper. She looks at one symbol at a time, remembers a little about
              what she was doing, rewrites that symbol, and shifts her attention
              one place to the left or right. Strip away everything else and
              what remains is a <b>tape</b> of cells, a <b>head</b> that reads
              and writes one cell, and a finite <b>rule table</b> telling the
              head, for each pair (current state, symbol seen), what to write,
              where to move and which state to enter next.
            </>
          ) : (
            <>
              Turing
              问的是：一个人在纸上演算时，到底在做什么？她一次只看一个符号，心里记着一点“正做到哪一步”，改写这个符号，再把目光向左或向右挪一格。去掉其余一切，剩下的就是：一条分成格子的
              <b>纸带</b>，一个每次读写一格的<b>读写头</b>，以及一张有限的
              <b>规则表</b>
              ——对每一对（当前状态，读到的符号），规定写什么、往哪边走、转入哪个状态。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The tape is unbounded but the rule table is finite. That is the
              whole point: a finite description that can nevertheless use as
              much memory as the problem demands. A finite automaton has no tape
              to write on and forgets everything it cannot hold in its states; a
              Turing machine can always write a note to itself and come back.
            </>
          ) : (
            <>
              纸带可以无限延长，规则表却是有限的。这正是关键：用有限的描述，驱动任意多的存储。有限自动机没有可写的纸带，装不进状态的信息就全部遗忘；图灵机则总可以给自己留一张便条，回头再看。
            </>
          )}
        </p>
        <p>
          {en
            ? "Two facts then make this humble device the foundation of the field. One machine can read another machine's rule table from its tape and imitate it, so a single universal machine suffices. And every other reasonable model of computation turns out to be equivalent in power, which is the content of the Church–Turing thesis."
            : "此后两件事让这个朴素的装置成了整个学科的地基。其一，一台机器可以从纸带上读入另一台机器的规则表并模仿它，所以一台通用机就够了。其二，其他合理的计算模型，能力都与它相同——这就是 Church–Turing 论题所说的内容。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Two machines, run by hand" : "手动运行两台机器"}</h2>
        <p>
          {en ? (
            <>
              <b>Adding one in binary.</b> The tape holds a binary number; the
              head starts on its leftmost digit. State <i>start</i> moves right
              over all digits until it meets a blank, then switches to state{" "}
              <i>carry</i> and steps left. In <i>carry</i>, a 1 becomes 0 and
              the carry moves on; the first 0 (or blank) becomes 1 and the
              machine halts. Two rules for <i>start</i> on digits, one on blank,
              three for <i>carry</i>: six rules in all. On input 1011 it takes{" "}
              {incTrace.steps} steps and leaves {incResult} on the tape, as
              Figure 1 shows.
            </>
          ) : (
            <>
              <b>二进制加一。</b>
              纸带上写着一个二进制数，读写头从最左边的数位出发。状态{" "}
              <i>start</i> 一路向右跨过所有数位，遇到空白格后切换到状态{" "}
              <i>carry</i> 并向左走。在 <i>carry</i> 下，遇 1 就改成
              0，进位继续向左；遇到第一个 0（或空白）就改成
              1，然后停机。规则只有六条：<i>start</i> 对数位两条、对空白一条，
              <i>carry</i> 三条。输入 1011 时共走 {incTrace.steps}{" "}
              步，纸带上留下 {incResult}，见图 1。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Each row is a configuration: the state, the tape contents and the head (highlighted cell). ␣ is the blank symbol. The last column is the rule that turns this row into the next one. The configurations were produced by the simulator that this page runs."
              : "每一行是一个格局：状态、纸带内容和读写头所在的格（高亮）。␣ 表示空白符号。最后一列是把本行变成下一行的那条规则。这些格局由本页内置的模拟器实际运行得到。"
          }
        >
          <TraceFigure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              <b>Palindromes on one tape.</b> Now a slower task. The machine
              erases the first symbol, remembers it in its state, walks to the
              right end, compares the last symbol, erases it too, and walks back
              to the left. Every round shortens the word by two but costs a walk
              across what is left. On the word 0<sup>n</sup> the simulator
              counts:{" "}
              {palRows
                .map(
                  (r) =>
                    `n = ${r.n}: ${r.steps} steps (${r.ratio.toFixed(3)}·n²)`,
                )
                .join("; ")}
              . Doubling the input quadruples the work, and the ratio to{" "}
              <M>n</M>² settles near {palC.toFixed(2)}. On small cases it
              behaves as it should: {palYes} ends in state {palVerdict(palYes)},{" "}
              {palNo} ends in state {palVerdict(palNo)}.
            </>
          ) : (
            <>
              <b>单带上判回文。</b>
              再看一个慢一些的任务。机器擦掉第一个符号并把它记在状态里，走到右端，与最后一个符号比较，也把它擦掉，再走回左端。每一轮把单词缩短两格，却要跨越剩下的整段纸带。在输入
              0<sup>n</sup> 上，模拟器数出：
              {palRows
                .map(
                  (r) =>
                    `n = ${r.n}：${r.steps} 步（${r.ratio.toFixed(3)}·n²）`,
                )
                .join("；")}
              。输入翻一倍，工作量翻四倍，与 <M>n</M>² 的比值稳定在{" "}
              {palC.toFixed(2)} 附近，如图 2。小例子上它也表现正常：{palYes}{" "}
              停在状态 {palVerdict(palYes)}，{palNo} 停在状态{" "}
              {palVerdict(palNo)}。
            </>
          )}
        </p>
        <Figure
          n={2}
          caption={
            en
              ? "Steps taken by the one-tape palindrome machine on the input 0ⁿ, against the dashed curve c·n² through the last point. Growth is quadratic, and Hennie proved that no one-tape machine can do better."
              : "单带回文机器在输入 0ⁿ 上所走的步数（实线），以及过最后一点的虚线 c·n²。增长是二次的；Hennie 证明任何单带机器都无法做得更好。"
          }
        >
          <QuadraticFigure en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Definitions, equivalence and the cost of extra tapes"
            : "定义、等价性与多带的代价"}
        </h2>
        <p>
          {en ? (
            <>A (deterministic, one-tape) Turing machine is a tuple</>
          ) : (
            <>（确定型、单带）图灵机是一个七元组</>
          )}
        </p>
        <MathFormula
          value={String.raw`M = (Q,\ \Sigma,\ \Gamma,\ \delta,\ q_0,\ q_{\mathrm{acc}},\ q_{\mathrm{rej}}), \qquad \delta : Q \times \Gamma \to Q \times \Gamma \times \{\mathrm{L},\mathrm{R}\},`}
        />
        <p>
          {en ? (
            <>
              with finite state set <M>Q</M>, input alphabet Σ, tape alphabet Γ
              ⊇ Σ ∪ {"{␣}"}, start state <M>q</M>
              <sub>0</sub> and two halting states. A <i>configuration</i> is a
              triple (<M>q</M>, <M>w</M>, <M>i</M>): state, tape contents{" "}
              <M>w</M> (blank outside a finite part) and head position <M>i</M>.
              One application of δ maps a configuration to its successor; the
              machine <i>accepts</i> <M>x</M> if the run from (<M>q</M>
              <sub>0</sub>, <M>x</M>, 0) reaches <M>q</M>
              <sub>acc</sub>. A <i>k-tape</i> machine has <M>k</M> tapes with
              independent heads and δ : <M>Q</M> × Γ<sup>k</sup> → <M>Q</M> × Γ
              <sup>k</sup> × {"{L, R, S}"}
              <sup>k</sup> (S = stay).
            </>
          ) : (
            <>
              其中 <M>Q</M> 是有限状态集，Σ 是输入字母表，Γ ⊇ Σ ∪ {"{␣}"}{" "}
              是纸带字母表，<M>q</M>
              <sub>0</sub> 是初始状态，另有接受与拒绝两个停机状态。<i>格局</i>
              是三元组 (<M>q</M>, <M>w</M>, <M>i</M>)：状态、纸带内容 <M>w</M>
              （除有限段外皆为空白）与读写头位置 <M>i</M>。δ
              每作用一次，格局就变为它的后继；若从 (<M>q</M>
              <sub>0</sub>, <M>x</M>, 0) 出发的运行到达 <M>q</M>
              <sub>acc</sub>，就说机器<i>接受</i> <M>x</M>。<i>k 带</i>机器有{" "}
              <M>k</M> 条各带读写头的纸带，转移函数为 δ : <M>Q</M> × Γ
              <sup>k</sup> → <M>Q</M> × Γ<sup>k</sup> × {"{L, R, S}"}
              <sup>k</sup>（S 表示原地不动）。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Universality (Turing 1936)"
              : "定理 · 通用图灵机（Turing 1936）"
          }
        >
          <p>
            {en ? (
              <>
                Machines can be written as strings ⟨<M>M</M>⟩. There is a single
                machine <M>U</M> such that on input (⟨<M>M</M>⟩, <M>x</M>) it
                halts exactly when <M>M</M> halts on <M>x</M>, with the same
                answer. Moreover <M>U</M> can be chosen so that a computation of{" "}
                <M>t</M> steps of <M>M</M> is imitated in <M>O</M>(<M>t</M> log{" "}
                <M>t</M>) steps, the constant depending only on <M>M</M>
                (Hennie–Stearns 1966).
              </>
            ) : (
              <>
                机器可以写成字符串 ⟨<M>M</M>⟩。存在一台机器 <M>U</M>，对输入 (⟨
                <M>M</M>⟩, <M>x</M>)，它停机当且仅当 <M>M</M> 在 <M>x</M>{" "}
                上停机，且给出相同的答案。此外可以取 <M>U</M>，使 <M>M</M> 的{" "}
                <M>t</M> 步计算在 <M>O</M>(<M>t</M> log <M>t</M>)
                步内被模仿，常数只依赖于 <M>M</M>（Hennie–Stearns 1966）。
              </>
            )}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              Universality is what makes the halting problem well posed, and it
              is also why a program can be treated as data. The{" "}
              <b>Church–Turing thesis</b> says that the functions computable by
              any effective procedure are exactly those a Turing machine
              computes. It is a thesis, not a theorem, since &ldquo;effective
              procedure&rdquo; is not a formal notion; what has been proved is
              that λ-definable functions, general recursive functions, register
              machines and many other formalisms define the same class.
            </>
          ) : (
            <>
              通用性使停机问题有了确切的含义，也是“程序可以当作数据”的原因。
              <b>Church–Turing 论题</b>
              断言：任何有效过程所能计算的函数，恰好是图灵机能计算的函数。它是论题而不是定理，因为“有效过程”本身不是形式概念；已被证明的是，λ
              可定义函数、一般递归函数、寄存器机等许多形式系统给出的是同一个函数类。
            </>
          )}
        </p>
        <p>
          {en
            ? "What the thesis does not settle is cost. The next theorem says how much a choice of model can change running time."
            : "论题不涉及代价。下面的定理说明，模型的选择最多能把运行时间改变多少。"}
        </p>
        <Box
          kind="theorem"
          title={en ? "Theorem · Tapes and time" : "定理 · 纸带数与运行时间"}
        >
          <p>
            {en
              ? "A language decided by a k-tape machine in time t(n) ≥ n is decided by a one-tape machine in time O(t(n)²):"
              : "若语言可由 k 带机器在时间 t(n) ≥ n 内判定，则它可由单带机器在 O(t(n)²) 时间内判定："}
          </p>
          <MathFormula
            value={String.raw`\mathsf{DTIME}_{k}\big(t(n)\big) \;\subseteq\; \mathsf{DTIME}_{1}\big(O(t(n)^{2})\big).`}
          />
          <p>
            {en
              ? "The exponent 2 cannot be lowered for one tape: palindromes are decided by a two-tape machine in O(n) steps, but every one-tape machine needs Ω(n²) (Hennie 1965). With two tapes the overhead drops to a logarithmic factor (Hennie–Stearns 1966)."
              : "单带的指数 2 无法再降：回文可由双带机器在 O(n) 步内判定，而任何单带机器都需要 Ω(n²) 步（Hennie 1965）。若允许两条带，开销可降到对数因子（Hennie–Stearns 1966）。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              Consequently the class <b>P</b> of languages decidable in
              polynomial time is the same for one-tape, <M>k</M>-tape, RAM and
              most other deterministic models: a polynomial of a polynomial is
              still a polynomial. This robustness is why polynomial time is the
              working definition of &ldquo;efficient&rdquo;.
            </>
          ) : (
            <>
              于是，多项式时间可判定的语言类 <b>P</b>
              对单带、多带、RAM
              以及绝大多数确定型模型都一样：多项式的多项式仍是多项式。这种稳健性，正是把多项式时间当作“高效”的依据。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Packing k tapes into one, and why that costs a square"
            : "把 k 条带装进一条，以及为什么要付平方代价"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Put the tapes in parallel tracks."
              : "把各条带排成并列的轨道。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Let <M>M</M> be a <M>k</M>-tape machine with tape alphabet Γ.
                The simulator <M>S</M> uses the finite alphabet (Γ × {"{0, 1}"})
                <sup>k</sup>. Cell <M>j</M> of its single tape stores, in{" "}
                <M>k</M> tracks, the contents of cell <M>j</M> of each tape of{" "}
                <M>M</M>, together with a mark showing whether that tape&apos;s
                head is currently there. Because the alphabet is finite, this is
                a legitimate one-tape machine. The input already lies on track
                1; <M>S</M> only has to place the head marks on cell 0, which
                takes <M>O</M>(1) steps.
              </>
            ) : (
              <>
                设 <M>M</M> 是 <M>k</M> 带机器，纸带字母表为 Γ。模拟器 <M>S</M>{" "}
                使用有限字母表 (Γ × {"{0, 1}"})<sup>k</sup>：它那唯一一条带的第{" "}
                <M>j</M> 格以 <M>k</M> 条轨道存放 <M>M</M> 各带第 <M>j</M>{" "}
                格的内容，并附一个标记，指出该带的读写头此刻是否在这里。字母表有限，所以这仍是合法的单带机器。输入本来就在第
                1 条轨道上，<M>S</M> 只需在第 0 格放好各个读写头标记，花{" "}
                <M>O</M>
                (1) 步。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "One step of M is two sweeps of S."
              : "M 的一步对应 S 的两次扫描。"
          }
        >
          <p>
            {en ? (
              <>
                To imitate one step, <M>S</M> sweeps right across the cells that
                have been used so far. Whenever it passes a head mark it
                records, in its finite control, the symbol on that track; after{" "}
                <M>k</M> marks it knows the <M>k</M> symbols that <M>M</M>{" "}
                reads. At the right end it looks up δ and learns what to write,
                which way each head moves and the next state. Then it sweeps
                back left: at each head mark it overwrites the symbol, moves the
                mark one cell in the required direction (a constant number of
                extra moves to fix up the neighbouring cell) and continues. All
                of this information lives in the state, and there are only
                finitely many possibilities.
              </>
            ) : (
              <>
                模拟一步时，<M>S</M>{" "}
                先向右扫过已用过的所有格子。每经过一个读写头标记，就把那条轨道上的符号记入有限控制；遇到{" "}
                <M>k</M> 个标记后，它就知道了 <M>M</M> 读到的 <M>k</M>{" "}
                个符号。到达右端时查
                δ，得知各带写什么、读写头各往哪边走、下一个状态是什么。然后向左扫回：每遇到一个标记，就改写符号，把标记按要求移动一格（修正相邻格需要常数步额外移动），继续前进。所有这些信息都存放在状态里，而可能的取值只有有限个。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Count: each sweep is O(t), there are t of them."
              : "计数：每次扫描 O(t)，共 t 次。"
          }
        >
          <p>
            {en ? (
              <>
                Each head of <M>M</M> moves at most one cell per step, so after{" "}
                <M>i</M> steps all heads lie within distance <M>i</M> of the
                start, and the used region of <M>S</M> has at most 2<M>i</M> + 1
                cells. Simulating step <M>i</M> therefore costs at most <M>c</M>
                (2<M>i</M> + 1) steps for a constant <M>c</M> depending on{" "}
                <M>k</M> and Γ. Summing,
              </>
            ) : (
              <>
                <M>M</M> 的每个读写头每步至多移动一格，所以 <M>i</M>{" "}
                步之后所有读写头都在离起点 <M>i</M> 以内，<M>S</M>{" "}
                用过的区域至多有 2<M>i</M> + 1 格。因此模拟第 <M>i</M> 步至多花{" "}
                <M>c</M>(2<M>i</M> + 1) 步，其中常数 <M>c</M> 只依赖于 <M>k</M>{" "}
                与 Γ。求和得
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\sum_{i=1}^{t} c\,(2i+1) \;=\; c\,(t^{2} + 2t) \;=\; O(t^{2}).`}
          />
          <p>
            {en
              ? "Together with the O(n) set-up, the total time is O(t(n)²) because t(n) ≥ n."
              : "加上 O(n) 的初始化，由 t(n) ≥ n 得总时间为 O(t(n)²)。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Sketch of Hennie's lower bound: crossing sequences."
              : "Hennie 下界的思路：穿越序列。"
          }
        >
          <p>
            {en ? (
              <>
                Fix a one-tape machine with <M>s</M> states that decides{" "}
                <M>L</M> = {"{ w 0"}
                <sup>n</sup> <M>w</M>
                <sup>R</sup> {": |w| = n }"}. For a boundary between two tape
                cells, its <i>crossing sequence</i> on an input is the list of
                states the machine is in at the moments the head crosses that
                boundary. If two inputs <M>w</M>0<sup>n</sup>
                <M>w</M>
                <sup>R</sup> and <M>w′</M>0<sup>n</sup>
                <M>w′</M>
                <sup>R</sup>, with <M>w</M> ≠ <M>w′</M>, had the same crossing
                sequence at a boundary inside the block of zeros, then gluing
                the left part of the first run to the right part of the second
                would give an accepting run on <M>w</M>0<sup>n</sup>
                <M>w′</M>
                <sup>R</sup>, which is not in <M>L</M>. So the 2<sup>n</sup>{" "}
                words must have pairwise different crossing sequences at every
                such boundary. Only <M>s</M>
                <sup>ℓ</sup> sequences have length ℓ, so for at least half of
                the words the sequence has length Ω(<M>n</M>). Summing the
                lengths over the <M>n</M> boundaries gives Ω(<M>n</M>²)
                crossings, and every step of the machine is one crossing.
              </>
            ) : (
              <>
                取一台有 <M>s</M> 个状态、判定语言 <M>L</M> = {"{ w 0"}
                <sup>n</sup> <M>w</M>
                <sup>R</sup> {": |w| = n }"}{" "}
                的单带机器。对纸带上两个相邻格子之间的边界，输入上的
                <i>穿越序列</i>
                是读写头每次穿过该边界时机器所处状态的列表。若两个输入 <M>w</M>0
                <sup>n</sup>
                <M>w</M>
                <sup>R</sup> 与 <M>w′</M>0<sup>n</sup>
                <M>w′</M>
                <sup>R</sup>（<M>w</M> ≠ <M>w′</M>
                ）在零区内的某个边界上穿越序列相同，把第一次运行的左半与第二次运行的右半拼起来，就得到{" "}
                <M>w</M>0<sup>n</sup>
                <M>w′</M>
                <sup>R</sup> 上的一个接受运行，而它不属于 <M>L</M>。所以这 2
                <sup>n</sup> 个单词在每个这样的边界上穿越序列两两不同。长度为 ℓ
                的序列至多 <M>s</M>
                <sup>ℓ</sup> 个，于是至少一半的单词在该边界上的序列长度为 Ω(
                <M>n</M>)。对 <M>n</M> 个边界求和，得到 Ω(<M>n</M>²)
                次穿越；机器每走一步恰好是一次穿越。（这里只是梗概，细节见
                Hennie 原文。）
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
            ? "Time versus space. Williams (STOC 2025) showed that every multitape computation of t steps can be carried out in space O(√(t log t)), improving the old bound of roughly t / log t. Whether t steps can be simulated in space t^ε for every ε > 0, or even whether P ≠ PSPACE, remains open."
            : "时间与空间。Williams（STOC 2025）证明，多带机器 t 步的计算可以在 O(√(t log t)) 空间内完成，改进了此前约 t / log t 的界。能否对每个 ε > 0 在 t^ε 空间内模拟 t 步，甚至 P ≠ PSPACE 是否成立，都仍是未知。"}
        </li>
        <li>
          {en
            ? "Busy beavers. BB(n), the largest number of steps a halting n-state, 2-symbol machine can run, is known only up to n = 5. For n = 6 the best known machines already run for towers of exponentials of steps, and some six-state machines are tied to open Collatz-like questions, so determining BB(6) would seem to require settling them."
            : "忙海狸。BB(n) 是 n 个状态、2 个符号的机器在停机前所能走的最多步数，目前只确定到 n = 5。n = 6 时已知的机器要走指数塔那么多步，其中一些六状态机器的停机性与尚未解决的 Collatz 型问题相关，要确定 BB(6) 似乎就得先解决它们。"}
        </li>
        <li>
          {en
            ? "The extended Church–Turing thesis. It claims that every physically realisable computer can be simulated by a probabilistic Turing machine with polynomial overhead. Whether quantum computers really violate it comes down to whether BQP is strictly larger than BPP, which is unproved."
            : "扩展 Church–Turing 论题。它断言：任何物理上可实现的计算机，都能被概率图灵机以多项式开销模拟。量子计算机是否真的违反这一论题，取决于 BQP 是否严格大于 BPP，而这至今没有被证明。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
