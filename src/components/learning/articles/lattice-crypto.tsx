"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Computed data: a toy LWE instance and a 2-D lattice ─────────────────

const Q = 17;
const mod = (x: number, q = Q) => ((x % q) + q) % q;
/** Representative of x mod q in (−q/2, q/2]. */
const centred = (x: number, q = Q) => {
  const r = mod(x, q);
  return r > q / 2 ? r - q : r;
};
const inv = (a: number) => {
  for (let x = 1; x < Q; x++) if (mod(a * x) === 1) return x;
  return 0;
};

// Secret, public matrix A (4 samples, n = 2) and small errors in {−1, 0, 1}.
const SECRET = [5, 11];
const A_ROWS = [
  [3, 14],
  [9, 2],
  [16, 7],
  [6, 13],
];
const ERRS = [1, -1, 0, 1];
const B_VALS = A_ROWS.map((a, i) =>
  mod(a[0] * SECRET[0] + a[1] * SECRET[1] + ERRS[i]),
);

// Brute force over all q^n = 289 candidate secrets: keep those whose residuals are all in {−1, 0, 1}.
const survivors: number[][] = [];
for (let x = 0; x < Q; x++)
  for (let y = 0; y < Q; y++) {
    const ok = A_ROWS.every(
      (a, i) => Math.abs(centred(B_VALS[i] - a[0] * x - a[1] * y)) <= 1,
    );
    if (ok) survivors.push([x, y]);
  }

// One step of Gaussian elimination: cancel s₁ from sample 2 using sample 1.
const elimK = mod(A_ROWS[1][0] * inv(A_ROWS[0][0]));
const elimCoef = mod(A_ROWS[1][1] - elimK * A_ROWS[0][1]);
const elimRhs = mod(B_VALS[1] - elimK * B_VALS[0]);
const elimNoise = ERRS[1] - elimK * ERRS[0];

// Toy Regev encryption: subset r of the samples, message bit μ.
const R_SUBSET = [1, 0, 1, 1];
const HALF = Math.floor(Q / 2);
function encrypt(mu: number) {
  const c1 = [0, 1].map((j) =>
    mod(A_ROWS.reduce((t, a, i) => t + R_SUBSET[i] * a[j], 0)),
  );
  const c2 = mod(
    B_VALS.reduce((t, b, i) => t + R_SUBSET[i] * b, 0) + mu * HALF,
  );
  const noisy = mod(c2 - c1[0] * SECRET[0] - c1[1] * SECRET[1]);
  const dist0 = Math.min(noisy, Q - noisy);
  const dist1 = Math.abs(noisy - HALF);
  return { c1, c2, noisy, bit: dist1 < dist0 ? 1 : 0 };
}
const enc0 = encrypt(0);
const enc1 = encrypt(1);
const errSum = ERRS.reduce((t, e, i) => t + e * R_SUBSET[i], 0);

// Lattice with a short basis g and a long basis h of the same lattice (det = 17).
type V = [number, number];
const G1: V = [4, 1],
  G2: V = [-1, 4];
const H1: V = [3, 5],
  H2: V = [2, 9]; // h1 = g1 + g2, h2 = g1 + 2 g2
const lat = (i: number, j: number): V => [
  i * G1[0] + j * G2[0],
  i * G1[1] + j * G2[1],
];
const TRUE_PT = lat(2, 3);
const TARGET: V = [TRUE_PT[0] + 1.2, TRUE_PT[1] - 0.8];
/** Babai rounding: write t in the basis (b1, b2), round the coordinates. */
function babai(b1: V, b2: V, t: V): V {
  const det = b1[0] * b2[1] - b1[1] * b2[0];
  const c1 = Math.round((t[0] * b2[1] - t[1] * b2[0]) / det);
  const c2 = Math.round((b1[0] * t[1] - b1[1] * t[0]) / det);
  return [c1 * b1[0] + c2 * b2[0], c1 * b1[1] + c2 * b2[1]];
}
const goodPt = babai(G1, G2, TARGET);
const badPt = babai(H1, H2, TARGET);
const dist = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const goodDist = dist(goodPt, TARGET);
const badDist = dist(badPt, TARGET);

// Plot geometry: a window of ±10 × ±6.9 units around the target.
const SC = 26,
  CX = 260,
  CY = 180;
const sx = (x: number) => CX + SC * (x - TARGET[0]);
const sy = (y: number) => CY - SC * (y - TARGET[1]);
const inWin = (p: V) =>
  Math.abs(p[0] - TARGET[0]) <= 9.6 && Math.abs(p[1] - TARGET[1]) <= 6.6;
const latticePts: V[] = [];
for (let i = -12; i <= 12; i++)
  for (let j = -12; j <= 12; j++) {
    const p = lat(i, j);
    if (inWin(p)) latticePts.push(p);
  }
// Anchor for drawing the two bases: the lattice point nearest the lower-left of the window.
const ANCHOR = latticePts.reduce((best, p) =>
  dist(p, [TARGET[0] - 8, TARGET[1] - 5]) <
  dist(best, [TARGET[0] - 8, TARGET[1] - 5])
    ? p
    : best,
);

function Arrow({
  from,
  vec,
  color,
  dashed,
  label,
}: {
  from: V;
  vec: V;
  color: string;
  dashed?: boolean;
  label: string;
}) {
  const x1 = sx(from[0]),
    y1 = sy(from[1]);
  const x2 = sx(from[0] + vec[0]),
    y2 = sy(from[1] + vec[1]);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const ah = 8;
  const hx = (a: number) => x2 - ah * Math.cos(ang + a);
  const hy = (a: number) => y2 - ah * Math.sin(ang + a);
  return (
    <g stroke={color} fill="none" strokeWidth={2}>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        strokeDasharray={dashed ? "5 4" : undefined}
      />
      <path
        d={`M${hx(0.45).toFixed(1)},${hy(0.45).toFixed(1)} L${x2},${y2} L${hx(-0.45).toFixed(1)},${hy(-0.45).toFixed(1)}`}
      />
      <text
        x={(x1 + x2) / 2 + 8}
        y={(y1 + y2) / 2 + 4}
        fontSize={14}
        fontStyle="italic"
        fill={color}
        stroke="none"
      >
        {label}
      </text>
    </g>
  );
}

function LatticeFigure({ en }: { en: boolean }) {
  return (
    <svg
      viewBox="0 0 520 360"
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
          ? "Rounding a target to the nearest lattice point with a short basis and with a long basis"
          : "分别用短基与长基把目标点取整到最近的格点"}
      </title>
      <rect
        x={1}
        y={1}
        width={518}
        height={358}
        fill="none"
        stroke="var(--r-line)"
      />
      {latticePts.map((p) => (
        <circle
          key={`${p[0]},${p[1]}`}
          cx={sx(p[0])}
          cy={sy(p[1])}
          r={3}
          fill="var(--r-muted)"
        />
      ))}
      <Arrow from={ANCHOR} vec={G1} color="var(--r-text)" label="g₁" />
      <Arrow from={ANCHOR} vec={G2} color="var(--r-text)" label="g₂" />
      <Arrow from={ANCHOR} vec={H1} color="var(--r-muted)" dashed label="h₁" />
      <Arrow from={ANCHOR} vec={H2} color="var(--r-muted)" dashed label="h₂" />
      {/* wrong answer from the long basis */}
      <line
        x1={sx(TARGET[0])}
        y1={sy(TARGET[1])}
        x2={sx(badPt[0])}
        y2={sy(badPt[1])}
        stroke="var(--r-muted)"
        strokeDasharray="3 4"
      />
      <g
        stroke="var(--r-text)"
        strokeWidth={2.5}
        transform={`translate(${sx(badPt[0])},${sy(badPt[1])})`}
      >
        <line x1={-6} y1={-6} x2={6} y2={6} />
        <line x1={-6} y1={6} x2={6} y2={-6} />
      </g>
      <text
        x={sx(badPt[0]) + 12}
        y={sy(badPt[1]) + 5}
        fontSize={13}
        fill="var(--r-text)"
      >
        {en ? "long basis" : "长基的结果"}
      </text>
      {/* right answer from the short basis */}
      <line
        x1={sx(TARGET[0])}
        y1={sy(TARGET[1])}
        x2={sx(goodPt[0])}
        y2={sy(goodPt[1])}
        stroke="var(--r-gold)"
        strokeWidth={2}
      />
      <circle
        cx={sx(goodPt[0])}
        cy={sy(goodPt[1])}
        r={8}
        fill="none"
        stroke="var(--r-gold)"
        strokeWidth={2.5}
      />
      <text
        x={sx(goodPt[0]) - 12}
        y={sy(goodPt[1]) + 22}
        fontSize={13}
        textAnchor="end"
        fill="var(--r-gold)"
      >
        {en ? "short basis" : "短基的结果"}
      </text>
      <rect
        x={sx(TARGET[0]) - 5}
        y={sy(TARGET[1]) - 5}
        width={10}
        height={10}
        fill="var(--r-gold)"
        transform={`rotate(45 ${sx(TARGET[0])} ${sy(TARGET[1])})`}
      />
      <text
        x={sx(TARGET[0]) + 12}
        y={sy(TARGET[1]) + 4}
        fontSize={14}
        fontStyle="italic"
        fill="var(--r-gold)"
      >
        t
      </text>
    </svg>
  );
}

const sample = (a: number[], b: number) => `${a[0]}·s₁ + ${a[1]}·s₂ ≈ ${b}`;

const article: Article = {
  kicker: ["前沿问题 · 密码学", "Frontier · Cryptography"],
  meta: [
    "约 25 分钟 · 前置：模运算、向量与线性方程组、基本概率",
    "About 25 min · Needs: modular arithmetic, vectors and linear systems, basic probability",
  ],
  neighbours: [
    "public-key",
    "one-way-functions",
    "quantum-shor",
    "error-correcting-codes",
  ],
  history: [
    [
      "1982",
      "A. Lenstra、H. Lenstra 与 Lovász 给出 LLL 算法：多项式时间内找到指数近似的短格基。",
      "A. Lenstra, H. Lenstra and Lovász give the LLL algorithm, which finds in polynomial time a lattice basis whose vectors are short up to an exponential factor.",
    ],
    [
      "1994",
      "Shor 提出分解整数与求离散对数的量子多项式时间算法，RSA 与椭圆曲线密码在量子计算机面前不再安全。",
      "Shor gives quantum polynomial-time algorithms for factoring and discrete logarithms, so RSA and elliptic-curve cryptography are no longer safe against quantum computers.",
    ],
    [
      "1996",
      "Ajtai 证明某类随机格问题至少与格上最坏情形问题一样难，首次把密码学的安全性建立在最坏情形难度之上。",
      "Ajtai shows that a family of random lattice problems is at least as hard as worst-case lattice problems, the first cryptographic construction secure under a worst-case assumption.",
    ],
    [
      "2005",
      "Regev 提出带误差学习（LWE）问题，证明其难度可由格上最坏情形问题经量子归约得到，并给出基于 LWE 的公钥加密方案。",
      "Regev introduces Learning With Errors, proves a quantum reduction from worst-case lattice problems to it, and builds a public-key encryption scheme on it.",
    ],
    [
      "2009",
      "Peikert 给出到 GapSVP 的经典归约（模数为指数级）；同年 Gentry 基于理想格构造出第一个全同态加密方案。",
      "Peikert gives a classical reduction to GapSVP (for exponentially large modulus); in the same year Gentry builds the first fully homomorphic encryption scheme from ideal lattices.",
    ],
    [
      "2010",
      "Lyubashevsky、Peikert 与 Regev 提出环上的 LWE，把密钥与密文缩小到近线性规模。",
      "Lyubashevsky, Peikert and Regev introduce Ring-LWE, shrinking keys and ciphertexts to nearly linear size.",
    ],
    [
      "2024",
      "NIST 发布 FIPS 203（ML-KEM，基于 Module-LWE）与 FIPS 204（ML-DSA），成为首批后量子密码标准。",
      "NIST publishes FIPS 203 (ML-KEM, based on Module-LWE) and FIPS 204 (ML-DSA), among the first post-quantum cryptography standards.",
    ],
  ],
  papers: [
    [
      "1982",
      "A. K. Lenstra, H. W. Lenstra Jr., L. Lovász. Factoring polynomials with rational coefficients. Mathematische Annalen 261(4).",
    ],
    [
      "1996",
      "M. Ajtai. Generating hard instances of lattice problems. Proceedings of the 28th ACM STOC.",
    ],
    [
      "2005",
      "O. Regev. On lattices, learning with errors, random linear codes, and cryptography. Proceedings of the 37th ACM STOC; Journal of the ACM 56(6), 2009.",
    ],
    [
      "2009",
      "C. Peikert. Public-key cryptosystems from the worst-case shortest vector problem. Proceedings of the 41st ACM STOC.",
    ],
    [
      "2010",
      "V. Lyubashevsky, C. Peikert, O. Regev. On ideal lattices and learning with errors over rings. EUROCRYPT 2010.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Shor&apos;s algorithm will break RSA and elliptic-curve cryptography the
        day a large quantum computer exists. Is there a hard problem that
        survives it, and can we trust that it is hard?
      </>
    ) : (
      <>
        一旦有了足够大的量子计算机，Shor 算法会同时攻破 RSA
        与椭圆曲线密码。有没有量子计算机也难以对付的难题？我们又凭什么相信它真的难？
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "A grid of points, and a noisy system of equations"
            : "一张点阵，和一组带噪声的方程"}
        </h2>
        <p>
          {en ? (
            <>
              Factoring and discrete logarithms are hard for classical computers
              but have a hidden periodic structure that the quantum Fourier
              transform finds. We want a problem with no such structure. One
              candidate lives in <i>lattices</i>: all integer combinations of a
              few basis vectors, a regular grid of points in space. The same
              grid can be described by a short, nearly orthogonal basis or by a
              long, skewed one.
            </>
          ) : (
            <>
              整数分解与离散对数对经典计算机很难，却藏着一种周期结构，量子傅里叶变换恰好能把它找出来。我们要找没有这种结构的问题，一个候选来自
              <i>格</i>
              ：由少数基向量的所有整数组合构成、空间中规则排列的点阵。同一张点阵，既可以用又短又近乎正交的基来描述，也可以用又长又歪斜的基来描述。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              With the short basis, finding the lattice point nearest to a given
              target is easy: express the target in the basis and round each
              coordinate. With the long basis the same rounding lands on a
              faraway point. The geometry of the grid is identical, yet the
              description decides whether the problem is easy or hard. This is
              the shape of a public-key system: a long basis is public, the
              short one is the trapdoor.
            </>
          ) : (
            <>
              有短基在手，找离目标最近的格点很容易：把目标写成基的坐标，逐个坐标取整即可。换成长基，同样的取整会落到很远的格点上。点阵的几何完全相同，描述方式却决定了问题是易是难。这就是公钥系统的轮廓：长基公开，短基是陷门。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Learning With Errors (<b>LWE</b>) packages the same idea as
              algebra. Take random linear equations modulo a number <M>q</M>,
              but let every right-hand side be off by a tiny error. Without the
              errors, Gaussian elimination solves the system at once. With them,
              each elimination step mixes errors together, and the answer
              dissolves into noise. Regev proved in 2005 that solving this noisy
              system is at least as hard as a worst-case lattice problem, and no
              efficient quantum algorithm for those lattice problems is known.
            </>
          ) : (
            <>
              带误差学习（<b>LWE</b>）把同一个想法写成了代数。取一批模 <M>q</M>{" "}
              的随机线性方程，但让每个方程的右端都偏离一个很小的误差。没有误差时，高斯消元立刻解出答案；有了误差，每一步消元都把误差混在一起，答案随之淹没在噪声里。Regev
              在 2005
              年证明：解这个带噪声的方程组，至少与格上某个最坏情形问题一样难；而对这些格问题，至今没有已知的高效量子算法。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>
          {en
            ? "A lattice by hand, then a toy LWE instance"
            : "先手算一张格，再手算一个玩具 LWE"}
        </h2>
        <p>
          {en ? (
            <>
              <b>The lattice.</b> Let <M>g</M>₁ = (4, 1) and <M>g</M>₂ = (−1,
              4). They are orthogonal, each of length √17, and generate a
              lattice of determinant 17. The vectors <M>h</M>₁ = <M>g</M>₁ +{" "}
              <M>g</M>₂ = (3, 5) and <M>h</M>₂ = <M>g</M>₁ + 2<M>g</M>₂ = (2, 9)
              generate <i>the same lattice</i>, but are long and nearly
              parallel. Take the lattice point 2<M>g</M>₁ + 3<M>g</M>₂ = (
              {TRUE_PT[0]}, {TRUE_PT[1]}) and add the error (1.2, −0.8) to get
              the target <M>t</M> = ({TARGET[0].toFixed(1)},{" "}
              {TARGET[1].toFixed(1)}). Rounding <M>t</M> in the short basis
              recovers ({goodPt[0]}, {goodPt[1]}), at distance{" "}
              {goodDist.toFixed(2)}. Rounding in the long basis returns (
              {badPt[0]}, {badPt[1]}), at distance {badDist.toFixed(2)}: a valid
              lattice point, but not the closest.
            </>
          ) : (
            <>
              <b>格。</b>设 <M>g</M>₁ = (4, 1)，<M>g</M>₂ = (−1,
              4)。两者正交，长度都是 √17，生成行列式为 17 的格。向量 <M>h</M>₁ ={" "}
              <M>g</M>₁ + <M>g</M>₂ = (3, 5) 与 <M>h</M>₂ = <M>g</M>₁ + 2
              <M>g</M>₂ = (2, 9) 生成<i>同一个格</i>
              ，但又长又接近平行。取格点 2<M>g</M>₁ + 3<M>g</M>₂ = ({TRUE_PT[0]}
              , {TRUE_PT[1]})，加上误差 (1.2, −0.8)，得到目标点 <M>t</M> = (
              {TARGET[0].toFixed(1)}, {TARGET[1].toFixed(1)}
              )。在短基下取整，恢复出 ({goodPt[0]}, {goodPt[1]})，距离{" "}
              {goodDist.toFixed(2)}；在长基下取整，得到 ({badPt[0]}, {badPt[1]}
              )，距离 {badDist.toFixed(2)}
              ：它确实是格点，却不是最近的那个。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "The same lattice with a short basis g (solid) and a long basis h (dashed). Babai rounding of the target t, the gold diamond, finds the nearest lattice point (gold ring) in the short basis but a distant point (cross) in the long one."
              : "同一张格的短基 g（实线）与长基 h（虚线）。对金色菱形标出的目标点 t 做 Babai 取整：短基找到最近格点（金色圆环），长基却落到远处的格点（叉号）。"
          }
        >
          <LatticeFigure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              <b>The equations.</b> Work modulo <M>q</M> = {Q}. A secret{" "}
              <M>s</M> = ({SECRET[0]}, {SECRET[1]}) is hidden, and we are given
              four noisy equations (each ≈ means &quot;equal up to an error in{" "}
              {"{−1, 0, 1}"}&quot;):
            </>
          ) : (
            <>
              <b>方程。</b>在模 <M>q</M> = {Q} 下工作。秘密向量 <M>s</M> = (
              {SECRET[0]}, {SECRET[1]}) 被藏起来，我们只拿到四个带噪声的方程（≈
              表示“相差一个取自 {"{−1, 0, 1}"} 的误差”）：
            </>
          )}
        </p>
        <p style={{ fontFamily: "var(--c-mono, monospace)", lineHeight: 1.9 }}>
          {A_ROWS.map((a, i) => (
            <span key={i}>
              {sample(a, B_VALS[i])}
              {i < A_ROWS.length - 1 ? <br /> : null}
            </span>
          ))}
        </p>
        <p>
          {en ? (
            <>
              With only {Q}² = {Q * Q} candidates we can try them all. Exactly{" "}
              {survivors.length} candidate leaves every residual inside{" "}
              {"{−1, 0, 1}"}: ({survivors[0].join(", ")}), the secret. For{" "}
              <M>n</M> = 500 and a modulus of a few thousand, the search space
              has more than 10¹⁷⁰⁰ elements.
            </>
          ) : (
            <>
              候选只有 {Q}² = {Q * Q} 个，可以全部试一遍。恰有{" "}
              {survivors.length} 个候选使每个残差都落在 {"{−1, 0, 1}"} 内：(
              {survivors[0].join(", ")}
              )，正是秘密。若 <M>n</M> = 500、模数为几千，搜索空间超过 10
              <sup>1700</sup> 个元素。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Why not eliminate instead? Multiply equation 1 by {elimK} and
              subtract it from equation 2: the <M>s</M>₁ terms cancel, leaving{" "}
              {elimCoef}·s₂ ≈ {elimRhs}, but the error is now e₂ − {elimK}·e₁ ={" "}
              {elimNoise}. The error has outgrown {"{−1, 0, 1}"} after one step,
              and the multiplier is essentially a random number mod {Q}, so
              after a few steps nothing is left of the signal.
            </>
          ) : (
            <>
              为什么不直接消元？把方程 1 乘以 {elimK} 后从方程 2 中减去：
              <M>s</M>₁ 的项消掉，得到 {elimCoef}·s₂ ≈ {elimRhs}，可误差变成了
              e₂ − {elimK}
              ·e₁ = {elimNoise}。一步消元，误差就已超出 {"{−1, 0, 1}"}
              ；而乘数本质上是模 {Q} 的随机数，几步之后信号荡然无存。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              <b>Encrypting one bit.</b> The public key is the table above and
              the secret key is <M>s</M>. To encrypt <M>μ</M> ∈ {"{0, 1}"}, add
              up the samples selected by <M>r</M> = ({R_SUBSET.join(", ")}) and
              add <M>μ</M>·⌊<M>q</M>/2⌋ = {HALF}·<M>μ</M> to the right-hand
              side. The ciphertext is (<M>c</M>₁, <M>c</M>₂) = (({enc1.c1[0]},{" "}
              {enc1.c1[1]}), {enc1.c2}) for <M>μ</M> = 1 and (({enc0.c1[0]},{" "}
              {enc0.c1[1]}), {enc0.c2}) for <M>μ</M> = 0. To decrypt, compute{" "}
              <M>c</M>₂ − ⟨<M>c</M>₁, <M>s</M>⟩ mod {Q}: this gives {enc1.noisy}{" "}
              and {enc0.noisy}. Each equals the error sum {errSum} plus <M>μ</M>
              ·{HALF}, and a value near 0 means 0 while a value near {HALF}{" "}
              means 1. Both bits are recovered correctly.
            </>
          ) : (
            <>
              <b>加密一个比特。</b>公钥就是上面那张表，私钥是 <M>s</M>。要加密{" "}
              <M>μ</M> ∈ {"{0, 1}"}，把 <M>r</M> = ({R_SUBSET.join(", ")})
              选中的样本相加，再在右端加上 <M>μ</M>·⌊<M>q</M>/2⌋ = {HALF}·
              <M>μ</M>。<M>μ</M> = 1 时密文 (<M>c</M>₁, <M>c</M>₂) = ((
              {enc1.c1[0]}, {enc1.c1[1]}), {enc1.c2})，<M>μ</M> = 0 时为 ((
              {enc0.c1[0]}, {enc0.c1[1]}), {enc0.c2})。解密时计算 <M>c</M>₂ − ⟨
              <M>c</M>₁, <M>s</M>⟩ mod {Q}，两个密文分别得到 {enc1.noisy} 与{" "}
              {enc0.noisy}
              。它们都等于误差之和 {errSum} 加上 <M>μ</M>·{HALF}：接近 0 判为
              0，接近 {HALF} 判为 1，两个比特都解对了。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Lattices, LWE, and the worst-case reduction"
            : "格、LWE 与最坏情形归约"}
        </h2>
        <p>
          {en ? (
            <>
              A <i>lattice</i> of rank <M>n</M> is <M>L</M>(<M>B</M>) = {"{"}
              <M>B</M>x : x ∈ ℤ<sup>n</sup>
              {"}"} for linearly independent columns of <M>B</M>. Write λ₁(
              <M>L</M>) for the length of a shortest nonzero vector. In{" "}
              <b>GapSVP</b>
              <sub>γ</sub> we are given <M>L</M> and a number <M>d</M>, and must
              say YES if λ₁(<M>L</M>) ≤ <M>d</M> and NO if λ₁(<M>L</M>) &gt; γ
              <M>d</M>. In <b>SIVP</b>
              <sub>γ</sub> we must output <M>n</M> linearly independent lattice
              vectors of length at most γ·λ<sub>n</sub>(<M>L</M>).
            </>
          ) : (
            <>
              秩为 <M>n</M> 的<i>格</i>是 <M>L</M>(<M>B</M>) = {"{"}
              <M>B</M>x : x ∈ ℤ<sup>n</sup>
              {"}"}，其中 <M>B</M> 的列线性无关。记 λ₁(<M>L</M>)
              为最短非零向量的长度。在 <b>GapSVP</b>
              <sub>γ</sub> 中，给定 <M>L</M> 与数 <M>d</M>，若 λ₁(<M>L</M>) ≤{" "}
              <M>d</M> 须答“是”，若 λ₁(<M>L</M>) &gt; γ<M>d</M> 须答“否”。在{" "}
              <b>SIVP</b>
              <sub>γ</sub> 中，要输出 <M>n</M> 个线性无关的格向量，长度都不超过
              γ·λ
              <sub>n</sub>(<M>L</M>)。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Fix integers <M>n</M>, <M>m</M>, a prime <M>q</M> and an error
              distribution χ on ℤ. For a secret <M>s</M> ∈ ℤ<sub>q</sub>
              <sup>n</sup>, an <i>LWE sample</i> is a pair
            </>
          ) : (
            <>
              固定整数 <M>n</M>、<M>m</M>，素数 <M>q</M>，以及 ℤ 上的误差分布
              χ。对秘密 <M>s</M> ∈ ℤ<sub>q</sub>
              <sup>n</sup>，一个 <i>LWE 样本</i>是一对
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`(a,\ b) \in \mathbb{Z}_q^{n} \times \mathbb{Z}_q, \qquad a \leftarrow \mathbb{Z}_q^{n} \text{ uniform}, \quad b = \langle a, s\rangle + e \bmod q, \quad e \leftarrow \chi.`}
        />
        <p>
          {en ? (
            <>
              <b>Search-LWE</b> asks to recover <M>s</M> from <M>m</M> samples;{" "}
              <b>Decision-LWE</b> asks to distinguish them from <M>m</M> pairs
              (a, b) with both coordinates uniform. The standard noise is the
              rounded Gaussian χ<sub>α</sub>: draw a real Gaussian of standard
              deviation α/√(2π), multiply by <M>q</M> and round. Stack the
              samples as <M>b</M> = <M>A</M>s + <M>e</M> mod <M>q</M> with{" "}
              <M>A</M> ∈ ℤ<sub>q</sub>
              <sup>m×n</sup>. Then <M>b</M> is close to a point of the{" "}
              <i>q-ary lattice</i>
            </>
          ) : (
            <>
              <b>搜索版 LWE</b> 要求由 <M>m</M> 个样本恢复 <M>s</M>；
              <b>判定版 LWE</b> 要求把它们与两个坐标都均匀随机的 <M>m</M> 对 (a,
              b) 区分开。标准的噪声是取整高斯分布 χ<sub>α</sub>：取标准差为
              α/√(2π) 的实高斯变量，乘以 <M>q</M> 再取整。把样本叠成矩阵形式{" "}
              <M>b</M> = <M>A</M>s + <M>e</M> mod <M>q</M>
              ，其中 <M>A</M> ∈ ℤ<sub>q</sub>
              <sup>m×n</sup>。于是 <M>b</M> 离下面的 <i>q 元格</i>很近：
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\Lambda_q(A) = \{\, y \in \mathbb{Z}^m : y \equiv A x \pmod q \ \text{ for some } x \in \mathbb{Z}^n \,\},`}
        />
        <p>
          {en
            ? "so Search-LWE is a bounded-distance decoding problem on a random lattice: find the lattice point within the small distance ‖e‖ of b."
            : "所以搜索版 LWE 就是随机格上的有界距离译码问题：找出与 b 的距离不超过 ‖e‖ 的那个格点。"}
        </p>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · Worst case to average case (Regev 2005)"
              : "定理 · 从最坏情形到平均情形（Regev 2005）"
          }
        >
          <p>
            {en
              ? "Let q ≤ poly(n) be prime and α ∈ (0, 1) with αq > 2√n. If some efficient algorithm solves Search-LWE with noise χ_α, then there is an efficient quantum algorithm that solves GapSVP_γ and SIVP_γ on every n-dimensional lattice, for"
              : "设素数 q ≤ poly(n)，α ∈ (0, 1) 且 αq > 2√n。若存在高效算法求解噪声为 χ_α 的搜索版 LWE，则存在高效的量子算法，对每个 n 维格求解 GapSVP_γ 与 SIVP_γ，其中"}
          </p>
          <MathFormula value={String.raw`\gamma = \widetilde{O}(n/\alpha).`} />
          <p>
            {en
              ? "Contrapositive: if no efficient quantum algorithm approximates these lattice problems within Õ(n/α) in the worst case, then LWE is hard on average for every efficient algorithm, classical or quantum."
              : "取逆否命题：若这些格问题在最坏情形下没有近似因子 Õ(n/α) 的高效量子算法，则 LWE 对一切高效算法（经典或量子）在平均意义下都是难的。"}
          </p>
        </Box>
        <p>
          {en ? (
            <>
              Decision-LWE is equivalent to Search-LWE for prime <M>q</M> ≤
              poly(n) (Regev 2005), so the pseudorandomness of <M>b</M> comes
              for free. The quantum step was later removed in part: Peikert
              (2009) gave a classical reduction when <M>q</M> is exponential in{" "}
              <M>n</M>, and Brakerski, Langlois, Peikert, Regev and Stehlé
              (2013) extended classical reductions to polynomial <M>q</M>, at
              the price of reducing from lattice problems in lower dimension.
            </>
          ) : (
            <>
              对素数 <M>q</M> ≤ poly(n)，判定版与搜索版等价（Regev 2005），所以{" "}
              <M>b</M>{" "}
              的伪随机性也随之而来。量子步骤后来部分被去掉：Peikert（2009）在{" "}
              <M>q</M> 为 <M>n</M>{" "}
              的指数时给出经典归约；Brakerski、Langlois、Peikert、Regev 与
              Stehlé（2013）把经典归约推广到多项式大小的 <M>q</M>
              ，代价是归约自维数更低的格问题。
            </>
          )}
        </p>
        <Box
          kind="lemma"
          title={
            en
              ? "Lemma · LWE encryption (Regev)"
              : "引理 · 基于 LWE 的加密（Regev）"
          }
        >
          <p>
            {en
              ? "Let the public key be (A, b = As + e) and encrypt μ ∈ {0, 1} with a uniformly random r ∈ {0, 1}^m:"
              : "公钥为 (A, b = As + e)。用均匀随机的 r ∈ {0, 1}^m 加密 μ ∈ {0, 1}："}
          </p>
          <MathFormula
            value={String.raw`c_1 = A^{\top} r \bmod q, \qquad c_2 = \langle b, r\rangle + \mu \lfloor q/2 \rfloor \bmod q.`}
          />
          <p>
            {en
              ? "Decryption is correct whenever |⟨e, r⟩| < q/4, and the scheme is semantically secure if Decision-LWE is hard and m ≥ (n + 1)log₂ q + 2k, where k is the security parameter."
              : "只要 |⟨e, r⟩| < q/4，解密就正确；若判定版 LWE 是难的，且 m ≥ (n + 1)log₂ q + 2k（k 为安全参数），则该方案满足语义安全。"}
          </p>
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why the scheme works, why it is secure, where the lattice enters"
            : "方案为何正确、为何安全、格从何处进入"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Correctness: the noise stays below q/4."
              : "正确性：噪声始终小于 q/4。"
          }
          open
        >
          <p>
            {en
              ? "Expand the decryption value, using b = As + e:"
              : "利用 b = As + e 展开解密所得的值："}
          </p>
          <MathFormula
            value={String.raw`c_2 - \langle c_1, s\rangle = \langle b, r\rangle - \langle A^{\top} r, s\rangle + \mu\lfloor q/2\rfloor = \langle e, r\rangle + \mu \lfloor q/2 \rfloor \pmod q.`}
          />
          <p>
            {en ? (
              <>
                If |⟨<M>e</M>, <M>r</M>⟩| &lt; <M>q</M>/4, this is within{" "}
                <M>q</M>/4 of 0 when <M>μ</M> = 0 and within <M>q</M>/4 of ⌊
                <M>q</M>/2⌋ when <M>μ</M> = 1, and the two ranges do not
                overlap. The toy instance above has |⟨<M>e</M>, <M>r</M>⟩| ≤ 4
                &lt; 17/4 for every choice of <M>r</M>. With Gaussian noise the
                sum of at most <M>m</M> errors has standard deviation at most{" "}
                <M>αq</M>√<M>m</M>/√(2π), so a choice such as α = O(1/(√
                <M>m</M>·ω(√log <M>n</M>))) makes decryption fail with
                negligible probability.
              </>
            ) : (
              <>
                若 |⟨<M>e</M>, <M>r</M>⟩| &lt; <M>q</M>/4，则 <M>μ</M> = 0
                时该值与 0 相差不到 <M>q</M>/4，<M>μ</M> = 1 时与 ⌊<M>q</M>/2⌋
                相差不到 <M>q</M>
                /4，两个范围互不重叠。上面的玩具实例对任意 <M>r</M> 都有 |⟨
                <M>e</M>, <M>r</M>⟩| ≤ 4 &lt; 17/4。对高斯噪声，至多 <M>m</M>{" "}
                个误差之和的标准差不超过 <M>αq</M>√<M>m</M>/√(2π)，取 α = O(1/(√
                <M>m</M>·ω(√log <M>n</M>)))
                这样的值，就能让解密失败的概率可忽略。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "Security: swap the key for noise, then the ciphertext is uniform."
              : "安全性：先把公钥换成噪声，密文随即变成均匀随机。"
          }
        >
          <p>
            {en ? (
              <>
                By Decision-LWE, replacing <M>b</M> with a uniform vector
                changes an efficient adversary&apos;s advantage by at most the
                LWE advantage. Now <M>M</M> = [<M>A</M> | <M>b</M>] is a uniform{" "}
                <M>m</M> × (<M>n</M> + 1) matrix over ℤ<sub>q</sub>, and the
                ciphertext is (<M>M</M>
                <sup>⊤</sup>
                <M>r</M>) plus a message-dependent shift in the last coordinate.
                For <M>r</M> ≠ <M>r′</M> in {"{0, 1}"}
                <sup>m</sup>, the difference <M>r</M> − <M>r′</M> is a nonzero
                vector mod <M>q</M>, so <M>M</M>
                <sup>⊤</sup>(<M>r</M> − <M>r′</M>) is uniform: the maps <M>r</M>{" "}
                ↦ <M>M</M>
                <sup>⊤</sup>
                <M>r</M> form a pairwise independent family. The leftover hash
                lemma bounds the statistical distance of (<M>M</M>, <M>M</M>
                <sup>⊤</sup>
                <M>r</M>) from uniform by <sup>1</sup>⁄<sub>2</sub>√(<M>q</M>
                <sup>n+1</sup>/2<sup>m</sup>), which is at most 2<sup>−k</sup>{" "}
                when <M>m</M> ≥ (<M>n</M> + 1)log₂ <M>q</M> + 2k. Then the
                ciphertext is nearly independent of <M>μ</M>.
              </>
            ) : (
              <>
                由判定版 LWE，把 <M>b</M>{" "}
                换成均匀随机向量，至多让高效敌手的优势改变一个 LWE 优势。此时{" "}
                <M>M</M> = [<M>A</M> | <M>b</M>] 是 ℤ<sub>q</sub> 上均匀的{" "}
                <M>m</M> × (<M>n</M> + 1) 矩阵，密文就是 <M>M</M>
                <sup>⊤</sup>
                <M>r</M>，再在最后一个坐标上加一个依赖于消息的平移。对{" "}
                {"{0, 1}"}
                <sup>m</sup> 中的 <M>r</M> ≠ <M>r′</M>，差 <M>r</M> − <M>r′</M>{" "}
                模 <M>q</M> 非零，所以 <M>M</M>
                <sup>⊤</sup>(<M>r</M> − <M>r′</M>) 均匀分布：映射 <M>r</M> ↦{" "}
                <M>M</M>
                <sup>⊤</sup>
                <M>r</M> 构成一个两两独立的函数族。剩余哈希引理给出 (<M>M</M>,{" "}
                <M>M</M>
                <sup>⊤</sup>
                <M>r</M>) 与均匀分布的统计距离不超过 ½√(<M>q</M>
                <sup>n+1</sup>/2<sup>m</sup>)，当 <M>m</M> ≥ (<M>n</M> + 1)log₂{" "}
                <M>q</M> + 2k 时不超过 2<sup>−k</sup>。于是密文几乎与 <M>μ</M>{" "}
                无关。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "The lattice: LWE is bounded-distance decoding."
              : "格的出场：LWE 就是有界距离译码。"
          }
        >
          <p>
            {en ? (
              <>
                The set Λ<sub>q</sub>(<M>A</M>) has index <M>q</M>
                <sup>m−n</sup> in ℤ<sup>m</sup> and contains <M>q</M>ℤ
                <sup>m</sup>. For uniform <M>A</M>, each fixed nonzero <M>y</M>{" "}
                ∈ ℤ<sub>q</sub>
                <sup>m</sup> lies in it with probability about <M>q</M>
                <sup>n−m</sup>. A union bound over all short integer vectors
                shows that, with high probability, λ₁(Λ<sub>q</sub>(<M>A</M>))
                is of order <M>q</M>
                <sup>1−n/m</sup>√<M>m</M> (or <M>q</M> itself, if smaller), far
                above ‖<M>e</M>‖ ≈ α<M>q</M>√<M>m</M>. So the lattice point{" "}
                <M>A</M>s mod <M>q</M> is the unique one within distance ‖
                <M>e</M>‖ of <M>b</M>: any algorithm that solves
                bounded-distance decoding on random <M>q</M>-ary lattices solves
                LWE, and the secret is read off from the decoded point by linear
                algebra.
              </>
            ) : (
              <>
                集合 Λ<sub>q</sub>(<M>A</M>) 在 ℤ<sup>m</sup> 中的指标为{" "}
                <M>q</M>
                <sup>m−n</sup>，且包含 <M>q</M>ℤ<sup>m</sup>。对均匀的 <M>A</M>
                ，每个固定的非零 <M>y</M> ∈ ℤ<sub>q</sub>
                <sup>m</sup> 属于它的概率约为 <M>q</M>
                <sup>n−m</sup>。对所有短整数向量做并集界可知，λ₁(Λ<sub>q</sub>(
                <M>A</M>)) 以高概率达到 <M>q</M>
                <sup>1−n/m</sup>√<M>m</M> 的量级（若更小则为 <M>q</M>{" "}
                本身），远大于 ‖<M>e</M>‖ ≈ α<M>q</M>√<M>m</M>。因此格点{" "}
                <M>A</M>s mod <M>q</M> 是与 <M>b</M> 距离不超过 ‖<M>e</M>‖
                的唯一格点：任何能在随机 <M>q</M>{" "}
                元格上做有界距离译码的算法都能解
                LWE，再用线性代数就能从译码结果读出秘密。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Sketch of Regev's reduction: use the LWE solver to sample narrower Gaussians."
              : "Regev 归约的梗概：借 LWE 求解器抽出更窄的高斯样本。"
          }
        >
          <p>
            {en ? (
              <>
                This is a sketch; the full proof takes many pages. Given a
                lattice <M>L</M>, one can easily draw samples from the discrete
                Gaussian <M>D</M>
                <sub>L,r</sub> for a huge width <M>r</M>. The reduction
                repeatedly turns samples of width <M>r</M> into samples of width{" "}
                <M>r</M>√<M>n</M>/(α<M>q</M>), which is below <M>r</M>/2 because
                α<M>q</M> &gt; 2√<M>n</M>. The classical half of the step uses
                the LWE solver to solve bounded-distance decoding on the dual
                lattice <M>L</M>* from the width-<M>r</M> samples. The quantum
                half builds a superposition over <M>L</M> with Gaussian weights,
                uses the decoder to erase the information about which point of{" "}
                <M>L</M> was chosen, and applies the quantum Fourier transform,
                which yields a Gaussian state on <M>L</M> of the smaller width.
                After polynomially many rounds the width reaches about <M>√n</M>
                ·λ<sub>n</sub>(<M>L</M>) up to polylogarithmic factors, and the
                samples contain <M>n</M> independent short vectors: a solution
                to SIVP, and from it to GapSVP. The quantum Fourier transform is
                exactly the step for which no classical substitute is known in
                this regime.
              </>
            ) : (
              <>
                这只是梗概，完整证明要许多页。给定格 <M>L</M>，对很大的宽度{" "}
                <M>r</M> 很容易采到离散高斯分布 <M>D</M>
                <sub>L,r</sub> 的样本。归约一轮轮地把宽度为 <M>r</M>{" "}
                的样本变成宽度为 <M>r</M>√<M>n</M>/(α<M>q</M>) 的样本；由于 α
                <M>q</M> &gt; 2√<M>n</M>
                ，新宽度小于 <M>r</M>/2。每一轮的经典部分，是用 LWE
                求解器在对偶格 <M>L</M>* 上，借助宽度为 <M>r</M>{" "}
                的样本做有界距离译码。量子部分，是在 <M>L</M>{" "}
                上按高斯权重制备叠加态，用译码器抹去“选中了 <M>L</M>{" "}
                中哪个点”的信息，再作量子傅里叶变换，得到更窄宽度的高斯态。经过多项式轮后，宽度降到约{" "}
                <M>√n</M>·λ<sub>n</sub>(<M>L</M>
                )（至多差多对数因子），样本里含有 <M>n</M>{" "}
                个线性无关的短向量，也就得到 SIVP 的解，进而得到 GapSVP
                的解。这里的量子傅里叶变换，正是目前在这一参数范围内找不到经典替代的一步。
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
            ? "Is there a subexponential algorithm, classical or quantum, for approximate shortest vector problems with polynomial factors? The best known algorithms (lattice sieving, BKZ) take time 2^{Θ(n)}, and a claimed quantum polynomial-time algorithm for LWE posted in April 2024 was withdrawn after a gap was found in its analysis."
            : "对多项式近似因子的最短向量问题，是否存在次指数时间的算法（经典或量子）？已知的最好算法（格筛法、BKZ）需要 2^{Θ(n)} 时间；2024 年 4 月有人预印本声称给出 LWE 的量子多项式时间算法，随后因分析中发现漏洞而撤回。"}
        </li>
        <li>
          {en
            ? "How far is the cryptographic regime from NP-hardness? GapSVP is NP-hard under randomized reductions only for factors up to about n^{c/log log n} (Haviv–Regev 2007), whereas it lies in NP ∩ coAM for γ ≥ √n (Goldreich–Goldwasser 1998), so NP-hardness there would collapse the polynomial hierarchy. Cryptography uses γ around n, and its hardness is not tied to any complexity class."
            : "密码学所用的参数离 NP 难度还有多远？GapSVP 仅在近似因子不超过约 n^{c/log log n} 时，才在随机归约下被证明是 NP 难的（Haviv–Regev 2007）；而当 γ ≥ √n 时它属于 NP ∩ coAM（Goldreich–Goldwasser 1998），在那里证明 NP 难会导致多项式层级坍缩。密码学用的 γ 约为 n，其难度并不挂靠任何复杂性类。"}
        </li>
        <li>
          {en
            ? "Do the algebraic structures behind Ring-LWE and Module-LWE, which make ML-KEM practical, weaken it? For some ideal-lattice problems there are quantum algorithms that beat the general case at certain large approximation factors, but they do not reach the factors used in practice and no attack on Ring-LWE or Module-LWE follows from them."
            : "让 ML-KEM 得以实用的 Ring-LWE 与 Module-LWE 的代数结构，会不会削弱安全性？对某些理想格问题，已有量子算法在较大的近似因子上胜过一般格的结果，但这些因子达不到实际使用的参数，也没有由此得出针对 Ring-LWE 或 Module-LWE 的攻击。"}
        </li>
        <li>
          {en
            ? "What is the exact bit security of ML-KEM parameters? Estimates rely on cost models for sieving and BKZ (such as core-SVP) that ignore memory-access costs and polynomial factors, and experts disagree about how pessimistic they should be."
            : "ML-KEM 参数的精确比特安全强度是多少？现有估计依赖格筛与 BKZ 的成本模型（例如 core-SVP），这些模型忽略了内存访问代价与多项式因子，它们该有多保守，专家们意见不一。"}
        </li>
      </ol>
    ),
  }),
};

export default article;
