"use client";
import {
  Axes,
  curve,
  Dot,
  gold,
  Lab,
  Label,
  mint,
  nfmt,
  pale,
  rose,
  Segment,
  Slider,
} from "./lab-kit";
import { useReadingValue } from "./reading-values";

export function ReasonLab() {
  const [t, setT] = useReadingValue("ReasonLab.t", 0);
  const sx = (v: number) => 48 + (v + 3) * 36;
  const valid = t >= -1 && t + 2 < 4;
  const caption = valid
    ? "A 的每一点都落入 B，P 是 Q 的充分条件。"
    : t < -1
      ? `反例 x = ${nfmt(t)} 属于 A，却在 B 的左侧。`
      : `反例 x = ${nfmt(t + 2)} 属于 A，却不属于 B。`;
  return (
    <Lab
      title="在数轴上检验包含关系"
      caption={caption}
      diagram={
        <>
          <Segment x1={22} y1={181} x2={405} y2={181} color={pale} />
          {Array.from({ length: 10 }, (_, i) => i - 3).map((v) => (
            <g key={v}>
              <Segment x1={sx(v)} x2={sx(v)} y1={176} y2={186} />
              <Label x={sx(v)} y={205} anchor="middle">
                {v}
              </Label>
            </g>
          ))}
          <Label x={22} y={77} color={mint}>
            B
          </Label>
          <Segment
            x1={sx(-1)}
            x2={sx(4)}
            y1={74}
            y2={74}
            color={mint}
            width={3}
          />
          <Dot x={sx(-1)} y={74} color={mint} />
          <circle
            cx={sx(4)}
            cy={74}
            r="5"
            fill="#15252e"
            stroke={mint}
            strokeWidth="2"
          />
          <Label x={22} y={125} color={gold}>
            A
          </Label>
          <Segment
            x1={sx(t)}
            y1={122}
            x2={sx(t + 2)}
            y2={122}
            color={gold}
            width={3}
          />
          {[t, t + 2].map((v) => (
            <g key={v}>
              <Segment
                x1={sx(v)}
                x2={sx(v)}
                y1={127}
                y2={181}
                dash
                color="#899595"
              />
              <Dot x={sx(v)} y={122} />
            </g>
          ))}
          <Label x={sx(-1)} y={52} anchor="middle">
            −1
          </Label>
          <Label x={sx(4)} y={52} anchor="middle">
            4
          </Label>
        </>
      }
    >
      <p>
        青色区间 B 左闭右开，金色区间 A
        两端都取。观察两个区间的端点重合时的情形。
      </p>
      <Slider
        label="A 的左端点 t"
        min={-3}
        max={4}
        step={0.1}
        value={t}
        onChange={setT}
        presets={[
          { text: "左端重合", value: -1 },
          { text: "右端重合", value: 2 },
        ]}
      />
    </Lab>
  );
}
export function FunctionsLab() {
  const [h, setH] = useReadingValue("FunctionsLab.h", 0.5);
  const sx = (x: number) => 210 + x * 78,
    sy = (y: number) => 188 - y * 48;
  const roots =
    h < 0
      ? []
      : [
          ...new Set(
            [1 + h, 1 - h]
              .filter((n) => n >= 0)
              .flatMap((n) => [-Math.sqrt(n), Math.sqrt(n)]),
          ),
        ].sort((a, b) => a - b);
  return (
    <Lab
      title="用水平线数实根"
      caption={
        `h = ${nfmt(h)}，有 ${roots.length} 个不同实根。` +
        (roots.length
          ? "横坐标约为 " + roots.map((r) => nfmt(r, 3)).join("、") + "。"
          : "")
      }
      diagram={
        <>
          <Axes x={210} y={188} />
          <Label x={sx(0) - 8} y={sy(1) - 7} anchor="end">
            1
          </Label>
          <path
            d={curve(-2.2, 2.2, (t) => [sx(t), sy(Math.abs(t * t - 1))], 220)}
            stroke={mint}
            fill="none"
            strokeWidth="2.5"
          />
          <Segment x1={18} x2={402} y1={sy(h)} y2={sy(h)} color={gold} />
          <Label x={350} y={sy(h) - 8} color={gold}>
            y = h
          </Label>
          <Label x={sx(-1)} y={209} anchor="middle">
            −1
          </Label>
          <Label x={sx(1)} y={209} anchor="middle">
            1
          </Label>
          {roots.map((r) => (
            <Dot key={r} x={sx(r)} y={sy(h)} />
          ))}
        </>
      }
    >
      <p>
        上移水平线，经过弧顶前后各停一次。数一数不同交点，再用两个平方方程核对。
      </p>
      <Slider
        label="水平线高度 h"
        min={-0.5}
        max={2.5}
        step={0.05}
        value={h}
        onChange={setH}
        presets={[
          { text: "折返点", value: 0 },
          { text: "弧顶", value: 1 },
          { text: "弧顶上方", value: 1.5 },
        ]}
      />
    </Lab>
  );
}
export function SlopesLab() {
  const [ratio, setRatio] = useReadingValue("SlopesLab.ratio", 1);
  const a = ratio / Math.E,
    x0 = 1 / a;
  const sx = (x: number) => 43 + x * 54,
    sy = (y: number) => 174 - y * 55;
  const gap = Math.log(ratio);
  return (
    <Lab
      title="过原点的支撑线"
      caption={
        `a = ${nfmt(ratio, 3)}/e，最小竖直差约为 ${nfmt(gap, 4)}。` +
        (ratio === 1
          ? "在 x = e 处相切。"
          : ratio < 1
            ? "直线有一段低于对数曲线。"
            : "直线在整个正半轴上都高于对数曲线。")
      }
      diagram={
        <>
          <Axes x={43} y={174} />
          <path
            d={curve(0.1, 6.55, (t) => [sx(t), sy(Math.log(t))])}
            stroke={mint}
            fill="none"
            strokeWidth="2.5"
          />
          <Segment
            x1={sx(0)}
            y1={sy(0)}
            x2={sx(6.7)}
            y2={sy(a * 6.7)}
            color={gold}
            width={2}
          />
          <Segment
            x1={sx(x0)}
            x2={sx(x0)}
            y1={sy(1)}
            y2={sy(Math.log(x0))}
            color={rose}
            width={3}
          />
          <Dot x={sx(x0)} y={sy(Math.log(x0))} color={mint} />
          <Dot x={sx(x0)} y={sy(1)} color={gold} r={3} />
          <Label x={sx(5.6)} y={sy(Math.log(5.6)) + 18} color={mint}>
            ln x
          </Label>
          <Label x={sx(1)} y={194}>
            1
          </Label>
          <Label x={sx(Math.E)} y={194}>
            e
          </Label>
          <Label x={sx(1.25)} y={sy(a * 1.25) - 7} color={gold}>
            ax
          </Label>
        </>
      }
    >
      <p>
        金线表示 ax，青线表示 ln x。竖线段标出 ax − ln x
        最小的位置。可以先试偏小的斜率，再点“相切”。
      </p>
      <Slider
        label="直线斜率 a"
        min={0.5}
        max={1.5}
        step={0.025}
        value={ratio}
        formatted={nfmt(ratio, 3) + "/e"}
        onChange={setRatio}
        presets={[
          { text: "较缓", value: 0.75 },
          { text: "相切", value: 1 },
          { text: "较陡", value: 1.25 },
        ]}
      />
    </Lab>
  );
}
export function SeriesLab() {
  const [round, setRound] = useReadingValue("SeriesLab.round", 4);
  const sx = (n: number) => 42 + n * 34,
    sy = (fraction: number) => 210 - fraction * 170;
  const amount = 1 - 2 ** -round;
  return (
    <Lab
      title="每轮补上一半缺口"
      caption={
        `第 ${round} 轮后已有 ${nfmt(amount * 100, 4)}%，距满电还差 1/${2 ** round}。` +
        (amount >= 0.99 ? "已经达到 99%。" : "尚未达到 99%。")
      }
      diagram={
        <>
          <Segment x1={32} x2={396} y1={210} y2={210} color={pale} />
          <Segment
            x1={32}
            x2={398}
            y1={sy(0.99)}
            y2={sy(0.99)}
            dash
            color={rose}
          />
          <Label x={376} y={sy(0.99) - 9} color={rose} anchor="end">
            99%
          </Label>
          {Array.from({ length: 11 }, (_, n) => {
            const x = sx(n),
              y = sy(1 - 2 ** -n);
            return (
              <g key={n}>
                <Segment
                  x1={x}
                  x2={x}
                  y1={210}
                  y2={y}
                  width={8}
                  color={n <= round ? mint : "#435664"}
                />
                <Dot
                  x={x}
                  y={y}
                  color={n === round ? gold : n < round ? mint : "#71828c"}
                  r={n === round ? 5 : 3}
                />
                <Label x={x} y={233} anchor="middle">
                  {n}
                </Label>
              </g>
            );
          })}
        </>
      }
    >
      <p>
        每根竖线代表一轮后的总电量。比较第 6 轮和第 7
        轮，看看小数读数与精确分数是否给出同一判断。
      </p>
      <Slider
        label="充电轮数 n"
        min={0}
        max={10}
        step={1}
        value={round}
        onChange={setRound}
        presets={[
          { text: "第 6 轮", value: 6 },
          { text: "第 7 轮", value: 7 },
        ]}
      />
    </Lab>
  );
}
