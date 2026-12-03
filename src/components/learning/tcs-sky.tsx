"use client";

import { ArrowLeft, Minus, Plus, RotateCcw } from "lucide-react";
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { useSkyTrackpad } from "@/components/learning/tcs-sky-gestures";
import { inkMark } from "@/components/math-map/ink-mark";
import type { LearningLocale } from "@/data/learning/types";
import {
  satelliteById,
  skyLinks,
  tcsSatellites,
} from "@/data/tcs-constellations";
import { tcsEdges, type TcsNode, tcsNodes } from "@/data/tcs-map";

type Point = readonly [number, number, number];
type Offset = { x: number; y: number };
const zero: Offset = { x: 0, y: 0 };
type Camera = { yaw: number; pitch: number; zoom: number };
export type SkyView = "research" | "classic" | "fields";

const home: Camera = { yaw: 0, pitch: 0, zoom: 1 };
const range = [0.72, 2.1] as const;
const layouts: Record<SkyView, Record<string, Point>> = {
  research: {
    "log-rank": [25, 26, -0.46],
    rectangles: [53, 17, 0.1],
    index: [79, 32, 0.52],
    models: [41, 51, 0.25],
    "proof-simplification": [67, 61, -0.48],
    logic: [82, 78, 0.5],
    "sorting-networks": [29, 77, 0.18],
  },
  classic: {
    mst: [24, 23, -0.55],
    "matrix-exponent": [52, 16, 0.35],
    "p-vs-np": [80, 22, -0.35],
    eth: [68, 45, 0.5],
    "sat-completeness": [83, 63, 0.08],
    "max-flow": [15, 47, -0.1],
    "vertex-cover": [50, 64, -0.28],
    index: [37, 46, 0.44],
    seth: [66, 80, 0.15],
    "two-sat": [87, 81, 0.64],
    "graph-streams": [23, 72, 0.16],
    "sorting-networks": [53, 42, -0.33],
  },
  fields: {
    computability: [23, 23, -0.45],
    algorithms: [49, 32, -0.24],
    complexity: [77, 20, -0.16],
    logic: [18, 49, 0.45],
    randomness: [49, 58, 0.18],
    models: [81, 51, 0.44],
    information: [24, 77, 0.32],
    cryptography: [48, 81, 0.45],
    connections: [75, 76, -0.18],
  },
};
const allEdges = [...tcsEdges, ...skyLinks];
const nodesById = new Map(
  [...tcsNodes, ...tcsSatellites.map((item) => item.node)].map((node) => [
    node.id,
    node,
  ]),
);
const marks = new Map(
  Array.from(nodesById.values()).map((node) => [node.id, inkMark(node.id)]),
);
const clamp = (value: number, lower: number, upper: number) =>
  Math.max(lower, Math.min(upper, value));

function project([sx, sy, z]: Point, camera: Camera) {
  const x = (sx - 50) / 50;
  const y = (sy - 48) / 40;
  const yaw = camera.yaw;
  const pitch = camera.pitch;
  const depth = z * Math.cos(yaw) - x * Math.sin(yaw);
  const rotatedX = x * Math.cos(yaw) + z * Math.sin(yaw);
  const rotatedY = y * Math.cos(pitch) - depth * Math.sin(pitch);
  const distance = depth * Math.cos(pitch) + y * Math.sin(pitch);
  const scale = 1 / (1 + distance * 0.2);
  return {
    x: rotatedX * 45 * scale * camera.zoom,
    y: rotatedY * 38 * scale * camera.zoom,
    scale,
  };
}

function randomField() {
  let seed = 706321;
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: 520 }, (_, i) => {
    const x = next();
    const cloud = (next() + next() + next() - 1.5) * 0.42;
    return {
      x,
      y: i < 300 ? 0.71 - x * 0.49 + cloud : next(),
      size: 0.35 + next() ** 4 * 1.3,
      opacity: 0.12 + next() ** 2 * 0.65,
      near: i % 6 === 0,
    };
  });
}
const stars = randomField();

function SkyDust({ yaw, pitch }: Pick<Camera, "yaw" | "pitch">) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      for (const star of stars) {
        const x = star.x * width;
        const y = star.y * height;
        ctx.fillStyle = star.near
          ? `rgba(247,223,171,${star.opacity})`
          : `rgba(182,217,217,${star.opacity * 0.73})`;
        ctx.beginPath();
        ctx.arc(x, y, star.size, 0, 2 * Math.PI);
        ctx.fill();
        if (star.near && star.size > 1.4) {
          ctx.fillRect(x - 3, y, 6, 0.5);
          ctx.fillRect(x, y - 3, 0.5, 6);
        }
      }
    };
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    return () => observer.disconnect();
  }, []);
  return (
    <canvas
      className="tcs-sky-dust"
      ref={ref}
      aria-hidden="true"
      style={{ transform: `translate(${yaw * -11}px, ${pitch * 10}px)` }}
    />
  );
}

export function TcsSky({
  view,
  selected,
  locale,
  onSelect,
  onOverview,
}: {
  view: SkyView;
  selected: string | null;
  locale: LearningLocale;
  onSelect: (node: TcsNode, keyboard: boolean) => void;
  onOverview: () => void;
}) {
  const en = locale === "en";
  const [overview, setOverview] = useState(home);
  const [camera, setCamera] = useState(home);
  const stage = useRef<HTMLElement>(null);
  const [overviewPan, setOverviewPan] = useState(zero);
  const [readingPan, setReadingPan] = useState(zero);
  const [readingZoom, setReadingZoom] = useState(1);
  const [framedOffset, setFramedOffset] = useState(zero);
  const lastFramed = useRef<string | null>(null);
  const [cluster, setCluster] = useState<string | null>(null);
  const [offsets, setOffsets] = useState<Record<string, Offset>>({});
  const [sessionReady, setSessionReady] = useState(false);
  useEffect(() => {
    try {
      const record = JSON.parse(
        sessionStorage.getItem("tcs-sky-layout") ?? "{}",
      );
      const safe = Object.fromEntries(
        Object.entries(record).filter(([k, v]) => {
          const off = v as Offset | null;
          return (
            nodesById.has(k) &&
            off &&
            typeof off.x === "number" &&
            typeof off.y === "number" &&
            Math.abs(off.x) <= 140 &&
            Math.abs(off.y) <= 140
          );
        }),
      ) as Record<string, Offset>;
      setOffsets(safe);
    } catch {
      /* Storage can be disabled. */
    }
    setSessionReady(true);
  }, []);
  useEffect(() => {
    if (!sessionReady) return;
    try {
      sessionStorage.setItem("tcs-sky-layout", JSON.stringify(offsets));
    } catch {
      /* Storage can be disabled. */
    }
  }, [offsets, sessionReady]);
  const [pull, setPull] = useState<{
    node: string;
    shift: Offset;
    settling?: boolean;
  } | null>(null);
  const pullRef = useRef(pull);
  const settleFrame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(settleFrame.current), []);
  function applyPull(value: typeof pull) {
    pullRef.current = value;
    setPull(value);
  }
  const [dragging, setDragging] = useState(false);
  const [focusAmount, setFocusAmount] = useState(0);
  const [framedNode, setFramedNode] = useState<string | null>(null);
  const current = useRef({ camera: home, focus: 0 });
  const motion = useRef<number | null>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    start: Camera;
    basePan: Offset;
    mode: "star" | "pan" | "orbit";
    reading: boolean;
    topic: string | null;
    left: number;
    top: number;
    width: number;
    height: number;
    offset: Offset;
    moved: boolean;
  } | null>(null);
  const ignoreClick = useRef(false);
  const touchContacts = useRef(new Map<number, Offset>());
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);
  const zoomGesture = useRef(false);
  const trackpadZoom = useCallback(
    (factor: number) => {
      zoomGesture.current = true;
      if (selected) setReadingZoom((value) => clamp(value * factor, ...range));
      else
        setOverview((value) => ({
          ...value,
          zoom: clamp(value.zoom * factor, ...range),
        }));
    },
    [selected],
  );
  const surface = useSkyTrackpad(trackpadZoom);
  function fingerDistance() {
    const [first, second] = touchContacts.current.values();
    return first && second
      ? Math.hypot(first.x - second.x, first.y - second.y)
      : 0;
  }
  const revealed = overview.zoom >= 1.095;
  const roots = layouts[view];
  const layout = { ...roots };
  const activeParent =
    satelliteById.get(selected ?? "")?.parent ??
    (selected && readingZoom >= 1.095 ? selected : null);
  for (const { parent, node, orbit } of tcsSatellites) {
    const root = roots[parent];
    if (
      !root ||
      (parent !== activeParent &&
        (!revealed || (cluster && parent !== cluster)))
    )
      continue;
    layout[node.id] = [
      root[0] + orbit[0],
      root[1] + orbit[1],
      root[2] + orbit[2],
    ];
  }
  const anchor = layout[selected ?? ""];
  const target = anchor
    ? {
        yaw: clamp(overview.yaw + (anchor[0] - 50) / 180, -0.63, 0.63),
        pitch: clamp(overview.pitch + 0.095, -0.38, 0.38),
        zoom: 0.79 * readingZoom,
      }
    : overview;
  const { yaw, pitch, zoom } = target;

  useEffect(() => {
    const beStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (selected && lastFramed.current !== selected) {
      lastFramed.current = selected;
      setFramedNode(selected);
      setFramedOffset(offsets[selected] ?? zero);
      setReadingPan(zero);
      setReadingZoom(1);
    } else if (!selected) lastFramed.current = null;
    const goal = { yaw, pitch, zoom };
    const targetFocus = selected ? 1 : 0;
    const start = current.current;
    const setFrame = (next: Camera, focus: number) => {
      current.current = { camera: next, focus };
      setCamera(next);
      setFocusAmount(focus);
    };
    if (beStill || (drag.current?.mode === "orbit" && drag.current.moved)) {
      setFrame(goal, targetFocus);
      return;
    }
    const started = performance.now();
    const duration = zoomGesture.current
      ? 165
      : selected || targetFocus !== start.focus
        ? 610
        : 285;
    zoomGesture.current = false;
    const draw = (now: number) => {
      const t = Math.min((now - started) / duration, 1);
      const eased = 1 - (1 - t) ** 4;
      const lerp = (from: number, to: number) => from + (to - from) * eased;
      setFrame(
        {
          yaw: lerp(start.camera.yaw, yaw),
          pitch: lerp(start.camera.pitch, pitch),
          zoom: lerp(start.camera.zoom, zoom),
        },
        lerp(start.focus, targetFocus),
      );
      if (t < 1) motion.current = requestAnimationFrame(draw);
    };
    motion.current = requestAnimationFrame(draw);
    return () => {
      if (motion.current !== null) cancelAnimationFrame(motion.current);
    };
  }, [yaw, pitch, zoom, selected, offsets]);

  const framedPoint = layout[selected ?? framedNode ?? ""];
  const focusPoint = framedPoint ? project(framedPoint, camera) : null;
  const nearPoint =
    cluster && layout[cluster] ? project(layout[cluster], camera) : null;
  const pan = {
    x: overviewPan.x * (1 - focusAmount) + readingPan.x * focusAmount,
    y: overviewPan.y * (1 - focusAmount) + readingPan.y * focusAmount,
  };
  const pullNeighbors = new Set(
    pull
      ? allEdges.flatMap(([a, b]) =>
          a === pull.node ? [b] : b === pull.node ? [a] : [],
        )
      : [],
  );
  const positions = Object.fromEntries(
    Object.entries(layout).map(([id, point]) => {
      const p = project(point, camera);
      const offset = offsets[id] ?? zero;
      const weight =
        id === pull?.node
          ? pull.settling
            ? 0
            : 1
          : pullNeighbors.has(id)
            ? 0.11
            : 0;
      const shift = pull?.shift ?? zero;
      return [
        id,
        {
          x:
            50 +
            p.x +
            offset.x -
            (nearPoint?.x ?? 0) * Math.max(0, camera.zoom - 1) * 1.7 +
            shift.x * weight -
            ((focusPoint?.x ?? 0) + framedOffset.x) * focusAmount * 0.42 +
            pan.x,
          y:
            48 +
            p.y +
            offset.y -
            (nearPoint?.y ?? 0) * Math.max(0, camera.zoom - 1) * 1.7 +
            shift.y * weight -
            ((focusPoint?.y ?? 0) + framedOffset.y) * focusAmount * 0.42 +
            pan.y,
          scale: p.scale,
        },
      ];
    }),
  );
  const edges = allEdges.filter(([a, b]) => positions[a] && positions[b]);
  const focusConnections = new Set(
    edges.flatMap(([a, b]) =>
      a === selected ? [b] : b === selected ? [a] : [],
    ),
  );
  const compact = Boolean(selected);
  const route =
    (selected === "log-rank" || selected === "rectangles") &&
    view === "research";
  const rect = positions.rectangles;
  const rank = positions["log-rank"];

  function pointerDown(event: PointerEvent<HTMLElement>) {
    const button = (event.target as Element).closest("button");
    if (button && !button.matches("[data-topic]")) return;
    const area = stage.current?.getBoundingClientRect();
    if (!area?.width || !area.height) return;
    if (event.pointerType === "touch") {
      touchContacts.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
      const distance = fingerDistance();
      if (distance > 0) {
        pinch.current = {
          distance,
          zoom: selected ? readingZoom : overview.zoom,
        };
        drag.current = null;
        applyPull(null);
        setDragging(false);
        ignoreClick.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        return;
      }
    }
    if (!event.isPrimary || event.button !== 0) return;
    const handle = (event.target as Element).closest<HTMLButtonElement>(
      "button[data-topic]",
    );
    const topic = handle?.dataset.topic ?? null;
    const mode = topic ? "star" : event.altKey ? "orbit" : "pan";
    ignoreClick.current = false;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      start: overview,
      basePan: compact ? readingPan : overviewPan,
      mode,
      reading: compact,
      topic,
      left: topic ? positions[topic].x : 0,
      top: topic ? positions[topic].y : 0,
      width: area.width,
      height: area.height,
      offset: offsets[topic ?? ""] ?? zero,
      moved: false,
    };
  }

  function pointerMove(event: PointerEvent<HTMLElement>) {
    if (touchContacts.current.has(event.pointerId))
      touchContacts.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
    const gestureZoom = pinch.current;
    if (gestureZoom) {
      const distance = fingerDistance();
      if (distance > 0) {
        zoomGesture.current = true;
        const next = clamp(
          (gestureZoom.zoom * distance) / gestureZoom.distance,
          ...range,
        );
        if (selected) setReadingZoom(next);
        else setOverview((value) => ({ ...value, zoom: next }));
      }
      return;
    }
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.moved && Math.hypot(dx, dy) < 4) return;
    if (!gesture.moved) {
      gesture.moved = true;
      ignoreClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      cancelAnimationFrame(settleFrame.current);
      applyPull(null);
      setDragging(true);
    }
    if (gesture.topic) {
      applyPull({
        node: gesture.topic,
        shift: {
          x: clamp(
            (dx / gesture.width) * 100,
            7 - gesture.left,
            93 - gesture.left,
          ),
          y: clamp(
            (dy / gesture.height) * 100,
            6 - gesture.top,
            87 - gesture.top,
          ),
        },
      });
      return;
    }
    if (gesture.mode === "pan") {
      const next = {
        x: clamp(gesture.basePan.x + (dx / gesture.width) * 100, -72, 72),
        y: clamp(gesture.basePan.y + (dy / gesture.height) * 100, -66, 66),
      };
      if (gesture.reading) setReadingPan(next);
      else setOverviewPan(next);
      return;
    }
    setOverview({
      ...gesture.start,
      yaw: clamp(gesture.start.yaw + dx * 0.0034, -0.58, 0.58),
      pitch: clamp(gesture.start.pitch - dy * 0.003, -0.33, 0.33),
    });
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    if (
      event.type === "lostpointercapture" &&
      event.target !== event.currentTarget
    )
      return;
    touchContacts.current.delete(event.pointerId);
    if (pinch.current) {
      if (touchContacts.current.size === 0) pinch.current = null;
      return;
    }
    if (drag.current?.id !== event.pointerId) return;
    const gesture = drag.current;
    const released = pullRef.current;
    drag.current = null;
    setDragging(false);
    if (event.type === "pointercancel" && gesture.mode === "pan") {
      if (gesture.reading) setReadingPan(gesture.basePan);
      else setOverviewPan(gesture.basePan);
    }
    if (!gesture.moved || !gesture.topic || released?.node !== gesture.topic)
      return;
    const { node, shift } = released;
    if (event.type === "pointerup") {
      setOffsets((values) => ({
        ...values,
        [node]: {
          x: gesture.offset.x + shift.x,
          y: gesture.offset.y + shift.y,
        },
      }));
    }
    if (
      event.type !== "pointerup" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      applyPull(null);
      return;
    }
    // Keep the dragged star where it was dropped and let neighbors settle.
    const start = performance.now();
    const damp = (now: number) => {
      const seconds = (now - start) / 1000;
      if (seconds > 0.48) {
        applyPull(null);
        return;
      }
      const amount = Math.exp(-13 * seconds) * Math.cos(13 * seconds);
      applyPull({
        node,
        shift: { x: shift.x * amount, y: shift.y * amount },
        settling: true,
      });
      settleFrame.current = requestAnimationFrame(damp);
    };
    applyPull({ node, shift, settling: true });
    settleFrame.current = requestAnimationFrame(damp);
  }

  function changeZoom(factor: number) {
    setOverview((value) => ({
      ...value,
      zoom: clamp(value.zoom * factor, ...range),
    }));
  }

  return (
    <div
      ref={surface}
      className="tcs-sky"
      data-zoom={(compact ? readingZoom : overview.zoom).toFixed(3)}
      data-compact={compact}
      data-level={revealed ? "near" : "far"}
      data-dragging={dragging}
      onPointerDown={pointerDown}
      onPointerMove={pointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onPointerLeave={(event) => {
        if (!drag.current?.moved && !pinch.current) endDrag(event);
      }}
    >
      <div
        className="tcs-sky-wash"
        aria-hidden="true"
        style={{ transform: `translate(${pan.x * 0.091}%, ${pan.y * 0.105}%)` }}
      />
      <SkyDust yaw={camera.yaw} pitch={camera.pitch} />
      <nav
        tabIndex={0}
        onKeyDown={(event) => {
          if (compact || event.target !== event.currentTarget) return;
          const moves: Record<string, [number, number]> = {
            ArrowLeft: [-0.12, 0],
            ArrowRight: [0.12, 0],
            ArrowUp: [0, 0.12],
            ArrowDown: [0, -0.12],
          };
          if (event.key === "+" || event.key === "=" || event.key === "-") {
            event.preventDefault();
            changeZoom(event.key === "-" ? 1 / 1.1 : 1.1);
            return;
          }
          if (moves[event.key]) {
            event.preventDefault();
            const [yaw, pitch] = moves[event.key];
            setOverview((value) => ({
              ...value,
              yaw: clamp(value.yaw + yaw, -0.58, 0.58),
              pitch: clamp(value.pitch + pitch, -0.33, 0.33),
            }));
          }
        }}
        ref={stage}
        className="tcs-map-stage"
        data-view={view}
        data-dragging={dragging}
        aria-label={en ? "Explore the topic sky" : "探索问题星图"}
      >
        <svg
          className="tcs-map-connections"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {edges.map(([a, b]) => {
            const from = positions[a];
            const to = positions[b];
            return (
              <line
                key={a + "-" + b}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                vectorEffect="non-scaling-stroke"
                style={{
                  strokeWidth:
                    (selected === a || selected === b ? 1.65 : 0.85) *
                    Math.min(camera.zoom, 1.3),
                }}
                data-minor={satelliteById.has(a) || satelliteById.has(b)}
                data-related={selected === a || selected === b}
              />
            );
          })}
        </svg>
        {Object.entries(positions).map(([id, pos]) => {
          const node = nodesById.get(id)!;
          const primary =
            id === "log-rank" ||
            id === "proof-simplification" ||
            id === "mst" ||
            id === "computability";
          return (
            <button
              key={id}
              className="tcs-map-node"
              data-topic={id}
              data-primary={primary}
              data-satellite={satelliteById.has(id)}
              data-neighbor={focusConnections.has(id)}
              aria-label={node.title[locale]}
              aria-pressed={selected === id}
              style={{
                left: pos.x + "%",
                top: pos.y + "%",
                zIndex: selected === id ? 4 : 2,
              }}
              onClick={(event) => {
                if (event.detail === 0 || !ignoreClick.current)
                  onSelect(node, event.detail === 0);
              }}
            >
              <svg
                className="tcs-node-mark"
                viewBox="-22 -22 44 44"
                aria-hidden="true"
                style={{ transform: `scale(${pos.scale})` }}
              >
                <circle className="tcs-star-ring" r="17" />
                <path
                  className="tcs-ink-edge"
                  d={marks.get(id)}
                  transform="scale(14)"
                />
                <path
                  className="tcs-ink-body"
                  d={marks.get(id)}
                  transform="scale(9)"
                />
                <path
                  className="tcs-ink-pool"
                  d={marks.get(id)}
                  transform="translate(-1.2 -1) scale(4.3)"
                />
              </svg>
              <span className="tcs-node-label">
                {node.mapLabel?.[locale] ?? node.title[locale]}
              </span>
            </button>
          );
        })}
        {!compact &&
          !revealed &&
          Array.from(
            new Set(
              tcsSatellites
                .filter(({ parent }) => roots[parent])
                .map(({ parent }) => parent),
            ),
          ).map((parent) => (
            <button
              key={parent}
              className="tcs-cluster-zoom"
              style={{
                left: positions[parent].x + "%",
                top: positions[parent].y + "%",
              }}
              aria-label={
                en
                  ? "Zoom into " + nodesById.get(parent)!.title.en
                  : "放大星云 " + nodesById.get(parent)!.title.zh
              }
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => {
                setCluster(parent);
                setOverview((value) => ({ ...value, zoom: 1.18 }));
              }}
            >
              <Plus size={13} aria-hidden="true" />
            </button>
          ))}
        {route && (
          <button
            className="tcs-route-label"
            style={{
              left: (rank.x + rect.x) / 2 + "%",
              top: (rank.y + rect.y) / 2 - 3 + "%",
            }}
            onClick={(event) =>
              onSelect(
                nodesById.get(
                  selected === "log-rank" ? "rectangles" : "log-rank",
                )!,
                event.detail === 0,
              )
            }
          >
            {en ? "Leaf to rectangle" : "协议叶成矩形"}
          </button>
        )}
      </nav>
      {compact ? (
        <button className="tcs-sky-return" onClick={onOverview}>
          <ArrowLeft size={16} aria-hidden="true" />
          {en ? "Back to the sky" : "返回星图"}
        </button>
      ) : (
        <div className="tcs-sky-footer">
          <span>
            {en
              ? "Drag to pan · Option-drag to orbit · Drag stars to move"
              : "拖空白平移 · Option + 拖动转视角 · 拖星点移位"}
          </span>
          <div className="tcs-sky-controls">
            <button
              aria-label={en ? "Zoom out" : "缩小星图"}
              onClick={() => changeZoom(1 / 1.1)}
            >
              <Minus size={16} />
            </button>
            <button
              aria-label={en ? "Zoom in" : "放大星图"}
              onClick={() => changeZoom(1.1)}
            >
              <Plus size={16} />
            </button>
            <button
              aria-label={
                en ? "Reset sky view and star positions" : "重置视角和星点位置"
              }
              onClick={() => {
                setOverview(home);
                setCluster(null);
                setOverviewPan(zero);
                setReadingPan(zero);
                setOffsets({});
              }}
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
