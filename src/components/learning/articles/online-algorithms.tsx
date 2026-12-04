"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data for the worked examples ───────────────────────────────

/** Ski rental: buying costs B, renting costs 1 per day, the season length N is unknown. */
const B = 10;
const MAX_T = 19;

/** Rent for t days, buy on day t + 1. Worst-case ratio over all season lengths N. */
function worstRatio(t: number) {
  let worst = 0;
  for (let n = 1; n <= 6 * B; n++) {
    const alg = n <= t ? n : t + B;
    worst = Math.max(worst, alg / Math.min(n, B));
  }
  return worst;
}
const ratios = Array.from({ length: MAX_T + 1 }, (_, t) => worstRatio(t));
const bestT = ratios.indexOf(Math.min(...ratios));

/** Randomized rule: buy on day i with probability proportional to ((B-1)/B)^(B-i). */
const q = (B - 1) / B;
const buyProb = (() => {
  const w = Array.from({ length: B }, (_, j) => q ** (B - 1 - j));
  const s = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / s);
})();
const randomizedRatio = (() => {
  let worst = 0;
  for (let n = 1; n <= 6 * B; n++) {
    let cost = 0;
    for (let i = 1; i <= B; i++)
      cost += buyProb[i - 1] * (n >= i ? i - 1 + B : n);
    worst = Math.max(worst, cost / Math.min(n, B));
  }
  return worst;
})();

/** Paging: LRU versus the offline optimum (Belady) on a cyclic request sequence. */
const K = 3;
const SEQ = Array.from({ length: 24 }, (_, i) => (i % (K + 1)) + 1);

function lruFaults(seq: number[], k: number) {
  const cache: number[] = []; // most recently used last
  let faults = 0;
  for (const p of seq) {
    const at = cache.indexOf(p);
    if (at >= 0) cache.splice(at, 1);
    else {
      faults++;
      if (cache.length === k) cache.shift();
    }
    cache.push(p);
  }
  return faults;
}

function optFaults(seq: number[], k: number) {
  const cache = new Set<number>();
  let faults = 0;
  seq.forEach((p, i) => {
    if (cache.has(p)) return;
    faults++;
    if (cache.size === k) {
      let victim = -1;
      let far = -1;
      for (const c of cache) {
        let next = seq.indexOf(c, i + 1);
        if (next < 0) next = Infinity;
        if (next > far) {
          far = next;
          victim = c;
        }
      }
      cache.delete(victim);
    }
    cache.add(p);
  });
  return faults;
}
const lru = lruFaults(SEQ, K);
const opt = optFaults(SEQ, K);

// Plot geometry for the ski-rental bar chart.
const X0 = 60,
  X1 = 510,
  Y0 = 250,
  Y1 = 40,
  YMAX = 10;
const slot = (X1 - X0) / (MAX_T + 1);
const py = (v: number) => Y0 - ((Y0 - Y1) * v) / YMAX;

function SkiBars({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 540 310"
      role="img"
      fontFamily="var(--c-serif)"
      style={{
        width: "100%",
        maxWidth: 540,
        display: "block",
        margin: "0 auto",
      }}
    >
      <title>
        {en
          ? "Worst-case ratio of the rule: rent t days, then buy"
          : "“先租 t 天再买”这条规则的最坏比值"}
      </title>
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--r-line)" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 8} stroke="var(--r-line)" />
      {[0, 2, 4, 6, 8, 10].map((v) => (
        <text
          key={v}
          x={X0 - 10}
          y={py(v) + 5}
          fontSize={13}
          textAnchor="end"
          fill="var(--r-muted)"
        >
          {v}
        </text>
      ))}
      {[0, 5, 10, 15, 19].map((t) => (
        <text
          key={t}
          x={X0 + slot * (t + 0.5)}
          y={Y0 + 20}
          fontSize={13}
          textAnchor="middle"
          fill="var(--r-muted)"
        >
          {t}
        </text>
      ))}
      <text
        x={(X0 + X1) / 2}
        y={Y0 + 42}
        fontSize={14}
        textAnchor="middle"
        fontStyle="italic"
        fill="var(--r-text)"
      >
        {en ? "days rented before buying, t" : "买入前先租的天数 t"}
      </text>
      <text x={X0 + 8} y={Y1 - 14} fontSize={14} fill="var(--r-text)">
        {en ? "worst-case cost ratio" : "最坏情形的代价比"}
      </text>
      {ratios.map((r, t) => (
        <rect
          key={t}
          x={X0 + slot * t + slot * 0.15}
          y={py(r)}
          width={slot * 0.7}
          height={Y0 - py(r)}
          fill={t === bestT ? "var(--r-gold)" : "var(--r-text)"}
          fillOpacity={t === bestT ? 1 : 0.35}
        />
      ))}
      <line
        x1={X0}
        y1={py(randomizedRatio)}
        x2={X1}
        y2={py(randomizedRatio)}
        stroke="var(--r-gold)"
        strokeDasharray="4 4"
      />
      <text
        x={X1}
        y={py(randomizedRatio) - 6}
        fontSize={13}
        textAnchor="end"
        fill="var(--r-gold)"
      >
        {en
          ? `randomized: ${randomizedRatio.toFixed(3)}`
          : `随机化：${randomizedRatio.toFixed(3)}`}
      </text>
      <text
        x={X0 + slot * (bestT + 0.5) + 12}
        y={py(ratios[bestT]) - 28}
        fontSize={13}
        fill="var(--r-gold)"
      >
        {`t = ${bestT}: ${ratios[bestT].toFixed(2)}`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 在线算法", "Classic problem · Online algorithms"],
  meta: [
    "约 25 分钟 · 前置：期望、调和数、基本的摊还思想",
    "About 25 min · Needs: expectation, harmonic numbers, a little amortized thinking",
  ],
  neighbours: [
    "greedy-method",
    "algorithms",
    "randomness",
    "linear-programming",
  ],
  history: [
    [
      "1966",
      "Belady 指出缓存替换的离线最优策略：淘汰未来最晚才被用到的页。",
      "Belady shows the offline-optimal replacement rule for caches: evict the page whose next use is furthest in the future.",
    ],
    [
      "1985",
      "Sleator 与 Tarjan 证明 LRU 是 k-竞争的，并系统地用“与离线最优比较”来分析在线算法。",
      "Sleator and Tarjan prove LRU is k-competitive and analyse online algorithms systematically by comparison with the offline optimum.",
    ],
    [
      "1990",
      "Manasse、McGeoch 与 Sleator 提出 k-服务器问题，并猜想竞争比为 k。",
      "Manasse, McGeoch and Sleator introduce the k-server problem and conjecture a competitive ratio of k.",
    ],
    [
      "1990",
      "Karp、Vazirani 与 Vazirani 给出在线二部图匹配的 (1 − 1/e)-竞争随机算法并证明其最优。",
      "Karp, Vazirani and Vazirani give a randomized (1 − 1/e)-competitive algorithm for online bipartite matching and show it is optimal.",
    ],
    [
      "1991",
      "Fiat 等人给出随机化标记算法的 2H_k 上界与 H_k 下界；McGeoch 与 Sleator 随后给出达到 H_k 的算法。",
      "Fiat and coauthors give the 2H_k bound for randomized marking and an H_k lower bound; McGeoch and Sleator then give an algorithm achieving H_k.",
    ],
    [
      "1995",
      "Koutsoupias 与 Papadimitriou 证明工作函数算法对 k-服务器问题是 (2k − 1)-竞争的。",
      "Koutsoupias and Papadimitriou prove the work-function algorithm is (2k − 1)-competitive for k-server.",
    ],
    [
      "2023",
      "Bubeck、Coester 与 Rabani 证明随机化 k-服务器猜想不成立：存在度量空间需要约 log² k 的竞争比。",
      "Bubeck, Coester and Rabani disprove the randomized k-server conjecture: some metric spaces force a ratio of about log² k.",
    ],
  ],
  papers: [
    [
      "1985",
      "D. D. Sleator, R. E. Tarjan. Amortized efficiency of list update and paging rules. Communications of the ACM 28(2).",
    ],
    [
      "1990",
      "M. S. Manasse, L. A. McGeoch, D. D. Sleator. Competitive algorithms for server problems. Journal of Algorithms 11(2).",
    ],
    [
      "1991",
      "A. Fiat, R. M. Karp, M. Luby, L. A. McGeoch, D. D. Sleator, N. E. Young. Competitive paging algorithms. Journal of Algorithms 12(4).",
    ],
    [
      "1994",
      "A. R. Karlin, M. S. Manasse, L. A. McGeoch, S. Owicki. Competitive randomized algorithms for nonuniform problems. Algorithmica 11(6).",
    ],
    [
      "1998",
      "A. Borodin, R. El-Yaniv. Online Computation and Competitive Analysis. Cambridge University Press, 1998.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        An algorithm must commit to decisions as its input trickles in, never
        seeing what comes next. How much worse than an all-knowing rival must it
        be, and which decisions are the right ones?
      </>
    ) : (
      <>
        输入一点一点地到来，算法必须当场做决定，永远看不到后面的内容。和一个全知的对手相比，它最少要差多少？哪些决策才是正确的？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "Renting skis without a weather forecast"
            : "没有天气预报的租雪具"}
        </h2>
        <p>
          {en ? (
            <>
              You are on a ski trip of unknown length. Renting skis costs 1 per
              day, buying them costs <M>B</M>. If you knew the trip lasted{" "}
              <M>N</M> days you would simply pay min(<M>N</M>, <M>B</M>). But
              the trip may end tomorrow, or you may love it and stay all winter.
              Buy at once, and a one-day trip wastes <M>B</M> − 1. Never buy,
              and a long trip costs without bound.
            </>
          ) : (
            <>
              你去滑雪，但不知道会待几天。租雪具每天 1，买一副要 <M>B</M>
              。若事先知道共
              <M>N</M> 天，付 min(<M>N</M>, <M>B</M>)
              就够了。可行程可能明天就结束，也可能你爱上滑雪待满整个冬天。一上来就买，只去一天就白白多付{" "}
              <M>B</M> − 1；永远租，长行程的花费就没有上界。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The way out is to hedge: rent for a while, and buy only once the
              rent already paid equals the price. Then you never pay more than
              about twice what the all-knowing planner pays, whatever the
              weather does. That factor is the <b>competitive ratio</b>: the
              worst case, over all inputs, of the online cost divided by the
              best cost with hindsight.
            </>
          ) : (
            <>
              出路是对冲：先租一阵，等已付的租金追平买价再买。这样无论天气如何，你付的钱都不超过全知规划者的大约两倍。这个倍数就是
              <b>竞争比</b>
              ：在所有输入上，在线代价与事后最优代价之比的最坏值。
            </>
          )}
        </p>
        <p>
          {en
            ? "The same logic runs through caches, schedulers, and routing: the offline optimum is a yardstick that needs no assumption about the future, which is why competitive analysis is a worst-case guarantee without a probability model."
            : "同样的逻辑贯穿缓存、调度与路由：离线最优是一把不需要对未来做任何假设的尺子，所以竞争分析是一种无需概率模型的最坏情形保证。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Two games, computed by hand" : "手算两个游戏"}</h2>
        <p>
          {en ? (
            <>
              <b>Ski rental with B = {B}.</b> Use the rule &quot;rent for{" "}
              <M>t</M> days, buy on day <M>t</M> + 1&quot;. If the season has{" "}
              <M>N</M> ≤ <M>t</M> days you pay <M>N</M>, the optimum; otherwise
              you pay <M>t</M> + {B}, while the optimum pays min(<M>N</M>, {B}).
              The adversary ends the season right after you buy, so the ratio is
              (<M>t</M> + {B})/min(<M>t</M> + 1, {B}). Computed for <M>t</M> =
              0, …, {MAX_T}: <M>t</M> = 0 gives {ratios[0].toFixed(2)}, <M>t</M>{" "}
              = 4 gives {ratios[4].toFixed(2)}, <M>t</M> = {bestT} gives{" "}
              {ratios[bestT].toFixed(2)} = 2 − 1/{B}, and <M>t</M> = {MAX_T}{" "}
              gives {ratios[MAX_T].toFixed(2)}. Renting {B} − 1 days and then
              buying is the best deterministic rule.
            </>
          ) : (
            <>
              <b>买价 B = {B} 的租雪具。</b>采用规则“先租 <M>t</M> 天，第{" "}
              <M>t</M> + 1 天买入”。若雪季只有 <M>N</M> ≤ <M>t</M> 天，付{" "}
              <M>N</M>，恰是最优；否则付 <M>t</M> + {B}，而最优付 min(
              <M>N</M>, {B})。对手在你买入的那一刻结束雪季，所以比值是 (<M>t</M>{" "}
              + {B})/min(
              <M>t</M> + 1, {B})。对 <M>t</M> = 0, …, {MAX_T} 逐个算出：<M>t</M>{" "}
              = 0 时为 {ratios[0].toFixed(2)}，<M>t</M> = 4 时为{" "}
              {ratios[4].toFixed(2)}，<M>t</M> = {bestT} 时为{" "}
              {ratios[bestT].toFixed(2)} = 2 − 1/{B}，<M>t</M> = {MAX_T} 时为{" "}
              {ratios[MAX_T].toFixed(2)}。先租 {B} − 1
              天再买，是最好的确定性规则。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Randomizing helps. Pick the purchase day <M>i</M> ∈ {"{1, …, "}
              {B}
              {"}"} with probability proportional to (1 − 1/{B})
              <sup>
                {B} − <M>i</M>
              </sup>
              , so later days are likelier. Against any season length the
              expected cost is then {randomizedRatio.toFixed(3)} times the
              optimum, below the deterministic {ratios[bestT].toFixed(2)}; as{" "}
              <M>B</M> grows this tends to e/(e − 1) ≈ 1.582.
            </>
          ) : (
            <>
              随机化有帮助。按正比于 (1 − 1/{B})
              <sup>
                {B} − <M>i</M>
              </sup>{" "}
              的概率选取买入日 <M>i</M> ∈ {"{1, …, "}
              {B}
              {"}"}，越晚越可能。对任何雪季长度，期望代价都是最优的{" "}
              {randomizedRatio.toFixed(3)} 倍，低于确定性的{" "}
              {ratios[bestT].toFixed(2)}；<M>B</M> 变大时它趋向 e/(e − 1) ≈
              1.582。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>Paging with a cache of k = {K} pages.</b> Request pages 1, 2,
              3, 4, 1, 2, 3, 4, … ({SEQ.length} requests in all). LRU always
              evicts the page that was used longest ago, which is exactly the
              page requested next, so it faults on all {lru} requests. The
              clairvoyant rule &quot;evict the page needed furthest in the
              future&quot; faults only {opt} times, about once per {K} requests.
              The ratio {lru}/{opt} = {(lru / opt).toFixed(1)} is already well
              above 2, and it climbs toward <M>k</M> = {K} as the sequence is
              extended (the 3 compulsory faults of the first requests fade out).
            </>
          ) : (
            <>
              <b>缓存容量 k = {K} 页的换页问题。</b>依次请求页面 1, 2, 3, 4, 1,
              2, 3, 4, …（共 {SEQ.length} 次）。LRU
              总是淘汰最久没用的页，而那恰好就是下一个被请求的页，所以 {lru}{" "}
              次请求全部缺页。有先见之明的规则“淘汰未来最晚才用到的页”只缺页{" "}
              {opt} 次，大约每 {K} 次请求一次。比值 {lru}/{opt} ={" "}
              {(lru / opt).toFixed(1)}，已经远超 2；序列越长，它越逼近 <M>k</M>{" "}
              = {K}（开头的 3 次强制缺页的影响会逐渐消失）。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Ski rental with B = ${B}: the worst-case cost ratio of "rent t days, then buy". The gold bar is the best deterministic choice, t = B − 1, with ratio 2 − 1/B; the dashed line is the randomized rule above.`
              : `B = ${B} 时的租雪具：“先租 t 天再买”的最坏代价比。金色柱是最佳的确定性选择 t = B − 1，比值为 2 − 1/B；虚线是上文的随机化规则。`
          }
        >
          <SkiBars en={en} />
        </Figure>
      </>
    ),
    formal: (
      <>
        <h2>
          {en ? "Competitive ratio and the paging theorem" : "竞争比与换页定理"}
        </h2>
        <p>
          {en ? (
            <>
              An online algorithm receives a sequence σ = σ₁σ₂…σ
              <sub>n</sub> one request at a time and must answer each before
              seeing the next; answers cannot be revised. Let ALG(σ) be its cost
              and OPT(σ) the least cost achievable by an offline algorithm that
              sees all of σ. The algorithm is <i>c-competitive</i> if there is a
              constant α with
            </>
          ) : (
            <>
              在线算法一次收到序列 σ = σ₁σ₂…σ
              <sub>n</sub>{" "}
              中的一个请求，必须在看到下一个之前作答，且答案不可更改。设 ALG(σ)
              为它的代价，OPT(σ) 为知道整个 σ
              的离线算法能达到的最小代价。若存在常数 α，使
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\mathrm{ALG}(\sigma) \;\le\; c\cdot \mathrm{OPT}(\sigma) + \alpha \qquad \text{for every request sequence } \sigma,`}
        />
        <p>
          {en ? (
            <>
              the algorithm is <i>c-competitive</i>. For a randomized algorithm
              ALG(σ) is an expectation over its coins, and σ is fixed in advance
              (an oblivious adversary). In <b>paging</b> there is a cache of{" "}
              <M>k</M> pages; a request to a page outside the cache is a fault,
              costs 1, and forces the algorithm to evict one cached page. LRU
              evicts the page requested longest ago.
            </>
          ) : (
            <>
              就称该算法是 <i>c-竞争</i>的。对随机化算法，ALG(σ)
              是对其随机数取的期望，而 σ 事先固定（无记忆对手）。<b>换页问题</b>
              中缓存可放 <M>k</M> 页；请求缓存之外的页即缺页，代价为
              1，并迫使算法淘汰一页。LRU 淘汰最久之前被请求的页。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Paging (Sleator–Tarjan 1985; Fiat et al. 1991)"
              : "定理 · 换页（Sleator–Tarjan 1985；Fiat 等 1991）"
          }
        >
          <p>
            {en
              ? "LRU is k-competitive, and no deterministic online algorithm has competitive ratio below k:"
              : "LRU 是 k-竞争的，且任何确定性在线算法的竞争比都不低于 k："}
          </p>
          <MathFormula
            value={String.raw`\mathrm{LRU}(\sigma) \;\le\; k\cdot\mathrm{OPT}(\sigma) + k .`}
          />
          <p>
            {en
              ? "Randomization lowers the exponent of the ratio to a logarithm: the randomized marking algorithm satisfies"
              : "随机化把竞争比从线性降到对数：随机化标记算法满足"}
          </p>
          <MathFormula
            value={String.raw`\mathbb{E}\,[\mathrm{MARK}(\sigma)] \;\le\; 2H_k\cdot\mathrm{OPT}(\sigma) + O(k), \qquad H_k = \sum_{j=1}^{k}\frac1j \approx \ln k,`}
          />
          <p>
            {en
              ? "and no randomized algorithm against an oblivious adversary can beat H_k; the optimum H_k is attained by McGeoch and Sleator's algorithm."
              : "而任何对抗无记忆对手的随机化算法都不可能低于 H_k；McGeoch 与 Sleator 的算法恰好达到最优的 H_k。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              The ski-rental lower bound 2 − 1/<M>B</M> and the randomized bound
              e/(e − 1) are the same phenomenon in its smallest form.
              Competitive analysis is also tied to linear programming: many
              online algorithms are analysed by growing a primal solution and a
              dual solution together, and the ratio comes from comparing the
              two.
            </>
          ) : (
            <>
              租雪具的下界 2 − 1/<M>B</M> 与随机化的 e/(e − 1)
              是同一现象的最小版本。竞争分析还与线性规划相连：许多在线算法的分析，是让原问题解与对偶解同步生长，竞争比来自两者的比较。
            </>
          )}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why ratio k, and why logarithms suffice"
            : "为什么是 k，又为什么对数就够了"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Ski rental: the adversary stops when you buy."
              : "租雪具：你一买，对手就收场。"
          }
          open
        >
          <p>
            {en
              ? "A deterministic algorithm is described by the day t + 1 on which it buys (never buying gives unbounded ratio). The adversary ends the season that very day, so ALG = t + B and OPT = min(t + 1, B). The ratio (t + B)/min(t + 1, B) equals (t + B)/B ≥ (2B − 1)/B for t ≥ B − 1, and is decreasing in t for t < B − 1, where it is at least 2. Either way it is at least 2 − 1/B, with equality at t = B − 1."
              : "确定性算法由它买入的那一天 t + 1 完全刻画（永不买入则比值无界）。对手恰在那天结束雪季，于是 ALG = t + B，OPT = min(t + 1, B)。当 t ≥ B − 1 时比值 (t + B)/B ≥ (2B − 1)/B；当 t < B − 1 时比值随 t 增大而减小，且至少为 2。无论哪种情况都不小于 2 − 1/B，t = B − 1 时取等号。"}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Paging lower bound: always ask for the page that is missing."
              : "换页下界：永远请求缺失的那一页。"
          }
        >
          <p>
            {en
              ? "Use only k + 1 pages. Given any deterministic algorithm, let the adversary request, at each step, the one page not in its cache; it then faults n times on n requests. An offline algorithm that, on a fault, evicts the cached page whose next request is furthest away faults at most once in every k requests: after a fault, each of the other k − 1 cached pages (except the evicted one) is requested before the evicted page is, so the next fault comes at least k steps later. Hence OPT ≤ n/k + 1 and ALG ≥ n ≥ k·(OPT − 1)."
              : "只用 k + 1 个页面。对任一确定性算法，让对手每步都请求当前不在其缓存中的那一页，于是 n 次请求 n 次缺页。离线算法在缺页时淘汰下一次请求最晚的缓存页，则每 k 次请求至多缺页一次：缺页之后，除被淘汰页外的另 k − 1 个缓存页都会在被淘汰页之前被请求，所以下一次缺页至少在 k 步之后。因此 OPT ≤ n/k + 1，ALG ≥ n ≥ k·(OPT − 1)。"}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "LRU upper bound: cut the sequence into phases of k distinct pages."
              : "LRU 上界：把序列切成每段含 k 个不同页的阶段。"
          }
        >
          <p>
            {en
              ? "Cut σ greedily into phases, each the longest stretch containing at most k distinct pages. Within a phase LRU faults at most k times: after a page is requested, evicting it needs k other distinct pages to be requested later, but the phase has at most k − 1 others. So each page faults at most once per phase."
              : "把 σ 贪心地切成若干阶段，每段是至多含 k 个不同页的最长片段。LRU 在一个阶段内至多缺页 k 次：一个页被请求后，要想被淘汰，之后得出现 k 个其他不同页，而阶段内只有至多 k − 1 个其他页，所以每个页在一个阶段内至多缺页一次。"}
          </p>
          <p>
            {en
              ? "Any algorithm, OPT included, faults at least once in the stretch from just after the first request of phase i to the first request of phase i + 1. That stretch asks for k pages other than the first request p (the other k − 1 pages of phase i plus the new page that opens phase i + 1), while p sits in a cache of size k. These stretches are disjoint, so with m phases, OPT ≥ m − 1 and LRU ≤ km ≤ k·OPT + k."
              : "任何算法（包括 OPT）在“阶段 i 的第一次请求之后，到阶段 i + 1 的第一次请求”这一段里至少缺页一次：这一段要请求 k 个不同于首个请求 p 的页（阶段 i 的其余 k − 1 页，加上开启阶段 i + 1 的新页），而 p 本身还占着容量为 k 的缓存。这些片段互不相交，所以共 m 个阶段时 OPT ≥ m − 1，而 LRU ≤ km ≤ k·OPT + k。"}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Randomized marking: random evictions cost a harmonic sum."
              : "随机化标记：随机淘汰的代价是一个调和和。"
          }
        >
          <p>
            {en
              ? "Marking: mark each page when requested; on a fault evict a uniformly random unmarked page; when none is unmarked, start a new phase and unmark everything. In phase i let m_i be the number of requested pages that were not requested in phase i − 1 (new pages). Each new page faults once: m_i faults. Take the j-th distinct old page requested; at that moment ℓ ≤ m_i of the k − j + 1 old pages not yet requested are missing from the cache, and by symmetry they form a uniformly random subset, so it faults with probability ℓ/(k − j + 1) ≤ m_i/(k − j + 1). Summing over j = 1, …, k − m_i:"
              : "标记算法：页被请求时打上标记；缺页时随机均匀地淘汰一个未标记页；没有未标记页时开启新阶段并清除全部标记。设阶段 i 中有 m_i 个页在阶段 i − 1 中没被请求过（新页），每个新页缺页一次，共 m_i 次。再看第 j 个被请求的旧页：此刻尚未被请求的 k − j + 1 个旧页中，有 ℓ ≤ m_i 个不在缓存里，由对称性它们是均匀随机的子集，所以该页缺页的概率为 ℓ/(k − j + 1) ≤ m_i/(k − j + 1)。对 j = 1, …, k − m_i 求和："}
          </p>
          <MathFormula
            value={String.raw`\mathbb{E}\,[\text{faults in phase } i] \;\le\; m_i + m_i\,(H_k - H_{m_i}) \;\le\; m_i H_k .`}
          />
          <p>
            {en
              ? "On the other side, phases i − 1 and i together request at least k + m_i distinct pages, so any algorithm with a size-k cache faults at least m_i times across the two. Every phase appears in two such pairs, so OPT ≥ (1/2) Σ m_i, and the expected number of faults of marking is at most H_k Σ m_i ≤ 2H_k·OPT (up to the first phase). The matching lower bound H_k for every randomized algorithm uses Yao's principle and is omitted here."
              : "另一方面，阶段 i − 1 与 i 合起来至少请求 k + m_i 个不同页，所以任何容量为 k 的缓存算法在这两段里至少缺页 m_i 次。每个阶段属于两个这样的组合，所以 OPT ≥ (1/2)·Σ m_i，标记算法的期望缺页数至多为 H_k·Σ m_i ≤ 2H_k·OPT（首个阶段除外）。对所有随机化算法成立的 H_k 下界要用到 Yao 原理，这里从略。"}
          </p>
        </Step>
      </>
    ),
    open: (
      <ol className="tcs-open">
        <li>
          {en
            ? "Deterministic k-server conjecture: in every metric space, is there a deterministic algorithm that is k-competitive? It is known for k = 2 (Manasse–McGeoch–Sleator) and for tree metrics (Chrobak–Larmore); the best bound for general metrics is 2k − 1 (Koutsoupias–Papadimitriou 1995)."
            : "确定性 k-服务器猜想：在每个度量空间里是否都有 k-竞争的确定性算法？k = 2（Manasse–McGeoch–Sleator）和树度量（Chrobak–Larmore）情形已知成立；一般度量空间的最佳上界是 2k − 1（Koutsoupias–Papadimitriou 1995）。"}
        </li>
        <li>
          {en
            ? "What is the true randomized competitive ratio of k-server? The conjecture of O(log k) was disproved by Bubeck, Coester and Rabani (2023), who show a lower bound of order log² k up to lower-order factors on some metric spaces. Whether a polylogarithmic ratio holds on every metric, and with which exponent, is still open."
            : "随机化 k-服务器的真实竞争比是多少？O(log k) 的猜想已被 Bubeck、Coester 与 Rabani（2023）推翻：他们在某些度量空间上证明了约 log² k（忽略低阶因子）的下界。在所有度量空间上是否都能做到多对数竞争比、指数是多少，仍未解决。"}
        </li>
        <li>
          {en
            ? "Beyond the worst case: competitive ratios are often far more pessimistic than what practice sees. Algorithms that use machine-learned predictions while keeping a worst-case guarantee (introduced for caching by Lykouris and Vassilvitskii, 2018) are an active frontier, and the optimal trade-off between trusting the prediction and staying robust is unknown for most problems."
            : "超越最坏情形：竞争比往往比实践中看到的悲观得多。借助机器学习预测、同时保持最坏情形保证的算法（Lykouris 与 Vassilvitskii 2018 年用于缓存）是活跃的前沿，对大多数问题而言，“信任预测”与“保持稳健”之间的最优折中仍不清楚。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
