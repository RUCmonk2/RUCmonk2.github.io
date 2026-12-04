"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data, part A: the graph non-isomorphism protocol on 4 vertices ──
// A graph on {0,1,2,3} is a 6-bit mask over the pairs below.

const NV = 4;
const PAIRS: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
];
const pairBit = (a: number, b: number) =>
  PAIRS.findIndex(([u, v]) => (u === a && v === b) || (u === b && v === a));
const maskOf = (edges: [number, number][]) =>
  edges.reduce((m, [a, b]) => m | (1 << pairBit(a, b)), 0);
const permuteGraph = (mask: number, perm: number[]) => {
  let out = 0;
  PAIRS.forEach(([a, b], i) => {
    if ((mask >> i) & 1) out |= 1 << pairBit(perm[a], perm[b]);
  });
  return out;
};
function allPerms(n: number): number[][] {
  if (n === 0) return [[]];
  const rest = allPerms(n - 1);
  const out: number[][] = [];
  for (const p of rest)
    for (let i = 0; i <= p.length; i++)
      out.push([...p.slice(0, i), n - 1, ...p.slice(i)]);
  return out;
}
const PERMS = allPerms(NV);

/** Distribution of H = π(G) over a uniformly random permutation π. */
function distribution(mask: number) {
  const d = new Map<number, number>();
  for (const p of PERMS) {
    const h = permuteGraph(mask, p);
    d.set(h, (d.get(h) ?? 0) + 1 / PERMS.length);
  }
  return d;
}
const totalVariation = (P: Map<number, number>, Q: Map<number, number>) => {
  let s = 0;
  for (const k of new Set([...P.keys(), ...Q.keys()]))
    s += Math.abs((P.get(k) ?? 0) - (Q.get(k) ?? 0));
  return s / 2;
};

const PATH = maskOf([
  [0, 1],
  [1, 2],
  [2, 3],
]);
const STAR = maskOf([
  [0, 1],
  [0, 2],
  [0, 3],
]);
const PATH_RELABELLED = maskOf([
  [1, 3],
  [3, 0],
  [0, 2],
]);

const dPath = distribution(PATH);
const dStar = distribution(STAR);
const dPath2 = distribution(PATH_RELABELLED);
const gni = {
  orbitPath: dPath.size,
  orbitStar: dStar.size,
  // The best prover wins with probability 1/2 + (1/2)·TV(distribution given b=0, distribution given b=1).
  winNonIso: (1 + totalVariation(dPath, dStar)) / 2,
  winIso: (1 + totalVariation(dPath, dPath2)) / 2,
  orbitPath2: dPath2.size,
};

// ── Computed data, part B: a sum-check run over F₁₇ ──────────────────────

const P = 17;
const md = (x: number) => ((x % P) + P) % P;
const g = (x1: number, x2: number, x3: number) =>
  md(x1 * x1 * x2 + x2 * x3 + 2 * x3);
const NVARS = 3;
const DEG = 2; // degree of g in each variable

/** Sum of g over {0,1}ⁿ with the first |prefix| variables fixed to `prefix` and the next one to X. */
function roundValue(prefix: number[], X: number) {
  const fixed = [...prefix, X];
  const free = NVARS - fixed.length;
  let s = 0;
  for (let mask = 0; mask < 1 << free; mask++) {
    const args = [...fixed];
    for (let j = 0; j < free; j++) args.push((mask >> j) & 1);
    s += g(args[0], args[1], args[2]);
  }
  return md(s);
}
let claim = 0;
for (let m = 0; m < 1 << NVARS; m++)
  claim = md(claim + g(m & 1, (m >> 1) & 1, (m >> 2) & 1));
const TRUE_SUM = claim;
const CHALLENGES = [7, 3, 11];
const sumcheck: {
  vals: number[];
  claimIn: number;
  r: number;
  claimOut: number;
  ok: boolean;
}[] = [];
{
  const prefix: number[] = [];
  let c = TRUE_SUM;
  for (let i = 0; i < NVARS; i++) {
    const vals = [0, 1, 2].map((X) => roundValue(prefix, X));
    const r = CHALLENGES[i];
    const out = roundValue(prefix, r);
    sumcheck.push({
      vals,
      claimIn: c,
      r,
      claimOut: out,
      ok: md(vals[0] + vals[1]) === c,
    });
    prefix.push(r);
    c = out;
  }
}
const finalDirect = g(CHALLENGES[0], CHALLENGES[1], CHALLENGES[2]);
const finalClaim = sumcheck[NVARS - 1].claimOut;
const allChecks = sumcheck.every((s) => s.ok) && finalDirect === finalClaim;
const soundnessBound = (NVARS * DEG) / P;

// ── Figures ──────────────────────────────────────────────────────────────

function GniDiagram({ en }: { en: boolean }) {
  const t = (
    x: number,
    y: number,
    s: string,
    extra: {
      fill?: string;
      anchor?: "start" | "middle" | "end";
      size?: number;
    } = {},
  ) => (
    <text
      x={x}
      y={y}
      fontSize={extra.size ?? 14}
      textAnchor={extra.anchor ?? "start"}
      fill={extra.fill ?? "var(--r-text)"}
    >
      {s}
    </text>
  );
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
          ? "The graph non-isomorphism protocol and its two cases"
          : "图非同构协议及其两种情形"}
      </title>
      <rect
        x={30}
        y={20}
        width={130}
        height={56}
        rx={6}
        fill="none"
        stroke="var(--r-line)"
      />
      {t(95, 44, en ? "Verifier" : "验证者", { anchor: "middle" })}
      {t(95, 64, en ? "coins: b, π" : "硬币：b、π", {
        anchor: "middle",
        fill: "var(--r-muted)",
        size: 12,
      })}
      <rect
        x={360}
        y={20}
        width={130}
        height={56}
        rx={6}
        fill="none"
        stroke="var(--r-line)"
      />
      {t(425, 44, en ? "Prover" : "证明者", { anchor: "middle" })}
      {t(425, 64, en ? "unbounded power" : "算力不设限", {
        anchor: "middle",
        fill: "var(--r-muted)",
        size: 12,
      })}
      <line x1={160} y1={36} x2={358} y2={36} stroke="var(--r-text)" />
      <path d="M352,31 L360,36 L352,41" fill="none" stroke="var(--r-text)" />
      {t(260, 28, "H = π(G_b)", { anchor: "middle", size: 13 })}
      <line x1={358} y1={62} x2={162} y2={62} stroke="var(--r-text)" />
      <path d="M168,57 L160,62 L168,67" fill="none" stroke="var(--r-text)" />
      {t(
        260,
        80,
        en ? "answer b′; accept iff b′ = b" : "回答 b′；当且仅当 b′ = b 时接受",
        { anchor: "middle", size: 13 },
      )}

      <line x1={30} y1={106} x2={490} y2={106} stroke="var(--r-line)" />
      {t(30, 132, en ? "G₀ ≇ G₁  (path vs. star)" : "G₀ ≇ G₁（路径与星形）", {
        fill: "var(--r-gold)",
      })}
      {t(
        30,
        154,
        en
          ? `orbits: ${gni.orbitPath} labelled paths, ${gni.orbitStar} labelled stars; disjoint`
          : `轨道：${gni.orbitPath} 个带标号的路径，${gni.orbitStar} 个带标号的星形，互不相交`,
        { size: 13 },
      )}
      {t(
        30,
        174,
        en
          ? `H reveals b, so the prover wins with probability ${gni.winNonIso}`
          : `H 暴露了 b，证明者以概率 ${gni.winNonIso} 获胜`,
        { size: 13 },
      )}

      <line
        x1={30}
        y1={196}
        x2={490}
        y2={196}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      {t(
        30,
        222,
        en
          ? "G₀ ≅ G₁  (path vs. relabelled path)"
          : "G₀ ≅ G₁（路径与重新标号的路径）",
        { fill: "var(--r-gold)" },
      )}
      {t(
        30,
        244,
        en
          ? `both orbits are the same ${gni.orbitPath2} graphs; H is uniform on them whatever b is`
          : `两个轨道是同样的 ${gni.orbitPath2} 个图，无论 b 取何值，H 在其上均匀分布`,
        { size: 13 },
      )}
      {t(
        30,
        264,
        en
          ? `H carries no information about b: the prover wins with probability ${gni.winIso}`
          : `H 不含 b 的任何信息：证明者获胜的概率是 ${gni.winIso}`,
        { size: 13 },
      )}
    </svg>
  );
}

function SumcheckDiagram({ en }: { en: boolean }) {
  const rowY = (i: number) => 46 + i * 70;
  const names = ["H", "c₁", "c₂", "c₃"];
  const values = [TRUE_SUM, ...sumcheck.map((s) => s.claimOut)];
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
    >
      <title>
        {en
          ? "A sum-check run: the claim is reduced round by round"
          : "一次 sum-check：断言被逐轮化简"}
      </title>
      {names.map((nm, i) => (
        <g key={nm}>
          {i < NVARS && (
            <line
              x1={46}
              y1={rowY(i) + 16}
              x2={46}
              y2={rowY(i + 1) - 16}
              stroke="var(--r-line)"
            />
          )}
          <circle
            cx={46}
            cy={rowY(i)}
            r={16}
            fill="none"
            stroke={i === NVARS ? "var(--r-gold)" : "var(--r-text)"}
          />
          <text
            x={46}
            y={rowY(i) + 5}
            fontSize={14}
            fontStyle="italic"
            textAnchor="middle"
            fill="var(--r-text)"
          >
            {nm}
          </text>
          <text x={74} y={rowY(i) + 5} fontSize={14} fill="var(--r-gold)">
            {`= ${values[i]}`}
          </text>
        </g>
      ))}
      {sumcheck.map((s, i) => (
        <g key={i}>
          <text x={140} y={rowY(i) + 16} fontSize={13} fill="var(--r-text)">
            {en
              ? `round ${i + 1}: P sends g${"₁₂₃"[i]}, values at X = 0, 1, 2:  ${s.vals.join(", ")}`
              : `第 ${i + 1} 轮：P 发来 g${"₁₂₃"[i]}，X = 0, 1, 2 处的值：${s.vals.join(", ")}`}
          </text>
          <text x={140} y={rowY(i) + 34} fontSize={13} fill="var(--r-muted)">
            {en
              ? `V checks ${s.vals[0]} + ${s.vals[1]} ≡ ${s.claimIn} (mod ${P}), draws r${"₁₂₃"[i]} = ${s.r}`
              : `V 检验 ${s.vals[0]} + ${s.vals[1]} ≡ ${s.claimIn}（mod ${P}），抽取 r${"₁₂₃"[i]} = ${s.r}`}
          </text>
        </g>
      ))}
      <text x={140} y={rowY(NVARS) + 5} fontSize={13} fill="var(--r-text)">
        {en
          ? `V computes g(${CHALLENGES.join(", ")}) = ${finalDirect} itself: equals c₃ = ${finalClaim}`
          : `V 自己算出 g(${CHALLENGES.join(", ")}) = ${finalDirect}，与 c₃ = ${finalClaim} 相等`}
      </text>
      <text x={140} y={rowY(NVARS) + 28} fontSize={13} fill="var(--r-muted)">
        {en ? "accept" : "接受"}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 计算复杂性", "Classic problem · Complexity"],
  meta: [
    "约 35 分钟 · 前置：NP、PSPACE、有限域上的多项式、基本概率",
    "About 35 min · Needs: NP, PSPACE, polynomials over finite fields, basic probability",
  ],
  neighbours: [
    "pcp-theorem",
    "zero-knowledge",
    "sat-completeness",
    "p-vs-np",
    "derandomization",
  ],
  history: [
    [
      "1985",
      "Goldwasser、Micali、Rackoff 定义交互式证明系统；Babai 同年独立提出等价的 Arthur–Merlin 博弈（公开掷币）。",
      "Goldwasser, Micali and Rackoff define interactive proof systems; in the same year Babai independently introduces the related Arthur–Merlin games with public coins.",
    ],
    [
      "1986",
      "Goldwasser 与 Sipser 证明：验证者的硬币公开并不削弱交互式证明的能力。",
      "Goldwasser and Sipser show that making the verifier's coins public does not weaken interactive proofs.",
    ],
    [
      "1988",
      "Fortnow 与 Sipser 构造预言机，使 coNP 在相对化的世界里没有交互式证明，暗示需要新技术。",
      "Fortnow and Sipser build an oracle relative to which coNP has no interactive proofs, suggesting that new techniques are needed.",
    ],
    [
      "1990",
      "Lund、Fortnow、Karloff、Nisan 用算术化与 sum-check 证明 coNP ⊆ IP（#P ⊆ IP）。",
      "Lund, Fortnow, Karloff and Nisan prove coNP ⊆ IP (indeed #P ⊆ IP) by arithmetization and the sum-check protocol.",
    ],
    [
      "1990",
      "Shamir 在此基础上证明 IP = PSPACE。",
      "Building directly on this, Shamir proves IP = PSPACE.",
    ],
    [
      "2008",
      "Goldwasser、Kalai、Rothblum 把 sum-check 用于“委托计算”，给出证明者只需多项式时间的交互式证明。",
      "Goldwasser, Kalai and Rothblum use sum-check for delegating computation, giving interactive proofs with a polynomial-time prover.",
    ],
    [
      "2020",
      "Ji、Natarajan、Vidick、Wright、Yuen 宣布 MIP* = RE：纠缠的证明者能说服验证者相信可计算枚举集合中的命题。",
      "Ji, Natarajan, Vidick, Wright and Yuen announce MIP* = RE: entangled provers can convince a verifier of membership in any recursively enumerable language.",
    ],
  ],
  papers: [
    [
      "1989",
      "S. Goldwasser, S. Micali, C. Rackoff. The knowledge complexity of interactive proof systems. SIAM Journal on Computing 18(1).",
    ],
    [
      "1991",
      "O. Goldreich, S. Micali, A. Wigderson. Proofs that yield nothing but their validity, or all languages in NP have zero-knowledge proof systems. Journal of the ACM 38(3).",
    ],
    [
      "1992",
      "C. Lund, L. Fortnow, H. Karloff, N. Nisan. Algebraic methods for interactive proof systems. Journal of the ACM 39(4).",
    ],
    ["1992", "A. Shamir. IP = PSPACE. Journal of the ACM 39(4)."],
    [
      "2015",
      "S. Goldwasser, Y. T. Kalai, G. N. Rothblum. Delegating computation: interactive proofs for muggles. Journal of the ACM 62(4).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A verifier that can only read a written proof recognises exactly the
        statements in NP. If it may instead question a powerful prover and flip
        coins, which statements can it be convinced of?
      </>
    ) : (
      <>
        只能阅读书面证明的验证者，恰好能识别 NP
        中的命题。如果它可以盘问一位能力强大的证明者，并且能掷硬币，它还能被说服哪些命题？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "Questioning a prover who cannot be trusted"
            : "盘问一位不可信的证明者"}
        </h2>
        <p>
          {en ? (
            <>
              Your friend claims that two balls differ in colour. You are
              colour-blind and see no difference. Here is a test. Hold the balls
              behind your back, swap them or not according to a private coin
              flip, and show them again. If they really differ, your friend can
              say whether you swapped. If they are identical, your friend can
              only guess, and is right half the time. After 20 rounds a bluffer
              survives with probability 2<sup>−20</sup>.
            </>
          ) : (
            <>
              朋友声称两个球颜色不同，而你是色盲，看不出差别。你可以这样检验：把两个球拿到背后，按自己私下掷出的硬币决定交换与否，再亮出来。若它们真的颜色不同，朋友就能说出你有没有交换；若两球完全相同，朋友只能瞎猜，猜对的概率是一半。经过
              20 轮，虚张声势者蒙混过关的概率只有 2<sup>−20</sup>。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Two ingredients are doing the work. The <b>coins</b> make the
              questions unpredictable, so the prover cannot prepare answers in
              advance. The <b>back-and-forth</b> lets later questions depend on
              earlier answers. Take away the coins and the whole conversation
              can be written down as one certificate, which brings us back to
              NP. Compress the exchange to a constant number of rounds and the
              power stays low: such systems (the class AM) lie within the second
              level of the polynomial hierarchy.
            </>
          ) : (
            <>
              起作用的是两样东西。<b>硬币</b>
              使问题不可预测，证明者无法提前备好答案。<b>一来一往</b>
              使后面的问题可以依赖前面的回答。去掉硬币，整场对话就能写成一份证书，又回到
              NP。把交流压缩到常数轮，能力仍然有限：这样的系统（类
              AM）位于多项式层级的第二层之内。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The surprise is what polynomially many rounds buy. The statements
              certifiable by conversation form the class <b>IP</b>, and
              Shamir&apos;s theorem says that IP is exactly PSPACE: everything
              decidable with polynomial memory, such as who wins from a given
              position of Hex on an <M>n</M> × <M>n</M> board, can be proved to
              a polynomial-time sceptic by talking to it.
            </>
          ) : (
            <>
              令人惊讶的是多项式多轮对话能换来什么。能靠对话认证的命题构成类{" "}
              <b>IP</b>，而 Shamir 定理说 IP 恰好等于
              PSPACE：凡是多项式空间能判定的命题，例如 <M>n</M> × <M>n</M>{" "}
              棋盘上的 Hex
              棋从某个局面起谁会获胜，都能通过对话向一个多项式时间的怀疑者证明。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en ? "Two protocols you can run by hand" : "两个可以手工演算的协议"}
        </h2>
        <p>
          {en ? (
            <>
              <b>Graph non-isomorphism.</b> Given two graphs <M>G</M>₀, <M>G</M>
              ₁ on <M>n</M> vertices, the verifier picks a random bit <M>b</M>{" "}
              and a uniformly random relabelling <M>π</M> of the vertices, and
              sends <M>H</M> = <M>π</M>(<M>G</M>
              <sub>
                <M>b</M>
              </sub>
              ). The prover answers with a guess <M>b′</M>, and the verifier
              accepts iff <M>b′</M> = <M>b</M>.
            </>
          ) : (
            <>
              <b>图的非同构。</b>
              给定 <M>n</M> 个顶点上的两个图 <M>G</M>₀、<M>G</M>
              ₁，验证者随机取一个比特 <M>
                b
              </M>，再取顶点的一个均匀随机重新标号 <M>π</M>，发送 <M>H</M> ={" "}
              <M>π</M>(<M>G</M>
              <sub>
                <M>b</M>
              </sub>
              )。证明者回答一个猜测 <M>b′</M>，验证者当且仅当 <M>b′</M> ={" "}
              <M>b</M> 时接受。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Take four vertices, <M>G</M>₀ the path 0–1–2–3 and <M>G</M>₁ the
              star with centre 0. All 24 relabellings were enumerated by the
              program that draws Figure 1. The path has {gni.orbitPath} distinct
              labelled copies and the star {gni.orbitStar}; they are different
              graphs, so no copy of one is a copy of the other. Whatever{" "}
              <M>H</M> arrives, a prover can see which family it belongs to and
              always answers correctly: the verifier accepts with probability{" "}
              {gni.winNonIso}. Now replace <M>G</M>₁ by the same path with the
              labels permuted (the edges 1–3, 3–0, 0–2). Its labelled copies are
              the same {gni.orbitPath2} graphs, and <M>H</M> is uniform on them
              whichever <M>b</M> was drawn. Even a prover with unlimited power
              learns nothing about <M>b</M>, and wins with probability exactly{" "}
              {gni.winIso}. Repeating three times independently, the verifier
              accepts a false claim with probability at most 1/8.
            </>
          ) : (
            <>
              取四个顶点，<M>G</M>₀ 是路径 0–1–2–3，<M>G</M>₁ 是以 0
              为中心的星形。绘制图 1 的程序枚举了全部 24 种重新标号。路径共有{" "}
              {gni.orbitPath} 种不同的带标号形态，星形有 {gni.orbitStar}{" "}
              种；它们是不同的图，所以一个图的任何形态都不是另一个图的形态。无论收到哪个{" "}
              <M>H</M>，证明者都能看出它属于哪一族，并且总能答对：验证者以概率{" "}
              {gni.winNonIso} 接受。现在把 <M>G</M>₁
              换成标号被置换过的同一条路径（边 1–3、3–0、0–2）。它的带标号形态与{" "}
              <M>G</M>₀ 的是同样的 {gni.orbitPath2} 个图，无论抽到哪个 <M>b</M>
              ，<M>H</M> 都在其上均匀分布。哪怕证明者算力无限，也得不到关于{" "}
              <M>b</M> 的任何信息，只能以恰好 {gni.winIso}{" "}
              的概率获胜。独立重复三次，验证者接受虚假断言的概率至多为 1/8。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "The graph non-isomorphism protocol. The numbers in the two cases are computed by enumerating all 24 relabellings of a 4-vertex graph. The prover's best winning probability is 1/2 + (1/2)·TV, where TV is the total variation distance between the distributions of H given b = 0 and b = 1."
              : "图非同构协议。两种情形下的数字都由枚举 4 顶点图的全部 24 种重新标号算出。证明者的最大获胜概率是 1/2 + (1/2)·TV，其中 TV 是 b = 0 与 b = 1 时 H 的分布之间的全变差距离。"
          }
        >
          <GniDiagram en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              <b>Checking a big sum, one variable at a time.</b> The second
              protocol is the engine of the whole theory. Over the field F
              <sub>{P}</sub>, take <M>g</M>(<M>x</M>₁, <M>x</M>₂, <M>x</M>₃) ={" "}
              <M>x</M>₁²<M>x</M>₂ + <M>x</M>₂<M>x</M>₃ + 2<M>x</M>₃. The prover
              claims that the sum of <M>g</M> over the 8 points of &#123;0,
              1&#125;³ is <M>H</M> = {TRUE_SUM} (mod {P}); the verifier could
              compute it by 8 evaluations, but imagine 2<sup>100</sup> of them.
              In round <M>i</M> the prover sends a univariate polynomial{" "}
              <M>g</M>
              <sub>
                <M>i</M>
              </sub>
              (<M>X</M>) of degree at most {DEG}, claimed to equal <M>g</M> with
              the earlier variables set to the verifier&apos;s random values,{" "}
              <M>X</M> in the current slot, and the later variables summed over
              &#123;0, 1&#125;. The verifier checks that <M>g</M>
              <sub>
                <M>i</M>
              </sub>
              (0) + <M>g</M>
              <sub>
                <M>i</M>
              </sub>
              (1) equals the current claim, draws a random <M>r</M>
              <sub>
                <M>i</M>
              </sub>
              , and takes <M>g</M>
              <sub>
                <M>i</M>
              </sub>
              (<M>r</M>
              <sub>
                <M>i</M>
              </sub>
              ) as the new claim, one variable shorter. After 3 rounds a single
              evaluation of <M>g</M> remains, which the verifier does itself.
              With challenges {CHALLENGES.join(", ")} the honest run is in
              Figure 2; {allChecks ? "every check passes." : "a check fails."}
            </>
          ) : (
            <>
              <b>一次一个变量地检验一个巨大的和。</b>
              第二个协议是整套理论的发动机。在有限域 F<sub>{P}</sub> 上取{" "}
              <M>g</M>(<M>x</M>₁, <M>x</M>₂, <M>x</M>₃) = <M>x</M>₁²<M>x</M>₂ +{" "}
              <M>x</M>₂<M>x</M>₃ + 2<M>x</M>₃。证明者声称 <M>g</M> 在 &#123;0,
              1&#125;³ 的 8 个点上的和是 <M>H</M> = {TRUE_SUM}（模 {P}
              ）；验证者本可以求值 8 次自己算出来，但请想象有 2<sup>
                100
              </sup>{" "}
              项。第 <M>i</M> 轮，证明者发来一个次数至多为 {DEG} 的一元多项式{" "}
              <M>g</M>
              <sub>
                <M>i</M>
              </sub>
              (<M>X</M>)，它被声称等于：前面的变量取验证者的随机值，当前位置为{" "}
              <M>X</M>，后面的变量在 &#123;0, 1&#125; 上求和。验证者检查{" "}
              <M>g</M>
              <sub>
                <M>i</M>
              </sub>
              (0) + <M>g</M>
              <sub>
                <M>i</M>
              </sub>
              (1) 是否等于当前的断言，再抽取随机的 <M>r</M>
              <sub>
                <M>i</M>
              </sub>
              ，把 <M>g</M>
              <sub>
                <M>i</M>
              </sub>
              (<M>r</M>
              <sub>
                <M>i</M>
              </sub>
              ) 作为少一个变量的新断言。3 轮之后只剩下对 <M>g</M>{" "}
              的一次求值，由验证者亲自完成。挑战值取 {CHALLENGES.join(", ")}
              时，诚实运行的全过程见图 2；
              {allChecks ? "所有检验都通过。" : "有检验失败。"}
            </>
          )}
        </p>
        <Figure
          n={2}
          caption={
            en
              ? `Honest sum-check run over F${P}. A prover who started with a false claim must at some round send a polynomial different from the true one; two distinct polynomials of degree at most ${DEG} agree in at most ${DEG} points, so the random r lands on a disagreement with probability at least 1 − ${DEG}/${P}, and the lie then survives only until the final evaluation. In total a false claim is accepted with probability at most ${NVARS}·${DEG}/${P} ≈ ${(soundnessBound * 100).toFixed(0)}%, tiny once ${P} is replaced by a field of size 2^61.`
              : `域 F${P} 上诚实的 sum-check 运行。一开始就提出假断言的证明者，必须在某一轮发送不同于真实多项式的多项式；两个次数不超过 ${DEG} 的不同多项式至多在 ${DEG} 个点上取值相同，所以随机的 r 至少以 1 − ${DEG}/${P} 的概率落在两者不同的点上，谎言最多维持到最后一次求值。总计，假断言被接受的概率至多为 ${NVARS}·${DEG}/${P} ≈ ${(soundnessBound * 100).toFixed(0)}%；把 ${P} 换成 2^61 量级的域，这个概率就微乎其微。`
          }
        >
          <SumcheckDiagram en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Interactive proof systems and IP = PSPACE"
            : "交互式证明系统与 IP = PSPACE"}
        </h2>
        <p>
          {en ? (
            <>
              An <b>interactive proof system</b> for a language <M>L</M> is a
              pair (<M>V</M>, <M>P</M>): <M>V</M> is a probabilistic
              polynomial-time verifier, <M>P</M> is an arbitrary function (the
              prover has unbounded computing power), and on input <M>x</M> they
              exchange polynomially many messages of polynomial length, after
              which <M>V</M> accepts or rejects. The system must satisfy
            </>
          ) : (
            <>
              语言 <M>L</M> 的<b>交互式证明系统</b>是一对 (<M>V</M>, <M>P</M>)：
              <M>V</M> 是概率多项式时间的验证者，<M>P</M>{" "}
              是任意函数（证明者的计算能力不受限制）。对输入 <M>x</M>
              ，二者交换多项式多条、每条长度为多项式的消息，然后 <M>V</M>{" "}
              接受或拒绝。系统必须满足
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`x\in L\ \Rightarrow\ \Pr\big[(V\leftrightarrow P)(x)\ \text{accepts}\big]\ge \tfrac23,\qquad x\notin L\ \Rightarrow\ \forall P^{*}:\ \Pr\big[(V\leftrightarrow P^{*})(x)\ \text{accepts}\big]\le \tfrac13.`}
        />
        <p>
          {en ? (
            <>
              The class of languages with such a system is <b>IP</b>. The
              probabilities are over <M>V</M>&apos;s coins, which the prover
              never sees; the second condition quantifies over <i>every</i>{" "}
              cheating strategy <M>P*</M>. Repetition drives both error
              probabilities down exponentially. Immediately, NP ⊆ IP (the prover
              sends a witness) and BPP ⊆ IP. If <M>V</M> is deterministic, IP
              collapses to NP. Graph non-isomorphism, not known to be in NP, is
              in IP by the protocol above, and the Goldwasser–Sipser theorem
              lets one assume that the verifier&apos;s coins are public
              (Arthur–Merlin games) at the cost of two rounds.
            </>
          ) : (
            <>
              具有这种系统的语言构成的类记作 <b>IP</b>。概率针对 <M>V</M>{" "}
              的硬币，证明者始终看不到这些硬币；第二个条件对<i>任意</i>
              作弊策略 <M>P*</M>{" "}
              取遍。重复可以让两种错误概率都指数地减小。立刻可得 NP ⊆
              IP（证明者发送见证）以及 BPP ⊆ IP。若 <M>V</M> 是确定性的，IP
              就塌缩为 NP。图非同构目前不知是否属于 NP，由上面的协议它属于
              IP；Goldwasser–Sipser 定理说明，把验证者的硬币公开（即
              Arthur–Merlin 博弈），只需多付两轮的代价。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · IP = PSPACE (Lund–Fortnow–Karloff–Nisan, Shamir 1990)"
              : "定理 · IP = PSPACE（Lund–Fortnow–Karloff–Nisan，Shamir 1990）"
          }
        >
          <MathFormula value={String.raw`\mathsf{IP}=\mathsf{PSPACE}.`} />
          <p>
            {en
              ? "Every language decidable in polynomial space has an interactive proof with a polynomial-time verifier, and conversely every interactive proof can be simulated in polynomial space."
              : "多项式空间内可判定的每一个语言都有一个交互式证明，其验证者只用多项式时间；反过来，每个交互式证明都能在多项式空间内模拟。"}
          </p>
        </Box>
        <p>
          {en
            ? "The engine behind the harder inclusion is the protocol of Figure 2, stated in general."
            : "较难的那个包含关系背后的发动机，是图 2 中的协议，下面叙述它的一般形式。"}
        </p>
        <Box
          kind="lemma"
          title={
            en
              ? "Lemma · The sum-check protocol (Lund–Fortnow–Karloff–Nisan)"
              : "引理 · Sum-check 协议（Lund–Fortnow–Karloff–Nisan）"
          }
        >
          <p>
            {en ? (
              <>
                Let <M>g</M> be an <M>n</M>-variate polynomial over a finite
                field F, of degree at most <M>d</M> in each variable, which the
                verifier can evaluate at any point. For a claimed value <M>H</M>{" "}
                of
              </>
            ) : (
              <>
                设 <M>g</M> 是有限域 F 上的 <M>n</M>{" "}
                元多项式，每个变量的次数至多为 <M>d</M>
                ，验证者可以在任一点求它的值。对下面的和的声称值 <M>H</M>，
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\sum_{b_1\in\{0,1\}}\sum_{b_2\in\{0,1\}}\cdots\sum_{b_n\in\{0,1\}} g(b_1,\dots,b_n),`}
          />
          <p>
            {en
              ? "there is an n-round protocol in which the verifier runs in time polynomial in n and d (plus n·log|F| and one evaluation of g), an honest prover is always accepted, and if H is wrong every prover is accepted with probability at most"
              : "存在一个 n 轮协议，验证者的运行时间是 n 与 d 的多项式（再加上 n·log|F| 以及对 g 的一次求值），诚实的证明者总被接受，而若 H 不对，任何证明者被接受的概率至多为"}
          </p>
          <MathFormula value={String.raw`\frac{n\,d}{|\mathbb{F}|}.`} />
        </Box>
        <p>
          {en ? (
            <>
              Two further facts frame the result. Fortnow and Sipser (1988)
              showed that there is an oracle <M>A</M> with coNP<sup>A</sup> ⊄ IP
              <sup>A</sup>, so any proof of coNP ⊆ IP must not relativize;
              arithmetization works because it looks <i>inside</i> a formula
              instead of treating it as an oracle. And the same technique, with
              provers that are split and kept apart, gives MIP = NEXP, which is
              where the PCP theorem started.
            </>
          ) : (
            <>
              还有两个事实给这个结果定位。Fortnow 与
              Sipser（1988）证明存在预言机 <M>A</M> 使 coNP<sup>A</sup> ⊄ IP
              <sup>A</sup>，所以对 coNP ⊆ IP
              的任何证明都不能相对化；算术化之所以奏效，是因为它深入公式
              <i>内部</i>
              ，而不是把公式当作预言机。同一技术用于彼此隔离的多个证明者，则给出
              MIP = NEXP，PCP 定理正是由此起步。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Arithmetization: from formulas to polynomials"
            : "算术化：从公式到多项式"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "The easy inclusion: IP ⊆ PSPACE."
              : "容易的方向：IP ⊆ PSPACE。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Fix <M>x</M> and a verifier <M>V</M>. Consider the tree of
                partial transcripts: verifier nodes branch over the possible
                next messages computed from the coins, prover nodes branch over
                all possible replies. All lengths are polynomial, so the depth
                is polynomial. Define the value of a leaf as 1 if <M>V</M>{" "}
                accepts and 0 otherwise, the value of a verifier node as the
                average over its coin-dependent children, and the value of a
                prover node as the <i>maximum</i> over its children (the best
                possible prover). A depth-first search evaluates this using
                polynomial space, since it only stores the current path and one
                running sum per level; time is exponential, which is allowed. By
                completeness the root value is at least 2/3 if <M>x</M> ∈{" "}
                <M>L</M>, and by soundness at most 1/3 otherwise.
              </>
            ) : (
              <>
                固定 <M>x</M> 与验证者 <M>V</M>
                。考虑部分对话记录构成的树：验证者节点按由硬币算出的各种下一条消息分叉，证明者节点按所有可能的回复分叉。各段长度都是多项式，所以深度也是多项式。叶子的值在{" "}
                <M>V</M> 接受时取 1，否则取
                0；验证者节点的值取其（由硬币决定的）各子节点的平均；证明者节点的值取各子节点的
                <i>最大值</i>
                （即最优的证明者）。深度优先搜索只需存储当前路径和每层一个累加值，因此用多项式空间就能算出根的值；时间是指数的，但这是允许的。由完备性，若{" "}
                <M>x</M> ∈ <M>L</M> 则根的值不小于
                2/3；由可靠性，否则根的值不大于 1/3。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Sum-check: soundness by induction on the number of variables."
              : "Sum-check：对变量个数归纳，证明可靠性。"
          }
        >
          <p>
            {en ? (
              <>
                Completeness is clear. For soundness, call a claim <M>H</M>{" "}
                about <M>g</M> false if it differs from the true sum. If{" "}
                <M>n</M> = 0 the verifier evaluates <M>g</M> and rejects with
                probability 1. For <M>n</M> ≥ 1, let <M>g</M>
                <sub>1</sub>
                <sup>*</sup> be the true round polynomial. If the prover sends{" "}
                <M>g</M>
                <sub>1</sub> = <M>g</M>
                <sub>1</sub>
                <sup>*</sup>, then <M>g</M>
                <sub>1</sub>(0) + <M>g</M>
                <sub>1</sub>(1) is the true sum, which differs from <M>H</M>, so
                the check fails. Otherwise <M>g</M>
                <sub>1</sub> and <M>g</M>
                <sub>1</sub>
                <sup>*</sup> are distinct polynomials of degree at most <M>d</M>{" "}
                and agree on at most <M>d</M> points, so with probability at
                least 1 − <M>d</M>/|F| the challenge <M>r</M>
                <sub>1</sub> has <M>g</M>
                <sub>1</sub>(<M>r</M>
                <sub>1</sub>) ≠ <M>g</M>
                <sub>1</sub>
                <sup>*</sup>(<M>r</M>
                <sub>1</sub>). Then the new claim about the (<M>n</M> −
                1)-variate polynomial <M>g</M>(<M>r</M>
                <sub>1</sub>, ·) is false, and by induction it is accepted with
                probability at most (<M>n</M> − 1)<M>d</M>/|F|. A union bound
                gives <M>n</M>
                <M>d</M>/|F|. The honest prover has to sum over exponentially
                many points, so the protocol is useful only because the prover
                is unbounded.
              </>
            ) : (
              <>
                完备性是显然的。为证明可靠性，称关于 <M>g</M> 的声称值 <M>H</M>{" "}
                为假，如果它不同于真实的和。若 <M>n</M> = 0，验证者直接对{" "}
                <M>g</M> 求值，以概率 1 拒绝。对 <M>n</M> ≥ 1，设 <M>g</M>
                <sub>1</sub>
                <sup>*</sup> 为真实的第一轮多项式。若证明者发送 <M>g</M>
                <sub>1</sub> = <M>g</M>
                <sub>1</sub>
                <sup>*</sup>，则 <M>g</M>
                <sub>1</sub>(0) + <M>g</M>
                <sub>1</sub>(1) 是真实的和，与 <M>H</M> 不同，检验不通过。否则{" "}
                <M>g</M>
                <sub>1</sub> 与 <M>g</M>
                <sub>1</sub>
                <sup>*</sup> 是次数不超过 <M>d</M> 的两个不同多项式，至多在{" "}
                <M>d</M> 个点上相等，所以挑战 <M>r</M>
                <sub>1</sub> 以至少 1 − <M>d</M>/|F| 的概率使 <M>g</M>
                <sub>1</sub>(<M>r</M>
                <sub>1</sub>) ≠ <M>g</M>
                <sub>1</sub>
                <sup>*</sup>(<M>r</M>
                <sub>1</sub>)。此时关于 (<M>n</M> − 1) 元多项式 <M>g</M>(
                <M>r</M>
                <sub>1</sub>, ·) 的新断言为假，由归纳假设，它被接受的概率至多为
                (<M>n</M> − 1)<M>d</M>/|F|。取并集界即得 <M>n</M>
                <M>d</M>
                /|F|。诚实的证明者需要对指数多个点求和，所以这个协议之所以有用，只是因为证明者不受限制。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Arithmetize a formula; counting solutions is in IP."
              : "把公式算术化：计数解的个数属于 IP。"
          }
        >
          <p>
            {en ? (
              <>
                Replace Boolean operations by arithmetic that agrees with them
                on &#123;0, 1&#125;:
              </>
            ) : (
              <>把布尔运算换成在 &#123;0, 1&#125; 上与之一致的算术运算：</>
            )}
          </p>
          <MathFormula
            value={String.raw`x\wedge y\ \mapsto\ xy,\qquad \neg x\ \mapsto\ 1-x,\qquad x\vee y\ \mapsto\ 1-(1-x)(1-y).`}
          />
          <p>
            {en ? (
              <>
                For a 3-CNF <M>φ</M> with <M>m</M> clauses, each clause <M>C</M>
                <sub>j</sub> becomes 1 − ∏(1 − <M>l̃</M>) over its literals
                (where <M>l̃</M> is <M>x</M>
                <sub>i</sub> or 1 − <M>x</M>
                <sub>i</sub>), and
              </>
            ) : (
              <>
                对有 <M>m</M> 个子句的 3-CNF <M>φ</M>，每个子句 <M>C</M>
                <sub>j</sub> 变成对其文字取积 1 − ∏(1 − <M>l̃</M>)（<M>l̃</M> 是{" "}
                <M>x</M>
                <sub>i</sub> 或 1 − <M>x</M>
                <sub>i</sub>），而
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\tilde\varphi(x_1,\dots,x_n)=\prod_{j=1}^{m}\Big(1-\prod_{\ell\in C_j}\big(1-\tilde\ell\big)\Big),\qquad \#\mathrm{SAT}(\varphi)=\sum_{b\in\{0,1\}^n}\tilde\varphi(b).`}
          />
          <p>
            {en ? (
              <>
                The polynomial <M>φ̃</M> has degree at most <M>m</M> in each
                variable and is evaluated in polynomial time. Work over F
                <sub>p</sub> with a prime <M>p</M> &gt; 2
                <sup>
                  <M>n</M>
                </sup>
                , so that the sum, at most 2
                <sup>
                  <M>n</M>
                </sup>
                , does not wrap around. The prover claims a count <M>K</M>; the
                sum-check protocol checks it with error at most <M>nm</M>/
                <M>p</M>. Taking <M>K</M> = 0 shows that unsatisfiability has an
                interactive proof, so coNP ⊆ IP, even though no short
                certificate of unsatisfiability is known.
              </>
            ) : (
              <>
                多项式 <M>φ̃</M> 的每个变量的次数至多为 <M>m</M>
                ，并且可在多项式时间内求值。在 F<sub>
                  p
                </sub> 上工作，其中素数 <M>p</M> &gt; 2
                <sup>
                  <M>n</M>
                </sup>
                ，使得至多为 2
                <sup>
                  <M>n</M>
                </sup>{" "}
                的和不发生回绕。证明者声称解的个数为 <M>K</M>，sum-check
                协议以不超过 <M>nm</M>/<M>p</M> 的错误率检验它。取 <M>K</M> = 0
                就说明“不可满足”有交互式证明，即 coNP ⊆
                IP，尽管并没有已知的简短的不可满足证书。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Quantifiers: keep the degree under control."
              : "量词：把次数控制住。"
          }
        >
          <p>
            {en ? (
              <>
                A true quantified Boolean formula Ψ = ∀<M>x</M>₁ ∃<M>x</M>₂ ⋯{" "}
                <M>φ</M> is arithmetized by turning ∃ into a sum Σ and ∀ into a
                product Π:
              </>
            ) : (
              <>
                全称量词、存在量词交替的真量化布尔公式 Ψ = ∀<M>x</M>₁ ∃<M>x</M>₂
                ⋯ <M>φ</M> 的算术化，是把 ∃ 换成求和 Σ、把 ∀ 换成求积 Π：
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`\Psi\ \text{is true}\iff \prod_{x_1\in\{0,1\}}\ \sum_{x_2\in\{0,1\}}\ \cdots\ \tilde\varphi(x_1,\dots,x_n)\ \neq 0.`}
          />
          <p>
            {en ? (
              <>
                The value is a non-negative integer, nonzero exactly when Ψ is
                true. Applying sum-check to the nested expression is not enough,
                because every Π squares the degree of the other variables, so
                the degree can become exponential. Shamir&apos;s remedy is the{" "}
                <b>linearization</b> operator, inserted after each quantifier
                for all variables:
              </>
            ) : (
              <>
                这个值是非负整数，当且仅当 Ψ 为真时非零。但对嵌套的表达式直接用
                sum-check 还不够，因为每个 Π
                都会把其余变量的次数平方，次数可能指数增长。Shamir 的补救办法是
                <b>线性化</b>算子，在每个量词之后对所有变量施加：
              </>
            )}
          </p>
          <MathFormula
            value={String.raw`(L_x P)(\dots,x,\dots)\ =\ (1-x)\,P(\dots,0,\dots)+x\,P(\dots,1,\dots).`}
          />
          <p>
            {en ? (
              <>
                <M>L</M>
                <sub>x</sub>
                <M>P</M> agrees with <M>P</M> on Boolean inputs but has degree 1
                in <M>x</M>. With these operators every intermediate polynomial
                has degree at most max(2, deg <M>φ̃</M>) = poly(<M>n</M>) in each
                variable. The protocol peels off the operators from the outside
                in. A claim of the form &ldquo;(<M>O</M>
                <sub>x</sub>
                <M>P</M>)(<M>a</M>) = <M>v</M>&rdquo; for an operator <M>O</M> ∈
                &#123;Σ, Π, <M>L</M>&#125; is reduced as in sum-check: the
                prover sends the univariate polynomial <M>s</M>(<M>X</M>) ={" "}
                <M>P</M>(<M>a</M> with <M>x</M> := <M>X</M>
                ); the verifier checks <M>s</M>(0) + <M>s</M>(1) = <M>v</M> for
                Σ, <M>s</M>(0)·<M>s</M>(1) = <M>v</M> for Π, and (1 − <M>a</M>
                <sub>x</sub>)<M>s</M>(0) + <M>a</M>
                <sub>x</sub>
                <M>s</M>(1) = <M>v</M> for <M>L</M>; then it picks a random{" "}
                <M>r</M> and continues with the claim &ldquo;<M>P</M>(<M>a</M>{" "}
                with <M>x</M> := <M>r</M>) = <M>s</M>(<M>r</M>)&rdquo; for the
                expression with one operator fewer. After <M>O</M>(<M>n</M>²)
                rounds the verifier is left with a claim about <M>φ̃</M> at a
                single point, which it evaluates itself. Each round errs with
                probability at most deg/|F|, so the total error is <M>O</M>(
                <M>n</M>² deg/|F|).
              </>
            ) : (
              <>
                <M>L</M>
                <sub>x</sub>
                <M>P</M> 在布尔输入上与 <M>P</M> 一致，但对 <M>x</M> 的次数为
                1。有了这些算子，每个中间多项式在每个变量上的次数都不超过 max(2,
                deg <M>φ̃</M>) = poly(<M>n</M>)。协议从外向内逐个剥掉算子。形如“(
                <M>O</M>
                <sub>x</sub>
                <M>P</M>)(<M>a</M>) = <M>v</M>”的断言（<M>O</M> ∈ &#123;Σ, Π,{" "}
                <M>L</M>
                &#125;）按 sum-check 的办法化简：证明者发送一元多项式 <M>s</M>(
                <M>X</M>) = <M>P</M>(<M>a</M> 中把 <M>x</M> 换成 <M>X</M>)；对
                Σ，验证者检查 <M>s</M>(0) + <M>s</M>(1) = <M>v</M>，对 Π 检查{" "}
                <M>s</M>(0)·<M>s</M>(1) = <M>v</M>，对 <M>L</M> 检查 (1 −{" "}
                <M>a</M>
                <sub>x</sub>)<M>s</M>(0) + <M>a</M>
                <sub>x</sub>
                <M>s</M>(1) = <M>v</M>；然后选取随机的 <M>r</M>
                ，对少一个算子的表达式继续检验“
                <M>P</M>(<M>a</M> 中把 <M>x</M> 换成 <M>r</M>) = <M>s</M>(
                <M>r</M>)”。经过 <M>O</M>(<M>n</M>²) 轮，验证者只剩下 <M>φ̃</M>{" "}
                在单个点上的断言，由它自己求值。每轮出错的概率至多为{" "}
                deg/|F|，总错误率是 <M>O</M>(<M>n</M>² deg/|F|)。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "5" : "五"}
          idea={
            en
              ? "Choosing the field, and why TQBF suffices."
              : "域的选取，以及为什么 TQBF 就够了。"
          }
        >
          <p>
            {en ? (
              <>
                The value of the arithmetized Ψ can be as large as 2
                <sup>
                  2
                  <sup>
                    <M>n</M>
                  </sup>
                </sup>
                , so it cannot be computed exactly. Instead the prover names a
                prime <M>p</M> between 2
                <sup>
                  <M>n</M>
                </sup>{" "}
                and 2
                <sup>
                  2<M>n</M>
                </sup>{" "}
                that does not divide the value; the verifier checks that{" "}
                <M>p</M> is prime and works modulo <M>p</M>. If Ψ is false the
                value is 0, which is 0 modulo every <M>p</M>, so soundness is
                unaffected. If Ψ is true the value has fewer than 2
                <sup>
                  <M>n</M>
                </sup>{" "}
                prime factors above 2
                <sup>
                  <M>n</M>
                </sup>
                , while that interval contains far more primes (for large{" "}
                <M>n</M>), so a good <M>p</M> exists. Since |F| ≥ 2
                <sup>
                  <M>n</M>
                </sup>
                , the error <M>O</M>(<M>n</M>² deg/|F|) is exponentially small.
              </>
            ) : (
              <>
                算术化后的 Ψ 的值可以大到 2
                <sup>
                  2
                  <sup>
                    <M>n</M>
                  </sup>
                </sup>
                ，无法精确地算出来。于是由证明者指出一个介于 2
                <sup>
                  <M>n</M>
                </sup>{" "}
                与 2
                <sup>
                  2<M>n</M>
                </sup>{" "}
                之间、且不整除该值的素数 <M>p</M>；验证者检查 <M>p</M>{" "}
                确为素数，然后在模 <M>p</M> 下工作。若 Ψ 为假，值为 0，模任何{" "}
                <M>p</M> 也是 0，所以可靠性不受影响。若 Ψ 为真，值在 2
                <sup>
                  <M>n</M>
                </sup>{" "}
                以上的素因子少于 2
                <sup>
                  <M>n</M>
                </sup>{" "}
                个，而这个区间内的素数（<M>n</M> 足够大时）远多于此，所以好的{" "}
                <M>p</M> 存在。由于 |F| ≥ 2
                <sup>
                  <M>n</M>
                </sup>
                ，错误率 <M>O</M>(<M>n</M>² deg/|F|) 是指数小的。
              </>
            )}
          </p>
          <p>
            {en
              ? "Since TQBF is PSPACE-complete, every language in PSPACE reduces to it, and the protocol above puts TQBF in IP. Together with step 1 this proves IP = PSPACE. The honest prover has to evaluate exponentially large sums, which fits in polynomial space but not in polynomial time."
              : "TQBF 是 PSPACE 完全的，PSPACE 中的每个语言都归约到它，而上面的协议把 TQBF 放进了 IP。结合第一步，就证明了 IP = PSPACE。诚实的证明者需要计算指数大的和，这在多项式空间内可行，在多项式时间内则不然。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "Is coNP contained in AM, that is, does unsatisfiability have a constant-round interactive proof? If so the polynomial hierarchy collapses to its second level (Boppana–Håstad–Zachos 1987), so it is believed false, but no unconditional proof is known."
            : "coNP 是否包含于 AM，也就是说，“不可满足”是否有常数轮的交互式证明？若是，则多项式层级塌缩到第二层（Boppana–Håstad–Zachos 1987），所以人们相信答案是否定的，但没有无条件的证明。"}
        </li>
        <li>
          {en
            ? "Doubly-efficient interactive proofs. Goldwasser, Kalai and Rothblum (2008) gave protocols with a polynomial-time prover and a much faster verifier for computations of small circuit depth, and Reingold, Rothblum and Rothblum (2016) for bounded-space computations. Whether every polynomial-time computation admits such a proof with a near-linear-time verifier is open."
            : "双重高效的交互式证明。Goldwasser、Kalai 与 Rothblum（2008）为电路深度较小的计算给出了证明者只需多项式时间、验证者快得多的协议，Reingold、Rothblum 与 Rothblum（2016）则针对有界空间的计算。是否每个多项式时间的计算都有这样的证明，并且验证者只需近线性时间，仍是开放问题。"}
        </li>
        <li>
          {en
            ? "Graph isomorphism. The protocol above puts graph non-isomorphism in AM, and the complement problem in NP; the problem is therefore not NP-complete unless the polynomial hierarchy collapses. Babai (2016) gave a quasi-polynomial algorithm, but whether graph isomorphism is in P is still open."
            : "图同构。上面的协议把图非同构放进了 AM，而图同构本身属于 NP；因此，除非多项式层级塌缩，图同构不是 NP 完全的。Babai（2016）给出了拟多项式时间算法，但图同构是否属于 P 仍未解决。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
