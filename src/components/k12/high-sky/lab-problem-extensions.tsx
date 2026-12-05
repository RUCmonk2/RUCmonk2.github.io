"use client";
import { useId } from "react";

import {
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

export function EllipseLightLab() {
  const [degrees, setDegrees] = useReadingValue("EllipseLightLab.degrees", 60),
    [construction, setConstruction] = useReadingValue(
      "EllipseLightLab.construction",
      false,
    );
  const a = 3,
    b = 2,
    c = Math.sqrt(a * a - b * b),
    t = (degrees * Math.PI) / 180;
  const x = a * Math.cos(t),
    y = b * Math.sin(t);
  const d1 = Math.hypot(x + c, y),
    d2 = Math.hypot(x - c, y);
  const qx = x + ((x - c) * d1) / d2,
    qy = y + (y * d1) / d2;
  const lowX = Math.min(-a, construction ? qx : -a),
    highX = Math.max(a, construction ? qx : a);
  const lowY = Math.min(-b, construction ? qy : -b),
    highY = Math.max(b, construction ? qy : b);
  const scale = Math.min(330 / (highX - lowX), 175 / (highY - lowY));
  const sx = (v: number) => 210 + (v - (lowX + highX) / 2) * scale,
    sy = (v: number) => 126 - (v - (lowY + highY) / 2) * scale;
  const size = Math.hypot(x / a ** 2, y / b ** 2),
    nx = x / a ** 2 / size,
    ny = y / b ** 2 / size;
  const incident = Math.abs(((x + c) * nx + y * ny) / d1),
    reflected = Math.abs(((c - x) * nx - y * ny) / d2);
  const angle = (cos: number) =>
    nfmt((Math.acos(Math.min(1, cos)) * 180) / Math.PI, 2);
  const arrow = useId();
  return (
    <Lab
      title="焦半径与反射方向"
      caption={`PF₁ ≈ ${nfmt(d1, 3)}，PF₂ ≈ ${nfmt(d2, 3)}，距离和为 6。两条光线与法线的较小夹角分别约为 ${angle(incident)}° 和 ${angle(reflected)}°。`}
      diagram={
        <>
          <defs>
            <marker
              id={arrow}
              viewBox="0 0 8 8"
              markerWidth="6"
              markerHeight="6"
              refX="7"
              refY="4"
              orient="auto-start-reverse"
            >
              <path d="M0 0L8 4L0 8" fill={gold} />
            </marker>
          </defs>
          <ellipse
            cx={sx(0)}
            cy={sy(0)}
            rx={a * scale}
            ry={b * scale}
            fill="none"
            stroke={mint}
            strokeWidth="2"
          />
          <Segment
            x1={sx(x - 1.7 * ny)}
            y1={sy(y + 1.7 * nx)}
            x2={sx(x + 1.7 * ny)}
            y2={sy(y - 1.7 * nx)}
            color={rose}
          />
          <Segment
            x1={sx(x - nx)}
            y1={sy(y - ny)}
            x2={sx(x + nx)}
            y2={sy(y + ny)}
            color={pale}
            dash
          />
          {[
            [
              [-c, 0],
              [x, y],
            ],
            [
              [x, y],
              [c, 0],
            ],
          ].map(([[x0, y0], [x1, y1]], leg) => (
            <polyline
              key={leg}
              points={`${sx(x0)},${sy(y0)} ${sx((x0 + x1) / 2)},${sy((y0 + y1) / 2)} ${sx(x1)},${sy(y1)}`}
              stroke={gold}
              strokeWidth="2"
              fill="none"
              markerMid={`url(#${arrow})`}
            />
          ))}
          {construction && (
            <>
              <Segment
                x1={sx(x)}
                y1={sy(y)}
                x2={sx(qx)}
                y2={sy(qy)}
                dash
                color={gold}
              />
              <Segment
                x1={sx(-c)}
                y1={sy(0)}
                x2={sx(qx)}
                y2={sy(qy)}
                dash
                color={rose}
              />
              <Dot x={sx(qx)} y={sy(qy)} color={rose} />
              <Label x={sx(qx) + 6} y={sy(qy) - 7}>
                Q
              </Label>
            </>
          )}
          <Dot x={sx(x)} y={sy(y)} />
          <Label x={sx(x) + 6} y={sy(y) - 6}>
            P
          </Label>
          {[-c, c].map((v, i) => (
            <g key={i}>
              <Dot x={sx(v)} y={sy(0)} color={mint} />
              <Label x={sx(v)} y={sy(0) + 20} anchor="middle">
                {i ? "F₂" : "F₁"}
              </Label>
            </g>
          ))}
        </>
      }
    >
      <p>
        点 P 的参数式为 (3 cos t, 2 sin
        t)。粉线是切线，短虚线是法线。展开作图可看见 F₁ 关于切线的镜像 Q。
      </p>
      <Slider
        label="椭圆参数角 t"
        value={degrees}
        formatted={degrees + "°"}
        min={0}
        max={180}
        step={1}
        onChange={setDegrees}
      />
      <div className="hs-presets">
        <button
          aria-pressed={construction}
          onClick={() => setConstruction((v) => !v)}
        >
          {construction ? "收起辅助作图" : "显示镜像 Q"}
        </button>
      </div>
    </Lab>
  );
}

export function TableSizeLab() {
  const [k, setK] = useReadingValue("TableSizeLab.k", 1),
    [scale, setScale] = useReadingValue("TableSizeLab.scale", true);
  const good = scale ? 12 * k : 12 + 10 * (k - 1),
    other = 20 * k - good,
    expected = 10 * k;
  const chi = (4 * (good - expected) ** 2) / expected;
  const observed = [good, other, other, good];
  return (
    <Lab
      title="分开改变样本量与比例差"
      caption={`总量 ${40 * k}，各格期望 ${expected}。完成率相差 ${nfmt((100 * (good - other)) / (20 * k), 2)} 个百分点，χ² = ${nfmt(chi, 4)}，${chi > 3.84 ? "超过" : "未超过"}题设临界值 3.84。`}
      diagram={
        <>
          <Label x={169} y={54} anchor="middle">
            完成
          </Label>
          <Label x={283} y={54} anchor="middle">
            未完成
          </Label>
          {observed.map((v, i) => {
            const x = 110 + (i % 2) * 113,
              y = 66 + Math.floor(i / 2) * 64;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width="110"
                  height="60"
                  fill={v > expected ? "#35524f" : "#513f46"}
                  stroke="#85958c"
                />
                <Label x={x + 55} y={y + 38} anchor="middle" color={pale}>
                  {v}
                </Label>
              </g>
            );
          })}
          <Label x={82} y={104} anchor="end">
            甲
          </Label>
          <Label x={82} y={167} anchor="end">
            乙
          </Label>
          <Label x={210} y={222} anchor="middle">
            每组 {20 * k} 人
          </Label>
        </>
      }
    >
      <p>
        按倍数新增独立观测与向各格加入相同人数，是两种不同的扩表方式。只复制记录不能增加独立观测数。
      </p>
      <Slider
        label="样本量倍数 k"
        value={k}
        min={1}
        max={8}
        step={1}
        onChange={setK}
      />
      <div className="hs-presets">
        <button aria-pressed={scale} onClick={() => setScale(true)}>
          保留各组比例
        </button>
        <button aria-pressed={!scale} onClick={() => setScale(false)}>
          各格等量增加
        </button>
      </div>
    </Lab>
  );
}

export function RunsLab() {
  const [p, setP] = useReadingValue("RunsLab.p", 0.5),
    [hh, setHH] = useReadingValue("RunsLab.hh", true),
    q = 1 - p;
  const e1 = hh ? 1 / (p * p) : 1 / q,
    e0 = 1 / p + e1;
  const show = (v: number) => (Number.isFinite(v) ? nfmt(v, 3) : "∞");
  const arrow = useId();
  return (
    <Lab
      title="把已经取得的进展记成两个状态"
      caption={
        `从起点平均还需 ${show(e0)} 抛，从末次为正的状态还需 ${show(e1)} 抛。` +
        (!Number.isFinite(e0) ? "在这个参数下，从起点无法完成目标。" : "")
      }
      diagram={
        <>
          <defs>
            <marker
              id={arrow}
              viewBox="0 0 8 8"
              markerWidth="6"
              markerHeight="6"
              refX="6"
              refY="4"
              orient="auto"
            >
              <path d="M0 0L8 4 0 8" fill={pale} />
            </marker>
          </defs>
          <g stroke={pale} fill="none" markerEnd={`url(#${arrow})`}>
            <path d="M63 106C25 34 111 34 77 106" />
            <path d="M98 122H176" />
            <path d="M234 122H310" />
            {hh ? (
              <path d="M195 147Q140 209 82 148" />
            ) : (
              <path d="M193 107C162 33 247 34 217 107" />
            )}
          </g>
          <Label x={69} y={45} anchor="middle">
            反 {nfmt(q)}
          </Label>
          <Label x={133} y={111} anchor="middle">
            正 {nfmt(p)}
          </Label>
          <Label x={272} y={111} anchor="middle">
            {hh ? "正 " : "反 "}
            {nfmt(hh ? p : q)}
          </Label>
          {hh ? (
            <Label x={142} y={195} anchor="middle">
              反 {nfmt(q)}
            </Label>
          ) : (
            <Label x={205} y={45} anchor="middle">
              正 {nfmt(p)}
            </Label>
          )}
          {[
            [70, "起点"],
            [205, "末次正"],
            [340, "完成"],
          ].map(([x, label], i) => (
            <g key={x}>
              <circle
                cx={Number(x)}
                cy={128}
                r={29}
                fill="#1b2e39"
                stroke={i === 2 ? gold : mint}
              />
              <Label x={Number(x)} y={133} anchor="middle">
                {label}
              </Label>
            </g>
          ))}
        </>
      }
    >
      <p>
        箭头标明下一抛的结果及其概率。换目标后，检查一次失败会让你回到起点，还是保留上一个正面。
      </p>
      <Slider
        label="单次正面概率"
        value={p}
        min={0}
        max={1}
        step={0.05}
        onChange={setP}
      />
      <div className="hs-presets">
        <button aria-pressed={hh} onClick={() => setHH(true)}>
          等待正正
        </button>
        <button aria-pressed={!hh} onClick={() => setHH(false)}>
          等待正反
        </button>
      </div>
    </Lab>
  );
}
