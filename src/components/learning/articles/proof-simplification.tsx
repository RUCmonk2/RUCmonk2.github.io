"use client";

import { type Article, Box, M, MathFormula, Step } from "../tcs-article-kit";
import { TcsProofPair } from "../tcs-proof-pair";

const article: Article = {
  kicker: ["研究主线 · 逻辑与证明", "Research line · Logic & proofs"],
  meta: [
    "约 20 分钟 · 前置：数学归纳法、同余、比较器网络（可选）",
    "About 20 min · Needs: induction, congruences, comparator networks (optional)",
  ],
  neighbours: [
    "sorting-networks",
    "zero-one-principle",
    "proof-invariant",
    "automation-delegation",
    "logic",
  ],
  history: [
    [
      "1900",
      "Hilbert 在笔记中拟了第 24 个问题：为证明的“简单性”找一个判据，但没有列入巴黎演讲；直到 2000 年才由 Thiele 在手稿中发现。",
      "Hilbert drafts a 24th problem, a criterion for the simplicity of proofs, but leaves it out of his Paris list; Thiele finds it in the notebooks in 2000.",
    ],
    [
      "1935",
      "Gentzen 发表相继式演算与切消定理：任何用到引理（cut）的证明都能改写成不用引理的证明。",
      "Gentzen publishes the sequent calculus and the cut-elimination theorem: every proof that uses lemmas (cuts) can be rewritten without them.",
    ],
    [
      "1973",
      "Knuth 在《计算机程序设计艺术》第 3 卷中阐述 0-1 原理：检查排序网络，只需检查 0/1 输入。",
      "Knuth's The Art of Computer Programming, vol. 3, presents the 0-1 principle: to check a sorting network, check 0/1 inputs only.",
    ],
    [
      "1979",
      "Statman 与 Orevkov 分别证明：在一阶逻辑中，切消可能让证明长度出现非初等的膨胀。",
      "Statman and, independently, Orevkov show that in first-order logic cut elimination can blow proof size up non-elementarily.",
    ],
    [
      "1979",
      "Cook 与 Reckhow 定义命题证明系统，并证明：存在一个让所有重言式都有多项式长证明的系统，当且仅当 NP = coNP。",
      "Cook and Reckhow define propositional proof systems and show that some system has polynomial-size proofs of all tautologies if and only if NP = coNP.",
    ],
  ],
  papers: [
    [
      "1935",
      "G. Gentzen. Untersuchungen über das logische Schließen. Mathematische Zeitschrift 39, 1935.",
    ],
    [
      "1979",
      "S. A. Cook, R. A. Reckhow. The relative efficiency of propositional proof systems. Journal of Symbolic Logic 44(1), 1979.",
    ],
    [
      "1998",
      "P. Pudlák. The lengths of proofs. In S. R. Buss (ed.), Handbook of Proof Theory, Elsevier, 1998.",
    ],
    [
      "2003",
      "R. Thiele. Hilbert's twenty-fourth problem. American Mathematical Monthly 110(1), 2003.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Two proofs establish the same statement. When is one of them genuinely
        simpler, and which steps of a long argument can be merged into a single
        reason?
      </>
    ) : (
      <>
        两份证明得出同一个结论。什么时候能说其中一份“真的更简单”？一条长证明里，哪几步推理可以合并成同一个理由？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en ? "Shorter is not the same as simpler" : "更短不等于更简单"}
        </h2>
        <p>
          {en ? (
            <>
              Delete a line from a formal proof and let an automatic tactic fill
              the gap: the file gets shorter, but the reasoning has only moved
              into the machine. Replace three separate case analyses by one
              observation that covers all three: the file may get only a little
              shorter, yet the reader now sees <i>why</i> the cases behave
              alike. Only the second is what mathematicians call a{" "}
              <b>structural simplification</b>.
            </>
          ) : (
            <>
              在形式化证明里删掉一行，让自动化 tactic
              去补上：文件变短了，推理只是挪进了机器。把三段分别讨论的情形换成一个同时覆盖三者的观察：文件也许只短了一点，读者却看清了它们
              <i>为什么</i>表现一致。数学家说的<b>结构性简化</b>
              ，指的是后一种。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Comparing two proofs is only fair when the playing field is fixed:
              the same statement, the same hypotheses, the same library of
              lemmas one may cite. Change any of the three and
              &quot;simpler&quot; loses its meaning, since a proof can always be
              shortened by assuming more or by citing a lemma that already
              contains it.
            </>
          ) : (
            <>
              比较两份证明，要先把场地固定：同一个命题、同一组假设、同一个可引用的引理库。三者之一一变，“更简单”就失去意义，因为多假设一点、或者引用一条已经包含结论的引理，总能让证明变短。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The best simplifications change the <i>representation</i>. Write
              an odd number as 2<M>k</M>+1 and a parity argument by induction
              collapses into one line of algebra; look at a sorting network
              through 0/1 inputs and infinitely many cases collapse into 2
              <sup>
                <M>n</M>
              </sup>
              .
            </>
          ) : (
            <>
              最好的简化往往换了<i>表示</i>。把奇数写成 2<M>k</M>
              +1，一段归纳式的奇偶论证就缩成一行代数；只用 0/1
              输入看排序网络，无穷多种情形就缩成 2
              <sup>
                <M>n</M>
              </sup>{" "}
              种。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Two proofs of one claim" : "同一命题的两条证明"}</h2>
        <p>
          {en
            ? "Step through the panel. Both proofs show that a sum of n odd integers has the parity of n. Ask of each: which hypotheses does it use, and what does it generalise to?"
            : "依次点开下面的面板。两条证明都说明：n 个奇数之和与 n 同奇偶。对每一条都问两件事：它用了哪些假设？它能推广到哪里？"}
        </p>
        <TcsProofPair en={en} />
        <p>
          {en ? (
            <>
              The induction proof tracks one bit, the running parity, and needs{" "}
              <M>n</M> steps. The representation proof writes each term as 2
              <M>
                k<sub>i</sub>
              </M>
              +1 and sums once: 2Σ
              <M>
                k<sub>i</sub>
              </M>{" "}
              + <M>n</M>. Its gain is not length; it is that the constants 2 and
              1 are now visible, so the same line proves Σ
              <M>
                x<sub>i</sub>
              </M>{" "}
              ≡ <M>na</M> (mod <M>m</M>) whenever every term is ≡ <M>a</M>.
            </>
          ) : (
            <>
              归纳证明只跟踪一个比特，即当前和的奇偶，要走 <M>n</M>{" "}
              步。换表示的证明把每项写成 2
              <M>
                k<sub>i</sub>
              </M>
              +1，一次求和得 2Σ
              <M>
                k<sub>i</sub>
              </M>{" "}
              + <M>n</M>。它省下的不是篇幅，而是让常数 2 和 1
              显露出来，于是同一行就证明了：只要每项都 ≡ <M>a</M>（mod <M>m</M>
              ），就有 Σ
              <M>
                x<sub>i</sub>
              </M>{" "}
              ≡ <M>na</M>（mod <M>m</M>）。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Now a trap. Claim: &quot;in each pair, the two numbers add up to a
              multiple of 3.&quot; Writing them as 3<M>a</M>+1 and 3<M>b</M>+2
              gives 3(<M>a</M>+<M>b</M>+1) in one line. But that representation
              is a hypothesis: if we only know that neither number is divisible
              by 3, both could be ≡ 1, and 1 + 4 = 5 is a counterexample. A
              simplification that silently strengthens the hypotheses has
              changed the theorem.
            </>
          ) : (
            <>
              再看一个陷阱。命题：“每一对中两个数之和都是 3 的倍数。”写成 3
              <M>a</M>+1 与 3<M>b</M>+2，一行就得到 3(<M>a</M>+<M>b</M>
              +1)。但这个表示本身就是假设：若只知道两数都不被 3 整除，它们可能都
              ≡ 1，1 + 4 = 5
              就是反例。悄悄加强了假设的“简化”，已经换了一个定理。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "What is being compared" : "比较的对象"}</h2>
        <p>
          {en ? (
            <>
              Fix a proof system, a set of hypotheses Γ, a library <M>L</M> of
              citable lemmas and a goal φ. A proof is a finite list of formulas,
              each a hypothesis, an instance of a lemma in <M>L</M>, an axiom,
              or the result of an inference rule applied to earlier lines; the
              last line is φ. Natural measures are the number of lines, the
              number of symbols, and the number of distinct lemmas invoked. Only
              proofs over the same (Γ, <M>L</M>, φ) are comparable.
            </>
          ) : (
            <>
              固定一个证明系统、一组假设 Γ、一个可引用的引理库 <M>L</M> 和目标
              φ。一份证明是一列有限的公式，每一行要么是假设、要么是 <M>L</M>{" "}
              中某条引理的实例、要么是公理、要么由前面的行经推理规则得到；最后一行是
              φ。常用的度量有行数、符号数、调用的不同引理个数。只有同一个 (Γ,{" "}
              <M>L</M>, φ) 下的证明才能相互比较。
            </>
          )}
        </p>
        <p>
          {en
            ? "Here is a model structural simplification: a whole family of inputs is replaced by a tiny one, because one representation (monotone maps) carries every case."
            : "下面是结构性简化的范例：一整族输入被换成很小的一族，因为一种表示（单调映射）同时承载了所有情形。"}
        </p>
        <Box
          kind="theorem"
          title={en ? "Theorem · the 0-1 principle" : "定理 · 0-1 原理"}
        >
          <MathFormula
            value={String.raw`N \text{ sorts every } x \in \{0,1\}^n \;\Longrightarrow\; N \text{ sorts every } x \in \mathbb{R}^n`}
          />
          <p>
            {en
              ? "for every comparator network N on n wires."
              : "对 n 条线上的任意比较器网络 N 成立。"}
          </p>
        </Box>
        <p>
          {en
            ? "The opposite lesson comes from proof theory: removing lemmas makes a proof structurally simpler yet can make it astronomically longer. Write the tower of twos as"
            : "证明论给出相反的教训：去掉引理会让证明在结构上更简单，长度却可能爆炸。记二的指数塔为"}
        </p>
        <MathFormula value={String.raw`2_0 = 1, \qquad 2_{k+1} = 2^{2_k}.`} />
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Gentzen 1935; Statman, Orevkov 1979"
              : "定理 · Gentzen 1935；Statman、Orevkov 1979"
          }
        >
          <p>
            {en ? (
              <>
                Every first-order sequent-calculus proof can be transformed into
                a cut-free proof of the same sequent. But there are formulas φ
                <sub>
                  <M>n</M>
                </sub>{" "}
                with proofs of size polynomial in <M>n</M> whose cut-free proofs
                must be non-elementary: for each fixed <M>c</M>, their size
                eventually exceeds 2<sub>c</sub>(<M>n</M>).
              </>
            ) : (
              <>
                一阶相继式演算的每个证明都能改写成同一相继式的无切证明。但存在公式
                φ
                <sub>
                  <M>n</M>
                </sub>
                ，它们有规模关于 <M>n</M>{" "}
                为多项式的证明，而其无切证明的规模是非初等的：对每个固定的{" "}
                <M>c</M>，规模终将超过 2<sub>c</sub>(<M>n</M>)。
              </>
            )}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "Proof of the 0-1 principle" : "0-1 原理的证明"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Monotone maps commute with one comparator."
              : "单调映射与单个比较器可交换。"
          }
          open
        >
          <p>
            {en ? (
              <>
                A comparator on wires <M>i</M> &lt; <M>j</M> outputs min(
                <M>a</M>, <M>b</M>) on <M>i</M> and max(<M>a</M>, <M>b</M>) on{" "}
                <M>j</M>. If <M>f</M> is non-decreasing then <M>f</M>(min(
                <M>a</M>, <M>b</M>)) = min(<M>f</M>(<M>a</M>), <M>f</M>(<M>b</M>
                )), and likewise for max: applying <M>f</M> preserves which of
                the two is smaller, ties included.
              </>
            ) : (
              <>
                线 <M>i</M> &lt; <M>j</M> 上的比较器把 min(<M>a</M>, <M>b</M>)
                放到 <M>i</M>，把 max(<M>a</M>, <M>b</M>) 放到 <M>j</M>。若{" "}
                <M>f</M> 单调不减，则 <M>f</M>(min(<M>a</M>, <M>b</M>)) = min(
                <M>f</M>(<M>a</M>), <M>f</M>(<M>b</M>))，max 同理：施加 <M>f</M>{" "}
                不会改变两者的大小次序（相等时也成立）。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "So the whole network commutes with f."
              : "于是整个网络与 f 可交换。"
          }
        >
          <p>
            {en ? (
              <>
                Apply <M>f</M> to every coordinate. By induction on the number
                of comparators, <M>N</M>(<M>f</M>(<M>x</M>)) = <M>f</M>(<M>N</M>
                (<M>x</M>)): each comparator sees <M>f</M>-images of exactly the
                values it would have seen on <M>x</M>, and step 1 shows it
                outputs their <M>f</M>-images.
              </>
            ) : (
              <>
                对每个坐标施加 <M>f</M>。对比较器个数归纳，<M>N</M>(<M>f</M>(
                <M>x</M>)) = <M>f</M>(<M>N</M>(<M>x</M>
                ))：每个比较器看到的，恰是它在 <M>x</M> 上会看到的值的 <M>f</M>{" "}
                像，由第一步，它输出的也是相应的 <M>f</M> 像。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "A threshold turns any failure into a 0/1 failure."
              : "用阈值把任何失败变成 0/1 失败。"
          }
        >
          <p>
            {en ? (
              <>
                Suppose <M>N</M> fails on some <M>x</M>: the output <M>y</M> ={" "}
                <M>N</M>(<M>x</M>) has positions <M>i</M> &lt; <M>j</M> with{" "}
                <M>
                  y<sub>i</sub>
                </M>{" "}
                &gt;{" "}
                <M>
                  y<sub>j</sub>
                </M>
                . Let <M>f</M>(<M>t</M>) = 1 if <M>t</M> ≥{" "}
                <M>
                  y<sub>i</sub>
                </M>{" "}
                and 0 otherwise; <M>f</M> is non-decreasing. By step 2, <M>N</M>
                (<M>f</M>(<M>x</M>)) = <M>f</M>(<M>y</M>) has a 1 at <M>i</M>{" "}
                and a 0 at <M>j</M>, so the 0/1 input <M>f</M>(<M>x</M>) is not
                sorted either. Contrapositive: sorting all 0/1 inputs implies
                sorting all inputs. ∎
              </>
            ) : (
              <>
                设 <M>N</M> 在某个 <M>x</M> 上失败：输出 <M>y</M> = <M>N</M>(
                <M>x</M>) 中有位置 <M>i</M> &lt; <M>j</M> 使{" "}
                <M>
                  y<sub>i</sub>
                </M>{" "}
                &gt;{" "}
                <M>
                  y<sub>j</sub>
                </M>
                。令 <M>t</M> ≥{" "}
                <M>
                  y<sub>i</sub>
                </M>{" "}
                时 <M>f</M>(<M>t</M>) = 1，否则为 0；<M>f</M>{" "}
                单调不减。由第二步，<M>N</M>(<M>f</M>(<M>x</M>)) = <M>f</M>(
                <M>y</M>) 在 <M>i</M> 处为 1、在 <M>j</M> 处为 0，所以 0/1 输入{" "}
                <M>f</M>(<M>x</M>) 也没排好。取逆否命题：排好所有 0/1
                输入，就排好所有输入。∎
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "What was saved, and what removing lemmas can cost."
              : "省下了什么；去掉引理又要付出什么。"
          }
        >
          <p>
            {en ? (
              <>
                For <M>n</M> = 8 wires a direct check needs every ordering, 8! =
                40320 of them; the principle leaves 2<sup>8</sup> = 256. The
                saving came from one lemma (monotone maps commute with the
                network) that is cited in every case. Gentzen&apos;s theorem
                says such lemmas can always be inlined, and the Statman–Orevkov
                bound says inlining can cost a tower of exponentials. We omit
                both proofs; the lower bound builds formulas whose short proofs
                define rapidly growing numbers through a chain of lemmas, each
                used many times.
              </>
            ) : (
              <>
                对 <M>n</M> = 8 条线，直接检验要看所有排列，共 8! = 40320
                种；0-1 原理只剩 2<sup>8</sup> = 256
                种。省下的工作来自一条在每种情形里都被引用的引理（单调映射与网络可交换）。Gentzen
                定理说这样的引理总能被展开内联；Statman–Orevkov
                的下界说，展开可能付出指数塔的代价。两者的证明这里从略；下界的构造让短证明通过一串反复使用的引理定义增长极快的数。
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
            ? "Hilbert's 24th problem: is there a usable formal criterion for one proof being simpler than another? No accepted answer exists."
            : "Hilbert 第 24 问题：能否给出一个可用的形式判据，判断一份证明比另一份更简单？至今没有公认的答案。"}
        </li>
        <li>
          {en
            ? "Prove superpolynomial lower bounds on the size of Frege proofs (textbook propositional logic) for some family of tautologies."
            : "为某族重言式证明 Frege 系统（教科书式命题逻辑）证明长度的超多项式下界。"}
        </li>
        <li>
          {en
            ? "For machine-checked proofs, how should one measure whether a shorter script is structurally simpler rather than delegating work to automation?"
            : "对机器检验的证明，怎样衡量一份更短的脚本是真的结构更简单，而不只是把工作交给了自动化？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
