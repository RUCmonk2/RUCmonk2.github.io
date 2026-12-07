"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";

/*
 * Small figures for star cards: one picture per idea, something to poke at
 * rather than read. Each figure is plain SVG drawn in the reader's own colours
 * (the --r-* variables), so it follows the paper and night themes.
 */

type FigureProps = { en: boolean };

function Frame({
  en,
  caption,
  children,
  controls,
}: {
  en: boolean;
  caption: ReactNode;
  children: ReactNode;
  controls?: ReactNode;
}) {
  return (
    <figure className="tcs-fig">
      <p className="tcs-core-head">{en ? "See it" : "一图看懂"}</p>
      {children}
      {controls && <div className="tcs-fig-controls">{controls}</div>}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

// ---------------------------------------------------------------- Chernoff

/** log of n choose k, through log-gamma (Stirling series; fine for n ≤ 10⁴). */
function logGamma(x: number): number {
  if (x < 7) {
    let shift = 0;
    while (x < 7) {
      shift -= Math.log(x);
      x += 1;
    }
    return shift + logGamma(x);
  }
  const x2 = x * x;
  return (
    (x - 0.5) * Math.log(x) -
    x +
    0.5 * Math.log(2 * Math.PI) +
    1 / (12 * x) -
    1 / (360 * x * x2) +
    1 / (1260 * x2 * x2 * x)
  );
}
const logChoose = (n: number, k: number) =>
  logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);

function sci(p: number, en: boolean) {
  if (p >= 0.001) return `${(p * 100).toFixed(p >= 0.1 ? 0 : 1)}%`;
  const e = Math.floor(Math.log10(p));
  const m = p / 10 ** e;
  return en ? `${m.toFixed(1)}×10^${e}` : `${m.toFixed(1)}×10^${e}`;
}

function ChernoffFigure({ en }: FigureProps) {
  const sizes = [10, 40, 160, 1000];
  const [n, setN] = useState(40);
  const t = 0.1;
  const { bars, exact } = useMemo(() => {
    const bars: { x: number; p: number }[] = [];
    let exact = 0;
    for (let k = 0; k <= n; k++) {
      const p = Math.exp(logChoose(n, k) - n * Math.LN2);
      bars.push({ x: k / n, p });
      if (k / n >= 0.5 + t - 1e-12) exact += p;
    }
    return { bars, exact };
  }, [n]);
  const bound = Math.exp(-2 * n * t * t);
  const chebyshev = Math.min(1, 0.25 / (n * t * t));
  // Density on the fraction axis, so every n shares one scale.
  const peak = Math.max(...bars.map((b) => b.p * n));
  const W = 520,
    H = 170,
    pad = 14;
  const X = (x: number) => pad + x * (W - 2 * pad);
  const Y = (d: number) => H - 22 - (d / peak) * (H - 40);
  const barW = Math.max(1, (W - 2 * pad) / (n + 1) - (n > 100 ? 0 : 1.5));
  return (
    <Frame
      en={en}
      caption={
        en ? (
          <>
            Flip n fair coins and look at the fraction of heads. As n grows the
            pile narrows around ½, and the chance of reaching 60% (gold) falls
            off exponentially, as the bound e<sup>−2nt²</sup> says.
            Chebyshev only promises 1/(4nt²).
          </>
        ) : (
          <>
            抛 n 枚公平硬币，看正面所占的比例。n 越大，这堆概率越紧地挤在 ½ 附近；比例达到
            60%（金色部分）的概率按指数下降，正是上界 e<sup>−2nt²</sup> 所说的速度。
            Chebyshev 只能保证 1/(4nt²)。
          </>
        )
      }
      controls={
        <>
          <span>n =</span>
          {sizes.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={s === n}
              onClick={() => setN(s)}
            >
              {s}
            </button>
          ))}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={en ? "Binomial distribution" : "二项分布"}>
        <rect
          x={X(0.6)}
          y={8}
          width={X(1) - X(0.6)}
          height={H - 30}
          className="tcs-fig-zone"
        />
        {bars.map((b) => (
          <rect
            key={b.x}
            x={X(b.x) - barW / 2}
            y={Y(b.p * n)}
            width={barW}
            height={Math.max(0, H - 22 - Y(b.p * n))}
            className={b.x >= 0.6 - 1e-12 ? "tcs-fig-gold" : "tcs-fig-ink"}
          />
        ))}
        <line x1={pad} x2={W - pad} y1={H - 22} y2={H - 22} className="tcs-fig-axis" />
        {[0, 0.5, 0.6, 1].map((x) => (
          <text key={x} x={X(x)} y={H - 6} textAnchor="middle" className="tcs-fig-tick">
            {x === 0.6 ? "60%" : x === 0.5 ? "½" : x}
          </text>
        ))}
      </svg>
      <dl className="tcs-fig-numbers">
        <div>
          <dt>{en ? "Actual chance of ≥ 60%" : "实际概率（≥ 60%）"}</dt>
          <dd>{sci(exact, en)}</dd>
        </div>
        <div data-tone="gold">
          <dt>{en ? "Chernoff–Hoeffding bound" : "Chernoff–Hoeffding 上界"}</dt>
          <dd>{sci(bound, en)}</dd>
        </div>
        <div>
          <dt>{en ? "Chebyshev bound" : "Chebyshev 上界"}</dt>
          <dd>{chebyshev >= 1 ? (en ? "useless" : "无意义") : sci(chebyshev, en)}</dd>
        </div>
      </dl>
    </Frame>
  );
}

// ---------------------------------------------------------- Schwartz–Zippel

const SZ = 12;
const polys = [
  {
    d: 1,
    tex: "x + 2y − 12",
    zero: (x: number, y: number) => x + 2 * y - 12 === 0,
  },
  {
    d: 2,
    tex: "(x − y)(x + y − 11)",
    zero: (x: number, y: number) => (x - y) * (x + y - 11) === 0,
  },
  {
    d: 3,
    tex: "(x − 4)(y − 6)(x − y − 3)",
    zero: (x: number, y: number) => (x - 4) * (y - 6) * (x - y - 3) === 0,
  },
];

function SchwartzZippelFigure({ en }: FigureProps) {
  const [which, setWhich] = useState(1);
  const [darts, setDarts] = useState<{ x: number; y: number; hit: boolean }[]>(
    [],
  );
  const poly = polys[which];
  const zeros = useMemo(() => {
    const z: [number, number][] = [];
    for (let x = 0; x < SZ; x++)
      for (let y = 0; y < SZ; y++) if (poly.zero(x, y)) z.push([x, y]);
    return z;
  }, [poly]);
  const throwDarts = (k: number) =>
    setDarts((old) => {
      const next = [...old];
      for (let i = 0; i < k; i++) {
        const x = Math.floor(Math.random() * SZ),
          y = Math.floor(Math.random() * SZ);
        next.push({ x, y, hit: poly.zero(x, y) });
      }
      return next.slice(-240);
    });
  const hits = darts.filter((d) => d.hit).length;
  const cell = 19,
    pad = 22;
  const size = pad * 2 + cell * (SZ - 1);
  const P = (v: number) => pad + v * cell;
  return (
    <Frame
      en={en}
      caption={
        en ? (
          <>
            A nonzero polynomial of degree d vanishes on at most a d/|S| share
            of the grid S × S (here |S| = 12). Gold points are its zeros; throw
            random points and see how rarely they land on one. Real tests
            take S huge, so a single random point almost never lies.
          </>
        ) : (
          <>
            非零的 d 次多项式，在网格 S × S 上为零的点至多占 d/|S|（这里 |S| = 12）。
            金点是它的零点；随机扔点，看看有多少落在零点上。实际使用时 S 取得很大，
            随机一点就几乎不会骗你。
          </>
        )
      }
      controls={
        <>
          {polys.map((p, i) => (
            <button
              key={p.tex}
              type="button"
              aria-pressed={i === which}
              onClick={() => {
                setWhich(i);
                setDarts([]);
              }}
            >
              d = {p.d}
            </button>
          ))}
          <span className="tcs-fig-gap" />
          <button type="button" data-act="go" onClick={() => throwDarts(1)}>
            {en ? "Throw a point" : "随机取一点"}
          </button>
          <button type="button" data-act="go" onClick={() => throwDarts(30)}>
            {en ? "Throw 30" : "扔 30 个"}
          </button>
        </>
      }
    >
      <div className="tcs-fig-split">
        <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={poly.tex} className="tcs-fig-square">
          {Array.from({ length: SZ }, (_, x) =>
            Array.from({ length: SZ }, (_, y) => (
              <circle key={`${x}-${y}`} cx={P(x)} cy={P(SZ - 1 - y)} r={1.6} className="tcs-fig-dot" />
            )),
          )}
          {zeros.map(([x, y]) => (
            <circle key={`z${x}-${y}`} cx={P(x)} cy={P(SZ - 1 - y)} r={4} className="tcs-fig-gold" />
          ))}
          {darts.map((d, i) => (
            <circle
              key={i}
              cx={P(d.x)}
              cy={P(SZ - 1 - d.y)}
              r={7}
              className={d.hit ? "tcs-fig-hit" : "tcs-fig-miss"}
              style={{ opacity: 0.25 + (0.75 * (i + 1)) / darts.length }}
            />
          ))}
        </svg>
        <dl className="tcs-fig-numbers" data-stack>
          <div>
            <dt>{en ? "Polynomial" : "多项式"}</dt>
            <dd className="tcs-fig-mono">{poly.tex}</dd>
          </div>
          <div>
            <dt>{en ? "Zeros on the grid" : "网格上的零点"}</dt>
            <dd>
              {zeros.length} / {SZ * SZ} = {((zeros.length / (SZ * SZ)) * 100).toFixed(1)}%
            </dd>
          </div>
          <div data-tone="gold">
            <dt>{en ? "Lemma's bound d/|S|" : "引理的上界 d/|S|"}</dt>
            <dd>{((poly.d / SZ) * 100).toFixed(1)}%</dd>
          </div>
          <div>
            <dt>{en ? "Your random points" : "你扔的点"}</dt>
            <dd>
              {darts.length
                ? en
                  ? `${hits} of ${darts.length} fooled`
                  : `${darts.length} 个里 ${hits} 个被骗`
                : "—"}
            </dd>
          </div>
        </dl>
      </div>
    </Frame>
  );
}

// --------------------------------------------------------------------- KMP

const kmpText = "ABABABACABABAC";
const kmpPattern = "ABABAC";

function prefixFunction(p: string) {
  const pi = Array(p.length).fill(0);
  for (let i = 1, k = 0; i < p.length; i++) {
    while (k > 0 && p[i] !== p[k]) k = pi[k - 1];
    if (p[i] === p[k]) k++;
    pi[i] = k;
  }
  return pi;
}

type KmpStep = {
  i: number;
  j: number;
  ok: boolean | null;
  note: { zh: string; en: string };
};

function kmpSteps(t: string, p: string): KmpStep[] {
  const pi = prefixFunction(p);
  const steps: KmpStep[] = [];
  let j = 0;
  for (let i = 0; i < t.length; i++) {
    while (true) {
      const ok = t[i] === p[j];
      if (ok) {
        steps.push({
          i,
          j,
          ok,
          note: {
            zh: `文本第 ${i + 1} 位与模式第 ${j + 1} 位相同，一起前进。`,
            en: `Text ${i + 1} matches pattern ${j + 1}: both move on.`,
          },
        });
        j++;
        break;
      }
      if (j === 0) {
        steps.push({
          i,
          j,
          ok,
          note: {
            zh: `第 ${i + 1} 位不同，模式还在开头，只把文本往前挪一位。`,
            en: `Mismatch at the pattern's start: only the text moves on.`,
          },
        });
        break;
      }
      steps.push({
        i,
        j,
        ok,
        note: {
          zh: `失配！已匹配的 ${p.slice(0, j)} 的最长“既是前缀又是后缀”长 ${pi[j - 1]}，模式直接右滑到那里，文本指针不回头。`,
          en: `Mismatch! The longest border of ${p.slice(0, j)} has length ${pi[j - 1]}: the pattern slides there, the text pointer never moves back.`,
        },
      });
      j = pi[j - 1];
    }
    if (j === p.length) {
      steps.push({
        i: i + 1,
        j,
        ok: null,
        note: {
          zh: `找到！匹配从第 ${i - p.length + 2} 位开始。`,
          en: `Found: a match starting at position ${i - p.length + 2}.`,
        },
      });
      break;
    }
  }
  return steps;
}

function KmpFigure({ en }: FigureProps) {
  const pi = useMemo(() => prefixFunction(kmpPattern), []);
  const steps = useMemo(() => kmpSteps(kmpText, kmpPattern), []);
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef(0);
  useEffect(() => {
    if (!playing) return;
    timer.current = window.setTimeout(() => {
      if (k + 1 >= steps.length) setPlaying(false);
      else setK(k + 1);
    }, 900);
    return () => window.clearTimeout(timer.current);
  }, [playing, k, steps.length]);
  const step = steps[k];
  const shift = step.i - step.j;
  const cell = 30,
    pad = 10;
  const W = pad * 2 + cell * kmpText.length;
  const box = (x: number, y: number, ch: string, cls: string, key: string) => (
    <g key={key} transform={`translate(${pad + x * cell},${y})`} className={cls}>
      <rect width={cell - 4} height={cell - 4} rx={4} />
      <text x={(cell - 4) / 2} y={(cell - 4) / 2 + 5} textAnchor="middle">
        {ch}
      </text>
    </g>
  );
  return (
    <Frame
      en={en}
      caption={
        en ? (
          <>
            KMP never moves back in the text. On a mismatch it asks one
            question, already answered by the table π: how much of what matched
            is also a prefix of the pattern? The pattern slides right to that
            point, so every text letter is passed at most a few times: O(n + m).
          </>
        ) : (
          <>
            KMP 从不在文本里回头。失配时它只问一个问题：已经匹配的这段里，有多长既是模式的前缀、
            又是这段的后缀？答案早已存在表 π 里。模式直接右滑到那里，所以每个文本字符只被经过常数次，
            总时间 O(n + m)。
          </>
        )
      }
      controls={
        <>
          <button type="button" onClick={() => (setPlaying(false), setK(Math.max(0, k - 1)))} disabled={k === 0}>
            {en ? "← Back" : "← 上一步"}
          </button>
          <button
            type="button"
            data-act="go"
            onClick={() => (setPlaying(false), setK(Math.min(steps.length - 1, k + 1)))}
            disabled={k === steps.length - 1}
          >
            {en ? "Step →" : "下一步 →"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (k === steps.length - 1) setK(0);
              setPlaying(!playing);
            }}
          >
            {playing ? (en ? "Pause" : "暂停") : en ? "Play" : "自动播放"}
          </button>
          <span className="tcs-fig-gap" />
          <small>
            {k + 1} / {steps.length}
          </small>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 118`} role="img" aria-label="KMP">
        {[...kmpText].map((ch, x) =>
          box(
            x,
            6,
            ch,
            x === step.i && step.ok !== null
              ? step.ok
                ? "tcs-fig-cell is-ok"
                : "tcs-fig-cell is-bad"
              : x < shift || (step.ok === null && x < step.i - kmpPattern.length)
                ? "tcs-fig-cell is-past"
                : "tcs-fig-cell",
            `t${x}`,
          ),
        )}
        <g style={{ transform: `translateX(${shift * cell}px)`, transition: "transform 0.45s cubic-bezier(.22,1,.36,1)" }}>
          {[...kmpPattern].map((ch, x) =>
            box(
              x,
              44,
              ch,
              x === step.j && step.ok !== null
                ? step.ok
                  ? "tcs-fig-cell is-ok"
                  : "tcs-fig-cell is-bad"
                : x < step.j
                  ? "tcs-fig-cell is-done"
                  : "tcs-fig-cell is-pattern",
              `p${x}`,
            ),
          )}
          {pi.map((v, x) => (
            <text key={`pi${x}`} x={pad + x * cell + (cell - 4) / 2} y={98} textAnchor="middle" className="tcs-fig-tick">
              {v}
            </text>
          ))}
          <text x={pad - 4} y={98} textAnchor="end" className="tcs-fig-tick">
            π
          </text>
        </g>
      </svg>
      <p className="tcs-fig-note" aria-live="polite">
        {step.note[en ? "en" : "zh"]}
      </p>
    </Frame>
  );
}

// ---------------------------------------------------------------- Diagonal

const diagRows = [
  [1, 0, 1, 1, 0, 0],
  [0, 0, 1, 0, 1, 1],
  [1, 1, 1, 0, 0, 1],
  [0, 1, 0, 1, 1, 0],
  [1, 0, 0, 1, 0, 1],
  [0, 1, 1, 0, 1, 1],
];

function DiagonalFigure({ en }: FigureProps) {
  const n = diagRows.length;
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      if (k >= n) setPlaying(false);
      else setK(k + 1);
    }, 800);
    return () => window.clearTimeout(id);
  }, [playing, k, n]);
  const cell = 34,
    left = 58,
    top = 26;
  const W = left + cell * n + 70;
  const H = top + cell * (n + 1) + 22;
  return (
    <Frame
      en={en}
      caption={
        en ? (
          <>
            List every machine (rows) and what it answers on every input
            (columns). Walk down the diagonal and flip each bit: the new row D
            disagrees with row i at column i, so it is no row of the list. No
            list of machines can contain every behaviour; the halting problem
            and the hierarchy theorems all come from this one move.
          </>
        ) : (
          <>
            把所有机器排成行，把它们在每个输入上的回答排成列。沿对角线走，把每一位翻过来：
            新的一行 D 在第 i 列与第 i 行不同，所以它不是表里的任何一行。没有一张机器清单能装下所有行为；
            停机问题、谱系定理都出自这一步。
          </>
        )
      }
      controls={
        <>
          <button type="button" data-act="go" onClick={() => (setPlaying(false), setK(Math.min(n, k + 1)))} disabled={k >= n}>
            {en ? "Flip next →" : "翻下一位 →"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (k >= n) setK(0);
              setPlaying(!playing);
            }}
          >
            {playing ? (en ? "Pause" : "暂停") : en ? "Play" : "自动播放"}
          </button>
          <button type="button" onClick={() => (setPlaying(false), setK(0))}>
            {en ? "Reset" : "重来"}
          </button>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={en ? "Diagonal argument" : "对角线法"} className="tcs-fig-diag">
        {Array.from({ length: n }, (_, c) => (
          <text key={`c${c}`} x={left + c * cell + cell / 2} y={top - 8} textAnchor="middle" className="tcs-fig-tick">
            {en ? `in ${c + 1}` : `输入${c + 1}`}
          </text>
        ))}
        {diagRows.map((row, r) => (
          <g key={r}>
            <text x={left - 10} y={top + r * cell + cell / 2 + 5} textAnchor="end" className="tcs-fig-tick">
              M{r + 1}
            </text>
            {row.map((v, c) => (
              <g key={c} className={r === c ? (r < k ? "tcs-fig-cell is-bad" : "tcs-fig-cell is-diag") : "tcs-fig-cell"}>
                <rect x={left + c * cell + 2} y={top + r * cell + 2} width={cell - 4} height={cell - 4} rx={4} />
                <text x={left + c * cell + cell / 2} y={top + r * cell + cell / 2 + 5} textAnchor="middle">
                  {v}
                </text>
              </g>
            ))}
          </g>
        ))}
        <text x={left - 10} y={top + n * cell + cell / 2 + 9} textAnchor="end" className="tcs-fig-label">
          D
        </text>
        {diagRows.map((row, c) => (
          <g key={`d${c}`} className={c < k ? "tcs-fig-cell is-ok" : "tcs-fig-cell is-empty"}>
            <rect x={left + c * cell + 2} y={top + n * cell + 6} width={cell - 4} height={cell - 4} rx={4} />
            <text x={left + c * cell + cell / 2} y={top + n * cell + cell / 2 + 9} textAnchor="middle">
              {c < k ? 1 - row[c] : "?"}
            </text>
          </g>
        ))}
        {k > 0 && k <= n && (
          <text x={left + n * cell + 12} y={top + (k - 1) * cell + cell / 2 + 5} className="tcs-fig-label">
            {en ? `≠ M${k}` : `≠ M${k}`}
          </text>
        )}
      </svg>
    </Frame>
  );
}

const figures: Record<string, (p: FigureProps) => ReactNode> = {
  "rand.chernoff": ChernoffFigure,
  "rand.schwartzzippel": SchwartzZippelFigure,
  "string.kmp": KmpFigure,
  "comp.diagonal": DiagonalFigure,
};

export const hasCoreFigure = (id: string) => id in figures;

export function CoreFigure({ id, en }: { id: string; en: boolean }) {
  const Figure = figures[id];
  return Figure ? <Figure en={en} /> : null;
}
