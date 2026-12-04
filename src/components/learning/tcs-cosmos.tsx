"use client";

import { useEffect, useRef } from "react";

import { sameTheme } from "@/data/tcs-clrs";
import {
  cosmosLinks,
  cosmosNebulae,
  cosmosPlanets,
  cosmosStars,
  researchLens,
  type Rgb,
} from "@/data/tcs-cosmos";
import { tcsEdges } from "@/data/tcs-map";

import {
  cosmosElements,
  type CosmosLens,
  cosmosNodeById as nodeById,
  type CosmosProps,
  CosmosStage,
  updatePeek,
} from "./tcs-cosmos-stage";

const nebulaById = new Map(cosmosNebulae.map((n) => [n.id, n]));
const starById = new Map(cosmosStars.map((s) => [s.id, s]));
const edges = [...tcsEdges, ...cosmosLinks].filter(
  ([a, b]) =>
    (starById.has(a) || nebulaById.has(a)) &&
    (starById.has(b) || nebulaById.has(b)),
);

const GOLD: Rgb = [232, 194, 122];
const COOL: Rgb = [200, 226, 232];
const ZOOM_MIN = 0.55;
const ZOOM_MAX = 2.6;

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const rgba = (c: Rgb, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const dust = (() => {
  const r = seeded(7);
  return Array.from({ length: 2600 }, (_, i) => {
    const d = [0.25, 0.55, 1][i % 3];
    return {
      x: (r() - 0.5) * 3600,
      y: (r() - 0.5) * 2400,
      d,
      s: d === 1 ? r() * 1.1 + 0.4 : r() * 0.8 + 0.2,
      a: r() * 0.55 + 0.12,
      tw: r() * 6.28,
      warm: r() < 0.12,
    };
  });
})();

function lit(id: string, lens: CosmosLens) {
  const node = nodeById.get(id);
  if (lens === "research")
    return node?.kind === "research" || researchLens.has(id) ? 1 : 0.5;
  if (lens === "classic") return node?.kind === "case" ? 1 : 0.45;
  return 0.7;
}
const lodAlpha = (importance: number, z: number) =>
  importance === 1
    ? 1
    : importance === 2
      ? smooth(0.55, 0.8, z)
      : smooth(1.25, 1.55, z);

export function TcsCosmos(props: CosmosProps) {
  const { locale, lens } = props;
  const root = useRef<HTMLElement>(null);
  const lensRef = useRef(lens);
  const selectedRef = useRef(props.selected);
  selectedRef.current = props.selected;
  lensRef.current = lens;

  useEffect(() => {
    const maybeSection = root.current;
    if (!maybeSection) return;
    const maybeCanvas = maybeSection.querySelector<HTMLCanvasElement>("canvas");
    const { peek, labels, scale } = cosmosElements(maybeSection);
    const far = maybeSection.querySelector<HTMLElement>(".tcs-cosmos-far");
    const maybeCtx = maybeCanvas?.getContext("2d");
    if (!maybeCanvas || !maybeCtx) return;
    const section: HTMLElement = maybeSection;
    const cv: HTMLCanvasElement = maybeCanvas;
    const ctx: CanvasRenderingContext2D = maybeCtx;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    const cam = { x: 20, y: 30, z: 0.86, vx: 0, vy: 0 };
    const offsets = new Map<string, { x: number; y: number }>();
    const lensAlpha = new Map<string, number>();
    for (const id of nodeById.keys())
      lensAlpha.set(id, lit(id, lensRef.current));
    let hover: string | null = null;
    let visible = true;
    let frame = 0;
    const t0 = performance.now();

    let userZoomed = false;
    const resize = () => {
      const box = section.getBoundingClientRect();
      W = box.width;
      H = box.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!userZoomed) cam.z = clamp(Math.min(W / 1675, H / 1050), 0.55, 1);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(section);
    resize();
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      document.documentElement.dataset.tcsSky = visible ? "on" : "off";
      if (visible && !frame) frame = requestAnimationFrame(draw);
    });
    io.observe(section);

    const screen = (x: number, y: number, d = 1) =>
      [
        W / 2 + (x - cam.x * d) * cam.z,
        H / 2 + (y - cam.y * d) * cam.z,
      ] as const;
    const world = (id: string): readonly [number, number, number] | null => {
      const s = starById.get(id);
      if (s) {
        const o = offsets.get(id);
        return [s.x + (o?.x ?? 0), s.y + (o?.y ?? 0), 1];
      }
      const n = nebulaById.get(id);
      if (n) return [n.x, n.y, 0.8];
      const p = cosmosPlanets.find((item) => item.id === id);
      if (p) {
        const base = world(p.parent);
        if (base) return [base[0] + p.dx, base[1] + p.dy, base[2]];
      }
      return null;
    };
    const at = (id: string) => {
      const w = world(id);
      return w ? screen(w[0], w[1], w[2]) : null;
    };

    function showPeek(id: string | null) {
      updatePeek(peek, id, id ? at(id) : null, locale);
    }
    function setHover(id: string | null) {
      if (hover === id) return;
      hover = id;
      showPeek(id);
    }

    function draw(now: number) {
      frame = 0;
      const t = still ? 0 : (now - t0) / 1000;
      const lens = lensRef.current;
      for (const id of nodeById.keys()) {
        const a = lensAlpha.get(id)!;
        lensAlpha.set(id, a + (lit(id, lens) - a) * 0.08);
      }
      ctx.clearRect(0, 0, W, H);
      if (far)
        far.style.transform = `translate(${-cam.x * 0.12 * cam.z}px,${-cam.y * 0.12 * cam.z}px) scale(${1 + (cam.z - 1) * 0.08})`;

      // nebulae
      ctx.globalCompositeOperation = "lighter";
      for (const n of cosmosNebulae) {
        const [x, y] = screen(n.x, n.y, 0.8);
        const r = n.r * cam.z * (lens === "fields" ? 1.08 : 1);
        const k = lens === "fields" ? 0.26 : 0.17;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgba(n.color, k));
        g.addColorStop(0.5, rgba(n.color, k * 0.35));
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.fill();
      }
      // dust, three depth layers
      for (const p of dust) {
        const [x, y] = screen(p.x, p.y, p.d);
        if (x < -5 || y < -5 || x > W + 5 || y > H + 5) continue;
        const a = p.a * (0.86 + 0.14 * Math.sin(t * 0.9 + p.tw));
        ctx.fillStyle = p.warm
          ? `rgba(240,205,140,${a})`
          : `rgba(215,228,235,${a})`;
        ctx.beginPath();
        ctx.arc(x, y, p.s * (p.d === 1 ? Math.min(cam.z, 1.6) : 1), 0, 7);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";

      // links as gentle arcs
      for (const [a, b] of edges) {
        const A = starById.get(a);
        const B = starById.get(b);
        const la = Math.min(
          A ? lodAlpha(A.importance, cam.z) : 1,
          B ? lodAlpha(B.importance, cam.z) : 1,
        );
        if (la < 0.02) continue;
        const p1 = at(a)!;
        const p2 = at(b)!;
        const [x1, y1] = p1;
        const [x2, y2] = p2;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const cx = mx - (y2 - y1) * 0.14;
        const cy = my + (x2 - x1) * 0.14;
        const hot = hover === a || hover === b;
        const lensK = Math.min(lensAlpha.get(a)!, lensAlpha.get(b)!);
        const research =
          lens === "research" && researchLens.has(a) && researchLens.has(b);
        const touchesField = !A || !B;
        const base = hot ? 0.62 : touchesField ? 0.07 : research ? 0.3 : 0.14;
        ctx.strokeStyle = rgba(
          research ? GOLD : COOL,
          base * la * (hot ? 1 : lensK),
        );
        ctx.lineWidth = Math.min(1.6, 0.6 + 0.4 * cam.z) * (hot ? 1.4 : 1);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.stroke();
        if (hot && !still) {
          const u = (t * 0.35) % 1;
          const v = 1 - u;
          const px = v * v * x1 + 2 * u * v * cx + u * u * x2;
          const py = v * v * y1 + 2 * u * v * cy + u * u * y2;
          const g = ctx.createRadialGradient(px, py, 0, px, py, 9);
          g.addColorStop(0, "rgba(255,230,180,.9)");
          g.addColorStop(1, "rgba(255,230,180,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, 9, 0, 7);
          ctx.fill();
        }
      }

      // planets
      const pa = smooth(1.9, 2.3, cam.z);
      const lunar = smooth(2.28, 2.55, cam.z);
      const peers = new Set(sameTheme(selectedRef.current ?? hover));
      if (pa > 0.01)
        for (const p of cosmosPlanets) {
          const pos = at(p.id);
          const parent = at(p.parent);
          if (!pos || !parent) continue;
          const amount = p.exercise ? lunar : pa;
          ctx.strokeStyle = rgba(GOLD, (p.exercise ? 0.06 : 0.18) * amount);
          ctx.lineWidth = 0.7;
          ctx.setLineDash([2, 4]);
          ctx.beginPath();
          ctx.moveTo(parent[0], parent[1]);
          ctx.lineTo(pos[0], pos[1]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = `rgba(240,225,195,${(p.exercise ? 0.43 : 0.85) * amount})`;
          ctx.beginPath();
          ctx.arc(pos[0], pos[1], p.exercise ? 1.1 : 2, 0, 7);
          ctx.fill();
        }

      // stars
      for (const s of cosmosStars) {
        const la = lodAlpha(s.importance, cam.z) * lensAlpha.get(s.id)!;
        if (la < 0.02) continue;
        const [x, y] = at(s.id)!;
        const warm = s.importance === 1;
        const tw = 0.9 + 0.1 * Math.sin(t * 1.3 + s.x);
        const hot = hover === s.id;
        const r =
          s.size * Math.min(1.5, 0.75 + 0.25 * cam.z) * (hot ? 1.25 : 1);
        const halo = r * (warm ? 7 : 5.5) * tw;
        const col = warm ? GOLD : COOL;
        const g = ctx.createRadialGradient(x, y, 0, x, y, halo);
        g.addColorStop(0, rgba(col, 0.55 * la));
        g.addColorStop(0.25, rgba(col, 0.16 * la));
        g.addColorStop(1, rgba(col, 0));
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, halo, 0, 7);
        ctx.fill();
        if (warm) {
          ctx.strokeStyle = rgba(col, 0.12 * la);
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(x - halo * 1.3, y);
          ctx.lineTo(x + halo * 1.3, y);
          ctx.moveTo(x, y - halo * 0.9);
          ctx.lineTo(x, y + halo * 0.9);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = `rgba(255,250,238,${la})`;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.55, 0, 7);
        ctx.fill();
      }

      // HTML labels follow the camera
      for (const [id, el] of labels) {
        const kind = el.dataset.kind;
        let alpha = 1;
        let pos: readonly [number, number] | null;
        if (kind === "field") {
          const n = nebulaById.get(id)!;
          pos = screen(n.x, n.y, 0.8);
          alpha =
            (lens === "fields" ? 1 : 0.62) * (1 - smooth(1.6, 2.1, cam.z));
          el.style.transform = `translate(-50%,-50%) translateY(${-n.r * cam.z * 0.42}px)`;
        } else if (kind === "planet") {
          pos = at(id);
          alpha = el.dataset.exercise === "true" ? 0.7 * lunar : pa;
        } else {
          const s = starById.get(id)!;
          pos = at(id);
          const la = lensAlpha.get(id)!;
          alpha = lodAlpha(s.importance, cam.z) * (la > 0.6 ? 1 : la * 0.9);
          if (hover === id) alpha = 1;
        }
        if (!pos) continue;
        if (peers.has(id)) alpha = 1;
        if (el.dataset.sameTheme !== String(peers.has(id)))
          el.dataset.sameTheme = String(peers.has(id));
        el.style.left = `${pos[0]}px`;
        el.style.top = `${pos[1]}px`;
        el.style.opacity = String(Math.min(1, alpha));
        el.style.pointerEvents = alpha > 0.3 ? "auto" : "none";
        el.tabIndex = alpha > 0.3 ? 0 : -1;
      }
      if (hover) showPeek(hover);
      scale?.style.setProperty(
        "--p",
        `${clamp(((cam.z - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)) * 100, 0, 100)}%`,
      );

      if (!drag && !still) {
        cam.x -= cam.vx;
        cam.y -= cam.vy;
        cam.vx *= 0.92;
        cam.vy *= 0.92;
        if (Math.abs(cam.vx) < 0.01) cam.vx = 0;
        if (Math.abs(cam.vy) < 0.01) cam.vy = 0;
      }
      if (visible) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);

    // ---------- interaction ----------
    let drag: {
      id: number;
      x: number;
      y: number;
      star: string | null;
      moved: boolean;
    } | null = null;
    const touches = new Map<number, { x: number; y: number }>();
    let pinch: { d: number; z: number } | null = null;

    const zoomAt = (factor: number, sx: number, sy: number) => {
      userZoomed = true;
      const z = clamp(cam.z * factor, ZOOM_MIN, ZOOM_MAX);
      const wx = cam.x + (sx - W / 2) / cam.z;
      const wy = cam.y + (sy - H / 2) / cam.z;
      cam.z = z;
      cam.x = wx - (sx - W / 2) / z;
      cam.y = wy - (sy - H / 2) / z;
    };
    const local = (e: { clientX: number; clientY: number }) => {
      const box = section.getBoundingClientRect();
      return [e.clientX - box.left, e.clientY - box.top] as const;
    };
    const chrome = (target: EventTarget | null) =>
      target instanceof Element && target.closest("[data-chrome]");

    const down = (e: PointerEvent) => {
      if (chrome(e.target) || e.button !== 0) return;
      if (e.pointerType === "touch") {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.size === 2) {
          const [a, b] = [...touches.values()];
          pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z };
          drag = null;
          return;
        }
      }
      const star =
        (e.target instanceof Element &&
          e.target.closest<HTMLElement>("[data-kind='star']")?.dataset.id) ||
        null;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        star,
        moved: false,
      };
      cam.vx = cam.vy = 0;
    };
    const move = (e: PointerEvent) => {
      if (touches.has(e.pointerId)) {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinch && touches.size === 2) {
          const [a, b] = [...touches.values()];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          const [sx, sy] = local({
            clientX: (a.x + b.x) / 2,
            clientY: (a.y + b.y) / 2,
          });
          zoomAt((pinch.z * d) / pinch.d / cam.z, sx, sy);
          return;
        }
      }
      if (drag && drag.id === e.pointerId) {
        const dx = (e.clientX - drag.x) / cam.z;
        const dy = (e.clientY - drag.y) / cam.z;
        if (
          !drag.moved &&
          Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4
        )
          return;
        if (!drag.moved) {
          drag.moved = true;
          section.setPointerCapture(e.pointerId);
          section.dataset.dragging = "true";
        }
        drag.x = e.clientX;
        drag.y = e.clientY;
        if (drag.star) {
          const o = offsets.get(drag.star) ?? { x: 0, y: 0 };
          offsets.set(drag.star, { x: o.x + dx, y: o.y + dy });
        } else {
          cam.x -= dx;
          cam.y -= dy;
          cam.vx = dx;
          cam.vy = dy;
        }
        if (!frame && visible) frame = requestAnimationFrame(draw);
      }
    };
    const up = (e: PointerEvent) => {
      touches.delete(e.pointerId);
      if (touches.size < 2) pinch = null;
      if (!drag || drag.id !== e.pointerId) return;
      const moved = drag.moved;
      const star = drag.star;
      drag = null;
      delete section.dataset.dragging;
      if (moved) {
        // swallow the click that follows a drag
        const stop = (ev: Event) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        section.addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => section.removeEventListener("click", stop, true), 0);
        if (star) cam.vx = cam.vy = 0;
      }
    };
    const wheel = (e: WheelEvent) => {
      // Trackpad pinch arrives as ctrl+wheel; plain wheel keeps scrolling the page.
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const unit = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
      const [sx, sy] = local(e);
      zoomAt(Math.exp(clamp(-e.deltaY * unit * 0.008, -0.22, 0.22)), sx, sy);
    };
    let safari: number | null = null;
    const gStart = (e: Event) => {
      e.preventDefault();
      safari = 1;
    };
    const gChange = (e: Event) => {
      if (safari === null) return;
      e.preventDefault();
      const s = (e as Event & { scale: number }).scale;
      if (Number.isFinite(s) && s > 0) {
        zoomAt(s / safari, W / 2, H / 2);
        safari = s;
      }
    };
    const gEnd = () => {
      safari = null;
    };
    const dbl = (e: MouseEvent) => {
      if (chrome(e.target) || (e.target as Element).closest("[data-id]"))
        return;
      const [sx, sy] = local(e);
      zoomAt(e.shiftKey ? 1 / 1.5 : 1.5, sx, sy);
    };
    const hoverMove = (e: PointerEvent) => {
      if (drag?.moved) return;
      const el =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>("[data-id]")
          : null;
      setHover(el?.dataset.kind === "planet" ? null : (el?.dataset.id ?? null));
    };
    const key = (e: KeyboardEvent) => {
      if (!(e.target instanceof Element) || !section.contains(e.target)) return;
      const step = 60 / cam.z;
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      if (e.key === "+" || e.key === "=") zoomAt(1.2, W / 2, H / 2);
      else if (e.key === "-") zoomAt(1 / 1.2, W / 2, H / 2);
      else if (moves[e.key] && e.target === section) {
        cam.x += moves[e.key][0];
        cam.y += moves[e.key][1];
      } else return;
      e.preventDefault();
    };
    const focusIn = (e: FocusEvent) => {
      const el =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>("[data-id]")
          : null;
      if (el && el.dataset.kind !== "planet") setHover(el.dataset.id!);
    };

    section.addEventListener("pointerdown", down);
    section.addEventListener("pointermove", move);
    section.addEventListener("pointermove", hoverMove);
    section.addEventListener("pointerup", up);
    section.addEventListener("pointercancel", up);
    const leave = () => setHover(null);
    section.addEventListener("pointerleave", leave);
    section.addEventListener("wheel", wheel, { passive: false });
    section.addEventListener("gesturestart", gStart, { passive: false });
    section.addEventListener("gesturechange", gChange, { passive: false });
    section.addEventListener("gestureend", gEnd);
    section.addEventListener("dblclick", dbl);
    section.addEventListener("focusin", focusIn);
    window.addEventListener("keydown", key);
    return () => {
      delete document.documentElement.dataset.tcsSky;
      cancelAnimationFrame(frame);
      observer.disconnect();
      io.disconnect();
      section.removeEventListener("pointerdown", down);
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointermove", hoverMove);
      section.removeEventListener("pointerleave", leave);
      section.removeEventListener("pointerup", up);
      section.removeEventListener("pointercancel", up);
      section.removeEventListener("wheel", wheel);
      section.removeEventListener("gesturestart", gStart);
      section.removeEventListener("gesturechange", gChange);
      section.removeEventListener("gestureend", gEnd);
      section.removeEventListener("dblclick", dbl);
      section.removeEventListener("focusin", focusIn);
      window.removeEventListener("keydown", key);
    };
  }, [locale]);

  return <CosmosStage {...props} root={root} mode="flat" />;
}

export type { CosmosLens } from "./tcs-cosmos-stage";
