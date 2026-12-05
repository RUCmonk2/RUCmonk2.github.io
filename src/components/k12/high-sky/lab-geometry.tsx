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
import { RotationLimitLab } from "./rotation-limit";

export function RotationLab() {
  const [mode, setMode] = useReadingValue<"angle" | "limit">(
    "RotationLab.mode",
    "angle",
  );
  return (
    <div className="hs-rotation-modes">
      <div className="hs-presets" role="group" aria-label="欧拉公式图解">
        <button
          aria-pressed={mode === "angle"}
          onClick={() => setMode("angle")}
        >
          单位圆上的角
        </button>
        <button
          aria-pressed={mode === "limit"}
          onClick={() => setMode("limit")}
        >
          复指数的极限
        </button>
      </div>
      {mode === "angle" ? <UnitCircleLab /> : <RotationLimitLab />}
    </div>
  );
}
function UnitCircleLab() {
  const [degree, setDegree] = useReadingValue("UnitCircleLab.degree", 60),
    rad = (degree * Math.PI) / 180;
  const cx = 205,
    cy = 130,
    r = 93,
    x = cx + r * Math.cos(rad),
    y = cy - r * Math.sin(rad);
  const values: Record<number, string> = {
    0: "1",
    90: "i",
    180: "−1",
    270: "−i",
    360: "1",
  };
  const z =
    values[degree] ??
    nfmt(Math.cos(rad), 3) +
      (Math.sin(rad) < 0 ? " − " : " + ") +
      nfmt(Math.abs(Math.sin(rad)), 3) +
      "i";
  return (
    <Lab
      title="单位圆上的转动"
      caption={`转过 ${degree}°，单位复数${values[degree] ? "等于" : "约为"} ${z}。`}
      diagram={
        <>
          <Axes x={cx} y={cy} />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={mint}
            strokeWidth="1.5"
          />
          <path
            d={curve(
              0,
              rad,
              (t) => [cx + 27 * Math.cos(t), cy - 27 * Math.sin(t)],
              65,
            )}
            fill="none"
            stroke={gold}
            strokeWidth="2"
          />
          <Segment x1={cx} y1={cy} x2={x} y2={y} color={gold} width={2.5} />
          <Segment x1={x} y1={y} x2={x} y2={cy} dash color={rose} />
          <Dot x={x} y={y} />
          <Label x={cx + r + 8} y={cy + 18}>
            1
          </Label>
          <Label x={cx - r - 14} y={cy + 18}>
            −1
          </Label>
          <Label x={cx + 9} y={cy - r - 5}>
            i
          </Label>
          <Label x={cx + 9} y={cy + r + 9}>
            −i
          </Label>
          <Label
            x={x + (x < cx ? -9 : 9)}
            y={y - 10}
            anchor={x < cx ? "end" : "start"}
            color={gold}
          >
            P
          </Label>
        </>
      }
    >
      <p>
        先停在四分之一圈，记下实部和虚部。再转相同的角度，观察连乘两次 i
        的落点。
      </p>
      <Slider
        label="逆时针转角"
        min={0}
        max={360}
        step={1}
        value={degree}
        formatted={degree + "°"}
        onChange={setDegree}
        presets={[
          { text: "四分之一圈", value: 90 },
          { text: "半圈", value: 180 },
          { text: "一圈", value: 360 },
        ]}
      />
    </Lab>
  );
}
export function ConicsLab() {
  const [u, setU] = useReadingValue("ConicsLab.u", 0.4),
    [k, setK] = useReadingValue("ConicsLab.k", 0.5);
  const d = 1 + 4 * k * k,
    b = u * Math.sqrt(d),
    mx = (-4 * k * b) / d,
    my = b / d;
  const half = 2 * Math.sqrt(Math.max(0, 1 - u * u) / d);
  const sx = (x: number) => 210 + x * 70,
    sy = (y: number) => 132 - y * 70;
  const caption =
    Math.abs(u) > 1
      ? "直线与椭圆相离，没有弦和中点。"
      : Math.abs(u) === 1
        ? `直线相切，两端重合在 (${nfmt(mx)}, ${nfmt(my)})。`
        : `中点 M ≈ (${nfmt(mx)}, ${nfmt(my)})，弦长约为 ${nfmt(2 * half * Math.sqrt(1 + k * k))}。`;
  return (
    <Lab
      title="椭圆的平行弦"
      caption={caption}
      diagram={
        <>
          <Axes x={210} y={132} />
          <Label x={sx(2) + 3} y={sy(0) + 17}>
            2
          </Label>
          <Label x={sx(0) - 9} y={sy(1) - 5} anchor="end">
            1
          </Label>
          <ellipse
            cx="210"
            cy="132"
            rx="140"
            ry="70"
            stroke={mint}
            strokeWidth="2"
            fill="none"
          />
          <Segment
            x1={sx((4 * k) / Math.sqrt(d))}
            y1={sy(-1 / Math.sqrt(d))}
            x2={sx((-4 * k) / Math.sqrt(d))}
            y2={sy(1 / Math.sqrt(d))}
            color={rose}
            dash
          />
          <Segment
            x1={sx(-3)}
            x2={sx(3)}
            y1={sy(-3 * k + b)}
            y2={sy(3 * k + b)}
            color={pale}
          />
          {Math.abs(u) <= 1 && (
            <>
              <Segment
                x1={sx(mx - half)}
                y1={sy(my - k * half)}
                x2={sx(mx + half)}
                y2={sy(my + k * half)}
                color={gold}
                width={3}
              />
              <Dot x={sx(mx - half)} y={sy(my - k * half)} />
              <Dot x={sx(mx + half)} y={sy(my + k * half)} />
              <Dot x={sx(mx)} y={sy(my)} color={rose} />
              <Label x={sx(mx) + 7} y={sy(my) - 8} color={rose}>
                M
              </Label>
            </>
          )}
        </>
      }
    >
      <p>
        保持斜率，扫过整条弦。虚线标出中点所在的直径。滑到边界时，观察弦的长度。
      </p>
      <Slider
        label="弦的斜率 k"
        min={-1}
        max={1}
        step={0.1}
        value={k}
        onChange={setK}
      />
      <Slider
        label="截距 / 临界截距"
        min={-1.25}
        max={1.25}
        step={0.05}
        value={u}
        onChange={setU}
        presets={[
          { text: "过中心", value: 0 },
          { text: "相切", value: 1 },
          { text: "相离", value: 1.2 },
        ]}
      />
    </Lab>
  );
}
export function VectorsLab() {
  const [c, setC] = useReadingValue("VectorsLab.c", 0),
    [angle, setAngle] = useReadingValue("VectorsLab.angle", 55);
  const r = Math.sqrt(Math.max(0, c + 4)),
    cx = 210,
    cy = 130,
    scale = 34;
  const px = cx + scale * r * Math.cos((angle * Math.PI) / 180),
    py = cy - scale * r * Math.sin((angle * Math.PI) / 180);
  const endpoint = c === 0 && angle % 180 === 0;
  const caption =
    c < -4
      ? "OP² 不能为负，没有满足条件的点。"
      : c === -4
        ? "P 只能是中点 O，两个向量反向。"
        : endpoint
          ? "P 与端点重合，数量积仍为 0，其中一个向量长度为 0，夹角无定义。"
          : `OP = ${nfmt(r, 3)}，数量积为 ${c}。${c === 0 ? "两个非零向量垂直。" : ""}`;
  return (
    <Lab
      title="数量积的等值线"
      caption={caption}
      diagram={
        <>
          <Axes x={cx} y={cy} />
          {c >= -4 && (
            <>
              <circle
                cx={cx}
                cy={cy}
                r={r * scale}
                fill="none"
                stroke={mint}
                strokeWidth="1.7"
              />
              <path
                d={`M${cx - 68} ${cy}L${px} ${py}L${cx + 68} ${cy}`}
                stroke={gold}
                fill="none"
                strokeWidth="2"
              />
              <Dot x={px} y={py} />
              <Label x={px + 6} y={py - 10}>
                P
              </Label>
            </>
          )}
          <Dot x={cx - 68} y={cy} color={mint} />
          <Dot x={cx + 68} y={cy} color={mint} />
          <Label x={cx - 73} y={cy + 20}>
            A
          </Label>
          <Label x={cx + 65} y={cy + 20}>
            B
          </Label>
          <Label x={cx - 12} y={cy + 18}>
            O
          </Label>
        </>
      }
    >
      <p>
        固定数量积，转动 P 的方位。试着把数量积调到 −4
        的两侧，观察轨迹怎样变化。
      </p>
      <Slider
        label="数量积 c"
        min={-5}
        max={6}
        step={0.25}
        value={c}
        onChange={setC}
        presets={[
          { text: "一点", value: -4 },
          { text: "直径圆", value: 0 },
          { text: "半径为 3", value: 5 },
        ]}
      />
      <Slider
        label="P 的方位角"
        min={0}
        max={360}
        step={5}
        value={angle}
        formatted={angle + "°"}
        onChange={setAngle}
      />
    </Lab>
  );
}
type Triple = [number, number, number];
function cubeProject([x, y, z]: Triple): [number, number] {
  return [196 + x * 116 - y * 87, 180 + x * 23 + y * 40 - z * 117];
}
export function SpaceLab() {
  const [t, setT] = useReadingValue("SpaceLab.t", 0.7),
    s = t / (1 + 2 * t * t);
  const points: Triple[] = [
    [0, 0, 0],
    [1, 0, 0],
    [1, 1, 0],
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 1],
    [1, 1, 1],
    [0, 1, 1],
  ];
  const [o, a, , b] = points.map(cubeProject),
    c = cubeProject([0, 0, t]),
    h = cubeProject([s * t, s * t, s]);
  return (
    <Lab
      title="方体中的一个截面"
      caption={`OC = ${nfmt(t)}，垂线段 OH 长约 ${nfmt(t / Math.sqrt(1 + 2 * t * t), 4)}。图为斜投影。`}
      diagram={
        <>
          {[
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 0],
            [4, 5],
            [5, 6],
            [6, 7],
            [7, 4],
            [0, 4],
            [1, 5],
            [2, 6],
            [3, 7],
          ].map(([i, j]) => {
            const [x1, y1] = cubeProject(points[i]),
              [x2, y2] = cubeProject(points[j]);
            return (
              <Segment
                key={i + "-" + j}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                color="#72848d"
                dash={i === 0 || j === 0}
              />
            );
          })}
          <polygon
            points={[a, b, c].map((p) => p.join(",")).join(" ")}
            fill="#8ed5ca38"
            stroke={mint}
            strokeWidth="2"
          />
          <Segment
            x1={o[0]}
            y1={o[1]}
            x2={h[0]}
            y2={h[1]}
            color={gold}
            width={3}
          />
          {(
            [
              ["O", o, -14, 8],
              ["A", a, 6, 8],
              ["B", b, -15, 5],
              ["C", c, -15, -4],
              ["H", h, 7, -6],
            ] as const
          ).map(([l, p, dx, dy]) => (
            <g key={l}>
              <Dot x={p[0]} y={p[1]} color={l === "H" ? gold : mint} />
              <Label x={p[0] + dx} y={p[1] + dy}>
                {l}
              </Label>
            </g>
          ))}
        </>
      }
    >
      <p>
        A、B 固定在两条棱的端点。沿第三条棱移动 C，观察垂足 H。三条截距相等时，H
        落在截面正中央。
      </p>
      <Slider
        label="截距 OC"
        min={0.1}
        max={1}
        step={0.05}
        value={t}
        onChange={setT}
        presets={[
          { text: "半棱长", value: 0.5 },
          { text: "整棱长", value: 1 },
        ]}
      />
    </Lab>
  );
}
