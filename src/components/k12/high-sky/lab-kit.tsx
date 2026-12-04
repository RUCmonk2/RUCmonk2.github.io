import { type ReactNode, useId } from "react";

export const gold = "#f1c37e",
  mint = "#91dbce",
  rose = "#eaa9b3",
  pale = "#c8d6db";
export const nfmt = (n: number, precision = 2) =>
  String(Number(n.toFixed(precision)));

export function Lab({
  title,
  caption,
  diagram,
  children,
}: {
  title: string;
  caption: string;
  diagram: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="hs-lab" aria-label={"互动实验：" + title}>
      <div className="hs-lab-plate">
        <div className="hs-lab-cap">
          <span>互动图解</span>
          <strong>{title}</strong>
        </div>
        <svg viewBox="0 0 420 260" role="img" aria-label={caption}>
          {diagram}
        </svg>
      </div>
      <div className="hs-lab-controls">
        {children}
        <p className="hs-lab-result" aria-live="polite">
          {caption}
        </p>
      </div>
    </section>
  );
}
export function Slider({
  label,
  value,
  formatted,
  min,
  max,
  step,
  onChange,
  presets,
}: {
  label: string;
  value: number;
  formatted?: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  presets?: { text: string; value: number }[];
}) {
  const id = useId();
  return (
    <div className="hs-slider">
      <label htmlFor={id}>
        <span>
          {label}
          <output htmlFor={id}>{formatted ?? nfmt(value)}</output>
        </span>
        <input
          type="range"
          id={id}
          aria-label={label}
          aria-valuetext={formatted ?? nfmt(value)}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.currentTarget.value))}
        />
      </label>
      {presets && (
        <div className="hs-presets">
          {presets.map((p) => (
            <button
              key={p.text}
              type="button"
              aria-pressed={Math.abs(value - p.value) < 1e-8}
              onClick={() => onChange(p.value)}
            >
              {p.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function Segment({
  x1,
  y1,
  x2,
  y2,
  color = pale,
  dash,
  width = 1.6,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  dash?: boolean;
  width?: number;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash ? "4 4" : undefined}
    />
  );
}
export function Axes({ x, y }: { x: number; y: number }) {
  return (
    <g className="hs-axes">
      <path
        d={`M18 ${y}H403m-5 -3 5 3-5 3 M${x} 244V12m-3 5 3-5 3 5`}
        fill="none"
      />
      <text x="397" y={y + 17}>
        x
      </text>
      <text x={x + 7} y="17">
        y
      </text>
    </g>
  );
}
export function Dot({
  x,
  y,
  color = gold,
  r = 4,
}: {
  x: number;
  y: number;
  color?: string;
  r?: number;
}) {
  return (
    <circle
      cx={x}
      cy={y}
      r={r}
      fill={color}
      stroke="#15232c"
      strokeWidth="1.2"
    />
  );
}
export function Label({
  x,
  y,
  children,
  color = pale,
  anchor = "start",
}: {
  x: number;
  y: number;
  children: ReactNode;
  color?: string;
  anchor?: "start" | "middle" | "end";
}) {
  return (
    <text
      x={x}
      y={y}
      fill={color}
      textAnchor={anchor}
      className="hs-plot-label"
    >
      {children}
    </text>
  );
}
export function curve(
  start: number,
  end: number,
  at: (t: number) => [number, number],
  steps = 100,
) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const [x, y] = at(start + ((end - start) * i) / steps);
    return (i === 0 ? "M" : "L") + x.toFixed(2) + " " + y.toFixed(2);
  }).join(" ");
}
