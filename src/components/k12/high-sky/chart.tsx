"use client";

import { Compass, Globe2, Minus, Plus, RotateCcw } from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  type ChartPoint,
  type Constellation,
  constellations,
  skyBridges,
  skyStars,
} from "@/data/k12/high-sky";

import { ChartEngraving, localEdges, StarFigure } from "./sky-art";
import {
  bindSkyNavigation,
  homeCamera as home,
  scaleAt,
  within,
} from "./sky-camera";

const mobileQuery = "(max-width: 680px)";
const mobileSubscribe = (notify: () => void) => {
  const media = matchMedia(mobileQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
type ChartNode = {
  id: string;
  label: string;
  title: string;
  point: ChartPoint;
  color: string;
  group?: Constellation;
};

export function SkyChart({
  group,
  selected,
  onSelect,
}: {
  group?: Constellation;
  selected?: string;
  onSelect: (hash: string) => void;
}) {
  const compact = useSyncExternalStore(
    mobileSubscribe,
    () => matchMedia(mobileQuery).matches,
    () => false,
  );
  const viewport = useRef<HTMLDivElement>(null);
  const [camera, setCamera] = useState(home);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  const [hover, setHover] = useState<string>();
  const [dragging, setDragging] = useState(false);
  const nodes: ChartNode[] = group
    ? group.stars.map((s, i) => ({
        ...s,
        title: s.topic.title,
        point:
          compact && group.stars.length >= 6
            ? mobilePoint(i, group.stars.length)
            : s.point,
        color: group.color,
      }))
    : constellations.map((g) => ({
        id: g.id,
        label: g.title,
        title: g.title,
        color: g.color,
        point: compact ? g.mobile : g.point,
        group: g,
      }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const edges = group
    ? localEdges(group)
    : skyBridges.map(([a, b]) => ({ a, b, prerequisite: false }));
  const active = hover ?? selected;
  const neighbors = new Set(
    edges
      .filter((e) => e.a === active || e.b === active)
      .flatMap((e) => [e.a, e.b]),
  );

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    return bindSkyNavigation(el, setCamera, () => {
      drag.current = null;
      suppressClick.current = true;
      setDragging(false);
    });
  }, []);
  function down(event: ReactPointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    if (camera.scale === 1) return;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      startX: camera.x,
      startY: camera.y,
      moved: false,
    };
  }
  function move(event: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || event.pointerId !== d.id) return;
    const dx = event.clientX - d.x,
      dy = event.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 5) return;
    if (!d.moved) {
      event.currentTarget.setPointerCapture(d.id);
      setDragging(true);
    }
    d.moved = true;
    setCamera(
      within(
        { scale: camera.scale, x: d.startX + dx, y: d.startY + dy },
        event.currentTarget.getBoundingClientRect(),
      ),
    );
  }
  function end(event: ReactPointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    suppressClick.current = drag.current.moved;
    drag.current = null;
    setDragging(false);
  }
  function zoom(factor: number) {
    if (viewport.current) {
      const box = viewport.current.getBoundingClientRect();
      setCamera((c) => scaleAt(c, c.scale * factor, box));
    }
  }
  return (
    <section
      className="hs-chart"
      aria-label={group ? group.title + "局部星图" : "高中数学星座总图"}
    >
      <div className="hs-chart-top">
        <div>
          <Compass size={16} />
          {group ? (
            <>
              <button onClick={() => onSelect("")}>星图总览</button>
              <span aria-hidden="true">/</span>
              <strong>{group.title}</strong>
            </>
          ) : (
            <strong>星图总览</strong>
          )}
        </div>
        <div>
          <small>
            {group
              ? group.stars.length + " 个知识点"
              : constellations.length +
                " 个星座 · " +
                skyStars.size +
                " 个知识点"}
          </small>
          <button className="hs-switch-view" onClick={() => onSelect("sphere")}>
            <Globe2 size={14} />
            天球仪
          </button>
        </div>
      </div>
      <div
        className="hs-viewport"
        ref={viewport}
        data-zoomed={camera.scale > 1}
        data-dragging={dragging}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        onPointerLeave={(event) => {
          setHover(undefined);
          if (!drag.current?.moved) end(event);
        }}
      >
        <div
          className="hs-plane"
          style={{
            transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`,
          }}
        >
          <ChartEngraving field={group?.id} />
          <div className="hs-stars">
            <svg
              className="hs-edges"

              aria-hidden="true"
            >
              {group && (
                <defs>
                  <marker
                    id="hs-prerequisite-arrow"
                    viewBox="0 0 6 6"
                    markerWidth="6"
                    markerHeight="6"
                    refX="15"
                    refY="3"
                    markerUnits="userSpaceOnUse"
                    orient="auto"
                    overflow="visible"
                  >
                    <path d="M0 0.5L5 3L0 5.5" stroke="#c8d2c9" fill="none" />
                  </marker>
                </defs>
              )}
              {edges.map((e) => {
                const [x1, y1] = byId.get(e.a)!.point,
                  [x2, y2] = byId.get(e.b)!.point;
                const lit = active === e.a || active === e.b;
                return (
                  <line
                    key={e.a + e.b}
                    x1={x1 + "%"}
                    y1={y1 + "%"}
                    x2={x2 + "%"}
                    y2={y2 + "%"}
                    markerEnd={
                      e.prerequisite ? "url(#hs-prerequisite-arrow)" : undefined
                    }
                    vectorEffect="non-scaling-stroke"
                    className={group && !e.prerequisite ? "hs-related" : ""}
                    data-lit={lit}
                  />
                );
              })}
            </svg>
            {nodes.map((n) => (
              <button
                key={n.id}
                type="button"
                id={n.group ? "sky-" + n.id : undefined}
                data-star={n.id}
                className={group ? "hs-node" : "hs-node hs-cluster"}
                style={
                  {
                    left: n.point[0] + "%",
                    top: n.point[1] + "%",
                    "--star": n.color,
                  } as CSSProperties
                }
                title={n.title}
                aria-label={group ? n.title : "探索" + n.label}
                aria-pressed={group ? selected === n.id : undefined}
                data-lit={selected === n.id || active === n.id}
                data-neighbor={neighbors.has(n.id)}
                onFocus={(event) => {
                  setHover(n.id);
                  if (
                    camera.scale > 1 &&
                    event.currentTarget.matches(":focus-visible")
                  )
                    setCamera(home);
                }}
                onBlur={() => setHover(undefined)}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") setHover(n.id);
                }}
                onPointerLeave={() => setHover(undefined)}
                onClick={(e) => {
                  if (e.detail && suppressClick.current) return;
                  onSelect(group ? n.id : "sky-" + n.id);
                }}
              >
                {n.group ? (
                  <StarFigure group={n.group} />
                ) : (
                  <i className="hs-star-mark" />
                )}
                <span>{n.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="hs-chart-bottom">
        <p>
          {group ? (
            <>
              <i />
              先修方向 → <i className="hs-key-dash" />
              方法联系
            </>
          ) : hover && byId.get(hover)?.group ? (
            byId.get(hover)!.label +
            " · " +
            byId.get(hover)!.group!.stars.length +
            " 个知识点"
          ) : (
            "连线表示知识联系，点星座展开"
          )}
        </p>
        <div className="hs-camera">
          <button
            aria-label="缩小星图"
            disabled={camera.scale <= 1}
            onClick={() => zoom(1 / 1.3)}
          >
            <Minus />
          </button>
          <output aria-label="星图缩放比例">
            {Math.round(camera.scale * 100)}%
          </output>
          <button
            aria-label="放大星图"
            disabled={camera.scale >= 2.5}
            onClick={() => zoom(1.3)}
          >
            <Plus />
          </button>
          <button
            aria-label="复位星图"
            disabled={camera.scale === 1}
            onClick={() => setCamera(home)}
          >
            <RotateCcw />
          </button>
        </div>
      </div>
    </section>
  );
}

// Two staggered columns leave room for Chinese labels and finger targets.
function mobilePoint(i: number, n: number): ChartPoint {
  const rows = Math.ceil(n / 2);
  return [
    i % 2 ? 72 + (i % 3) * 2 : 23 - (i % 3) * 2,
    10 + (Math.floor(i / 2) * 72) / Math.max(1, rows - 1) + (i % 2) * 6,
  ];
}
