"use client";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Globe2,
  Map as MapIcon,
  RotateCcw,
} from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { skyBridges } from "@/data/k12/high-sky";

import {
  basisAt,
  celestialFields,
  celestialGrid,
  dot3,
  greatArc,
  labelOffsets,
  type Look,
  place,
  project,
  projectedPath,
} from "./celestial-geometry";
import { localEdges } from "./sky-art";

const fields = celestialFields.map((f) => {
  const stars = new Map(f.stars.map((s) => [s.id, s.point]));
  return {
    ...f,
    edges: localEdges(f.group).map((edge) =>
      greatArc(stars.get(edge.a)!, stars.get(edge.b)!, 4),
    ),
  };
});
const byId = new Map(fields.map((f) => [f.group.id, f]));
const connections = skyBridges.map(([a, b]) =>
  greatArc(byId.get(a)!.point, byId.get(b)!.point),
);
const initial = byId.get("rotation")!.center;

export default function CelestialGlobe({
  onSelect,
}: {
  onSelect: (id: string) => void;
}) {
  const [look, setLook] = useState<Look>(initial);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    look: Look;
    moved: boolean;
  } | null>(null);
  const suppress = useRef(false);
  const basis = basisAt(look);
  const marks = fields.map((f) => ({ ...f, ...project(f.point, basis) }));
  const nearest = marks.reduce(
    (best, f) => (f.z > best.z ? f : best),
    marks[0],
  );
  const disk = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 400, font: 14 });
  useLayoutEffect(() => {
    const el = disk.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth;
      const font =
        parseFloat(getComputedStyle(el).getPropertyValue("--hs-globe-type")) ||
        14;
      setSize((old) =>
        old.width === width && old.font === font ? old : { width, font },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const visible = marks.filter((f) => f.z > 0.16);
  const offsets = labelOffsets(
    visible.map((f) => ({ ...f, id: f.group.id, title: f.group.title })),
    size.width,
    size.font,
  );
  function turn(dx: number, dy: number) {
    setLook((v) => place(v.longitude + dx, v.latitude + dy));
  }
  function down(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary) return;
    suppress.current = false;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      look,
      moved: false,
    };
  }
  function move(e: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    if (!d.moved) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
      d.moved = true;
    }
    const scale = 160 / e.currentTarget.clientWidth;
    setLook(place(d.look.longitude - dx * scale, d.look.latitude + dy * scale));
  }
  function end(e: ReactPointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== e.pointerId) return;
    suppress.current = drag.current.moved;
    drag.current = null;
    setDragging(false);
  }
  return (
    <section className="hs-chart hs-globe" aria-label="可旋转的数学天球">
      <div className="hs-chart-top">
        <div>
          <Globe2 size={16} />
          <strong>数学天球仪</strong>
        </div>
        <button className="hs-switch-view" onClick={() => onSelect("")}>
          <MapIcon size={14} />
          平面星图
        </button>
      </div>
      <div className="hs-sphere-work">
        <div
          className="hs-sphere-view"
          ref={disk}
          tabIndex={0}
          role="group"
          aria-label="拖动天球或按方向键转动"
          data-dragging={dragging}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={end}
          onPointerLeave={(e) => {
            if (!drag.current?.moved) end(e);
          }}
          onKeyDown={(e) => {
            const keys: Record<string, [number, number]> = {
              ArrowLeft: [-15, 0],
              ArrowRight: [15, 0],
              ArrowUp: [0, 15],
              ArrowDown: [0, -15],
            };
            if (keys[e.key]) {
              e.preventDefault();
              turn(...keys[e.key]);
            }
          }}
        >
          <svg className="hs-sphere" viewBox="0 0 400 400" aria-hidden="true">
            <defs>
              <radialGradient id="hs-sphere-fill" cx=".37" cy=".3" r=".77">
                <stop stopColor="#587477" stopOpacity=".37" />
                <stop offset=".72" stopColor="#1d3644" stopOpacity=".58" />
                <stop offset=".98" stopColor="#0a1724" stopOpacity=".78" />
                <stop offset="1" stopColor="#86b8b0" stopOpacity=".56" />
              </radialGradient>
            </defs>
            <circle
              cx="200"
              cy="200"
              r="173"
              stroke="#d9c08c"
              strokeWidth=".6"
              fill="none"
            />
            {Array.from({ length: 72 }, (_, i) => (
              <path
                key={i}
                d={`M200 27v${i % 6 === 0 ? 6 : 2.5}`}
                stroke="#d9c08c"
                strokeWidth={i % 6 === 0 ? 1 : 0.65}
                transform={`rotate(${i * 5} 200 200)`}
              />
            ))}
            <circle
              cx="200"
              cy="200"
              r="164"
              fill="url(#hs-sphere-fill)"
              stroke="#9bb1ad"
              strokeWidth=".8"
            />
            {[false, true].map((front) => (
              <g key={String(front)} fill="none" opacity={front ? 1 : 0.24}>
                {celestialGrid.map((arc, i) => (
                  <path
                    d={projectedPath(arc, basis, front)}
                    key={i}
                    stroke="#b6c5bc"
                    strokeWidth={front ? 0.52 : 0.4}
                    strokeDasharray={front ? undefined : "2 3"}
                  />
                ))}
                {connections.map((arc, i) => (
                  <path
                    key={i}
                    d={projectedPath(arc, basis, front)}
                    stroke="#c8ad8a"
                    strokeWidth=".8"
                    opacity=".65"
                  />
                ))}
                {marks.map((f) => (
                  <g
                    key={f.group.id}
                    stroke={f.group.color}
                    fill={f.group.color}
                  >
                    {f.edges.map((arc, i) => (
                      <path
                        key={i}
                        d={projectedPath(arc, basis, front)}
                        fill="none"
                        strokeWidth=".9"
                      />
                    ))}
                    {f.stars.map((s) => {
                      const p = project(s.point, basis);
                      return (
                        p.z >= 0 === front && (
                          <circle
                            key={s.id}
                            cx={p.x}
                            cy={p.y}
                            r={front ? 1.8 : 1}
                            strokeWidth=".2"
                          />
                        )
                      );
                    })}
                  </g>
                ))}
              </g>
            ))}
            <circle
              cx="200"
              cy="200"
              r="4"
              fill="none"
              stroke="#e9bd7877"
              strokeWidth=".75"
            />
          </svg>
          {visible.map((f) => (
            <button
              className="hs-globe-target"
              key={f.group.id}
              style={
                {
                  left: f.x / 4 + "%",
                  top: f.y / 4 + "%",
                  "--star": f.group.color,
                  "--label-offset": offsets.get(f.group.id) + "px",
                } as CSSProperties
              }
              data-nearest={nearest.group.id === f.group.id}
              onClick={(e) => {
                if (!e.detail || !suppress.current)
                  onSelect("sky-" + f.group.id);
              }}
              aria-label={"打开" + f.group.title + "星座"}
            >
              <span>{f.group.title}</span>
            </button>
          ))}
        </div>
        <div className="hs-sphere-panel">
          <p>视线中心附近</p>
          <h2>{nearest.group.title}</h2>
          <div
            className="hs-sphere-coords"
            aria-label="当前视线中心的图上经纬度"
          >
            {Math.abs(look.longitude).toFixed(0)}°
            {look.longitude < 0 ? " W" : " E"}
            <span> / </span>
            {Math.abs(look.latitude).toFixed(0)}°
            {look.latitude < 0 ? " S" : " N"}
          </div>
          <p className="hs-sphere-question">{nearest.group.question}</p>
          <button
            className="hs-sphere-enter"
            onClick={() => onSelect("sky-" + nearest.group.id)}
          >
            展开 {nearest.group.stars.length} 个知识点 <ArrowRight size={15} />
          </button>
          <label className="hs-globe-locate">
            转向星座
            <select
              aria-label="转向星座"
              value={nearest.group.id}
              onChange={(e) => setLook(byId.get(e.target.value)!.center)}
            >
              {fields.map((f) => (
                <option key={f.group.id} value={f.group.id}>
                  {f.group.title}
                </option>
              ))}
            </select>
          </label>
          <details className="hs-projection-note">
            <summary>天球怎样投影到屏幕</summary>
            <p>
              设球半径为 1。纬度 φ 处的纬线半径为 cos φ，高度为 sin φ。经度 λ
              决定点在纬线上的位置。
            </p>
            <p>
              正对赤道与零度经线的交点时，向右、向上和朝向观察者的三个分量依次为
            </p>
            <p className="hs-coordinate-formula">
              (cos φ sin λ, sin φ, cos φ cos λ)。
            </p>
            <p>
              转动视角后，用新的三个方向取分量。前两个给出投影位置，第三个为正时，点在朝向你的半球。
            </p>
            <p>
              {nearest.group.title}中心当前的三个分量约为（
              {basis
                .map((axis) =>
                  String(Number(dot3(nearest.point, axis).toFixed(2))),
                )
                .join("，")}
              ）。
            </p>
            <button onClick={() => onSelect("space-vectors")}>
              看空间向量讲义 <ArrowRight size={13} />
            </button>
          </details>
        </div>
      </div>
      <div className="hs-chart-bottom">
        <p>拖动球面或按方向键转动</p>
        <div className="hs-camera">
          <button aria-label="向西转动" onClick={() => turn(-30, 0)}>
            <ArrowLeft />
          </button>
          <button aria-label="向东转动" onClick={() => turn(30, 0)}>
            <ArrowRight />
          </button>
          <button aria-label="向北转动" onClick={() => turn(0, 20)}>
            <ArrowUp />
          </button>
          <button aria-label="向南转动" onClick={() => turn(0, -20)}>
            <ArrowDown />
          </button>
          <button aria-label="复位天球" onClick={() => setLook(initial)}>
            <RotateCcw />
          </button>
        </div>
      </div>
    </section>
  );
}
