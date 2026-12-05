"use client";
import { useId } from "react";

import { hyperbolaIntersections } from "@/lib/math-lab/high-school-problems";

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

export function GreatCircleLab() {
  const [latitude, setLatitude] = useReadingValue(
      "GreatCircleLab.latitude",
      60,
    ),
    [longitude, setLongitude] = useReadingValue(
      "GreatCircleLab.longitude",
      120,
    );
  const phi = (Math.PI * latitude) / 180,
    delta = (Math.PI * longitude) / 180,
    c = Math.cos(phi),
    s = Math.sin(phi);
  const theta = Math.acos(
    Math.max(-1, Math.min(1, s * s + c * c * Math.cos(delta))),
  );
  const opposite = latitude === 0 && longitude === 180;
  const tilt = Math.PI / 8;
  const screen = (x: number, y: number, z: number): [number, number] => [
    210 + 100 * x,
    129 - 100 * (Math.cos(tilt) * y - Math.sin(tilt) * z),
  ];
  const onLatitude = (angle: number) =>
    screen(c * Math.sin(angle), s, c * Math.cos(angle));
  const great = (u: number): [number, number] => {
    if (opposite) return onLatitude(-delta / 2 + delta * u);
    const a = Math.sin((1 - u) * theta) / Math.sin(theta),
      b = Math.sin(u * theta) / Math.sin(theta);
    return screen(
      (b - a) * c * Math.sin(delta / 2),
      (a + b) * s,
      (a + b) * c * Math.cos(delta / 2),
    );
  };
  const a = onLatitude(-delta / 2),
    b = onLatitude(delta / 2);
  return (
    <Lab
      title="在同一对端点之间比较两段圆弧"
      caption={`纬线弧长约 ${nfmt(c * delta, 4)}，大圆弧长约 ${nfmt(theta, 4)}。${opposite ? "两点对跖，本图选取赤道半圆。" : latitude === 0 ? "两段都沿赤道。" : ""}`}
      diagram={
        <>
          <circle cx="210" cy="129" r="100" fill="#293b48" stroke={pale} />
          {[-60, -30, 0, 30, 60].map((deg) => {
            const f = (deg * Math.PI) / 180;
            return (
              <path
                key={deg}
                d={curve(-Math.PI, Math.PI, (l) =>
                  screen(
                    Math.cos(f) * Math.sin(l),
                    Math.sin(f),
                    Math.cos(f) * Math.cos(l),
                  ),
                )}
                fill="none"
                stroke="#62767c"
                strokeWidth=".6"
              />
            );
          })}
          <path
            d={curve(-delta / 2, delta / 2, onLatitude)}
            stroke={gold}
            fill="none"
            strokeWidth={3}
          />
          <path
            d={curve(0, 1, great)}
            stroke={mint}
            fill="none"
            strokeWidth={2.5}
            strokeDasharray={latitude === 0 ? "5 4" : undefined}
          />
          <Dot x={a[0]} y={a[1]} color={pale} />
          <Dot x={b[0]} y={b[1]} color={pale} />
          <Label x={a[0] - 8} y={a[1] + 16}>
            A
          </Label>
          <Label x={b[0] + 6} y={b[1] + 16}>
            B
          </Label>
        </>
      }
    >
      <p>
        半径取 1。金色沿共同纬线，青色沿过球心的截面。将经差调到
        180°，观察北半球的大圆短弧经过哪里。
      </p>
      <Slider
        label="共同北纬"
        min={0}
        max={75}
        step={1}
        value={latitude}
        formatted={latitude + "°"}
        onChange={setLatitude}
      />
      <Slider
        label="经度差"
        min={15}
        max={180}
        step={1}
        value={longitude}
        formatted={longitude + "°"}
        onChange={setLongitude}
        presets={[
          { text: "120°", value: 120 },
          { text: "180°", value: 180 },
        ]}
      />
    </Lab>
  );
}
export function SamplingWaveLab() {
  const [f, setF] = useReadingValue("SamplingWaveLab.f", 2),
    [sin, setSin] = useReadingValue("SamplingWaveLab.sin", false),
    [show, setShow] = useReadingValue("SamplingWaveLab.show", true);
  const wave = sin ? Math.sin : Math.cos,
    g = 10 - f;
  const sx = (t: number) => 34 + t * 350,
    sy = (v: number) => 133 - 83 * v;
  const samples = Array.from({ length: 11 }, (_, i) => [
    i / 10,
    wave((2 * Math.PI * f * i) / 10),
    wave((2 * Math.PI * g * i) / 10),
  ]);
  const diff = Math.max(...samples.map((v) => Math.abs(v[1] - v[2])));
  return (
    <Lab
      title="十个等间隔里的两条波"
      caption={`频率为 ${nfmt(f)} 和 ${nfmt(g)}。在这 11 个采样时刻，读数最大绝对差约为 ${nfmt(diff, 4)}。`}
      diagram={
        <>
          <Segment x1={sx(0)} x2={sx(1)} y1={sy(0)} y2={sy(0)} />
          {show &&
            [
              [f, gold],
              [g, mint],
            ].map(([freq, color], i) => (
              <path
                key={i}
                d={curve(
                  0,
                  1,
                  (t) => [sx(t), sy(wave(2 * Math.PI * Number(freq) * t))],
                  400,
                )}
                stroke={String(color)}
                fill="none"
                strokeWidth="1.7"
              />
            ))}
          {samples.map(([t, v, w]) => (
            <g key={t}>
              <circle
                cx={sx(t)}
                cy={sy(v)}
                r="4.6"
                fill="none"
                stroke={gold}
                strokeWidth="1.8"
              />
              <Dot x={sx(t)} y={sy(w)} r={2.6} color={mint} />
            </g>
          ))}
          <Label x={sx(0)} y={240}>
            0 s
          </Label>
          <Label x={sx(1)} y={240} anchor="end">
            1 s
          </Label>
        </>
      }
    >
      <p>
        金环取第一条波的样点，青点取第二条。隐藏连续曲线后，再判断测量者能否区分它们。
      </p>
      <Slider
        label="第一条波的频率"
        min={0.5}
        max={5}
        step={0.5}
        value={f}
        formatted={f + " Hz"}
        onChange={setF}
      />
      <div className="hs-presets">
        <button aria-pressed={!sin} onClick={() => setSin(false)}>
          余弦
        </button>
        <button aria-pressed={sin} onClick={() => setSin(true)}>
          正弦
        </button>
        <button aria-pressed={show} onClick={() => setShow((v) => !v)}>
          {show ? "隐藏曲线" : "显示曲线"}
        </button>
      </div>
    </Lab>
  );
}
export function AsymptoteLab() {
  const [k, setK] = useReadingValue("AsymptoteLab.k", 1),
    [b, setB] = useReadingValue("AsymptoteLab.b", 1),
    clip = useId();
  const { kind, roots } = hyperbolaIntersections(k, b);
  const sx = (x: number) => 210 + 40 * x,
    sy = (y: number) => 127 - 40 * y;
  const seen = roots.filter(
    (x) => Math.abs(x) <= 4 && Math.abs(k * x + b) <= 2.5,
  );
  const caption =
    `全平面有 ${roots.length} 个实交点，窗口内显示 ${seen.length} 个。` +
    (roots.length === 1
      ? kind === "ordinary"
        ? "联立降为一次，这个交点不是切点。"
        : "二次方程有重根，交点是切点。"
      : "");
  return (
    <Lab
      title="一根消失，还是两根合并"
      caption={caption}
      diagram={
        <>
          <defs>
            <clipPath id={clip}>
              <rect x={sx(-4)} y={sy(2.5)} width="320" height="200" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clip})`}>
            <Axes x={sx(0)} y={sy(0)} />
            {[-1, 1].map((sign) => (
              <g key={sign}>
                <Segment
                  x1={sx(-4)}
                  x2={sx(4)}
                  y1={sy(-4 * sign)}
                  y2={sy(4 * sign)}
                  dash
                  color="#738a90"
                />
                <path
                  d={curve(-2.6, 2.6, (y) => [
                    sx(sign * Math.hypot(1, y)),
                    sy(y),
                  ])}
                  stroke={mint}
                  fill="none"
                  strokeWidth="2"
                />
              </g>
            ))}
            <Segment
              x1={sx(-4)}
              x2={sx(4)}
              y1={sy(-4 * k + b)}
              y2={sy(4 * k + b)}
              color={gold}
            />
            {seen.map((x) => (
              <Dot key={x} x={sx(x)} y={sy(k * x + b)} />
            ))}
          </g>
          <Label x={210} y={247} anchor="middle">
            −4 ≤ x ≤ 4，−2.5 ≤ y ≤ 2.5
          </Label>
        </>
      }
    >
      <p>
        金线为 y = kx +
        b，青线为双曲线。接近平行渐近线时，一个交点可能先移出窗口。
      </p>
      <Slider
        label="斜率 k"
        min={-2}
        max={2}
        step={0.05}
        value={k}
        onChange={setK}
      />
      <Slider
        label="截距 b"
        min={-1}
        max={1}
        step={0.05}
        value={b}
        onChange={setB}
      />
      <div className="hs-presets">
        <button
          onClick={() => {
            setK(1);
            setB(1);
          }}
        >
          唯一普通交点
        </button>
        <button
          onClick={() => {
            setK(1.25);
            setB(0.75);
          }}
        >
          相切
        </button>
        <button
          onClick={() => {
            setK(1);
            setB(0);
          }}
        >
          渐近线
        </button>
      </div>
    </Lab>
  );
}
const cubic = (x: number) => x * x * x - 2 * x + 2;
export function NewtonLab() {
  const [n, setN] = useReadingValue("NewtonLab.n", 0),
    [bisect, setBisect] = useReadingValue("NewtonLab.bisect", false);
  let a = -2,
    b = -1;
  for (let i = 0; i < n; i++) {
    const m = (a + b) / 2;
    if (cubic(m) * cubic(a) < 0) b = m;
    else a = m;
  }
  let iterate = 0;
  for (let i = 0; i < n; i++)
    iterate -= cubic(iterate) / (3 * iterate * iterate - 2);
  const point = bisect ? (a + b) / 2 : iterate,
    derivative = 3 * point * point - 2,
    next = point - cubic(point) / derivative;
  const sx = (x: number) => 240 + 95 * x,
    sy = (y: number) => 140 - 30 * y;
  return (
    <Lab
      title="逐步核对两种求根方法"
      caption={
        bisect
          ? `第 ${n} 次二分后，区间为 [${nfmt(a, 7)}, ${nfmt(b, 7)}]，中点约 ${nfmt(point, 7)}，误差至多 ${nfmt((b - a) / 2, 7)}。`
          : `第 ${n} 步 x = ${point}，切线与横轴交于 ${nfmt(next)}，函数值为 ${nfmt(cubic(point))}。`
      }
      diagram={
        <>
          {bisect && (
            <rect
              x={sx(a)}
              y="12"
              width={Math.max(0.6, sx(b) - sx(a))}
              height="218"
              fill="#8ee2cf42"
            />
          )}
          <Axes x={sx(0)} y={sy(0)} />
          <path
            d={curve(-2.25, 1.65, (x) => [sx(x), sy(cubic(x))])}
            stroke={mint}
            strokeWidth="2.1"
            fill="none"
          />
          {!bisect && (
            <>
              <Segment
                x1={sx(-2.2)}
                y1={sy(cubic(point) + derivative * (-2.2 - point))}
                x2={sx(1.6)}
                y2={sy(cubic(point) + derivative * (1.6 - point))}
                color={gold}
              />
              <Dot x={sx(next)} y={sy(0)} color={rose} />
            </>
          )}
          <Dot x={sx(point)} y={sy(cubic(point))} />
          <Label x={sx(-2)} y={sy(0) + 20}>
            −2
          </Label>
          <Label x={sx(1)} y={sy(0) + 20}>
            1
          </Label>
        </>
      }
    >
      <p>
        切线法按交点选下一步；二分法保留异号区间。在同一张图上检查两条规则各自保留了什么信息。
      </p>
      <div className="hs-presets">
        <button
          aria-pressed={!bisect}
          onClick={() => {
            setBisect(false);
            setN(0);
          }}
        >
          从 0 作切线
        </button>
        <button
          aria-pressed={bisect}
          onClick={() => {
            setBisect(true);
            setN(0);
          }}
        >
          在负半轴二分
        </button>
      </div>
      <Slider
        label="已执行步数"
        min={0}
        max={10}
        step={1}
        value={n}
        onChange={setN}
      />
    </Lab>
  );
}
