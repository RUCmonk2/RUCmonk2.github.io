"use client";
import { ssaIntersections } from "@/lib/math-lab/high-school-problems";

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

export function SsaLab() {
  const [angle, setAngle] = useReadingValue("SsaLab.angle", 30),
    [a, setA] = useReadingValue("SsaLab.a", 3);
  const { height: h, foot: m, lengths: roots } = ssaIntersections(angle, 4, a);
  const sx = (x: number) => 125 + x * 34,
    sy = (y: number) => 204 - y * 34;
  const caption =
    `A = ${angle}°，BC = ${nfmt(a)}，正向射线上有 ${roots.length} 个非退化三角形。` +
    (roots.length
      ? "可取的 AB 约为 " + roots.map((t) => nfmt(t, 3)).join("、") + "。"
      : "");
  return (
    <Lab
      title="圆与正向射线"
      caption={caption}
      diagram={
        <>
          <Segment x1={10} x2={sx(0)} y1={sy(0)} y2={sy(0)} dash color={pale} />
          <Segment x1={sx(0)} x2={412} y1={sy(0)} y2={sy(0)} color={mint} />
          <circle
            cx={sx(m)}
            cy={sy(h)}
            r={34 * a}
            fill="none"
            stroke={gold}
            strokeWidth={1.6}
          />
          <Segment x1={sx(0)} y1={sy(0)} x2={sx(m)} y2={sy(h)} color={pale} />
          <Segment x1={sx(m)} x2={sx(m)} y1={sy(h)} y2={sy(0)} dash />
          <Dot x={sx(m)} y={sy(h)} />
          <Label x={sx(m) + 6} y={sy(h) - 6}>
            C
          </Label>
          {roots.map((t, i) => (
            <g key={i}>
              <Segment
                x1={sx(m)}
                y1={sy(h)}
                x2={sx(t)}
                y2={sy(0)}
                color={rose}
              />
              <Dot x={sx(t)} y={sy(0)} color={rose} />
              <Label x={sx(t)} y={sy(0) + 21} anchor="middle">
                {roots.length === 1 ? "B" : i ? "B₂" : "B₁"}
              </Label>
            </g>
          ))}
          <Dot x={sx(0)} y={sy(0)} color={mint} />
          <Label x={sx(0) - 8} y={sy(0) - 9}>
            A
          </Label>
        </>
      }
    >
      <p>
        固定 AC =
        4。金色圆的半径是给定的对边长，虚线上的交点和射线原点都不能作顶点 B。
      </p>
      <div className="hs-presets">
        {[30, 120].map((v) => (
          <button
            key={v}
            aria-pressed={angle === v}
            onClick={() => setAngle(v)}
          >
            {v}°
          </button>
        ))}
      </div>
      <Slider
        label="对边长 a"
        value={a}
        min={0.5}
        max={5}
        step={0.05}
        onChange={setA}
        presets={[
          { text: "a = 2", value: 2 },
          { text: "a = 3", value: 3 },
          { text: "a = 4", value: 4 },
        ]}
      />
    </Lab>
  );
}

export function DihedralLab() {
  const [t, setT] = useReadingValue("DihedralLab.t", -1);
  const theta = Math.atan2(1, t),
    deg = (theta * 180) / Math.PI,
    side = Math.hypot(t, 1);
  const x = 210,
    y = 185,
    r = 110,
    px = x + (r * t) / side,
    py = y - r / side;
  return (
    <Lab
      title="垂直于公共棱的截面"
      caption={`指定二面角约 ${nfmt(deg, 2)}°。两整平面的较小夹角约 ${nfmt(Math.min(deg, 180 - deg), 2)}°。`}
      diagram={
        <>
          <Segment x1={20} x2={400} y1={y} y2={y} color={pale} dash />
          <path
            d={`M${x} ${y} L${x + 44} ${y} A44 44 0 0 0 ${x + 44 * Math.cos(theta)} ${y - 44 * Math.sin(theta)} Z`}
            fill="#e8c27a30"
            stroke={gold}
          />
          <Segment x1={x} x2={x + r} y1={y} y2={y} color={mint} width={3} />
          <Segment x1={x} x2={px} y1={y} y2={py} color={rose} width={3} />
          <Dot x={x} y={y} />
          <Label x={x - 7} y={y + 23}>
            O
          </Label>
          <Label x={x + r + 5} y={y + 3} color={mint}>
            OC
          </Label>
          <Label x={px} y={py - 10} color={rose} anchor="middle">
            OD 的投影方向
          </Label>
        </>
      }
    >
      <p>
        沿棱方向看截面，把两条射线画成等长。改变 D 的横向分量
        t，观察半平面所指定的角怎样越过 90°。
      </p>
      <Slider
        label="截面方向 (t, 1) 的第一分量"
        value={t}
        min={-2}
        max={2}
        step={0.05}
        onChange={setT}
        presets={[
          { text: "钝角", value: -1 },
          { text: "直角", value: 0 },
          { text: "锐角", value: 1 },
        ]}
      />
    </Lab>
  );
}

export function ContactLab() {
  const [u, setU] = useReadingValue("ContactLab.u", 1),
    [offset, setOffset] = useReadingValue("ContactLab.offset", -1);
  const v = u * u + offset,
    gap = Math.sqrt(Math.max(0, -offset));
  const tips = offset > 0 ? [] : offset === 0 ? [u] : [u - gap, u + gap];
  const sx = (x: number) => 210 + 76 * x,
    sy = (y: number) => 197 - 34 * y;
  return (
    <Lab
      title="从 P 向抛物线作切线"
      caption={
        offset < 0
          ? `两切点横坐标约为 ${nfmt(tips[0], 3)}、${nfmt(tips[1], 3)}，切点弦斜率为 ${nfmt(2 * u)}。`
          : offset === 0
            ? "P 正好在曲线上，两切点合一，只有一条切线。"
            : "P 在曲线上方，不存在经过它的实切线。"
      }
      diagram={
        <>
          <Axes x={sx(0)} y={sy(0)} />
          <path
            d={curve(-2.5, 2.5, (x) => [sx(x), sy(x * x)])}
            fill="none"
            stroke={mint}
            strokeWidth={2}
          />
          {tips.map((t) => (
            <g key={t}>
              <Segment
                x1={sx(-2.6)}
                x2={sx(2.6)}
                y1={sy(2 * t * -2.6 - t * t)}
                y2={sy(2 * t * 2.6 - t * t)}
                color={gold}
              />
              <Dot x={sx(t)} y={sy(t * t)} />
            </g>
          ))}
          {tips.length === 2 && (
            <Segment
              x1={sx(tips[0])}
              x2={sx(tips[1])}
              y1={sy(tips[0] ** 2)}
              y2={sy(tips[1] ** 2)}
              color={rose}
              width={2.5}
            />
          )}
          <Dot x={sx(u)} y={sy(v)} color={pale} />
          <Label x={sx(u) + 8} y={sy(v) + 14}>
            P
          </Label>
        </>
      }
    >
      <p>
        金线经过 P，粉色线段连接两个不同的切点。先上下移动
        P，再固定相对高度改变横坐标。
      </p>
      <Slider
        label="横坐标 u"
        value={u}
        min={-1.25}
        max={1.25}
        step={0.05}
        onChange={setU}
      />
      <Slider
        label="点与曲线的高度差 v − u²"
        value={offset}
        min={-1}
        max={0.6}
        step={0.05}
        onChange={setOffset}
        presets={[
          { text: "下方", value: -1 },
          { text: "曲线上", value: 0 },
          { text: "上方", value: 0.5 },
        ]}
      />
    </Lab>
  );
}
