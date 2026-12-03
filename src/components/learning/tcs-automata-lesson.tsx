"use client";

import { useState } from "react";

const word = "10110";
export function TcsAutomataLesson({ en }: { en: boolean }) {
  const [read, setRead] = useState(0);
  const [halts, setHalts] = useState<boolean | null>(null);
  const odd =
    [...word.slice(0, read)].filter((x) => x === "1").length % 2 === 1;
  return (
    <div className="tcs-long-lesson">
      <section>
        <h4>{en ? "A two-state machine for parity" : "两个状态怎样记奇偶"}</h4>
        <p>
          {en
            ? "Read 10110 one symbol at a time. A 0 keeps the state, and a 1 swaps it. The two states summarize everything relevant about the prefix."
            : "从左到右读 10110。读到 0 留在原地，读到 1 换到另一个状态。每读一步，把状态和刚读过的一串对照。"}{" "}
        </p>
        <figure className="tcs-lesson-figure">
          <svg
            viewBox="0 0 450 207"
            role="img"
            aria-label={
              en
                ? "Parity finite automaton; a one switches states and a zero loops"
                : "奇偶自动机，读 1 换状态，读 0 留在原状态"
            }
          >
            <defs>
              <marker
                id="tcs-dfa-arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M0 0 L10 5 L0 10Z" fill="currentColor" />
              </marker>
            </defs>
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              markerEnd="url(#tcs-dfa-arrow)"
            >
              <path d="M34 119 L102 119" />
              <path d="M166 96 Q224 63 277 97" />
              <path d="M278 138 Q223 181 164 141" />
              <path d="M116 95 C80 30 183 29 153 92" />
              <path d="M288 94 C248 32 358 32 320 95" />
            </g>
            <circle cx="135" cy="119" r="30" data-active={!odd} />
            <circle
              cx="135"
              cy="119"
              r="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <circle cx="305" cy="119" r="30" data-active={odd} />
            <text x="32" y="107">
              {en ? "start" : "起点"}
            </text>
            <text x="132" y="36" textAnchor="middle">
              0
            </text>
            <text x="305" y="36" textAnchor="middle">
              0
            </text>
            <text x="221" y="72" textAnchor="middle">
              1
            </text>
            <text x="221" y="167" textAnchor="middle">
              1
            </text>
            <text x="135" y="124" textAnchor="middle">
              {en ? "even" : "偶"}
            </text>
            <text x="305" y="124" textAnchor="middle">
              {en ? "odd" : "奇"}
            </text>
          </svg>
          <p
            className="tcs-lesson-word"
            aria-label={en ? "Input 10110" : "输入 10110"}
          >
            {[...word].map((c, i) => (
              <span key={i} data-read={i < read}>
                {c}
              </span>
            ))}
          </p>
          <div className="tcs-matrix-controls">
            <button
              onClick={() => setRead(read + 1)}
              disabled={read === word.length}
            >
              {en ? "Read next symbol" : "读取下一位"}
            </button>
            <button onClick={() => setRead(0)}>
              {en ? "Reset" : "从头读"}
            </button>
          </div>
          <figcaption aria-live="polite">
            {en
              ? `Read ${read} of 5. The count of ones is ${odd ? "odd" : "even"}.`
              : `已读 ${read} / 5 位。读过的 1 有${odd ? "奇" : "偶"}数个。`}
          </figcaption>
        </figure>
        <p>
          {en
            ? "Prove the invariant by induction on the prefix length. It starts even on the empty prefix. A 0 changes neither state nor parity; a 1 flips both. This justifies accepting exactly at the double-circled even state."
            : "对前缀长度做归纳。空串有零个 1，处在偶状态。读 0 时，状态和奇偶都不变。读 1 时，两者同时翻转。因此结束时它在双圈的偶状态，当且仅当整个输入里有偶数个 1。"}{" "}
        </p>
      </section>
      <section>
        <h4>
          {en
            ? "Where finite memory runs out"
            : "有限状态为什么记不住任意深的括号"}
        </h4>
        <p>
          {en
            ? "Suppose a machine for balanced parentheses has k states. Run it on the k+1 prefixes with 0 through k opening parentheses. Two prefix lengths i<j reach the same state. Append i closing parentheses to both. The shorter prefix is now balanced, the longer one is not, yet the machine followed the same final transitions. A stack retains the missing information."
            : "假设一台判定括号配对的有限自动机只有 k 个状态。分别喂给它 0 到 k 个左括号，得到 k+1 种前缀，其中必有 i<j 经过后落在同一状态。分别给它们补上 i 个右括号。短的恰好配对，长的还多着 j−i 个左括号，但机器接下来走的是同一串转移，无法给出不同答案。栈能保存的正是这里丢掉的信息。"}{" "}
        </p>
      </section>
      <section>
        <h4>
          {en
            ? "Test a hypothetical halting decider"
            : "把停机判定器用在它自己的构造上"}
        </h4>
        <p>
          {en
            ? "Assume H correctly decides whether P halts on input x. Build D that asks H(P,P), then loops if H says halt, and halts if H says loop. Now ask about D(D). Choose the answer H should give."
            : "假设 H(P,x) 总能回答程序 P 在输入 x 时会不会停机。构造 D(P)：先问 H(P,P)，答会停就一直循环，答不停就立刻停。现在把 D 自己的程序文本交给 D。"}{" "}
        </p>
        <div className="tcs-matrix-controls">
          <button aria-pressed={halts === true} onClick={() => setHalts(true)}>
            {en ? "H predicts halt" : "H 判会停"}
          </button>
          <button
            aria-pressed={halts === false}
            onClick={() => setHalts(false)}
          >
            {en ? "H predicts loop" : "H 判不会停"}
          </button>
        </div>
        {halts !== null && (
          <p aria-live="polite">
            {halts
              ? en
                ? "Then D’s instructions make it loop, contradicting H."
                : "D 按构造开始无限循环，与判定结果冲突。"
              : en
                ? "Then D’s instructions make it halt, contradicting H."
                : "D 按构造立刻停机，也与判定结果冲突。"}
          </p>
        )}
        <h4>
          {en
            ? "Three ways of asking what a machine can do"
            : "读完三个例子，再比较三种问题"}
        </h4>
        <dl className="tcs-lesson-questions">
          <dt>
            {en
              ? "How much does this prefix force me to remember?"
              : "读过的前缀迫使我记住多少东西？"}
          </dt>
          <dd>
            {en
              ? "Parity needs only two distinguishable prefix types. For nested parentheses, different counts of unmatched opening parentheses can be separated by an appropriate closing suffix. This is the idea behind distinguishable prefixes."
              : "奇偶只需记两种前缀。括号的未闭合层数不同，就能找到一个补在末尾的串，把它们区分开。把“是否存在一个能区分两段前缀的后缀”当作关系，正是 Myhill–Nerode 定理的入口。"}{" "}
          </dd>
          <dt>
            {en ? "Will a bigger memory model help?" : "换一种内存模型有用吗？"}
          </dt>
          <dd>
            {en
              ? "A stack handles correctly nested tags or parentheses, since the most recent opening must be the first one closed. For a language such as {aⁿbⁿcⁿ}, one stack is insufficient in the standard pushdown model. Its failure requires a separate language-theoretic argument."
              : "栈能处理括号和嵌套标签，因为最后打开的对象必须最先关上。标准下推自动机仍无法识别所有形如 aⁿbⁿcⁿ 的串。两种问题看着都像数层数，证明后者无法用栈处理，需要另一个关于上下文无关语言的论证。"}{" "}
          </dd>
          <dt>
            {en
              ? "Does an algorithm exist at all?"
              : "放开内存之后，算法本身存在吗？"}
          </dt>
          <dd>
            {en
              ? "Halting moves the question from memory requirements to the existence of a total decider. In the diagonal proof, the input is a program description. We need a model that can encode and interpret both a program and its input."
              : "停机问题问的是一个总能给出答案的算法是否存在。证明能走通，是因为程序描述可以被编码为输入，机器可以解释这份描述。前两节比较的是具体机器能记多少，这里比较的是能不能判定。"}{" "}
          </dd>
        </dl>
        <a
          className="tcs-paper-jump"
          href="https://doi.org/10.1112/plms/s2-42.1.230"
        >
          {en
            ? "Turing’s original paper on computability"
            : "读图灵关于可计算性的原论文"}{" "}
          ↗
        </a>
      </section>
    </div>
  );
}
