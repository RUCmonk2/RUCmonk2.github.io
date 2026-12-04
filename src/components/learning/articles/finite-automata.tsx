"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// DFA for binary numbers divisible by 3: state = value of the prefix mod 3.
const step = (r: number, bit: number) => (2 * r + bit) % 3;
const word = "1001";
const trace = [...word].reduce<
  { prefix: string; value: number; state: number }[]
>(
  (acc, c) => {
    const last = acc[acc.length - 1];
    const bit = Number(c);
    return [
      ...acc,
      {
        prefix: last.prefix + c,
        value: 2 * last.value + bit,
        state: step(last.state, bit),
      },
    ];
  },
  [{ prefix: "", value: 0, state: 0 }],
);
const final = trace[trace.length - 1];
const STATE_X = [110, 270, 430];
const STATE_Y = 110;

function Mod3Figure({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 540 300"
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
          ? "Three-state automaton for binary numbers divisible by three, and its run on 1001"
          : "判定二进制数能否被 3 整除的三状态自动机，以及它在 1001 上的运行"
      }
    >
      <defs>
        <marker
          id="fa-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10Z" fill="var(--r-muted)" />
        </marker>
      </defs>
      <g
        fill="none"
        stroke="var(--r-muted)"
        strokeWidth="1.6"
        markerEnd="url(#fa-arrow)"
      >
        <path d="M30 110 L80 110" />
        <path d="M98 85 C78 30 142 30 122 85" />
        <path d="M418 85 C398 30 462 30 442 85" />
        {[0, 1].map((k) => {
          const a = STATE_X[k];
          const b = STATE_X[k + 1];
          const mid = (a + b) / 2;
          return (
            <g key={k}>
              <path d={`M${a + 24} 96 Q${mid} 60 ${b - 24} 96`} />
              <path d={`M${b - 24} 124 Q${mid} 160 ${a + 24} 124`} />
            </g>
          );
        })}
      </g>
      <g fontSize="15" textAnchor="middle" fill="var(--r-text)">
        <text x={110} y={36}>
          0
        </text>
        <text x={430} y={36}>
          1
        </text>
        <text x={190} y={68}>
          1
        </text>
        <text x={190} y={166}>
          1
        </text>
        <text x={350} y={68}>
          0
        </text>
        <text x={350} y={166}>
          0
        </text>
      </g>
      {STATE_X.map((x, r) => (
        <g key={r}>
          <circle
            cx={x}
            cy={STATE_Y}
            r={26}
            fill="var(--r-paper)"
            stroke={r === final.state ? "var(--r-gold)" : "var(--r-text)"}
            strokeWidth={r === final.state ? 2.4 : 1.4}
          />
          {r === 0 && (
            <circle
              cx={x}
              cy={STATE_Y}
              r={20}
              fill="none"
              stroke="var(--r-text)"
              strokeWidth={1}
            />
          )}
          <text
            x={x}
            y={STATE_Y + 6}
            fontSize="17"
            textAnchor="middle"
            fill="var(--r-text)"
          >
            {r}
          </text>
        </g>
      ))}
      <text x={20} y={202} fontSize="13" fill="var(--r-muted)">
        {en ? `Run on ${word}:` : `读入 ${word}：`}
      </text>
      {trace.map((t, k) => (
        <g key={k}>
          <rect
            x={20 + k * 104}
            y={214}
            width={92}
            height={66}
            rx={6}
            fill="none"
            stroke={k === trace.length - 1 ? "var(--r-gold)" : "var(--r-line)"}
            strokeWidth={k === trace.length - 1 ? 2 : 1}
          />
          <text
            x={66 + k * 104}
            y={240}
            fontSize="15"
            textAnchor="middle"
            fill="var(--r-text)"
          >
            {t.prefix || "ε"}
          </text>
          <text
            x={66 + k * 104}
            y={266}
            fontSize="13"
            textAnchor="middle"
            fill="var(--r-muted)"
          >
            {`= ${t.value} → ${t.state}`}
          </text>
        </g>
      ))}
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 自动机与可计算性", "Classic problem · Computability"],
  meta: [
    "约 20 分钟 · 前置：等价关系、二进制",
    "About 20 min · Needs: equivalence relations, binary numbers",
  ],
  neighbours: [
    "pushdown-automata",
    "computability",
    "halting-problem",
    "descriptive-complexity",
    "models",
  ],
  history: [
    [
      "1943",
      "McCulloch 与 Pitts 用有限个阈值神经元描述神经网络，这是有限状态机最早的模型之一。",
      "McCulloch and Pitts model nerve nets by finitely many threshold neurons, one of the first finite-state models.",
    ],
    [
      "1956",
      "Kleene 证明：有限自动机识别的语言恰好是正则表达式描述的语言。",
      "Kleene proves that finite automata recognize exactly the languages described by regular expressions.",
    ],
    [
      "1958",
      "Nerode（以及更早 Myhill 的技术报告）用前缀等价类刻画正则语言，并给出最小自动机。",
      "Nerode (and, earlier, Myhill in a technical report) characterize regular languages by prefix equivalence classes, yielding the minimal automaton.",
    ],
    [
      "1959",
      "Rabin 与 Scott 引入非确定有限自动机，并用子集构造证明它与确定型等价。",
      "Rabin and Scott introduce nondeterministic finite automata and show, by the subset construction, that they equal deterministic ones.",
    ],
    [
      "1960",
      "Büchi（与 Elgot、Trakhtenbrot 各自独立）证明：字符串上的正则语言恰好是一元二阶逻辑可定义的语言。",
      "Büchi (independently Elgot and Trakhtenbrot) shows that regular languages are exactly those definable in monadic second-order logic over strings.",
    ],
    [
      "1968",
      "Thompson 把正则表达式编译成非确定自动机，用于文本搜索。",
      "Thompson compiles regular expressions into nondeterministic automata for text search.",
    ],
    [
      "1971",
      "Hopcroft 给出 O(n log n) 的自动机最小化算法。",
      "Hopcroft gives an O(n log n) algorithm for minimizing automata.",
    ],
  ],
  papers: [
    [
      "1956",
      "S. C. Kleene. Representation of events in nerve nets and finite automata. In Automata Studies, Princeton University Press, 1956.",
    ],
    [
      "1958",
      "A. Nerode. Linear automaton transformations. Proceedings of the American Mathematical Society 9, 1958.",
    ],
    [
      "1959",
      "M. O. Rabin, D. Scott. Finite automata and their decision problems. IBM Journal of Research and Development 3(2), 1959.",
    ],
    [
      "1971",
      "J. Hopcroft. An n log n algorithm for minimizing states in a finite automaton. In Theory of Machines and Computations, Academic Press, 1971.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A machine with a fixed, finite set of states reads a string once, left
        to right, and then says yes or no. Which sets of strings can it
        recognize, and how many states does each one need?
      </>
    ) : (
      <>
        一台只有固定有限个状态的机器，从左到右把字符串读一遍，然后回答是或否。它能识别哪些字符串集合？每个集合至少要多少个状态？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en ? "A state is what you must remember" : "状态就是必须记住的东西"}
        </h2>
        <p>
          {en ? (
            <>
              A turnstile, a vending machine and a lexer share one design: a{" "}
              <b>finite automaton</b>. It holds one of finitely many states, and
              each symbol it reads moves it to the next state by a fixed table.
              No counter, no tape, no going back. At the end it accepts if it
              sits in one of the designated accepting states.
            </>
          ) : (
            <>
              闸机、自动售货机、编译器的词法分析器，用的是同一种设计：
              <b>有限自动机</b>
              。它任何时刻处于有限个状态之一，每读一个符号，就按一张固定的表跳到下一个状态。没有计数器，没有纸带，也不能回头。读完后，若停在指定的接受状态之一，就接受。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The right way to design one is to ask: of everything read so far,
              what will matter for the final answer? To decide whether a binary
              number is divisible by 3, you need not remember the digits, only
              the remainder so far. Appending a bit <M>b</M> turns value{" "}
              <M>v</M> into 2<M>v</M> + <M>b</M>, so the remainder <M>r</M>{" "}
              becomes (2<M>r</M> + <M>b</M>) mod 3. Three remainders, three
              states.
            </>
          ) : (
            <>
              设计它的正确问法是：读过的内容里，哪些对最终答案还有影响？判断一个二进制数能否被
              3 整除，不必记住所有数字，只需记住目前为止的余数。末尾补一位{" "}
              <M>b</M>，数值 <M>v</M> 变成 2<M>v</M> + <M>b</M>，余数 <M>r</M>{" "}
              就变成 (2<M>r</M> + <M>b</M>) mod 3。三种余数，三个状态。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Turned around, this question also proves impossibility. To check
              that a string has the form 0<sup>n</sup>1<sup>n</sup>, the machine
              must remember <M>n</M> exactly, because each different count
              demands a different continuation. Infinitely many things to
              remember cannot fit into finitely many states.
            </>
          ) : (
            <>
              把这个问法倒过来，就能证明不可能。要检查字符串是否形如 0
              <sup>n</sup>1<sup>n</sup>，机器必须准确记住 <M>n</M>
              ：不同的个数要求不同的后续。无穷多种需要区分的情况，塞不进有限个状态。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Run the remainder machine" : "让余数机器跑一遍"}</h2>
        <p>
          {en ? (
            <>
              State <M>r</M> means &ldquo;the prefix read so far is ≡ <M>r</M>{" "}
              (mod 3)&rdquo;. Start in 0 (the empty prefix counts as 0) and
              accept in 0. Follow the arrows for {word}: each box below shows
              the prefix, its value and the state reached.
            </>
          ) : (
            <>
              状态 <M>r</M> 表示「已读前缀 ≡ <M>r</M>（mod 3）」。从 0
              出发（空前缀按 0 计），停在 0 就接受。沿箭头读 {word}
              ：下面每个方框给出前缀、它的值和到达的状态。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Transitions r → (2r + b) mod 3; the double circle marks the accepting state. ${word} is ${final.value}, and the run ends in state ${final.state}, so it is ${final.state === 0 ? "accepted" : "rejected"}.`
              : `转移为 r → (2r + b) mod 3，双圈为接受状态。${word} 即 ${final.value}，运行停在状态 ${final.state}，因此${final.state === 0 ? "接受" : "拒绝"}。`
          }
        >
          <Mod3Figure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              Can two states do? No. The prefixes ε, 1 and 10 must lead to three
              different states, because for each pair some suffix gives
              different answers. ε and 1 are separated by the empty suffix (0 is
              divisible by 3, 1 is not); ε and 10 likewise; 1 and 10 are
              separated by the suffix 1, since 11 = 3 is divisible and 101 = 5
              is not. Three pairwise distinguishable prefixes force three
              states.
            </>
          ) : (
            <>
              两个状态够不够？不够。前缀 ε、1、10
              必须落在三个不同的状态，因为每两个之间都有某个后缀让答案不同。ε 与
              1 用空后缀就能区分（0 能被 3 整除，1 不能），ε 与 10 同理；1 与 10
              用后缀 1 区分：11 = 3 能整除，101 = 5
              不能。三个两两可区分的前缀，逼出三个状态。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Automata and the Myhill–Nerode theorem"
            : "自动机与 Myhill–Nerode 定理"}
        </h2>
        <p>
          {en ? (
            <>
              A deterministic finite automaton is a tuple <M>A</M> = (<M>Q</M>,
              Σ, δ, <M>q</M>
              <sub>0</sub>, <M>F</M>) with finite state set <M>Q</M>, alphabet
              Σ, transition function δ : <M>Q</M> × Σ → <M>Q</M>, start state{" "}
              <M>q</M>
              <sub>0</sub> and accepting set <M>F</M> ⊆ <M>Q</M>. Extend δ to
              strings by δ*(<M>q</M>, ε) = <M>q</M> and δ*(<M>q</M>, <M>wa</M>)
              = δ(δ*(<M>q</M>, <M>w</M>), <M>a</M>). A language is{" "}
              <b>regular</b> if it equals L(<M>A</M>) for some <M>A</M>.
            </>
          ) : (
            <>
              确定有限自动机是五元组 <M>A</M> = (<M>Q</M>, Σ, δ, <M>q</M>
              <sub>0</sub>, <M>F</M>)：有限状态集 <M>Q</M>，字母表 Σ，转移函数 δ
              : <M>Q</M> × Σ → <M>Q</M>，起始状态 <M>q</M>
              <sub>0</sub>，接受状态集 <M>F</M> ⊆ <M>Q</M>。把 δ
              推广到字符串：δ*(<M>q</M>, ε) = <M>q</M>，δ*(<M>q</M>, <M>wa</M>)
              = δ(δ*(<M>q</M>, <M>w</M>), <M>a</M>) 。若某个语言等于某台{" "}
              <M>A</M> 的 L(<M>A</M>)，称它为<b>正则语言</b>。
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`L(A) = \{\, w \in \Sigma^* : \delta^*(q_0, w) \in F \,\}, \qquad x \equiv_L y \iff \forall z \in \Sigma^*:\ (xz \in L \Leftrightarrow yz \in L)`}
        />
        <p>
          {en
            ? "The relation ≡_L says that no continuation can tell x from y. It is an equivalence relation; its number of classes is its index."
            : "关系 ≡_L 表示任何后续都分不出 x 与 y。它是等价关系，等价类的个数称为它的指标。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Myhill–Nerode 1957–58"
              : "定理 · Myhill–Nerode 1957–58"
          }
        >
          <MathFormula
            value={String.raw`L \text{ is regular} \iff \operatorname{index}(\equiv_L) < \infty, \qquad \min_{L(A)=L} |Q_A| = \operatorname{index}(\equiv_L)`}
          />
          <p>
            {en
              ? "Moreover the minimal automaton is unique up to renaming states."
              : "并且最小自动机在重命名状态的意义下唯一。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={en ? "Theorem · Rabin–Scott 1959" : "定理 · Rabin–Scott 1959"}
        >
          <p>
            {en
              ? "Every nondeterministic automaton with n states has an equivalent deterministic one with at most 2ⁿ states (the subset construction). The bound is tight: for every n, some n-state nondeterministic automaton needs 2ⁿ deterministic states."
              : "每台 n 状态的非确定自动机都有等价的确定自动机，状态数不超过 2ⁿ（子集构造）。这个界是紧的：对每个 n，都有某台 n 状态非确定自动机，其等价确定自动机需要 2ⁿ 个状态。"}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Proof of Myhill–Nerode" : "Myhill–Nerode 的证明"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={en ? "An automaton refines ≡_L." : "自动机的状态细分了 ≡_L。"}
          open
        >
          <p>
            {en ? (
              <>
                Let <M>A</M> recognize <M>L</M>. If δ*(<M>q</M>
                <sub>0</sub>, <M>x</M>) = δ*(<M>q</M>
                <sub>0</sub>, <M>y</M>), then for every suffix <M>z</M> the runs
                on <M>xz</M> and <M>yz</M> end in the same state, so <M>xz</M> ∈{" "}
                <M>L</M> ⇔ <M>yz</M> ∈ <M>L</M>, i.e. <M>x</M> ≡<sub>L</sub>{" "}
                <M>y</M>. Prefixes in different classes must reach different
                states, hence index(≡<sub>L</sub>) ≤ |<M>Q</M>|.
              </>
            ) : (
              <>
                设 <M>A</M> 识别 <M>L</M>。若 δ*(<M>q</M>
                <sub>0</sub>, <M>x</M>) = δ*(<M>q</M>
                <sub>0</sub>, <M>y</M>)，则对任意后缀 <M>z</M>，<M>xz</M> 与{" "}
                <M>yz</M> 的运行停在同一状态，于是 <M>xz</M> ∈ <M>L</M> ⇔{" "}
                <M>yz</M> ∈ <M>L</M>，即 <M>x</M> ≡<sub>L</sub> <M>y</M>
                。不同类的前缀必须到达不同状态，所以 index(≡<sub>L</sub>) ≤ |
                <M>Q</M>|。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "The classes themselves form an automaton."
              : "等价类本身就构成一台自动机。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose ≡<sub>L</sub> has finitely many classes. Take them as
                states, start in [ε], set δ([<M>x</M>], <M>a</M>) = [<M>xa</M>]
                and accept the classes [<M>x</M>] with <M>x</M> ∈ <M>L</M>. This
                is well defined: if <M>x</M> ≡<sub>L</sub> <M>y</M> then{" "}
                <M>xa</M> ≡<sub>L</sub> <M>ya</M> (apply the definition to
                suffixes <M>az</M>), and membership in <M>L</M> is constant on a
                class (take <M>z</M> = ε). By induction δ*([ε], <M>w</M>) = [
                <M>w</M>], so the machine accepts exactly <M>L</M> with index(≡
                <sub>L</sub>) states.
              </>
            ) : (
              <>
                设 ≡<sub>L</sub> 只有有限个类。把它们当作状态，从 [ε] 出发，令
                δ([<M>x</M>], <M>a</M>) = [<M>xa</M>]，接受满足 <M>x</M> ∈{" "}
                <M>L</M> 的类 [<M>x</M>]。这是良定义的：若 <M>x</M> ≡
                <sub>L</sub> <M>y</M>，则 <M>xa</M> ≡<sub>L</sub> <M>ya</M>
                （对后缀 <M>az</M> 用定义即可）；同一类里是否属于 <M>L</M>{" "}
                也一致（取 <M>z</M> = ε）。归纳得 δ*([ε], <M>w</M>) = [<M>w</M>
                ]，所以这台机器恰好识别 <M>L</M>，状态数为 index(≡
                <sub>L</sub>)。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={en ? "Minimality and uniqueness." : "最小性与唯一性。"}
        >
          <p>
            {en ? (
              <>
                Steps 1 and 2 give both directions of the equivalence and show
                the class automaton is smallest. If another automaton <M>A</M>{" "}
                also has index(≡<sub>L</sub>) states, the map sending each
                reachable state δ*(<M>q</M>
                <sub>0</sub>, <M>x</M>) to [<M>x</M>] is well defined by step 1
                and bijective by counting; it preserves transitions and
                acceptance, so the two machines coincide up to names.
                Hopcroft&apos;s algorithm computes this automaton by repeatedly
                splitting blocks of states that some symbol sends to different
                blocks.
              </>
            ) : (
              <>
                第一、二步合起来给出等价的两个方向，并说明等价类自动机最小。若另一台自动机{" "}
                <M>A</M> 也只有 index(≡<sub>L</sub>) 个状态，把每个可达状态 δ*(
                <M>q</M>
                <sub>0</sub>, <M>x</M>) 映到 [<M>x</M>
                ]：由第一步它良定义，计数可知它是双射，且保持转移与接受，所以两台机器只差状态的名字。Hopcroft
                算法正是在计算这台自动机：只要某个符号把同一块里的状态送进不同的块，就把这块切开，反复进行。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Application: 0ⁿ1ⁿ is not regular."
              : "应用：0ⁿ1ⁿ 不是正则语言。"
          }
        >
          <p>
            {en ? (
              <>
                Let <M>L</M> = {"{"}0<sup>n</sup>1<sup>n</sup> : <M>n</M> ≥ 0
                {"}"}. For <M>i</M> ≠ <M>j</M> the suffix 1<sup>i</sup> puts 0
                <sup>i</sup>1<sup>i</sup> in <M>L</M> and 0<sup>j</sup>1
                <sup>i</sup> outside it, so the prefixes 0, 00, 000, … are
                pairwise inequivalent. The index is infinite and no finite
                automaton recognizes <M>L</M>. A stack, which can count, is
                exactly what a pushdown automaton adds.
              </>
            ) : (
              <>
                令 <M>L</M> = {"{"}0<sup>n</sup>1<sup>n</sup> : <M>n</M> ≥ 0
                {"}"}。对 <M>i</M> ≠ <M>j</M>，后缀 1<sup>i</sup> 让 0
                <sup>i</sup>1<sup>i</sup> 属于 <M>L</M>，而 0<sup>j</sup>1
                <sup>i</sup> 不属于，所以前缀 0、00、000、…
                两两不等价。指标无穷，没有有限自动机能识别 <M>L</M>
                。能计数的栈，正是下推自动机多出来的东西。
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
            ? "Separating words: how many states are needed to distinguish two given strings of length n? The best upper bound is n^(1/3) up to log factors (Chase 2021); the best lower bound is Ω(log n)."
            : "分离字符串问题：区分两个长为 n 的给定字符串最少要几个状态？目前上界在相差对数因子的意义下为 n^(1/3)（Chase 2021），下界只有 Ω(log n)。"}
        </li>
        <li>
          {en
            ? "Černý conjecture: does every synchronizing automaton with n states have a reset word of length at most (n − 1)²? The best proven bounds are cubic, about n³/6."
            : "Černý 猜想：每台 n 状态的可同步自动机，是否都有长度不超过 (n − 1)² 的同步词？目前证明的上界仍是三次的，约 n³/6。"}
        </li>
        <li>
          {en
            ? "Generalized star height: is there a regular language whose generalized star height (complement allowed) exceeds 1?"
            : "广义星高问题：是否存在广义星高（允许取补）大于 1 的正则语言？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
