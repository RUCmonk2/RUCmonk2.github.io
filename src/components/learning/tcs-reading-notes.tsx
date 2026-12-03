import type { Localized } from "@/data/learning/types";

type Note = { heading: Localized; explanation: Localized };
const use = (
  zh: string,
  en: string,
  chinese: string,
  english: string,
): Note => ({
  heading: { zh, en },
  explanation: { zh: chinese, en: english },
});

const notes: Record<string, Note[]> = {
  "p-vs-np": [
    use(
      "给我一条路线，我能很快验完",
      "Checking a route",
      "旅行商判定问题问，有没有一条长度不超过 K 的闭合路线，恰好经过每座城一次。别人把城市的次序给你，你只需查每座城出现一次，并把相邻路段加起来。这里 K 是输入的一部分，路线是证书。",
      "For the decision version of TSP, a claimed tour is a certificate. Check the permutation and add its lengths to compare with the input bound K.",
    ),
    use(
      "用一次判定工具，逐步把答案找出来",
      "From a decision to a witness",
      "以 SAT 为例，先问公式是否有解。接着临时把第一个变量置 0。若仍有解，就保留 0，否则置 1。每步都有一个可延伸的赋值。对 n 个变量最多问 n+1 次便找到解，这叫自归约。",
      "For SAT, first test feasibility. Tentatively set the next variable to zero and keep that choice if any solution remains; otherwise set it to one. At most n+1 calls recover a certificate.",
    ),
    use(
      "这项技巧用到了什么",
      "What makes the trick work?",
      "约束“某变量必须取 0”加进来后，问题还长得像 SAT，判定工具可以原样使用。不可满足时，所有可能赋值真的被排除，所以能放心改选 1。想把技巧搬到别的问题，先找这两个条件。",
      "Fixing a variable leaves another SAT instance, and a negative answer rules out all extensions. Look for both properties before transferring the argument.",
    ),
  ],
  eth: [
    use(
      "指数里装的是变量数",
      "What is measured in the exponent?",
      "假如有 100 个变量和 1000 个子句，枚举对象仍是 2¹⁰⁰ 个赋值。ETH 对照的是这个变量规模。论文把 m、n 混写时，先问指数的长度从哪个量来。",
      "A formula with 100 variables and 1000 clauses still has 2¹⁰⁰ assignments. ETH measures growth in the variable count.",
    ),
    use(
      "给归约代一次数",
      "Substitute the reduction size",
      "假如规模 n 的 SAT 变成规模 N≤Cn 的问题，新算法只要 2^√N 时间，代进去是 2^O(√n)，与 ETH 冲突。如果只能保证 N≤Cn²，代入变成 2^O(n)，冲突消失。算法时间没变，归约的规模开销决定了结论。",
      "A 2^√N algorithm breaks ETH when the reduction has N=O(n). With N=O(n²), the same substitution gives only 2^O(n).",
    ),
  ],
  "two-sat": [
    use(
      "先把逻辑式画成两根箭头",
      "Turn each clause into two arrows",
      "子句 (x∨y) 表示一旦 x 为假，y 必须为真。也表示 y 一旦为假，x 必须为真。把每条蕴含画成有向边，再加上别的子句的箭头。一条路径就是多步可连起来的蕴含。",
      "A clause (x∨y) contributes ¬x→y and ¬y→x. A path is a chain of implications.",
    ),
    use(
      "为什么强连通分量给出充要条件",
      "Why strongly connected components suffice",
      "若 x 与 ¬x 同分量，任意给 x 赋值都会沿路径逼出矛盾。反过来，把分量缩成一个有向无环图，取一个拓扑序。对于每个变量，把位置更靠后的那一侧设为真。若存在真 u 指向假 v，则拓扑序中 u 不晚于 v，且由逆否边 ¬v→¬u，¬v 不晚于 ¬u。再合上 u 晚于 ¬u、¬v 晚于 v，出现环状严格不等式。",
      "Contract components into a DAG and choose a topological order. For each variable, make its later literal true. A true u implying a false v would, together with the contrapositive edge ¬v→¬u, create a chain of inequalities that loops back strictly.",
    ),
  ],
  "graph-streams": [
    use(
      "用一小片森林代替一长串边",
      "Represent an insertion stream by a forest",
      "读到边时，如果它把两个原本分开的分量相连，就保留它；否则丢弃。每个时刻，森林的分量和所有已读边的分量相同。举例：读 AB、BC、AC 时，可以丢掉 AC，因为 A 与 C 已经连通。",
      "Keep an edge exactly when it joins two components. After every prefix, the kept forest and the observed graph have the same components.",
    ),
    use(
      "在哪里失效",
      "Locate the point of failure",
      "接下来若收到删除 AB，原图还有 AC 和 BC，A、B、C 仍连通。森林只剩 BC，A 却孤立了。这个反例能精确说明旧证明哪句失效：一条边现在用不上，并不能保证删掉其他边以后也用不上。",
      "Deleting AB from the triangle leaves AC and BC, so the graph remains connected. The old forest held only AB and BC and now incorrectly separates A.",
    ),
  ],
  randomness: [
    use(
      "先数一条边的四种颜色",
      "Start with one edge",
      "掷硬币给两端涂色。四种赋值同概率，其中 01 和 10 跨割，所以这条边有一半概率被切。把每条边是否被切写成 0/1，再相加。就算两条边共用一个顶点，期望照样可以逐项相加。",
      "Two of four color assignments cut a fixed edge. Sum the edge indicators. Shared endpoints do not affect linearity of expectation.",
    ),
    use(
      "把平均值变成一串确定的选择",
      "Convert the average into decisions",
      "从左到右固定顶点。每次试把下一点涂成两种颜色，看其余点继续随机时的期望。两种期望的平均是原来的值，选较大的一边就能保住它。最后全部固定，期望退化成这个割的实际大小。",
      "Fix the next color by comparing the two conditional expectations. Their average is the current expectation, so keep the larger one. At the end the expectation is the realized cut size.",
    ),
  ],
  information: [
    use(
      "一棵树上走完一段电报",
      "Decode by walking a tree",
      "码字 0、10、11 分别代表 A、B、C。读 010110 时，遇到一个叶子就输出并回到根，依次得到 0｜10｜11｜0，也就是 A、B、C、A。前缀码要求每个完整码字都是叶子，所以无需插分隔符。",
      "Assign A, B, C the codewords 0, 10, 11. Decode 010110 by returning to the root after every leaf: 0 | 10 | 11 | 0.",
    ),
    use(
      "短码字会占掉多少空间",
      "How much room does a short code take?",
      "把所有码字补位到同一长度 L。长度为 ℓ 的码字覆盖 2^(L−ℓ) 个长度 L 的串。前缀条件保证这些集合互不重叠，所以 Σ2^−ℓ≤1。若要给一个符号更短的码，就得让另一些符号用更长的码。",
      "Extend every codeword to a common length L. A word of length ℓ occupies 2^(L−ℓ) extensions. The prefix property makes the occupied sets disjoint, giving Kraft’s inequality.",
    ),
  ],
};
export function TcsReadingNotes({ id, en }: { id: string; en: boolean }) {
  const parts = notes[id];
  if (!parts) return null;
  const locale = en ? "en" : "zh";
  return (
    <div className="tcs-long-lesson">
      {parts.map((part) => (
        <section key={part.heading.en}>
          <h4>{part.heading[locale]}</h4>
          <p>{part.explanation[locale]}</p>
        </section>
      ))}
    </div>
  );
}
