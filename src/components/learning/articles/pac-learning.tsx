"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// Learning a threshold c_t(x) = [x ≥ t] on [0, 1] under the uniform distribution.
const target = 0.42;
const eps = 0.1;
const delta = 0.05;
const samples = [0.06, 0.17, 0.29, 0.36, 0.48, 0.63, 0.71, 0.88, 0.94];
const learned = Math.min(...samples.filter((x) => x >= target));
const learnedError = learned - target; // uniform D: mass of [t, ĥ)
const thresholdSamples = Math.ceil(Math.log(1 / delta) / eps);
// Conjunctions over n = 10 Boolean variables: |H| ≤ 3^n + 1.
const nVars = 10;
const conjunctionSamples = Math.ceil(
  (Math.log(3 ** nVars + 1) + Math.log(1 / delta)) / eps,
);
const fmt = (x: number) => x.toFixed(2);

const X0 = 40;
const X1 = 500;
const LINE_Y = 100;
const px = (v: number) => X0 + (X1 - X0) * v;

function ThresholdFigure({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 540 190"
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
          ? "Number line with labelled samples, the target threshold t and the learned threshold"
          : "带标签样本的数轴，目标阈值 t 与学到的阈值"
      }
    >
      <rect
        x={px(target)}
        y={LINE_Y - 9}
        width={px(learned) - px(target)}
        height={18}
        fill="var(--r-accent)"
        opacity={0.35}
      />
      <line
        x1={X0}
        x2={X1}
        y1={LINE_Y}
        y2={LINE_Y}
        stroke="var(--r-line)"
        strokeWidth={1.6}
      />
      <line
        x1={px(target)}
        x2={px(target)}
        y1={LINE_Y - 34}
        y2={LINE_Y + 14}
        stroke="var(--r-text)"
        strokeWidth={1.6}
      />
      <line
        x1={px(learned)}
        x2={px(learned)}
        y1={LINE_Y - 34}
        y2={LINE_Y + 14}
        stroke="var(--r-accent)"
        strokeWidth={1.6}
      />
      <text
        x={px(target) - 6}
        y={LINE_Y - 40}
        fontSize="15"
        textAnchor="end"
        fill="var(--r-text)"
      >
        {en ? "target t" : "目标 t"}
      </text>
      <text
        x={px(learned) + 6}
        y={LINE_Y - 40}
        fontSize="15"
        fill="var(--r-accent)"
      >
        {en ? "learned ĥ" : "学到的 ĥ"}
      </text>
      {samples.map((x) => (
        <circle
          key={x}
          cx={px(x)}
          cy={LINE_Y}
          r={6}
          fill={x >= target ? "var(--r-text)" : "var(--r-paper)"}
          stroke="var(--r-text)"
          strokeWidth={1.4}
        />
      ))}
      <path
        d={`M${px(target)} ${LINE_Y + 28} L${px(target)} ${LINE_Y + 36} L${px(target + eps)} ${LINE_Y + 36} L${px(target + eps)} ${LINE_Y + 28}`}
        fill="none"
        stroke="var(--r-gold)"
        strokeWidth={1.8}
      />
      <text
        x={(px(target) + px(target + eps)) / 2}
        y={LINE_Y + 58}
        fontSize="14"
        textAnchor="middle"
        fill="var(--r-gold)"
      >
        {en ? "I: mass ε" : "I：质量 ε"}
      </text>
      <text
        x={X0}
        y={LINE_Y + 34}
        fontSize="14"
        textAnchor="middle"
        fill="var(--r-muted)"
      >
        0
      </text>
      <text
        x={X1}
        y={LINE_Y + 34}
        fontSize="14"
        textAnchor="middle"
        fill="var(--r-muted)"
      >
        1
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: [
    "研究主线 · 学习、量子与博弈",
    "Research line · Learning, quantum & games",
  ],
  meta: [
    "约 25 分钟 · 前置：概率、并集界、指数不等式",
    "About 25 min · Needs: probability, the union bound, 1 − x ≤ e^(−x)",
  ],
  neighbours: [
    "boolean-fourier",
    "connections",
    "one-way-functions",
    "randomness",
  ],
  history: [
    [
      "1971",
      "Vapnik 与 Chervonenkis 发表频率一致收敛的条件，引入后来以他们命名的 VC 维。",
      "Vapnik and Chervonenkis publish conditions for uniform convergence of frequencies, introducing what is now called the VC dimension.",
    ],
    [
      "1984",
      "Valiant 发表《A theory of the learnable》，提出 PAC 学习模型。",
      "Valiant publishes 'A theory of the learnable', introducing the PAC model.",
    ],
    [
      "1988",
      "Pitt 与 Valiant 证明：除非 RP = NP，3 项 DNF 不能被正规地（输出同样形式的假设）高效学习；换成 3-CNF 输出则可以。",
      "Pitt and Valiant show that, unless RP = NP, 3-term DNF cannot be learned properly (outputting 3-term DNF) in polynomial time, although it can be learned by outputting 3-CNF.",
    ],
    [
      "1989",
      "Blumer、Ehrenfeucht、Haussler 与 Warmuth 证明：概念类可 PAC 学习当且仅当其 VC 维有限。",
      "Blumer, Ehrenfeucht, Haussler and Warmuth prove that a concept class is PAC learnable if and only if its VC dimension is finite.",
    ],
    [
      "1990",
      "Schapire 证明弱学习等价于强学习，开启 boosting。",
      "Schapire proves that weak learning equals strong learning, launching boosting.",
    ],
    [
      "1993",
      "Linial、Mansour 与 Nisan 借助傅里叶集中性，在均匀分布下以拟多项式时间学习 AC⁰ 电路。",
      "Linial, Mansour and Nisan learn AC⁰ circuits under the uniform distribution in quasi-polynomial time via Fourier concentration.",
    ],
    [
      "2016",
      "Hanneke 去掉对数因子，确定可实现情形的最优样本复杂度 Θ((d + log(1/δ))/ε)。",
      "Hanneke removes the log factor, pinning the optimal realizable sample complexity at Θ((d + log(1/δ))/ε).",
    ],
  ],
  papers: [
    [
      "1984",
      "L. G. Valiant. A theory of the learnable. Communications of the ACM 27(11), 1984.",
    ],
    [
      "1989",
      "A. Blumer, A. Ehrenfeucht, D. Haussler, M. K. Warmuth. Learnability and the Vapnik–Chervonenkis dimension. Journal of the ACM 36(4), 1989.",
    ],
    [
      "1994",
      "M. J. Kearns, U. V. Vazirani. An Introduction to Computational Learning Theory. MIT Press, 1994.",
    ],
    [
      "2016",
      "S. Hanneke. The optimal sample complexity of PAC learning. Journal of Machine Learning Research 17, 2016.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        You see labelled examples drawn from an unknown distribution. How many
        do you need before the rule you infer is, with high probability, nearly
        always right on fresh examples?
      </>
    ) : (
      <>
        你看到一批从未知分布中抽出、已贴好标签的例子。要看多少个，才能以很高的概率保证：你归纳出的规则在新例子上几乎总是对的？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en ? "Every example eliminates bad rules" : "每个例子都在淘汰坏规则"}
        </h2>
        <p>
          {en ? (
            <>
              A doctor learns a diagnostic rule from past patients; a spam
              filter from past emails. In both cases the future comes from the
              same source as the past, and nothing can be promised about rare
              cases never seen. Valiant&apos;s <b>PAC model</b> (probably
              approximately correct) turns this into mathematics: the learned
              rule must be <i>approximately</i> correct, wrong on at most an ε
              fraction of future examples, and this must happen <i>probably</i>,
              with probability at least 1 − δ over the samples.
            </>
          ) : (
            <>
              医生从过去的病人身上学诊断规则，垃圾邮件过滤器从过去的邮件里学分类规则。两者都假定未来与过去来自同一个源头，也都无法对从未见过的罕见情况作出承诺。Valiant
              的 <b>PAC 模型</b>（probably approximately
              correct，概率近似正确）把这件事写成数学：学到的规则要<i>近似</i>
              正确，在未来的例子上至多错 ε 比例；而且这件事要<i>大概率</i>
              成立，对样本的随机性而言概率至少 1 − δ。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Why is a finite sample ever enough? Picture all candidate rules in
              a bag. A rule that is wrong on more than an ε fraction of examples
              survives one random example with probability less than 1 − ε, and
              survives <M>m</M> independent examples with probability less than
              (1 − ε)<sup>m</sup>, which shrinks exponentially. If the bag is
              not too large, all bad rules are eliminated together.
            </>
          ) : (
            <>
              为什么有限个样本就够？把所有候选规则装进一个袋子。一条错误率超过 ε
              的坏规则，通过一个随机例子的检验的概率小于 1 − ε，通过 <M>m</M>{" "}
              个独立例子的概率小于 (1 − ε)<sup>m</sup>
              ，指数级地变小。只要袋子不太大，所有坏规则会被一起淘汰。
            </>
          )}
        </p>
        <p>
          {en
            ? "The size of the bag is where the theory gets interesting. For infinite classes, raw size is replaced by the VC dimension, the largest number of points the class can label in every possible way. And a second question sits on top: even when few examples suffice, can a consistent rule be found quickly?"
            : "袋子有多大，正是理论有意思的地方。对无穷类，规模换成 VC 维：这类规则能以所有可能方式标注的点的最大个数。还有第二层问题：即便样本不多就够，能否快速找到一条与样本一致的规则？"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Learn a threshold on a line" : "在数轴上学一个阈值"}</h2>
        <p>
          {en ? (
            <>
              The unknown rule says &ldquo;positive iff <M>x</M> ≥ <M>t</M>
              &rdquo;, and points are uniform on [0, 1]. The learner outputs ĥ =
              the smallest positive example it has seen. It never errs on
              negatives; it errs exactly on [<M>t</M>, ĥ), so its error is ĥ −{" "}
              <M>t</M>.
            </>
          ) : (
            <>
              未知规则是「<M>x</M> ≥ <M>t</M> 时为正」，点在 [0, 1]
              上均匀分布。学习者输出 ĥ =
              见过的最小正例。它在负例上从不出错，只在 [<M>t</M>, ĥ)
              上出错，所以误差就是 ĥ − <M>t</M>。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Filled dots are positive, hollow dots negative. Here t = ${fmt(target)}, ĥ = ${fmt(learned)}, so the error (shaded) is ${fmt(learnedError)} ≤ ε = ${eps}: a sample landed inside I. The error exceeds ε only if no sample lands in I.`
              : `实心点为正例，空心点为负例。这里 t = ${fmt(target)}，ĥ = ${fmt(learned)}，误差（阴影）为 ${fmt(learnedError)} ≤ ε = ${eps}：有样本落进了 I。只有当没有样本落进 I 时，误差才会超过 ε。`
          }
        >
          <ThresholdFigure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              Let <M>I</M> = [<M>t</M>, <M>t</M> + ε). If any sample lands in{" "}
              <M>I</M>, then ĥ &lt; <M>t</M> + ε and the error is below ε. All{" "}
              <M>m</M> samples miss <M>I</M> with probability (1 − ε)
              <sup>m</sup> ≤ e<sup>−εm</sup>. Requiring this to be at most δ
              gives <M>m</M> ≥ ln(1/δ)/ε: for ε = {eps} and δ = {delta}, just{" "}
              {thresholdSamples} examples suffice, whatever <M>t</M> is.
            </>
          ) : (
            <>
              令 <M>I</M> = [<M>t</M>, <M>t</M> + ε)。只要有一个样本落进{" "}
              <M>I</M>，就有 ĥ &lt; <M>t</M> + ε，误差小于 ε。<M>m</M>{" "}
              个样本全部错过 <M>I</M> 的概率是 (1 − ε)<sup>m</sup> ≤ e
              <sup>−εm</sup>。要求它不超过 δ，得 <M>m</M> ≥ ln(1/δ)/ε：取 ε ={" "}
              {eps}、δ = {delta}，无论 <M>t</M> 是多少，{thresholdSamples}{" "}
              个样本就够了。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "The PAC model" : "PAC 模型"}</h2>
        <p>
          {en ? (
            <>
              A concept class <M>C</M> is a set of functions <M>c</M> : <M>X</M>{" "}
              → {"{"}0, 1{"}"}. Given a distribution <M>D</M> on <M>X</M> and a
              target <M>c</M> ∈ <M>C</M>, the error of a hypothesis <M>h</M> is
              the probability it disagrees with <M>c</M> on a fresh point.{" "}
              <M>C</M> is <b>PAC learnable</b> if there are an algorithm and a
              sample size <M>m</M>(ε, δ) such that for every <M>c</M> ∈ <M>C</M>
              , every <M>D</M> and every ε, δ ∈ (0, 1), given <M>m</M>{" "}
              independent examples (<M>x</M>, <M>c</M>(<M>x</M>)) with <M>x</M>{" "}
              ~ <M>D</M>, it outputs <M>h</M> with error at most ε, with
              probability at least 1 − δ. Efficiency additionally asks for
              running time polynomial in 1/ε, 1/δ, the input length and the size
              of <M>c</M>.
            </>
          ) : (
            <>
              概念类 <M>C</M> 是一族函数 <M>c</M> : <M>X</M> → {"{"}0, 1{"}"}
              。给定 <M>X</M> 上的分布 <M>D</M> 和目标 <M>c</M> ∈ <M>C</M>
              ，假设 <M>h</M> 的误差是它在新抽的点上与 <M>c</M>{" "}
              不一致的概率。若存在算法和样本量 <M>m</M>(ε, δ)，使得对每个{" "}
              <M>c</M> ∈ <M>C</M>、每个分布 <M>D</M>、每对 ε, δ ∈ (0, 1)
              ，算法读入 <M>m</M> 个独立样本 (<M>x</M>, <M>c</M>(<M>x</M>))（
              <M>x</M> ~ <M>D</M>）后，以至少 1 − δ 的概率输出误差不超过 ε 的{" "}
              <M>h</M>，就称 <M>C</M> <b>PAC 可学习</b>
              。高效还要求运行时间是 1/ε、1/δ、输入长度和 <M>c</M>{" "}
              规模的多项式。
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\operatorname{err}_D(h) = \Pr_{x \sim D}\big[h(x) \ne c(x)\big]`}
        />
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · finite classes (Occam bound)"
              : "定理 · 有限假设类（奥卡姆界）"
          }
        >
          <MathFormula
            value={String.raw`m \;\ge\; \frac{1}{\varepsilon}\Big(\ln|H| + \ln\frac{1}{\delta}\Big)`}
          />
          <p>
            {en
              ? "If c ∈ H and H is finite, then with probability at least 1 − δ every h ∈ H consistent with m such examples has error at most ε."
              : "若 c ∈ H 且 H 有限，则以至少 1 − δ 的概率，所有与这 m 个样本一致的 h ∈ H 误差都不超过 ε。"}
          </p>
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Blumer–Ehrenfeucht–Haussler–Warmuth 1989; Hanneke 2016"
              : "定理 · Blumer–Ehrenfeucht–Haussler–Warmuth 1989；Hanneke 2016"
          }
        >
          <MathFormula
            value={String.raw`m_C(\varepsilon,\delta) = \Theta\!\left(\frac{d + \log(1/\delta)}{\varepsilon}\right), \qquad d = \operatorname{VC}(C)`}
          />
          <p>
            {en
              ? "Under mild measurability conditions, C is PAC learnable (in the realizable setting, ignoring running time) if and only if its VC dimension d is finite, and then the optimal sample size is as above."
              : "在温和的可测性条件下，C 可 PAC 学习（可实现情形，不计运行时间）当且仅当它的 VC 维 d 有限，此时最优样本量如上式。"}
          </p>
        </Box>
        <p>
          {en
            ? `Example: conjunctions of literals over n = ${nVars} Boolean variables form at most 3ⁿ + 1 hypotheses (each variable appears positively, negatively or not at all, plus the always-false rule), so ${conjunctionSamples} examples suffice for ε = ${eps}, δ = ${delta}, and deleting every literal contradicted by a positive example finds a consistent one in linear time.`
            : `例：${nVars} 个布尔变量上的文字合取式至多有 3ⁿ + 1 个（每个变量取正、取反或不出现，再加恒假规则），所以 ε = ${eps}、δ = ${delta} 时 ${conjunctionSamples} 个样本就够；而把所有被正例否定的文字删掉，就能在线性时间内找到一个一致的合取式。`}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Why samples suffice" : "为什么样本够用"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en ? "One bad hypothesis rarely survives." : "单个坏假设很难幸存。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Call <M>h</M> bad if err<sub>D</sub>(<M>h</M>) &gt; ε. Each
                example agrees with a bad <M>h</M> with probability less than 1
                − ε, and the examples are independent, so <M>h</M> is consistent
                with all <M>m</M> of them with probability less than (1 − ε)
                <sup>m</sup> ≤ e<sup>−εm</sup>.
              </>
            ) : (
              <>
                若 err<sub>D</sub>(<M>h</M>) &gt; ε，称 <M>h</M>{" "}
                为坏假设。每个样本与坏 <M>h</M> 一致的概率小于 1 −
                ε，样本相互独立，所以它与全部 <M>m</M> 个样本一致的概率小于 (1 −
                ε)<sup>m</sup> ≤ e<sup>−εm</sup>。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en ? "Union bound over the finite class." : "对有限类用并集界。"
          }
        >
          <p>
            {en ? (
              <>
                There are at most |<M>H</M>| bad hypotheses, so the probability
                that some bad one is consistent is less than |<M>H</M>|e
                <sup>−εm</sup>. This is at most δ exactly when <M>m</M> ≥ (ln|
                <M>H</M>| + ln(1/δ))/ε. Outside that event, every consistent
                hypothesis is good, and the target itself guarantees that one
                exists. Note the bound does not depend on <M>D</M>.
              </>
            ) : (
              <>
                坏假设至多 |<M>H</M>|
                个，所以「有某个坏假设与样本一致」的概率小于 |<M>H</M>|e
                <sup>−εm</sup>。它不超过 δ 恰好当 <M>m</M> ≥ (ln|
                <M>H</M>| +
                ln(1/δ))/ε。在这个事件之外，所有一致的假设都是好的，而目标本身保证一致假设存在。注意这个界与分布{" "}
                <M>D</M> 无关。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Infinite classes: count behaviours, not hypotheses."
              : "无穷类：数行为，而不是数假设。"
          }
        >
          <p>
            {en ? (
              <>
                On <M>m</M> points, <M>C</M> realizes at most Π<sub>C</sub>(
                <M>m</M>) labelings, and the Sauer–Shelah lemma bounds this by Σ
                <sub>i≤d</sub> (<M>m</M> choose <M>i</M>) ≤ (e<M>m</M>/<M>d</M>)
                <sup>d</sup>: polynomial instead of 2<sup>m</sup>. A second
                &ldquo;ghost&rdquo; sample of size <M>m</M> lets one replace |
                <M>H</M>| by Π<sub>C</sub>(2<M>m</M>) in step 2, giving <M>m</M>{" "}
                = O((<M>d</M> log(1/ε) + log(1/δ))/ε). We omit the
                symmetrization details; removing the log(1/ε) factor needs
                Hanneke&apos;s more delicate majority-of-learners argument.
                Conversely, if <M>d</M> points are shattered, a distribution
                spread over them forces Ω(<M>d</M>/ε) examples.
              </>
            ) : (
              <>
                在 <M>m</M> 个点上，<M>C</M> 至多实现 Π<sub>C</sub>(<M>m</M>)
                种标注；Sauer–Shelah 引理给出 Π<sub>C</sub>(<M>m</M>) ≤ Σ
                <sub>i≤d</sub> C(<M>m</M>, <M>i</M>) ≤ (e<M>m</M>/<M>d</M>)
                <sup>d</sup>，是多项式而非 2<sup>m</sup>。再引入一份大小为{" "}
                <M>m</M> 的「影子」样本，就能在第二步里用 Π<sub>C</sub>(2
                <M>m</M>) 代替 |<M>H</M>|，得到 <M>m</M> = O((<M>d</M> log(1/ε)
                + log(1/δ))/ε)。对称化的细节这里省略；去掉 log(1/ε) 因子需要
                Hanneke 更精细的「多个学习器投票」论证。反过来，若有 <M>d</M>{" "}
                个点被打散，把分布放在这些点上就迫使样本量为 Ω(
                <M>d</M>/ε)。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Few samples do not mean fast learning."
              : "样本少不等于学得快。"
          }
        >
          <p>
            {en ? (
              <>
                3-term DNF over <M>n</M> variables has at most (3<sup>n</sup> +
                1)<sup>3</sup> formulas, so O(<M>n</M>/ε + log(1/δ)/ε) examples
                suffice. Yet finding a consistent 3-term DNF is NP-hard (it
                encodes graph 3-colouring), so proper learning fails unless RP =
                NP. Expand the formula into a 3-CNF, with O(<M>n</M>
                <sup>3</sup>) possible clauses, and the elimination algorithm
                learns it in polynomial time. Computational hardness depends on
                the hypothesis language, which is why assumptions like one-way
                functions enter.
              </>
            ) : (
              <>
                <M>n</M> 个变量上的 3 项 DNF 至多 (3<sup>n</sup> + 1)
                <sup>3</sup> 个，所以 O(<M>n</M>/ε + log(1/δ)/ε)
                个样本就够。可找一个一致的 3 项 DNF 是 NP 困难的（它能编码图的 3
                着色），所以除非 RP = NP，正规学习做不到。把公式展开成
                3-CNF，可能的子句只有 O(
                <M>n</M>
                <sup>3</sup>)
                个，用消去算法就能在多项式时间内学会。计算上难不难，取决于假设用什么语言表示；这正是单向函数之类的假设进入学习理论的地方。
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
            ? "Are polynomial-size DNF formulas PAC learnable in polynomial time? The best known algorithm runs in time 2^Õ(n^(1/3)) (Klivans–Servedio)."
            : "多项式规模的 DNF 公式能否在多项式时间内 PAC 学习？已知最好的算法用时 2^Õ(n^(1/3))（Klivans–Servedio）。"}
        </li>
        <li>
          {en
            ? "Can k-juntas be learned under the uniform distribution in time n^o(k)? Even k = log n is open."
            : "k-junta 能否在均匀分布下以 n^o(k) 时间学会？即使 k = log n 也未解决。"}
        </li>
        <li>
          {en
            ? "Are polynomial-size decision trees learnable in polynomial time in the distribution-free PAC model? Only quasi-polynomial time n^O(log n) is known."
            : "多项式规模的决策树在与分布无关的 PAC 模型下能否在多项式时间内学习？目前只知道拟多项式时间 n^O(log n)。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
