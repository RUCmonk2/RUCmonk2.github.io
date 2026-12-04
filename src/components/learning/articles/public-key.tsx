"use client";

import {
  type Article,
  Box,
  Figure,
  M,
  MathFormula,
  Step,
} from "../tcs-article-kit";

// ── Toy parameters, computed at module level so the numbers cannot drift ─

const powMod = (b: number, e: number, m: number) => {
  let r = 1,
    base = b % m;
  for (let k = e; k > 0; k = Math.floor(k / 2)) {
    if (k % 2) r = (r * base) % m;
    base = (base * base) % m;
  }
  return r;
};

/** Inverse of e modulo m by the extended Euclidean algorithm. */
function invMod(e: number, m: number) {
  let [r0, r1, s0, s1] = [m, e, 0, 1];
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1);
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
  }
  return ((s0 % m) + m) % m;
}

// Diffie–Hellman in Z_23^*.
const DH = { p: 23, g: 5, a: 6, b: 15 };
const dhA = powMod(DH.g, DH.a, DH.p);
const dhB = powMod(DH.g, DH.b, DH.p);
const keyAlice = powMod(dhB, DH.a, DH.p);
const keyBob = powMod(dhA, DH.b, DH.p);

// Textbook RSA.
const RSA = { p: 61, q: 53, e: 17, m: 65 };
const rsaN = RSA.p * RSA.q;
const rsaPhi = (RSA.p - 1) * (RSA.q - 1);
const rsaD = invMod(RSA.e, rsaPhi);
const rsaC = powMod(RSA.m, RSA.e, rsaN);
const rsaBack = powMod(rsaC, rsaD, rsaN);

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) =>
  String(n)
    .split("")
    .map((d) => SUP[Number(d)])
    .join("");

function DiffieHellmanFigure({ en }: { en: boolean }) {
  const L = 95,
    C = 270,
    R = 445;
  const t = (
    x: number,
    y: number,
    s: string,
    fill = "var(--r-text)",
    size = 14,
  ) => (
    <text x={x} y={y} fontSize={size} textAnchor="middle" fill={fill}>
      {s}
    </text>
  );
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
    >
      <title>
        {en
          ? "Diffie–Hellman key exchange with p = 23, g = 5"
          : "p = 23、g = 5 的 Diffie–Hellman 密钥交换"}
      </title>
      <defs>
        <marker
          id="pk-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0,0 L10,5 L0,10 z" fill="var(--r-accent)" />
        </marker>
      </defs>
      {t(L, 30, "Alice", "var(--r-text)", 16)}
      {t(R, 30, "Bob", "var(--r-text)", 16)}
      {t(C, 30, en ? "public channel" : "公开信道", "var(--r-muted)", 15)}
      <line
        x1={C}
        y1={42}
        x2={C}
        y2={285}
        stroke="var(--r-line)"
        strokeDasharray="4 4"
      />
      <rect
        x={C - 70}
        y={52}
        width={140}
        height={28}
        rx={4}
        fill="var(--r-paper)"
        stroke="var(--r-line)"
      />
      {t(C, 71, `p = ${DH.p},  g = ${DH.g}`)}
      {t(
        L,
        100,
        en ? `secret a = ${DH.a}` : `秘密 a = ${DH.a}`,
        "var(--r-muted)",
      )}
      {t(
        R,
        100,
        en ? `secret b = ${DH.b}` : `秘密 b = ${DH.b}`,
        "var(--r-muted)",
      )}
      {t(L, 145, `A = ${DH.g}${sup(DH.a)} mod ${DH.p} = ${dhA}`)}
      <line
        x1={175}
        y1={150}
        x2={365}
        y2={150}
        stroke="var(--r-accent)"
        strokeWidth={1.5}
        markerEnd="url(#pk-arrow)"
      />
      {t(C, 142, `A = ${dhA}`, "var(--r-accent)")}
      {t(R, 195, `B = ${DH.g}${sup(DH.b)} mod ${DH.p} = ${dhB}`)}
      <line
        x1={365}
        y1={200}
        x2={175}
        y2={200}
        stroke="var(--r-accent)"
        strokeWidth={1.5}
        markerEnd="url(#pk-arrow)"
      />
      {t(C, 192, `B = ${dhB}`, "var(--r-accent)")}
      {t(
        L,
        255,
        `B${sup(DH.a)} mod ${DH.p} = ${keyAlice}`,
        "var(--r-gold)",
        15,
      )}
      {t(R, 255, `A${sup(DH.b)} mod ${DH.p} = ${keyBob}`, "var(--r-gold)", 15)}
      {t(
        C,
        280,
        en ? "eavesdropper sees p, g, A, B only" : "窃听者只看到 p、g、A、B",
        "var(--r-muted)",
        13,
      )}
    </svg>
  );
}

const article: Article = {
  kicker: ["经典问题 · 密码学", "Classic problem · Cryptography"],
  meta: [
    "约 25 分钟 · 前置：模运算、群、单向函数",
    "About 25 min · Needs: modular arithmetic, groups, one-way functions",
  ],
  neighbours: [
    "one-way-functions",
    "cryptography",
    "zero-knowledge",
    "quantum-shor",
    "primality",
  ],
  history: [
    [
      "1973",
      "Cocks 在英国 GCHQ 内部提出与 RSA 本质相同的方案，直到 1997 年才解密公开。",
      "Cocks, inside the British GCHQ, devises a scheme essentially equal to RSA; it is declassified only in 1997.",
    ],
    [
      "1976",
      "Diffie 与 Hellman 发表《密码学的新方向》，提出公钥密码的概念和密钥交换协议。",
      "Diffie and Hellman publish New Directions in Cryptography, introducing public-key cryptography and their key exchange.",
    ],
    [
      "1977",
      "Rivest、Shamir 与 Adleman 提出基于大数分解的 RSA 加密与签名方案。",
      "Rivest, Shamir and Adleman propose RSA encryption and signatures, based on factoring.",
    ],
    [
      "1984",
      "Goldwasser 与 Micali 定义语义安全，并指出安全的公钥加密必须是随机化的。",
      "Goldwasser and Micali define semantic security and show secure public-key encryption must be randomised.",
    ],
    [
      "1985",
      "ElGamal 把 Diffie–Hellman 改造成公钥加密与签名方案。",
      "ElGamal turns Diffie–Hellman into a public-key encryption and signature scheme.",
    ],
    [
      "1994",
      "Shor 给出分解大数和求离散对数的多项式时间量子算法。",
      "Shor gives polynomial-time quantum algorithms for factoring and discrete logarithms.",
    ],
    [
      "2024",
      "NIST 发布基于格的密钥封装标准 ML-KEM（FIPS 203）。",
      "NIST publishes the lattice-based key-encapsulation standard ML-KEM (FIPS 203).",
    ],
  ],
  papers: [
    [
      "1976",
      "W. Diffie, M. E. Hellman. New directions in cryptography. IEEE Transactions on Information Theory 22(6).",
    ],
    [
      "1978",
      "R. L. Rivest, A. Shamir, L. Adleman. A method for obtaining digital signatures and public-key cryptosystems. Communications of the ACM 21(2).",
    ],
    [
      "1984",
      "S. Goldwasser, S. Micali. Probabilistic encryption. Journal of Computer and System Sciences 28(2).",
    ],
    [
      "1985",
      "T. ElGamal. A public key cryptosystem and a signature scheme based on discrete logarithms. IEEE Transactions on Information Theory 31(4).",
    ],
  ],
  body: (en) => ({
    lede: en ? (
      <>
        Two people who have never met talk over a line that everyone can hear.
        Can they still end up sharing a secret that no listener learns?
      </>
    ) : (
      <>
        两个从未见过面的人，在一条谁都能听见的线路上交谈。他们最终还能共享一个旁听者得不到的秘密吗？
      </>
    ),
    intuition: (
      <>
        <h2>{en ? "A padlock anyone can close" : "谁都能扣上的挂锁"}</h2>
        <p>
          {en ? (
            <>
              Before 1976 every cipher was symmetric: the same key locked and
              unlocked, so the key itself had to travel by courier.{" "}
              <b>Public-key cryptography</b> splits the key in two. Bob hands
              out open padlocks to anyone who asks; snapping one shut needs no
              key, but only Bob&apos;s private key opens it. Alice locks her
              message and sends it across the open channel.
            </>
          ) : (
            <>
              1976
              年以前，所有密码都是对称的：同一把钥匙既上锁又开锁，于是钥匙本身得靠信使送达。
              <b>公钥密码</b>把钥匙一分为二：Bob
              向任何人分发打开着的挂锁，扣上它不需要钥匙，但只有 Bob
              的私钥能打开。Alice 用它锁好消息，再从公开信道寄出。
            </>
          )}
        </p>
        <p>
          {en ? (
            <>
              Diffie and Hellman&apos;s key exchange works like mixing paint.
              Both start from a public colour; each stirs in a secret colour and
              publishes the mixture; each then stirs their own secret into the
              other&apos;s mixture. Both buckets now hold public + secret
              <sub>A</sub> + secret<sub>B</sub>, while a listener holding only
              the two mixtures cannot separate the paints.
            </>
          ) : (
            <>
              Diffie–Hellman
              密钥交换像调颜料。双方从同一种公开颜色出发，各自调入一种秘密颜色并公开混合结果；然后各自把自己的秘密颜色调进对方的混合物。两只桶里最后都是“公开色
              + 秘密<sub>A</sub> + 秘密<sub>B</sub>
              ”，而只拿到两份中间混合物的旁听者分不开颜料。
            </>
          )}
        </p>
        <p>
          {en
            ? 'Mathematically the paint is exponentiation in a group, and "cannot separate" is a hardness assumption, never a proof: public-key cryptography needs more structure than a one-way function, namely a trapdoor or a commuting operation like this one.'
            : "数学上，“颜料”就是群里的幂运算，而“分不开”只是一个困难性假设，并没有证明：公钥密码需要的结构比单向函数更多，要么是陷门，要么是这种可交换的运算。"}
        </p>
      </>
    ),
    "hands-on": (
      <>
        <h2>{en ? "Two toy runs" : "两个玩具例子"}</h2>
        <p>
          {en ? (
            <>
              <b>Key exchange.</b> Publicly fix <M>p</M> = {DH.p} and <M>g</M> ={" "}
              {DH.g}. Alice picks <M>a</M> = {DH.a} and sends <M>A</M> = {DH.g}
              <sup>{DH.a}</sup> mod {DH.p} = {dhA}; Bob picks <M>b</M> = {DH.b}{" "}
              and sends <M>B</M> = {DH.g}
              <sup>{DH.b}</sup> mod {DH.p} = {dhB}. Alice computes {dhB}
              <sup>{DH.a}</sup> mod {DH.p} = {keyAlice}, Bob computes {dhA}
              <sup>{DH.b}</sup> mod {DH.p} = {keyBob}. The shared key is{" "}
              {keyAlice}.
            </>
          ) : (
            <>
              <b>密钥交换。</b>公开约定 <M>p</M> = {DH.p}、<M>g</M> = {DH.g}
              。Alice 选 <M>a</M> = {DH.a}，发出 <M>A</M> = {DH.g}
              <sup>{DH.a}</sup> mod {DH.p} = {dhA}；Bob 选 <M>b</M> = {DH.b}
              ，发出 <M>B</M> = {DH.g}
              <sup>{DH.b}</sup> mod {DH.p} = {dhB}。Alice 算 {dhB}
              <sup>{DH.a}</sup> mod {DH.p} = {keyAlice}，Bob 算 {dhA}
              <sup>{DH.b}</sup> mod {DH.p} = {keyBob}。共享密钥就是 {keyAlice}。
            </>
          )}
        </p>
        <Figure
          n={1}
          caption={
            en
              ? "Diffie–Hellman with toy numbers. Only the accent-coloured values cross the channel; the gold key is computed separately on both sides. Real deployments use far larger groups, for example elliptic-curve groups of roughly 256-bit order."
              : "用玩具数字演示 Diffie–Hellman。只有强调色的数值经过信道；金色的密钥由双方各自算出。实际部署使用大得多的群，例如阶约为 256 位的椭圆曲线群。"
          }
        >
          <DiffieHellmanFigure en={en} />
        </Figure>
        <p>
          {en ? (
            <>
              <b>Encryption.</b> For RSA, Bob takes primes {RSA.p} and {RSA.q},
              so <M>n</M> = {rsaN} and φ(<M>n</M>) = {rsaPhi}. He publishes (
              <M>n</M>, <M>e</M>) = ({rsaN}, {RSA.e}) and keeps <M>d</M> ={" "}
              {rsaD}, the inverse of {RSA.e} mod {rsaPhi}. Alice encrypts{" "}
              <M>m</M> = {RSA.m} as {RSA.m}
              <sup>{RSA.e}</sup> mod {rsaN} = {rsaC}; Bob decrypts {rsaC}
              <sup>{rsaD}</sup> mod {rsaN} = {rsaBack}. Anyone who can factor{" "}
              {rsaN} can compute <M>d</M> the same way, so factoring must be
              hard.
            </>
          ) : (
            <>
              <b>加密。</b>RSA 中，Bob 取素数 {RSA.p} 和 {RSA.q}，于是 <M>n</M>{" "}
              = {rsaN}，φ(<M>n</M>) = {rsaPhi}。他公开 (<M>n</M>, <M>e</M>) = (
              {rsaN}, {RSA.e})，保留 <M>d</M> = {rsaD}，即 {RSA.e} 模 {rsaPhi}{" "}
              的逆。Alice 把 <M>m</M> = {RSA.m} 加密为 {RSA.m}
              <sup>{RSA.e}</sup> mod {rsaN} = {rsaC}；Bob 解密 {rsaC}
              <sup>{rsaD}</sup> mod {rsaN} = {rsaBack}。谁能分解 {rsaN}
              ，谁就能用同样的方法算出 <M>d</M>，所以大数分解必须是困难的。
            </>
          )}
        </p>
      </>
    ),
    formal: (
      <>
        <h2>
          {en
            ? "Schemes, security games and assumptions"
            : "方案、安全游戏与假设"}
        </h2>
        <p>
          {en ? (
            <>
              A public-key encryption scheme is a triple of probabilistic
              polynomial-time algorithms: Gen outputs a key pair (pk, sk);
              Enc(pk, <M>m</M>) outputs a ciphertext; Dec(sk, ·) inverts it. It
              is <i>IND-CPA secure</i> if no efficient adversary, given pk, can
              choose two messages <M>m</M>
              <sub>0</sub>, <M>m</M>
              <sub>1</sub>, receive Enc(pk, <M>m</M>
              <sub>β</sub>) for a random bit β, and guess β with probability
              non-negligibly above 1/2.
            </>
          ) : (
            <>
              公钥加密方案由三个概率多项式时间算法组成：Gen 输出密钥对 (pk,
              sk)；Enc(pk, <M>m</M>) 输出密文；Dec(sk, ·) 把它解回去。称它是{" "}
              <i>IND-CPA 安全</i>的，如果任何高效敌手拿到 pk 后，自选两条消息{" "}
              <M>m</M>
              <sub>0</sub>、<M>m</M>
              <sub>1</sub>，收到随机比特 β 对应的 Enc(pk, <M>m</M>
              <sub>β</sub>)，猜中 β 的概率都只比 1/2 高出可忽略的量。
            </>
          )}
        </p>
        <Box
          kind="conjecture"
          title={
            en
              ? "Assumption · Decisional Diffie–Hellman (DDH)"
              : "假设 · 判定性 Diffie–Hellman（DDH）"
          }
        >
          <p>
            {en
              ? "In a cyclic group G of prime order q with generator g, for a, b, c uniform in Z_q, no efficient algorithm distinguishes"
              : "在素数阶 q、生成元为 g 的循环群 G 中，取 a、b、c 在 Z_q 中均匀随机，任何高效算法都分不清"}
          </p>
          <MathFormula
            value={String.raw`(g^{a},\, g^{b},\, g^{ab}) \quad\text{from}\quad (g^{a},\, g^{b},\, g^{c}).`}
          />
        </Box>
        <Box
          kind="theorem"
          title={
            en
              ? "Theorem · ElGamal is IND-CPA secure under DDH"
              : "定理 · DDH 下 ElGamal 是 IND-CPA 安全的"
          }
        >
          <p>
            {en
              ? "With sk = a, pk = h = g^a and Enc(h, m) = (g^b, m·h^b) for fresh random b, every adversary A yields a DDH distinguisher B of about the same running time with"
              : "取 sk = a、pk = h = g^a，加密时取新的随机 b，令 Enc(h, m) = (g^b, m·h^b)。对每个敌手 A，都有运行时间相当的 DDH 区分器 B，满足"}
          </p>
          <MathFormula
            value={String.raw`\Big|\Pr[A \text{ guesses } \beta] - \tfrac12\Big| \;=\; \Big|\Pr[B(g^a,g^b,g^{ab})=1] - \Pr[B(g^a,g^b,g^{c})=1]\Big|.`}
          />
        </Box>
        <Box
          kind="lemma"
          title={en ? "Lemma · RSA correctness" : "引理 · RSA 的正确性"}
        >
          <MathFormula
            value={String.raw`n = pq,\quad ed \equiv 1 \pmod{(p-1)(q-1)} \;\Longrightarrow\; m^{ed} \equiv m \pmod{n} \quad\text{for all } m \in \mathbb{Z}_n.`}
          />
        </Box>
      </>
    ),
    proof: (
      <>
        <h2>
          {en
            ? "Why the protocols work, and why ElGamal is safe"
            : "协议为何正确，ElGamal 为何安全"}
        </h2>
        <Step
          n={en ? "1" : "一"}
          idea={
            en
              ? "Exponents commute; listeners face DDH."
              : "指数可交换；窃听者面对的是 DDH。"
          }
          open
        >
          <p>
            {en ? (
              <>
                Alice computes (<M>g</M>
                <sup>b</sup>)<sup>a</sup> and Bob (<M>g</M>
                <sup>a</sup>)<sup>b</sup>; both equal <M>g</M>
                <sup>ab</sup>. The listener sees <M>g</M>, <M>g</M>
                <sup>a</sup>, <M>g</M>
                <sup>b</sup>. Computing <M>g</M>
                <sup>ab</sup> from these is the computational DH problem; DDH
                says the key is not even distinguishable from random. The group
                matters: in all of Z<sub>p</sub>* DDH is false, because
                Euler&apos;s criterion reveals whether <M>g</M>
                <sup>a</sup>, <M>g</M>
                <sup>b</sup>, <M>g</M>
                <sup>ab</sup> are squares, i.e. the parities of <M>a</M>,{" "}
                <M>b</M>, <M>ab</M>. So one works in a prime-order subgroup.
              </>
            ) : (
              <>
                Alice 计算 (<M>g</M>
                <sup>b</sup>)<sup>a</sup>，Bob 计算 (<M>g</M>
                <sup>a</sup>)<sup>b</sup>，两者都等于 <M>g</M>
                <sup>ab</sup>。窃听者看到的是 <M>g</M>、<M>g</M>
                <sup>a</sup>、<M>g</M>
                <sup>b</sup>。由此算出 <M>g</M>
                <sup>ab</sup> 是计算性 DH 问题；DDH
                则断言密钥甚至无法与随机元素区分。群的选取很关键：在整个 Z
                <sub>p</sub>* 中 DDH 不成立，因为 Euler 判别法能看出 <M>g</M>
                <sup>a</sup>、<M>g</M>
                <sup>b</sup>、<M>g</M>
                <sup>ab</sup> 是否为平方数，也就是 <M>a</M>、<M>b</M>、<M>ab</M>{" "}
                的奇偶性。所以要在素数阶子群里做。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "2" : "二"}
          idea={
            en
              ? "RSA: Fermat on each prime, then CRT."
              : "RSA：对每个素数用 Fermat，再用中国剩余定理。"
          }
        >
          <p>
            {en ? (
              <>
                Write <M>ed</M> = 1 + <M>k</M>(<M>p</M> − 1)(<M>q</M> − 1). If{" "}
                <M>p</M> ∤ <M>m</M>, Fermat gives <M>m</M>
                <sup>p−1</sup> ≡ 1, hence <M>m</M>
                <sup>ed</sup> = <M>m</M>·(<M>m</M>
                <sup>p−1</sup>)<sup>k(q−1)</sup> ≡ <M>m</M> (mod <M>p</M>); if{" "}
                <M>p</M> | <M>m</M> both sides are 0 mod <M>p</M>. The same
                holds mod <M>q</M>, and since <M>p</M> ≠ <M>q</M> are coprime,
                the Chinese remainder theorem gives <M>m</M>
                <sup>ed</sup> ≡ <M>m</M> (mod <M>n</M>).
              </>
            ) : (
              <>
                记 <M>ed</M> = 1 + <M>k</M>(<M>p</M> − 1)(<M>q</M> − 1)。若{" "}
                <M>p</M> ∤ <M>m</M>，由 Fermat 小定理 <M>m</M>
                <sup>p−1</sup> ≡ 1，故 <M>m</M>
                <sup>ed</sup> = <M>m</M>·(<M>m</M>
                <sup>p−1</sup>)<sup>k(q−1)</sup> ≡ <M>m</M> (mod <M>p</M>)；若{" "}
                <M>p</M> | <M>m</M>
                ，两边模 <M>p</M> 都是 0。模 <M>q</M> 同理；<M>p</M> ≠ <M>q</M>{" "}
                互素，由中国剩余定理得 <M>m</M>
                <sup>ed</sup> ≡ <M>m</M> (mod <M>n</M>)。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "3" : "三"}
          idea={
            en
              ? "ElGamal: plant the DDH challenge in the ciphertext."
              : "ElGamal：把 DDH 挑战埋进密文。"
          }
        >
          <p>
            {en ? (
              <>
                Given a triple (<M>X</M>, <M>Y</M>, <M>Z</M>), the distinguisher{" "}
                <M>B</M> hands <M>A</M> the public key <M>X</M>, receives{" "}
                <M>m</M>
                <sub>0</sub>, <M>m</M>
                <sub>1</sub>, flips β, sends (<M>Y</M>, <M>m</M>
                <sub>β</sub>·<M>Z</M>), and outputs 1 iff <M>A</M> guesses β. If{" "}
                <M>Z</M> = <M>g</M>
                <sup>ab</sup> this is exactly a real encryption, so <M>B</M>{" "}
                outputs 1 with probability Pr[<M>A</M> wins]. If <M>Z</M> ={" "}
                <M>g</M>
                <sup>c</sup> is uniform, then <M>m</M>
                <sub>β</sub>·<M>Z</M> is a uniform group element independent of
                β, so <M>A</M> wins with probability exactly 1/2. Subtracting
                gives the identity in the theorem.
              </>
            ) : (
              <>
                给定三元组 (<M>X</M>, <M>Y</M>, <M>Z</M>)，区分器 <M>B</M> 把{" "}
                <M>X</M> 当作公钥交给 <M>A</M>，收到 <M>m</M>
                <sub>0</sub>、<M>m</M>
                <sub>1</sub> 后抛硬币得 β，发出 (<M>Y</M>, <M>m</M>
                <sub>β</sub>·<M>Z</M>)，当且仅当 <M>A</M> 猜中 β 时输出 1。若{" "}
                <M>Z</M> = <M>g</M>
                <sup>ab</sup>，这恰好是真实的加密，<M>B</M> 输出 1 的概率就是
                Pr[<M>A</M> 获胜]。若 <M>Z</M> = <M>g</M>
                <sup>c</sup> 均匀随机，则 <M>m</M>
                <sub>β</sub>·<M>Z</M> 是与 β 独立的均匀群元素，<M>A</M>{" "}
                获胜的概率恰为 1/2。两式相减即得定理中的等式。
              </>
            )}
          </p>
        </Step>
        <Step
          n={en ? "4" : "四"}
          idea={
            en
              ? "Deterministic encryption is never IND-CPA."
              : "确定性加密不可能 IND-CPA 安全。"
          }
        >
          <p>
            {en ? (
              <>
                Textbook RSA, <M>c</M> = <M>m</M>
                <sup>e</sup> mod <M>n</M>, uses no randomness. An adversary
                simply encrypts <M>m</M>
                <sub>0</sub> under the public key and compares with the
                challenge, winning with probability 1. This is why ElGamal draws
                a fresh <M>b</M> per message and why RSA is deployed with
                randomised padding such as OAEP. Security of RSA itself rests on
                an assumption (computing <M>e</M>-th roots mod <M>n</M> is
                hard), which implies factoring is hard; the converse is not
                known.
              </>
            ) : (
              <>
                教科书式 RSA，<M>c</M> = <M>m</M>
                <sup>e</sup> mod <M>n</M>
                ，不含任何随机性。敌手只需用公钥自己加密 <M>m</M>
                <sub>0</sub>，再与挑战密文比较，就以概率 1 获胜。这就是 ElGamal
                每次加密都取新的 <M>b</M>、RSA 实际部署时要配合 OAEP
                等随机填充的原因。RSA 本身的安全性依赖一个假设（模 <M>n</M> 开{" "}
                <M>e</M> 次方是困难的），它蕴含大数分解困难；反方向未知。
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
            ? "Is breaking RSA (taking e-th roots mod n) as hard as factoring n? No reduction is known, and some evidence suggests it may not be for small e."
            : "攻破 RSA（模 n 开 e 次方）是否与分解 n 一样难？至今没有归约，且有迹象表明小指数 e 时未必如此。"}
        </li>
        <li>
          {en
            ? "Is the computational Diffie–Hellman problem equivalent to computing discrete logarithms in every group? Equivalence is known only under extra conditions."
            : "在每个群中，计算性 Diffie–Hellman 问题是否都等价于求离散对数？目前只在附加条件下证明了等价。"}
        </li>
        <li>
          {en
            ? "Is there a polynomial-time quantum algorithm for learning with errors, the problem underlying lattice schemes such as ML-KEM?"
            : "带误差学习（LWE）是 ML-KEM 等格密码方案的基础，它有没有多项式时间的量子算法？"}
        </li>
      </ol>
    ),
  }),
};

export default article;
