"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// Toy run of Shor's algorithm: N = 15, a = 7, a Q = 16 register (real runs need Q ≥ N²).
const N = 15;
const A = 7;
const Q = 16;
const modPow = (b: number, e: number, m: number) => {
  let r = 1;
  for (let i = 0; i < e; i++) r = (r * b) % m;
  return r;
};
const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
const fValues = Array.from({ length: Q }, (_, x) => modPow(A, x, N));
const order = fValues.findIndex((v, x) => x > 0 && v === 1);
const half = modPow(A, order / 2, N);
const factors = [gcd(half - 1, N), gcd(half + 1, N)];
// Measure the second register and suppose it shows f(2); the first register keeps x ≡ 2 (mod r).
const observed = fValues[2];
const support = fValues
  .map((v, x) => (v === observed ? x : -1))
  .filter((x) => x >= 0);
const qftProb = Array.from({ length: Q }, (_, y) => {
  let re = 0;
  let im = 0;
  for (const x of support) {
    re += Math.cos((2 * Math.PI * x * y) / Q);
    im += Math.sin((2 * Math.PI * x * y) / Q);
  }
  const p = (re * re + im * im) / (support.length * Q);
  return Math.round(p * 1e9) / 1e9;
});
const peaks = qftProb.map((p, y) => (p > 0 ? y : -1)).filter((y) => y >= 0);

const BAR_X = (i: number) => 52 + i * 29;

function ShorFigure({ en }: { en: boolean }) {
  const topBase = 140;
  const lowBase = 305;
  return (
    <svg
      viewBox="0 0 540 330"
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
          ? "Top: the periodic values of 7^x mod 15. Bottom: after the Fourier transform, probability concentrates on multiples of 4"
          : "上：7^x mod 15 的周期性取值；下：傅里叶变换后，概率集中在 4 的倍数上"
      }
    >
      <text x={20} y={22} fontSize="14" fill="var(--r-text)">
        {`f(x) = ${A}^x mod ${N}`}
      </text>
      {fValues.map((v, x) => {
        const h = (v / N) * 90;
        const kept = v === observed;
        return (
          <g key={x}>
            <rect
              x={BAR_X(x)}
              y={topBase - h}
              width={19}
              height={h}
              fill={kept ? "var(--r-gold)" : "var(--r-line)"}
            />
            <text
              x={BAR_X(x) + 9.5}
              y={topBase - h - 5}
              fontSize="13"
              textAnchor="middle"
              fill="var(--r-muted)"
            >
              {v}
            </text>
            <text
              x={BAR_X(x) + 9.5}
              y={topBase + 17}
              fontSize="13"
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {x}
            </text>
          </g>
        );
      })}
      <text x={20} y={190} fontSize="14" fill="var(--r-text)">
        {en
          ? `After seeing f = ${observed} and applying the QFT: Pr[y]`
          : `观测到 f = ${observed} 后做 QFT：Pr[y]`}
      </text>
      {qftProb.map((p, y) => {
        const h = p * 280;
        return (
          <g key={y}>
            <rect
              x={BAR_X(y)}
              y={lowBase - 17 - h}
              width={19}
              height={h}
              fill="var(--r-accent)"
            />
            {p > 0 && (
              <text
                x={BAR_X(y) + 9.5}
                y={lowBase - 22 - h}
                fontSize="13"
                textAnchor="middle"
                fill="var(--r-accent)"
              >
                {p.toString()}
              </text>
            )}
            <text
              x={BAR_X(y) + 9.5}
              y={lowBase}
              fontSize="13"
              textAnchor="middle"
              fill="var(--r-text)"
            >
              {y}
            </text>
          </g>
        );
      })}
      <line
        x1={48}
        x2={520}
        y1={topBase}
        y2={topBase}
        stroke="var(--r-muted)"
      />
      <line
        x1={48}
        x2={520}
        y1={lowBase - 17}
        y2={lowBase - 17}
        stroke="var(--r-muted)"
      />
    </svg>
  );
}

const article: Article = {
  kicker: [
    "研究主线 · 学习、量子与博弈",
    "Research line · Learning, quantum & games",
  ],
  meta: [
    "约 30 分钟 · 前置：复数、模运算、矩阵乘向量",
    "About 30 min · Needs: complex numbers, modular arithmetic, matrix–vector products",
  ],
  neighbours: [
    "primality",
    "public-key",
    "one-way-functions",
    "connections",
    "p-vs-np",
  ],
  history: [
    [
      "1982",
      "Feynman 指出经典计算机模拟量子系统似乎需要指数代价，建议用量子系统本身来计算。",
      "Feynman observes that simulating quantum systems classically seems to cost exponential time and proposes computing with quantum systems themselves.",
    ],
    [
      "1985",
      "Deutsch 定义通用量子图灵机。",
      "Deutsch defines the universal quantum Turing machine.",
    ],
    [
      "1993",
      "Bernstein 与 Vazirani 奠定量子复杂性理论，定义 BQP。",
      "Bernstein and Vazirani lay the foundations of quantum complexity theory, defining BQP.",
    ],
    [
      "1994",
      "Simon 给出量子相对经典随机算法的指数级查询分离；同年 Shor 给出分解整数和离散对数的多项式时间量子算法。",
      "Simon gives an exponential query separation between quantum and classical randomized algorithms; the same year Shor gives polynomial-time quantum algorithms for factoring and discrete logarithms.",
    ],
    [
      "1996",
      "Grover 给出用约 √N 次查询的量子搜索算法。",
      "Grover gives a quantum search algorithm using about √N queries.",
    ],
    [
      "2001",
      "Vandersypen 等人在核磁共振装置上运行 Shor 算法，分解了 15。",
      "Vandersypen and colleagues run Shor's algorithm on an NMR device and factor 15.",
    ],
    [
      "2024",
      "NIST 发布首批后量子密码标准 FIPS 203、204、205。",
      "NIST publishes the first post-quantum cryptography standards, FIPS 203, 204 and 205.",
    ],
  ],
  papers: [
    [
      "1997",
      "P. W. Shor. Polynomial-time algorithms for prime factorization and discrete logarithms on a quantum computer. SIAM Journal on Computing 26(5), 1997.",
    ],
    [
      "1997",
      "E. Bernstein, U. Vazirani. Quantum complexity theory. SIAM Journal on Computing 26(5), 1997.",
    ],
    [
      "1997",
      "D. R. Simon. On the power of quantum computation. SIAM Journal on Computing 26(5), 1997.",
    ],
    [
      "2000",
      "M. A. Nielsen, I. L. Chuang. Quantum Computation and Quantum Information. Cambridge University Press, 2000.",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        What exactly can a quantum computer do faster than a classical one? The
        sharpest known answer: factor an <M>n</M>-digit integer in time
        polynomial in <M>n</M>, where the best known classical algorithms take
        time exponential in a power of <M>n</M>.
      </>
    ) : (
      <>
        量子计算机究竟在什么事情上比经典计算机快？目前最鲜明的答案是：在关于位数{" "}
        <M>n</M> 的多项式时间内分解 <M>n</M>{" "}
        位整数，而已知最好的经典算法需要关于 <M>n</M> 的某个幂次的指数时间。
      </>
    ),
    intuition: (
      <>
        <h2>
          {en
            ? "Interference, not parallel guessing"
            : "靠的是干涉，不是并行瞎猜"}
        </h2>
        <p>
          {en ? (
            <>
              A register of <M>q</M> qubits is described by 2<sup>q</sup>{" "}
              complex <b>amplitudes</b>, one per bit string; measuring it
              returns string <M>x</M> with probability |α<sub>x</sub>|
              <sup>2</sup>. Gates are unitary matrices acting on this vector.
              The popular slogan &ldquo;it tries all answers at once&rdquo; is
              misleading: a measurement shows only one string, chosen at random,
              so a uniform superposition alone is no better than a coin toss.
            </>
          ) : (
            <>
              <M>q</M> 个量子比特的寄存器由 2<sup>q</sup> 个复数
              <b>振幅</b>描述，每个比特串一个；测量时得到串 <M>x</M> 的概率是 |α
              <sub>x</sub>|<sup>2</sup>
              。量子门是作用在这个向量上的酉矩阵。流行说法「同时尝试所有答案」会误导人：测量只给出一个随机的串，单靠均匀叠加并不比掷硬币强。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              The real resource is <b>interference</b>. Amplitudes can be
              negative or complex, so contributions to the same outcome can
              cancel or reinforce. A quantum algorithm is a choreography that
              makes wrong answers cancel and the useful ones add up.
            </>
          ) : (
            <>
              真正的资源是<b>干涉</b>
              。振幅可以是负数乃至复数，通向同一个结果的几条路径可以互相抵消，也可以互相加强。量子算法就是一套编排：让错误答案相互抵消，让有用的答案叠加放大。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Shor&apos;s insight was that factoring reduces to finding a{" "}
              <i>period</i>, and periods are exactly what the Fourier transform
              detects. Put a periodic pattern into the amplitudes, apply the
              quantum Fourier transform, and the amplitudes pile up on multiples
              of the frequency, revealing the period after a few measurements.
            </>
          ) : (
            <>
              Shor 的洞见在于：分解整数可以归结为找<i>周期</i>
              ，而周期正是傅里叶变换擅长探测的东西。把周期性写进振幅，做量子傅里叶变换，振幅就会堆积在频率的整数倍上，测几次就能读出周期。
            </>
          )}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? `Factor ${N} by hand` : `亲手分解 ${N}`}</h2>
        <p>
          {en ? (
            <>
              Pick <M>a</M> = {A}, coprime to {N}. The powers {A}
              <sup>x</sup> mod {N} run {fValues.slice(0, order + 1).join(", ")},
              … so the order is <M>r</M> = {order}. Since <M>r</M> is even, {A}
              <sup>r/2</sup> mod {N} = {half}, and gcd({half} − 1, {N}) ={" "}
              {factors[0]}, gcd({half} + 1, {N}) = {factors[1]}. The only step a
              classical computer cannot do quickly for large <M>N</M> is finding{" "}
              <M>r</M>.
            </>
          ) : (
            <>
              取与 {N} 互素的 <M>a</M> = {A}。{A}
              <sup>x</sup> mod {N} 依次是{" "}
              {fValues.slice(0, order + 1).join("、")}
              、…，所以阶 <M>r</M> = {order}。<M>r</M> 是偶数，{A}
              <sup>r/2</sup> mod {N} = {half}，于是 gcd({half} − 1, {N}) ={" "}
              {factors[0]}，gcd({half} + 1, {N}) = {factors[1]}
              。对大的 <M>N</M>，经典计算机唯一做不快的一步就是求 <M>r</M>。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? `Top: f(x) = ${A}^x mod ${N} on x = 0, …, ${Q - 1}, with period ${order}. Measuring the second register and seeing ${observed} leaves an equal superposition of the gold columns x = ${support.join(", ")}. Bottom: after the quantum Fourier transform on ${Q} values, all probability sits on y = ${peaks.join(", ")}, the multiples of ${Q}/${order}; every other amplitude cancels. (A real run needs a register of size Q ≥ N², where the peaks are sharp but not exact.)`
              : `上：x = 0, …, ${Q - 1} 时 f(x) = ${A}^x mod ${N}，周期为 ${order}。测量第二个寄存器看到 ${observed} 后，第一个寄存器成为金色各列 x = ${support.join("、")} 的等权叠加。下：对 ${Q} 个值做量子傅里叶变换后，全部概率落在 y = ${peaks.join("、")}，即 ${Q}/${order} 的倍数上，其余振幅全部抵消。（真实运行需要 Q ≥ N² 的寄存器，那时峰很尖，但不再恰好落在整数上。）`
          }
        >
          <ShorFigure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              Each measurement gives <M>y</M> = <M>k</M> · {Q}/<M>r</M> for a
              random <M>k</M>. Reading off <M>y</M>/{Q} = <M>k</M>/<M>r</M> in
              lowest terms gives <M>r</M> whenever gcd(<M>k</M>, <M>r</M>) = 1;
              for instance <M>y</M> = 4 gives 1/4. A couple of repetitions
              suffice.
            </>
          ) : (
            <>
              每次测量得到 <M>y</M> = <M>k</M> · {Q}/<M>r</M>，<M>k</M> 随机。把{" "}
              <M>y</M>/{Q} = <M>k</M>/<M>r</M> 约成最简分数，只要 gcd(<M>k</M>,{" "}
              <M>r</M>) = 1 就读出了 <M>r</M>：例如 <M>y</M> = 4 给出
              1/4。重复几次即可。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>{en ? "BQP and Shor's theorem" : "BQP 与 Shor 定理"}</h2>
        <p>
          {en ? (
            <>
              <b>BQP</b> is the class of decision problems solved by a uniform
              family of polynomial-size quantum circuits that answers correctly
              with probability at least 2/3 on every input. It satisfies BPP ⊆
              BQP ⊆ PP ⊆ PSPACE. The key gate is the quantum Fourier transform
              on <M>Q</M> = 2<sup>q</sup> values, which needs only O(<M>q</M>
              <sup>2</sup>) elementary gates even though it is a 2<sup>q</sup> ×
              2<sup>q</sup> matrix.
            </>
          ) : (
            <>
              <b>BQP</b>{" "}
              是这样一类判定问题：存在一族一致生成的多项式规模量子电路，在每个输入上以至少
              2/3 的概率答对。已知 BPP ⊆ BQP ⊆ PP ⊆ PSPACE。核心门是 <M>Q</M> =
              2<sup>q</sup> 个值上的量子傅里叶变换：它虽是 2<sup>q</sup> × 2
              <sup>q</sup> 的矩阵，却只要 O(<M>q</M>
              <sup>2</sup>) 个基本门。
            </>
          )}
        </p>
        <MathFormula
          value={String.raw`\mathrm{QFT}_Q:\; |x\rangle \;\longmapsto\; \frac{1}{\sqrt{Q}} \sum_{y=0}^{Q-1} e^{2\pi i\, xy/Q}\, |y\rangle`}
        />
        <Box
          kind="theorem"
          title={en ? "Theorem · Shor 1994" : "定理 · Shor 1994"}
        >
          <p>
            {en
              ? "There is a quantum algorithm that, given an integer N, outputs its prime factorization with probability at least 2/3 using a number of elementary gates polynomial in log N. The same holds for discrete logarithms modulo a prime. In particular, the decision versions of both problems lie in BQP."
              : "存在量子算法：给定整数 N，使用关于 log N 多项式个基本门，以至少 2/3 的概率输出 N 的素因子分解。模素数的离散对数同样如此。特别地，两者的判定版本都属于 BQP。"}
          </p>
          <MathFormula
            value={String.raw`\textsf{Factoring},\ \textsf{DiscreteLog} \in \mathsf{BQP}`}
          />
        </Box>
        <p>
          {en
            ? "No polynomial-time classical algorithm for factoring is known. The best, the number field sieve, runs in heuristic time exp(O((log N)^(1/3) (log log N)^(2/3))). RSA and elliptic-curve cryptography rest on these problems, which is why post-quantum standards switched to lattices and hash functions."
            : "目前没有已知的经典多项式时间分解算法。最好的数域筛法启发式地用时 exp(O((log N)^(1/3) (log log N)^(2/3)))。RSA 与椭圆曲线密码正建立在这两个问题上，所以后量子标准改用了格与哈希函数。"}
        </p>
      </>
    ),
    proof: (
      <>
        <h2>{en ? "The algorithm and why it works" : "算法与它为何正确"}</h2>
        <Step
          n={en ? "1" : "一"}
          idea={en ? "Factoring reduces to order finding." : "分解归结为求阶。"}
          open
        >
          <p>
            {en ? (
              <>
                Handle even <M>N</M> and prime powers classically. Otherwise
                pick a random <M>a</M> in [2, <M>N</M> − 1]; if gcd(<M>a</M>,{" "}
                <M>N</M>) &gt; 1 we are done. Let <M>r</M> be the order of{" "}
                <M>a</M> mod <M>N</M>. If <M>r</M> is even and <M>a</M>
                <sup>r/2</sup> ≢ −1, then <M>N</M> divides (<M>a</M>
                <sup>r/2</sup> − 1)(<M>a</M>
                <sup>r/2</sup> + 1) but neither factor, so gcd(<M>a</M>
                <sup>r/2</sup> − 1, <M>N</M>) is a nontrivial divisor. By the
                Chinese remainder theorem, when <M>N</M> has at least two
                distinct odd prime factors this happens with probability at
                least 1/2 over <M>a</M>.
              </>
            ) : (
              <>
                <M>N</M> 为偶数或素数幂的情形用经典方法处理。否则随机取 <M>a</M>{" "}
                ∈ [2, <M>N</M> − 1]；若 gcd(<M>a</M>, <M>N</M>) &gt; 1
                已经找到因子。令 <M>r</M> 为 <M>a</M> 模 <M>N</M> 的阶。若{" "}
                <M>r</M> 为偶数且 <M>a</M>
                <sup>r/2</sup> ≢ −1，则 <M>N</M> 整除 (<M>a</M>
                <sup>r/2</sup> − 1)(<M>a</M>
                <sup>r/2</sup> + 1) 却不整除其中任何一个，于是 gcd(<M>a</M>
                <sup>r/2</sup> − 1, <M>N</M>) 是非平凡因子。由中国剩余定理，当{" "}
                <M>N</M> 至少有两个不同的奇素因子时，对随机的 <M>a</M>{" "}
                这件事发生的概率至少 1/2。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en ? "Write the period into the amplitudes." : "把周期写进振幅。"
          }
        >
          <p>
            {en ? (
              <>
                Choose <M>Q</M> = 2<sup>q</sup> with <M>N</M>
                <sup>2</sup> ≤ <M>Q</M> &lt; 2<M>N</M>
                <sup>2</sup>. Hadamard gates prepare the uniform superposition
                of |<M>x</M>⟩ for 0 ≤ <M>x</M> &lt; <M>Q</M>; reversible
                repeated squaring computes |<M>x</M>⟩|<M>a</M>
                <sup>x</sup> mod <M>N</M>⟩ with polynomially many gates.
                Measuring the second register leaves the first in an equal
                superposition of <M>x</M>
                <sub>0</sub>, <M>x</M>
                <sub>0</sub> + <M>r</M>, <M>x</M>
                <sub>0</sub> + 2<M>r</M>, …: a comb with spacing <M>r</M> and an
                unknown offset.
              </>
            ) : (
              <>
                取 <M>Q</M> = 2<sup>q</sup>，使 <M>N</M>
                <sup>2</sup> ≤ <M>Q</M> &lt; 2<M>N</M>
                <sup>2</sup>。Hadamard 门制备 0 ≤ <M>x</M> &lt; <M>Q</M> 上 |
                <M>x</M>⟩ 的均匀叠加；用可逆的反复平方法，以多项式个门算出 |
                <M>x</M>⟩|<M>a</M>
                <sup>x</sup> mod <M>N</M>⟩。测量第二个寄存器后，第一个寄存器成为{" "}
                <M>x</M>
                <sub>0</sub>, <M>x</M>
                <sub>0</sub> + <M>r</M>, <M>x</M>
                <sub>0</sub> + 2<M>r</M>, … 的等权叠加：一把间距为 <M>r</M>
                、起点未知的梳子。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "The Fourier transform turns the comb into peaks."
              : "傅里叶变换把梳子变成尖峰。"
          }
        >
          <p>
            {en ? (
              <>
                After QFT<sub>Q</sub>, the amplitude of |<M>y</M>⟩ is a
                geometric sum Σ<sub>j</sub> e<sup>2πi(x₀ + jr)y/Q</sup>. The
                offset contributes only a phase of modulus 1, which measurement
                ignores. The terms add coherently when <M>ry</M>/<M>Q</M> is
                close to an integer and cancel otherwise. A careful estimate
                shows that for each <M>k</M> in [0, <M>r</M>), the unique{" "}
                <M>y</M> with |<M>y</M>/<M>Q</M> − <M>k</M>/<M>r</M>| ≤ 1/(2
                <M>Q</M>) is observed with probability at least about 4/(π
                <sup>2</sup>
                <M>r</M>), so such a <M>y</M> appears with constant probability.
                When <M>r</M> divides <M>Q</M>, as in the figure, the peaks are
                exact.
              </>
            ) : (
              <>
                做完 QFT<sub>Q</sub> 后，|<M>y</M>⟩ 的振幅是几何级数 Σ
                <sub>j</sub> e<sup>2πi(x₀ + jr)y/Q</sup>
                。起点只贡献一个模为 1 的相位，测量看不到它。当 <M>ry</M>/
                <M>Q</M>{" "}
                接近整数时各项同相叠加，否则互相抵消。细致估计表明：对每个{" "}
                <M>k</M> ∈ [0, <M>r</M>)，满足 |<M>y</M>/<M>Q</M> − <M>k</M>/
                <M>r</M>| ≤ 1/(2<M>Q</M>) 的唯一 <M>y</M> 被测到的概率至少约为
                4/(π<sup>2</sup>
                <M>r</M>)，所以以常数概率会测到这样的 <M>y</M>。若 <M>r</M> 整除{" "}
                <M>Q</M>（如图中），峰就恰好落在整数上。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={en ? "Continued fractions recover r." : "连分数还原 r。"}
        >
          <p>
            {en ? (
              <>
                We know <M>y</M>/<M>Q</M> to within 1/(2<M>Q</M>) ≤ 1/(2
                <M>N</M>
                <sup>2</sup>) &lt; 1/(2<M>r</M>
                <sup>2</sup>) of <M>k</M>/<M>r</M>. By Legendre&apos;s theorem
                on Diophantine approximation, any fraction that close is a
                convergent of the continued fraction of <M>y</M>/<M>Q</M>, so
                computing the convergents with denominator below <M>N</M> yields{" "}
                <M>k</M>/<M>r</M> in lowest terms. If gcd(<M>k</M>, <M>r</M>) =
                1, the denominator is <M>r</M>, and this happens with
                probability φ(<M>r</M>)/<M>r</M> = Ω(1/log log <M>r</M>).
                Checking <M>a</M>
                <sup>r</sup> ≡ 1 and repeating O(log log <M>N</M>) times gives
                constant success probability. Omitted here: the reversible
                circuit for modular exponentiation and the exact constants.
              </>
            ) : (
              <>
                我们知道 <M>y</M>/<M>Q</M> 与 <M>k</M>/<M>r</M> 相差不超过 1/(2
                <M>Q</M>) ≤ 1/(2<M>N</M>
                <sup>2</sup>) &lt; 1/(2<M>r</M>
                <sup>2</sup>)。由丢番图逼近中的 Legendre
                定理，这么接近的分数必是 <M>y</M>/<M>Q</M>{" "}
                连分数展开的某个渐近分数；计算分母小于 <M>N</M>{" "}
                的渐近分数，就得到最简形式的 <M>k</M>/<M>r</M>。若 gcd(<M>k</M>,{" "}
                <M>r</M>) = 1，分母就是 <M>r</M>，其概率为 φ(<M>r</M>)/
                <M>r</M> = Ω(1/log log <M>r</M>)。验证 <M>a</M>
                <sup>r</sup> ≡ 1，重复 O(log log <M>N</M>)
                次即可得到常数成功概率。这里省略了模幂的可逆电路构造与精确常数。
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
            ? "Is BPP ≠ BQP? Since BQP ⊆ PSPACE, a proof would also separate P from PSPACE."
            : "BPP ≠ BQP 吗？因为 BQP ⊆ PSPACE，证明它也就把 P 与 PSPACE 分开了。"}
        </li>
        <li>
          {en
            ? "Can integers be factored by a classical algorithm in polynomial time?"
            : "整数分解有没有经典的多项式时间算法？"}
        </li>
        <li>
          {en
            ? "Is there an efficient quantum algorithm for the dihedral hidden subgroup problem, or for approximating lattice problems within polynomial factors, on which post-quantum cryptography relies?"
            : "二面体群的隐藏子群问题，或后量子密码所依赖的多项式因子格近似问题，有没有高效的量子算法？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
