"use client";
import {
  Axes,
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

export function RotationLimitLab() {
  const [power, setPower] = useReadingValue("RotationLimitLab.power", 3);
  const n = 2 ** power,
    step = Math.PI / n,
    turn = Math.atan(step),
    growth = Math.hypot(1, step);
  const finalRadius = growth ** n,
    scale = 98 / finalRadius,
    cx = 208,
    cy = 133;
  const points = Array.from({ length: n + 1 }, (_, j) => {
    const r = growth ** j,
      angle = j * turn;
    return [cx + scale * r * Math.cos(angle), cy - scale * r * Math.sin(angle)];
  });
  const [x, y] = points[n];
  const error = Math.hypot((x - cx) / scale + 1, (y - cy) / scale);
  const caption = `分成 ${n} 步后，终点的模约为 ${nfmt(finalRadius, 4)}，总转角约为 ${nfmt((n * turn * 180) / Math.PI, 2)}°，到 −1 的距离约为 ${nfmt(error, 4)}。`;
  return (
    <Lab
      title="用许多小步走出半圈"
      caption={caption}
      diagram={
        <>
          <Axes x={cx} y={cy} />
          <circle
            cx={cx}
            cy={cy}
            r={scale}
            stroke={mint}
            fill="none"
            strokeDasharray="4 3"
          />
          <polyline
            points={points.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke={gold}
            strokeWidth="2"
          />
          {points
            .filter((_, i) => i % Math.max(1, n / 32) === 0)
            .map(([a, b], i) => (
              <Dot key={i} x={a} y={b} r={n <= 8 ? 3 : 1.8} />
            ))}
          <Segment x1={cx - scale} y1={cy} x2={x} y2={y} color={rose} dash />
          <Dot x={cx - scale} y={cy} color={mint} />
          <Dot x={x} y={y} />
          <Label x={cx - scale - 8} y={cy + 19} color={mint}>
            −1
          </Label>
          <Label x={cx + scale} y={cy + 19}>
            1
          </Label>
          <Label x={x} y={y - 9} anchor="middle" color={gold}>
            终点
          </Label>
        </>
      }
    >
      <p>
        从 1 开始，每次乘 1 + iπ/n，共走 n
        步。每一步都沿当前半径的垂直方向迈出。青色虚线是单位圆，图的刻度会随终点调整。
      </p>
      <Slider
        label="把半圈拆成多少步"
        min={0}
        max={8}
        step={1}
        value={power}
        formatted={n + " 步"}
        onChange={setPower}
        presets={[
          { text: "一步", value: 0 },
          { text: "四步", value: 2 },
          { text: "六十四步", value: 6 },
          { text: "二百五十六步", value: 8 },
        ]}
      />
    </Lab>
  );
}
