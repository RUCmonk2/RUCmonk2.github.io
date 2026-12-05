"use client";
import {
  curve,
  Dot,
  gold,
  Lab,
  Label,
  mint,
  nfmt,
  rose,
  Segment,
  Slider,
} from "./lab-kit";
import { useReadingValue } from "./reading-values";
export function EnvelopeLab() {
  const [a, setA] = useReadingValue("EnvelopeLab.a", 1),
    [b, setB] = useReadingValue("EnvelopeLab.b", 0.5);
  const corner = Math.max(0, Math.min(2, a)),
    bound = 2 * a * corner - corner * corner,
    min = b - bound;
  const f = (x: number) => x * x - 2 * a * x + b;
  const bottom = Math.min(-1, min),
    top = Math.max(1, f(0), f(2));
  const sx = (x: number) => 85 + 110 * x,
    sy = (y: number) => 203 - ((y - bottom) * 164) / (top - bottom);
  return (
    <Lab
      title="最小值落在顶点还是端点"
      caption={`在 [0,2] 内，最低点的横坐标为 ${nfmt(corner)}，最小值为 ${nfmt(min, 3)}。${min >= -1e-9 ? "全区间非负。" : "存在输入使函数为负。"}`}
      diagram={
        <>
          <rect x={sx(0)} y="12" width={220} height="217" fill="#83d4c512" />
          <Segment x1={25} x2={400} y1={sy(0)} y2={sy(0)} />
          <path
            d={curve(-0.5, 2.6, (x) => [sx(x), sy(f(x))])}
            fill="none"
            stroke="#84939e"
            strokeDasharray="4 4"
          />
          <path
            d={curve(0, 2, (x) => [sx(x), sy(f(x))])}
            fill="none"
            stroke={mint}
            strokeWidth={3}
          />
          {[0, 2].map((x) => (
            <g key={x}>
              <Dot x={sx(x)} y={sy(f(x))} color={mint} />
              <Label x={sx(x)} y={sy(0) + 19} anchor="middle">
                {x}
              </Label>
            </g>
          ))}
          <Dot x={sx(corner)} y={sy(min)} color={gold} />
          <Label x={sx(corner) + 7} y={sy(min) - 9} color={gold}>
            区间最低点
          </Label>
        </>
      }
    >
      <p>
        实线部分才是要检查的区间。先调 a 改变顶点位置，再调 b
        把整条曲线上下平移。
      </p>
      <Slider
        label="顶点横坐标 a"
        min={-0.5}
        max={2.5}
        step={0.1}
        value={a}
        onChange={setA}
      />
      <Slider
        label="常数项 b"
        min={-1}
        max={6}
        step={0.01}
        value={b}
        onChange={setB}
        presets={[{ text: "刚好非负", value: Number(bound.toFixed(2)) }]}
      />
    </Lab>
  );
}
const poly = (x: number) => x * x * x - 3 * x;
function branchRoot(left: number, right: number, c: number) {
  let a = left,
    b = right;
  if (Math.abs(poly(a) - c) < 1e-9) return a;
  if (Math.abs(poly(b) - c) < 1e-9) return b;
  if ((poly(a) - c) * (poly(b) - c) > 0) return null;
  for (let i = 0; i < 42; i++) {
    const mid = (a + b) / 2;
    if ((poly(a) - c) * (poly(mid) - c) <= 0) b = mid;
    else a = mid;
  }
  return (a + b) / 2;
}
export function CubicWindowLab() {
  const [k, setK] = useReadingValue("CubicWindowLab.k", -1.125),
    [closed, setClosed] = useReadingValue("CubicWindowLab.closed", true);
  const roots = [
    [-2, -1],
    [-1, 1],
    [1, 1.5],
  ]
    .flatMap(([a, b]) => {
      const r = branchRoot(a, b, k);
      return r === null ? [] : [r];
    })
    .filter(
      (r, i, all) =>
        (closed || Math.abs(r - 1.5) > 1e-9) &&
        (i === 0 || Math.abs(r - all[i - 1]) > 1e-8),
    );
  const sx = (x: number) => 232 + 91 * x,
    sy = (y: number) => 130 - 39 * y;
  return (
    <Lab
      title="三段曲线上的不同交点"
      caption={
        `c = ${nfmt(k, 3)}，共有 ${roots.length} 个不同实根。` +
        (roots.length
          ? "横坐标约为 " + roots.map((x) => nfmt(x, 3)).join("、") + "。"
          : "")
      }
      diagram={
        <>
          <Segment x1={25} x2={398} y1={sy(0)} y2={sy(0)} />
          <path
            d={curve(-2, 1.5, (x) => [sx(x), sy(poly(x))], 140)}
            fill="none"
            stroke={mint}
            strokeWidth={2}
          />
          <Segment x1={25} x2={398} y1={sy(k)} y2={sy(k)} color={gold} />
          {roots.map((r, i) => (
            <Dot key={i} x={sx(r)} y={sy(k)} />
          ))}
          <circle
            cx={sx(1.5)}
            cy={sy(poly(1.5))}
            r="4"
            fill={closed ? mint : "#172835"}
            stroke={mint}
          />
          <Label x={sx(-2)} y={sy(-2) + 22} anchor="middle">
            −2
          </Label>
          <Label x={sx(1.5)} y={sy(poly(1.5)) + 24} anchor="middle">
            3/2
          </Label>
        </>
      }
    >
      <p>
        金线的高度可穿过两个驻点或区间端点。把右端点打开，检查高度正好为 −9/8
        时的根数。
      </p>
      <Slider
        label="水平线高度 c"
        value={k}
        min={-2.5}
        max={2.5}
        step={0.025}
        formatted={nfmt(k, 3)}
        onChange={setK}
        presets={[
          { text: "极小高度", value: -2 },
          { text: "右端高度", value: -1.125 },
          { text: "极大高度", value: 2 },
        ]}
      />
      <div className="hs-presets">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            aria-pressed={closed === v}
            onClick={() => setClosed(v)}
          >
            {v ? "含右端点" : "不含右端点"}
          </button>
        ))}
      </div>
    </Lab>
  );
}
export function ErrorBandLab() {
  const [t, setT] = useReadingValue("ErrorBandLab.t", 3),
    [common, setCommon] = useReadingValue("ErrorBandLab.common", false);
  const sx = (x: number) => 56 + 87 * x,
    sy = (y: number) => 222 - 16 * y;
  const middle = 2 + 2 * t,
    half = common ? 0.5 : 0.5 * (Math.abs(1 - t / 2) + Math.abs(t / 2));
  const bound = (x: number, s: number) =>
    2 +
    2 * x +
    s * (common ? 0.5 : 0.5 * (Math.abs(1 - x / 2) + Math.abs(x / 2)));
  return (
    <Lab
      title="所有相容直线给出的范围"
      caption={`在 t = ${nfmt(t)}，真值可取 [${nfmt(middle - half, 3)}, ${nfmt(middle + half, 3)}]。${common ? "共同偏移保留了斜率。" : "两端各自的误差范围都参与预测。"}`}
      diagram={
        <>
          <Segment x1={40} y1={sy(0)} x2={398} y2={sy(0)} />
          <polygon
            points={[0, 2, 4]
              .map((x) => sx(x) + "," + sy(bound(x, 1)))
              .concat([4, 2, 0].map((x) => sx(x) + "," + sy(bound(x, -1))))
              .join(" ")}
            fill="#91dbce40"
            stroke={mint}
          />
          <Segment x1={sx(0)} y1={sy(2)} x2={sx(4)} y2={sy(10)} color={gold} />
          {[0, 2].map((x) => (
            <g key={x}>
              <Segment
                x1={sx(x)}
                x2={sx(x)}
                y1={sy(2 + 2 * x - 0.5)}
                y2={sy(2 + 2 * x + 0.5)}
                color={mint}
                width={5}
              />
              <Label x={sx(x)} y={sy(0) + 20} anchor="middle">
                {x}
              </Label>
            </g>
          ))}
          <Segment
            x1={sx(t)}
            x2={sx(t)}
            y1={sy(middle - half)}
            y2={sy(middle + half)}
            color={rose}
            width={4}
          />
          <Dot x={sx(t)} y={sy(middle)} color={rose} />
        </>
      }
    >
      <p>
        青色区域包含所有与两次观测相容的直线。粉色线段给出所选时刻可以达到的上下界。
      </p>
      <Slider
        label="预测时刻 t"
        value={t}
        min={0}
        max={4}
        step={0.05}
        onChange={setT}
      />
      <div className="hs-presets">
        <button aria-pressed={!common} onClick={() => setCommon(false)}>
          两端自由取值
        </button>
        <button aria-pressed={common} onClick={() => setCommon(true)}>
          同一零点偏移
        </button>
      </div>
    </Lab>
  );
}
