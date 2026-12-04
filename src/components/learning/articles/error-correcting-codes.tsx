"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data: the [7,4,3] Hamming code, worked by hand in the text ─────

/** Syndrome of a 7-bit word: the XOR of the (1-based) positions holding a 1. */
const syndrome = (w: number[]) =>
  w.reduce((s, bit, i) => (bit ? s ^ (i + 1) : s), 0);

/** Positions 3, 5, 6, 7 carry data; positions 1, 2, 4 carry parity. */
function encode(data: [number, number, number, number]) {
  const w = [0, 0, data[0], 0, data[1], data[2], data[3]];
  const s = syndrome(w);
  w[0] = s & 1;
  w[1] = (s >> 1) & 1;
  w[3] = (s >> 2) & 1;
  return w;
}

const MESSAGE: [number, number, number, number] = [1, 0, 1, 1];
const sent = encode(MESSAGE);
const FLIPPED = 6; // 1-based position of the error
const received = sent.map((b, i) => (i + 1 === FLIPPED ? 1 - b : b));
const recvSyndrome = syndrome(received);
/** Check i (i = 0, 1, 2) looks at the positions whose binary expansion has bit i set. */
const checkFails = [0, 1, 2].map(
  (i) => received.reduce((s, b, j) => s ^ (b & ((j + 1) >> i) & 1), 0) === 1,
);

const allWords = Array.from({ length: 16 }, (_, m) =>
  encode([(m >> 3) & 1, (m >> 2) & 1, (m >> 1) & 1, m & 1]),
);
const minDistance = Math.min(
  ...allWords
    .filter((w) => w.some(Boolean))
    .map((w) => w.reduce((a, b) => a + b, 0)),
);
const singleErrorsFixed = sent.filter(
  (_, i) => syndrome(sent.map((b, j) => (i === j ? 1 - b : b))) === i + 1,
).length;
const ballSize = 1 + 7;
const covered = allWords.length * ballSize;

const h2 = (p: number) => -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
const NOISE = 0.01;
const uncodedFail = 1 - (1 - NOISE) ** 4;
const hammingFail = 1 - ((1 - NOISE) ** 7 + 7 * NOISE * (1 - NOISE) ** 6);
const capacity = 1 - h2(NOISE);

// Figure geometry.
const BX = 100,
  BW = 52,
  GAP = 56;
const bx = (i: number) => BX + i * GAP;
const LABELS = ["p₁", "p₂", "d₃", "p₄", "d₅", "d₆", "d₇"];

function HammingFigure({ en }: { en: boolean }) {
  const row = (bits: number[], y: number, flip: boolean) =>
    bits.map((b, i) => {
      const hit = flip && i + 1 === FLIPPED;
      return (
        <g key={i}>
          <rect
            x={bx(i)}
            y={y}
            width={BW}
            height={40}
            rx={4}
            fill="none"
            stroke={hit ? "var(--r-gold)" : "var(--r-line)"}
            strokeWidth={hit ? 2.5 : 1.2}
          />
          <text
            x={bx(i) + BW / 2}
            y={y + 27}
            fontSize={20}
            textAnchor="middle"
            fill={hit ? "var(--r-gold)" : "var(--r-text)"}
          >
            {b}
          </text>
        </g>
      );
    });
  return (
    <svg
      viewBox="0 0 520 290"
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
          ? "Decoding one error in the [7,4,3] Hamming code"
          : "[7,4,3] Hamming 码纠正一个错误"}
      </title>
      {LABELS.map((t, i) => (
        <g key={t}>
          <text
            x={bx(i) + BW / 2}
            y={24}
            fontSize={13}
            textAnchor="middle"
            fill="var(--r-muted)"
          >
            {i + 1}
          </text>
          <text
            x={bx(i) + BW / 2}
            y={46}
            fontSize={15}
            fontStyle="italic"
            textAnchor="middle"
            fill={t[0] === "p" ? "var(--r-accent)" : "var(--r-text)"}
          >
            {t}
          </text>
        </g>
      ))}
      <text
        x={BX - 12}
        y={90}
        fontSize={15}
        textAnchor="end"
        fill="var(--r-text)"
      >
        {en ? "sent" : "发送"}
      </text>
      {row(sent, 60, false)}
      <text
        x={BX - 12}
        y={170}
        fontSize={15}
        textAnchor="end"
        fill="var(--r-text)"
      >
        {en ? "received" : "收到"}
      </text>
      {row(received, 140, true)}
      <line
        x1={bx(FLIPPED - 1) + BW / 2}
        y1={104}
        x2={bx(FLIPPED - 1) + BW / 2}
        y2={136}
        stroke="var(--r-gold)"
        strokeDasharray="4 4"
      />
      <text
        x={bx(FLIPPED - 1) + BW / 2}
        y={206}
        fontSize={14}
        textAnchor="middle"
        fill="var(--r-gold)"
      >
        {en ? "flipped" : "翻转"}
      </text>
      <text x={BX} y={240} fontSize={15} fill="var(--r-text)">
        {en
          ? `parity checks (1, 2, 4) failing: ${checkFails.map((f) => (f ? "yes" : "no")).join(", ")}`
          : `三个校验（1、2、4）是否失败：${checkFails.map((f) => (f ? "是" : "否")).join("、")}`}
      </text>
      <text x={BX} y={266} fontSize={15} fill="var(--r-gold)">
        {en
          ? `syndrome = ${recvSyndrome.toString(2).padStart(3, "0")}₂ = ${recvSyndrome}: flip position ${recvSyndrome}`
          : `伴随式 = ${recvSyndrome.toString(2).padStart(3, "0")}₂ = ${recvSyndrome}：翻转第 ${recvSyndrome} 位`}
      </text>
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 编码理论", "Classic problem · Coding theory"],
  meta: [
    "约 25 分钟 · 前置：模 2 运算、基本概率、熵",
    "About 25 min · Needs: arithmetic mod 2, basic probability, entropy",
  ],
  neighbours: [
    "entropy",
    "prefix-codes",
    "pcp-theorem",
    "derandomization",
    "expanders",
  ],
  history: [
    [
      "1948",
      "Shannon 证明带噪信道编码定理：只要码率低于信道容量，就存在错误率任意小的编码。证明用的是随机编码，并不给出具体的码。",
      "Shannon proves the noisy-channel coding theorem: below channel capacity there are codes with arbitrarily small error. The proof uses random codes and constructs nothing explicit.",
    ],
    [
      "1949",
      "Golay 发表一页纸的短文，给出后来以他命名的完备码，即 [23,12,7] 二元码。",
      "Golay publishes a one-page note containing what became the perfect Golay code, a binary [23,12,7] code.",
    ],
    [
      "1950",
      "Hamming 在贝尔实验室发表第一个具体的纠错码族，用校验位的位置直接指出错误所在。",
      "Hamming, at Bell Labs, publishes the first concrete family of error-correcting codes, whose parity bits point directly at the error.",
    ],
    [
      "1952",
      "Gilbert 证明存在距离与码率可兼得的码；Varshamov 于 1957 年对线性码给出同样的界。",
      "Gilbert shows that codes with good distance and rate exist; Varshamov obtained the same bound for linear codes in 1957.",
    ],
    [
      "1960",
      "Reed 与 Solomon 把码字取作多项式在多点上的取值，得到达到 Singleton 界的码。",
      "Reed and Solomon take codewords to be evaluations of a polynomial at many points, obtaining codes that meet the Singleton bound.",
    ],
    [
      "1962",
      "Gallager 在博士论文基础上发表低密度奇偶校验（LDPC）码，当时算力不足而被冷落，1990 年代重新受到重视。",
      "Gallager publishes low-density parity-check (LDPC) codes from his thesis; they were neglected for lack of computing power and revived in the 1990s.",
    ],
    [
      "1999",
      "Guruswami 与 Sudan 给出 Reed–Solomon 码的多项式时间列表译码，可以纠正超过半距离的错误。",
      "Guruswami and Sudan give polynomial-time list decoding of Reed–Solomon codes, correcting beyond half the minimum distance.",
    ],
    [
      "2009",
      "Arıkan 提出极化码，第一个对二元对称信道等有显式构造、可高效编译码并达到容量的码。",
      "Arıkan introduces polar codes, the first explicit, efficiently encodable and decodable codes achieving capacity for channels such as the binary symmetric channel.",
    ],
  ],
  papers: [
    [
      "1948",
      "C. E. Shannon. A mathematical theory of communication. Bell System Technical Journal 27.",
    ],
    [
      "1950",
      "R. W. Hamming. Error detecting and error correcting codes. Bell System Technical Journal 29(2).",
    ],
    [
      "1960",
      "I. S. Reed, G. Solomon. Polynomial codes over certain finite fields. Journal of the SIAM 8(2).",
    ],
    [
      "1977",
      "F. J. MacWilliams, N. J. A. Sloane. The Theory of Error-Correcting Codes. North-Holland, 1977.",
    ],
    [
      "1999",
      "V. Guruswami, M. Sudan. Improved decoding of Reed–Solomon and algebraic-geometry codes. IEEE Transactions on Information Theory 45(6).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        A message crosses a channel that flips some of its bits. How much
        redundancy must we append so that the receiver can still recover it
        exactly, and can this be done without checking every possible message?
      </>
    ) : (
      <>
        一条消息穿过会翻转比特的信道。要补充多少冗余，接收方才能把它一字不差地还原？这件事能不能不靠逐条检查所有可能的消息来完成？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "Spread the codewords far apart" : "把码字拉开距离"}</h2>
        <p>
          {en ? (
            <>
              Think of all <M>n</M>-bit strings as the corners of a cube. If
              every corner were a valid message, one flipped bit would turn a
              message into another message and nobody could notice. So we
              declare only a few corners to be <b>codewords</b> and keep them
              far from one another. A received string that is not a codeword is
              a visible error, and if it lies close to exactly one codeword,
              that codeword is the natural guess.
            </>
          ) : (
            <>
              把所有 <M>n</M>{" "}
              比特的串想成立方体的顶点。若每个顶点都是合法消息，翻转一位就把一条消息变成另一条，谁也察觉不到。所以我们只指定少数顶点作为
              <b>码字</b>
              ，并让它们彼此相距很远。收到的串若不是码字，错误一目了然；若它离某一个码字最近，这个码字就是最自然的猜测。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The simplest code repeats every bit three times and takes a
              majority vote. It corrects one flip per bit, but at the price of
              sending three times as much. The surprise of coding theory is that
              far better trade-offs exist: Hamming sends 7 bits to protect 4,
              and Shannon showed that on a noisy channel the redundancy can be
              pushed down to a fixed fraction, determined by the noise, while
              the error probability still goes to zero.
            </>
          ) : (
            <>
              最朴素的码把每一位重复三遍，再多数表决。它每位能纠一个错，代价是发送量变成三倍。编码理论的惊喜在于，远好于此的折中是存在的：Hamming
              用 7 位保护 4 位；Shannon
              则证明，在噪声信道上冗余可以压到由噪声决定的一个固定比例，错误概率却仍然趋于零。
            </>
          )}
        </p>
        <p>
          {en
            ? "The real difficulty is not existence but efficiency: a random code is good, yet decoding it seems to require comparing the received word with every codeword. Algebra supplies codes whose structure makes decoding fast."
            : "真正的难处不在存在性，而在效率：随机码是好码，可译码时似乎要把收到的字与每一个码字比较。代数给出了另一类码，它们的结构让译码变得很快。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Hamming's [7,4] code by hand" : "手算 Hamming [7,4] 码"}</h2>
        <p>
          {en ? (
            <>
              Number the 7 positions 1 to 7. Positions 1, 2, 4 are parity bits;
              positions 3, 5, 6, 7 carry the four message bits. Parity bit{" "}
              <M>p</M>
              <sub>1</sub> is chosen so that positions 1, 3, 5, 7 contain an
              even number of ones, <M>p</M>
              <sub>2</sub> for positions 2, 3, 6, 7, and <M>p</M>
              <sub>4</sub> for positions 4, 5, 6, 7. In other words, position{" "}
              <M>j</M> is watched by parity <M>p</M>
              <sub>2^i</sub> exactly when bit <M>i</M> of <M>j</M> is 1.
            </>
          ) : (
            <>
              把 7 个位置编号为 1 到 7。位置 1、2、4 是校验位，位置 3、5、6、7
              放四个消息位。校验位 <M>p</M>
              <sub>1</sub> 使位置 1、3、5、7 中 1 的个数为偶数，<M>p</M>
              <sub>2</sub> 管位置 2、3、6、7，<M>p</M>
              <sub>4</sub> 管位置 4、5、6、7。换句话说，位置 <M>j</M> 被校验位{" "}
              <M>p</M>
              <sub>2^i</sub> 监视，当且仅当 <M>j</M> 的二进制第 <M>i</M> 位是
              1。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Encode the message {MESSAGE.join("")}: the three parity bits come
              out as {sent[0]}, {sent[1]}, {sent[3]}, so the codeword is{" "}
              <b>{sent.join("")}</b>. Now suppose position {FLIPPED} is flipped
              in transit and we receive {received.join("")}. Recompute the three
              parity checks on what arrived: they fail for{" "}
              {checkFails
                .map((f, i) => (f ? `check ${1 << i}` : null))
                .filter(Boolean)
                .join(" and ")}
              , which, read as a binary number, is {recvSyndrome}. The failing
              checks spell out the address of the error.
            </>
          ) : (
            <>
              给消息 {MESSAGE.join("")} 编码：三个校验位依次为 {sent[0]}、
              {sent[1]}、{sent[3]}，码字是 <b>{sent.join("")}</b>。设传输中第{" "}
              {FLIPPED} 位翻转，收到 {received.join("")}
              。对收到的串重新做三个校验：
              {checkFails
                .map((f, i) => (f ? `校验 ${1 << i}` : null))
                .filter(Boolean)
                .join("与")}
              失败，按二进制读出来正是 {recvSyndrome}
              。失败的校验拼成的数，就是出错位置的地址。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Decoding the [7,4,3] Hamming code. The syndrome is the XOR of the positions holding a 1; for a codeword it is 0, and a single flipped bit makes it equal to that bit's own position."
              : "[7,4,3] Hamming 码的译码。伴随式是所有取值为 1 的位置编号的异或：码字的伴随式为 0，单个比特翻转后，伴随式恰为该比特的位置编号。"
          }
        >
          <HammingFigure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              Checking all 16 codewords by computer shows the smallest number of
              ones in a non-zero codeword is {minDistance}, and each of the 7
              single-bit errors on the codeword above is located correctly (
              {singleErrorsFixed} out of 7). Every word of length 7 is either a
              codeword or one flip away from exactly one: 16 · (1 + 7) ={" "}
              {covered} = 2⁷. Nothing is wasted.
            </>
          ) : (
            <>
              用计算机枚举全部 16 个码字可知，非零码字中 1 的个数最少为{" "}
              {minDistance}；在上面这个码字上，7 种单比特错误都被正确定位（7
              中的 {singleErrorsFixed} 个）。长为 7
              的每个串，要么是码字，要么与唯一一个码字只差一位：16 · (1 + 7) ={" "}
              {covered} = 2⁷，一点也不浪费。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              How good is it? Let each bit flip independently with probability{" "}
              {NOISE}. Sending four raw bits fails with probability{" "}
              {uncodedFail.toFixed(4)}; the Hamming block fails only when two or
              more of its 7 bits flip, with probability {hammingFail.toFixed(4)}
              , at rate 4/7 ≈ 0.571. The channel&apos;s capacity at this noise
              level is 1 − h({NOISE}) ≈ {capacity.toFixed(3)}, so a single
              clever block still leaves a large gap to what Shannon says is
              possible.
            </>
          ) : (
            <>
              这码有多好？设每位独立地以概率 {NOISE}{" "}
              翻转。直接发四个裸比特，出错概率为 {uncodedFail.toFixed(4)}
              ；Hamming 块只有在 7 位里翻转两位及以上时才出错，概率为{" "}
              {hammingFail.toFixed(4)}，码率为 4/7 ≈ 0.571。这个噪声下信道容量是
              1 − h({NOISE}) ≈ {capacity.toFixed(3)}，所以单个精巧的小块离
              Shannon 所说的极限仍有很大距离。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Distance, bounds and the capacity theorem"
            : "距离、界与容量定理"}
        </h2>
        <p>
          {en ? (
            <>
              For strings <M>x</M>, <M>y</M> ∈ Σ<sup>n</sup> over an alphabet of
              size <M>q</M>, the <i>Hamming distance</i> <M>d</M>(<M>x</M>,{" "}
              <M>y</M>) is the number of coordinates where they differ. A code{" "}
              <M>C</M> ⊆ Σ<sup>n</sup> has minimum distance <M>d</M> if distinct
              codewords are at distance at least <M>d</M>. When Σ = 𝔽
              <sub>
                <M>q</M>
              </sub>{" "}
              and <M>C</M> is a linear subspace of dimension <M>k</M>, we write{" "}
              <M>C</M> is an [<M>n</M>, <M>k</M>, <M>d</M>]
              <sub>
                <M>q</M>
              </sub>{" "}
              code; its rate is <M>k</M>/<M>n</M>.
            </>
          ) : (
            <>
              对字母表大小为 <M>q</M> 的串 <M>x</M>, <M>y</M> ∈ Σ<sup>n</sup>，
              <i>Hamming 距离</i> <M>d</M>(<M>x</M>, <M>y</M>)
              是两者取值不同的坐标个数。若不同码字之间的距离至少为 <M>d</M>
              ，就说码 <M>C</M> ⊆ Σ<sup>n</sup> 的最小距离为 <M>d</M>。当 Σ = 𝔽
              <sub>
                <M>q</M>
              </sub>{" "}
              且 <M>C</M> 是 <M>k</M> 维线性子空间时，称 <M>C</M> 为 [<M>n</M>,{" "}
              <M>k</M>, <M>d</M>]
              <sub>
                <M>q</M>
              </sub>{" "}
              码，码率为 <M>k</M>/<M>n</M>。
            </>
          )}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Distance controls correction"
              : "定理 · 距离决定纠错能力"
          }
        >
          <p>
            {en
              ? "A code of minimum distance d detects any d − 1 errors, and nearest-codeword decoding corrects any"
              : "最小距离为 d 的码能检出任意 d − 1 个错误，而且最近邻译码能纠正任意"}
          </p>
          <MathFormula
            value={String.raw`t = \left\lfloor \frac{d-1}{2} \right\rfloor`}
          />
          <p>{en ? "errors." : "个错误。"}</p>
        </Box>
        <p>
          {en
            ? "Distance trades against size. Two bounds hold for every code with q^k codewords and minimum distance d:"
            : "距离与码的大小此消彼长。对任何含 q^k 个码字、最小距离为 d 的码，有两个界："}
        </p>
        <MathFormula
          value={String.raw`k \le n - d + 1 \qquad \text{(Singleton)}`}
        />
        <MathFormula
          value={String.raw`q^{k}\sum_{i=0}^{t}\binom{n}{i}(q-1)^{i} \le q^{n} \qquad \text{(Hamming)}`}
        />
        <p>
          {en ? (
            <>
              Codes meeting the Singleton bound are called <i>MDS</i>. The
              Reed–Solomon codes are MDS: take <M>q</M> ≥ <M>n</M> and distinct
              points <M>a</M>
              <sub>1</sub>, …, <M>a</M>
              <sub>
                <M>n</M>
              </sub>{" "}
              of 𝔽<sub>q</sub>, and let
            </>
          ) : (
            <>
              达到 Singleton 界的码称为 <i>MDS</i> 码。Reed–Solomon 码是 MDS
              码：取 <M>q</M> ≥ <M>n</M>，在 𝔽<sub>q</sub> 中取 <M>n</M>{" "}
              个互不相同的点 <M>a</M>
              <sub>1</sub>, …, <M>a</M>
              <sub>
                <M>n</M>
              </sub>
              ，令
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\mathrm{RS}[n,k] = \{ (f(a_1),\dots,f(a_n)) : \deg f < k \}.`}
        />
        <p>
          {en
            ? "This is an [n, k, n − k + 1] code over F_q. The information-theoretic limit for noisy channels is Shannon's theorem. Write h for the binary entropy function (see the entropy article)."
            : "这是 𝔽_q 上的 [n, k, n − k + 1] 码。带噪信道的信息论极限则由 Shannon 定理给出。记 h 为二元熵函数（见“熵”一文）。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Noisy-channel coding for the BSC (Shannon 1948)"
              : "定理 · 二元对称信道的编码定理（Shannon 1948）"
          }
        >
          <p>
            {en
              ? "In the binary symmetric channel BSC(p), each bit flips independently with probability p < 1/2. Its capacity is"
              : "在二元对称信道 BSC(p) 中，每一位独立地以概率 p < 1/2 翻转。它的容量是"}
          </p>
          <MathFormula value={String.raw`C(p) = 1 - h(p).`} />
          <p>
            {en
              ? "For every rate R < C(p) there are codes of rate R whose decoding error probability tends to 0 as the block length grows; for R > C(p) the error probability cannot tend to 0."
              : "对每个码率 R < C(p)，都存在码率为 R 的码，其译码错误概率随码长增大而趋于 0；而当 R > C(p) 时，错误概率不可能趋于 0。"}
          </p>
        </Box>
        <p>
          {en
            ? "Shannon's codes are random and decoding them is exhaustive. The central programme of the field since then has been to reach, or approach, these limits with explicit codes that decode in polynomial time."
            : "Shannon 的码是随机的，译码要穷举。此后这个领域的中心任务，就是用显式构造、多项式时间可译的码去达到或逼近这些极限。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>
          {en ? "Four arguments behind the bounds" : "支撑这些界的四个论证"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Distance d corrects ⌊(d−1)/2⌋ errors."
              : "距离 d 可纠 ⌊(d−1)/2⌋ 个错。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Changing at most <M>d</M> − 1 coordinates of a codeword cannot
                reach another codeword, so any such corruption is detected. For
                correction, suppose a codeword <M>x</M> is sent and <M>y</M> is
                received with <M>d</M>(<M>x</M>, <M>y</M>) ≤ <M>t</M>. If
                another codeword <M>x</M>′ also satisfied <M>d</M>(<M>x</M>′,{" "}
                <M>y</M>) ≤ <M>t</M>, the triangle inequality would give{" "}
                <M>d</M>(<M>x</M>, <M>x</M>′) ≤ 2<M>t</M> &lt; <M>d</M>, a
                contradiction. So <M>x</M> is the unique codeword within
                distance <M>t</M> of <M>y</M>, and nearest-codeword decoding
                returns it.
              </>
            ) : (
              <>
                改变码字至多 <M>d</M> − 1
                个坐标，到不了另一个码字，所以这样的损坏都能检出。再看纠错：发送码字{" "}
                <M>x</M>，收到 <M>y</M> 且 <M>d</M>(<M>x</M>, <M>y</M>) ≤{" "}
                <M>t</M>。若另一个码字 <M>x</M>′ 也满足 <M>d</M>(<M>x</M>′,{" "}
                <M>y</M>) ≤ <M>t</M>，由三角不等式得 <M>d</M>(<M>x</M>, <M>x</M>
                ′) ≤ 2<M>t</M> &lt; <M>d</M>，矛盾。所以 <M>x</M> 是与 <M>y</M>{" "}
                距离不超过 <M>t</M> 的唯一码字，最近邻译码会返回它。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Packing balls: the Hamming bound and perfect codes."
              : "装球：Hamming 界与完备码。"
          }
        >
          <p>
            {en ? (
              <>
                By step 1 the Hamming balls of radius <M>t</M> around distinct
                codewords are disjoint. A ball contains Σ<sub>i≤t</sub> C(
                <M>n</M>, <M>i</M>)(<M>q</M> − 1)<sup>i</sup> strings, and all
                balls fit inside Σ<sup>n</sup>, which has <M>q</M>
                <sup>n</sup> elements. Dividing gives the Hamming bound. For{" "}
                <M>q</M> = 2, <M>n</M> = 2<sup>r</sup> − 1 the parity-check
                matrix whose columns are all non-zero vectors of 𝔽₂<sup>r</sup>{" "}
                defines a code with <M>k</M> = <M>n</M> − <M>r</M>; no column is
                zero and no two are equal, so the minimum distance is 3 (columns
                1, 2, 3 sum to zero). Here <M>t</M> = 1 and the ball has 1 +{" "}
                <M>n</M> = 2<sup>r</sup> elements, so 2<sup>n−r</sup> · 2
                <sup>r</sup> = 2<sup>n</sup>: the balls tile the whole space
                exactly. Such a code is called <i>perfect</i>, and a single
                error&apos;s syndrome is the column of its position.
              </>
            ) : (
              <>
                由第一步，以不同码字为中心、半径为 <M>t</M> 的 Hamming
                球两两不相交。每个球含 Σ<sub>i≤t</sub> C(<M>n</M>, <M>i</M>)(
                <M>q</M> − 1)<sup>i</sup> 个串，全部球都落在含 <M>q</M>
                <sup>n</sup> 个元素的 Σ<sup>n</sup> 里，相除即得 Hamming 界。取{" "}
                <M>q</M> = 2、<M>n</M> = 2<sup>r</sup> − 1，以 𝔽₂<sup>r</sup>{" "}
                的全部非零向量为列构成校验矩阵，它定义的码有 <M>k</M> = <M>n</M>{" "}
                − <M>r</M>；没有零列也没有相同的两列，故最小距离为 3（第 1、2、3
                列之和为零）。此时 <M>t</M> = 1，球含 1 + <M>n</M> = 2
                <sup>r</sup> 个元素，于是 2<sup>n−r</sup> · 2<sup>r</sup> = 2
                <sup>n</sup>
                ：这些球恰好铺满整个空间。这样的码叫<i>完备码</i>
                ，单个错误的伴随式就是它所在位置对应的那一列。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "Singleton bound, and Reed–Solomon meets it."
              : "Singleton 界，以及 Reed–Solomon 码取到它。"
          }
        >
          <p>
            {en ? (
              <>
                Delete the first <M>d</M> − 1 coordinates of every codeword. Two
                codewords that agreed on the rest would differ in at most{" "}
                <M>d</M> − 1 places, contradicting distance <M>d</M>; so the
                shortened words are all distinct and <M>q</M>
                <sup>k</sup> ≤ <M>q</M>
                <sup>n−d+1</sup>. For Reed–Solomon, two different polynomials of
                degree below <M>k</M> have a difference that is non-zero of
                degree below <M>k</M>, hence with at most <M>k</M> − 1 roots;
                they agree on at most <M>k</M> − 1 of the <M>n</M> points, so
                the codewords differ in at least <M>n</M> − <M>k</M> + 1 places.
                The code has <M>q</M>
                <sup>k</sup> codewords, matching the bound. The price is the
                alphabet: <M>q</M> must be at least <M>n</M>.
              </>
            ) : (
              <>
                删去每个码字的前 <M>d</M> − 1
                个坐标。若两个码字在其余坐标上全同，它们至多在 <M>d</M> − 1
                处不同，与距离 <M>d</M> 矛盾；所以缩短后的字两两不同，<M>q</M>
                <sup>k</sup> ≤ <M>q</M>
                <sup>n−d+1</sup>。对 Reed–Solomon 码，两个次数低于 <M>k</M>{" "}
                的不同多项式之差是次数低于 <M>k</M> 的非零多项式，至多有{" "}
                <M>k</M> − 1 个根，故它们在 <M>n</M> 个点中至多 <M>k</M> − 1
                处取值相同，码字至少在 <M>n</M> − <M>k</M> + 1 处不同。码有{" "}
                <M>q</M>
                <sup>k</sup> 个码字，恰与界相等。代价在于字母表：<M>q</M>{" "}
                必须不小于 <M>n</M>。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Shannon's theorem, achievability (sketch): random codes."
              : "Shannon 定理的可达性（概要）：随机码。"
          }
        >
          <p>
            {en ? (
              <>
                <b>Sketch.</b> Fix <M>R</M> &lt; 1 − <M>h</M>(<M>p</M>) and pick
                ε &gt; 0 with <M>R</M> &lt; 1 − <M>h</M>(<M>p</M> + ε). Choose 2
                <sup>Rn</sup> codewords independently and uniformly from{" "}
                {"{0,1}"}
                <sup>n</sup>, and decode to a codeword within distance (<M>p</M>{" "}
                + ε)<M>n</M> of the received word, if exactly one exists. By a
                Chernoff bound the channel flips more than (<M>p</M> + ε)
                <M>n</M> bits with probability exponentially small in <M>n</M>.
                Otherwise decoding fails only if some other codeword lies in
                that ball around the received word. The ball has at most 2
                <sup>
                  <M>h</M>(<M>p</M>+ε)<M>n</M>
                </sup>{" "}
                points, so a fixed wrong codeword, being uniform, lands in it
                with probability at most 2
                <sup>
                  −(1−<M>h</M>(<M>p</M>+ε))<M>n</M>
                </sup>
                . A union bound over the 2<sup>Rn</sup> codewords gives an error
                probability at most 2
                <sup>
                  −(1−<M>h</M>(<M>p</M>+ε)−<M>R</M>)<M>n</M>
                </sup>
                , which tends to 0. Since the average over random codes is
                small, some code is at least as good, and discarding its worse
                half of codewords makes the maximal error small as well. The
                converse follows from Fano&apos;s inequality and is omitted.
              </>
            ) : (
              <>
                <b>概要。</b>固定 <M>R</M> &lt; 1 − <M>h</M>(<M>p</M>)，取 ε
                &gt; 0 使 <M>R</M> &lt; 1 − <M>h</M>(<M>p</M> + ε)。从 {"{0,1}"}
                <sup>n</sup> 中独立均匀地取 2<sup>Rn</sup>{" "}
                个码字；译码时，若恰有一个码字与收到的字距离不超过 (<M>p</M> +
                ε)<M>n</M>，就输出它。由 Chernoff 界，信道翻转超过 (<M>p</M> +
                ε)<M>n</M> 位的概率随 <M>n</M>{" "}
                指数衰减。否则，译码失败只可能是另一个码字也落在收到的字周围的这个球里。球至多有
                2
                <sup>
                  <M>h</M>(<M>p</M>+ε)<M>n</M>
                </sup>{" "}
                个点，而一个固定的错误码字是均匀的，落进去的概率至多为 2
                <sup>
                  −(1−<M>h</M>(<M>p</M>+ε))<M>n</M>
                </sup>
                。对 2<sup>Rn</sup> 个码字取并集界，错误概率至多为 2
                <sup>
                  −(1−<M>h</M>(<M>p</M>+ε)−<M>R</M>)<M>n</M>
                </sup>
                ，趋于
                0。随机码的平均错误率很小，所以必有某个码不比平均差；再丢掉其中较差的一半码字，最大错误率也随之变小。逆定理由
                Fano 不等式推出，这里从略。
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
            ? "Is the Gilbert–Varshamov bound tight for binary codes? A random linear code achieves rate 1 − h(δ) at relative distance δ, and the best upper bound (McEliece–Rodemich–Rumsey–Welch 1977) is strictly larger; no better codes and no matching bound are known. Over large alphabets algebraic-geometry codes beat it (Tsfasman–Vlăduţ–Zink 1982), but not over the binary alphabet."
            : "二元码的 Gilbert–Varshamov 界是否紧？随机线性码在相对距离 δ 处达到码率 1 − h(δ)，而已知最好的上界（McEliece–Rodemich–Rumsey–Welch 1977）严格更大，既没有更好的码，也没有与之匹配的上界。在大字母表上，代数几何码已经超过这个界（Tsfasman–Vlăduţ–Zink 1982），但二元字母表上没有。"}
        </li>
        <li>
          {en
            ? "How short can a locally decodable code be? A 3-query code lets us recover any single message bit by reading three codeword positions even with a constant fraction of corruptions. The shortest known constructions have sub-exponential length (Yekhanin 2008, Efremenko 2009), while the best lower bound, proved in 2023, is only about cubic in the message length; whether polynomial length is possible is open."
            : "局部可译码最短能多短？3 查询码只需读三个码字位置，就能在常数比例的位被破坏时恢复任意一个消息位。已知最短的构造长度是次指数的（Yekhanin 2008、Efremenko 2009），而最好的下界（2023 年证明）只是消息长度的三次方左右；多项式长度是否可能，仍未解决。"}
        </li>
        <li>
          {en
            ? "Can random linear codes be decoded efficiently at constant noise rate? This is the learning parity with noise problem. The best known algorithms run in time 2^{O(n/log n)} (Blum–Kalai–Wasserman 2003), and maximum-likelihood decoding of general linear codes is NP-hard (Berlekamp–McEliece–van Tilborg 1978); a polynomial-time algorithm, or evidence that none exists, would reshape both coding theory and cryptography."
            : "在常数噪声率下，随机线性码能否高效译码？这就是带噪奇偶学习（LPN）问题。已知最好的算法用时 2^{O(n/log n)}（Blum–Kalai–Wasserman 2003），而一般线性码的极大似然译码是 NP 难的（Berlekamp–McEliece–van Tilborg 1978）；找到多项式时间算法，或证明它不存在，都会同时改变编码理论与密码学。"}
        </li>
        <li>
          {en
            ? "What is the capacity of the binary deletion channel? When bits are deleted rather than flipped, positions shift and the receiver loses synchronisation. Even for a constant deletion probability no formula for the capacity is known, only upper and lower bounds that do not meet."
            : "二元删除信道的容量是多少？比特被删除而不是翻转时，位置会错位，接收方失去同步。即使删除概率为常数，容量也没有公式，只有互不衔接的上下界。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
