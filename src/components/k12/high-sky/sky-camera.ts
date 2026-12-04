export type Camera = { scale: number; x: number; y: number };
type Size = { width: number; height: number };
type Point = { x: number; y: number };
type Update = (change: (c: Camera) => Camera) => void;

export const homeCamera: Camera = { scale: 1, x: 0, y: 0 };
const clamp = (value: number, limit: number) =>
  Math.max(-limit, Math.min(limit, value));

export function within(camera: Camera, box: Size): Camera {
  if (camera.scale === 1) return homeCamera;
  return {
    ...camera,
    x: clamp(camera.x, (box.width * (camera.scale - 1)) / 2),
    y: clamp(camera.y, (box.height * (camera.scale - 1)) / 2),
  };
}
export function scaleAt(
  camera: Camera,
  scale: number,
  box: Size,
  from: Point = { x: 0, y: 0 },
  to: Point = from,
): Camera {
  scale = Math.max(1, Math.min(2.5, scale));
  const factor = scale / camera.scale;
  return within(
    {
      scale,
      x: to.x + (camera.x - from.x) * factor,
      y: to.y + (camera.y - from.y) * factor,
    },
    box,
  );
}

export function bindSkyNavigation(
  surface: HTMLDivElement,
  update: Update,
  cancelDrag: () => void,
) {
  const options = { passive: false };
  const middle = (box: DOMRect, x: number, y: number) => ({
    x: x - box.left - box.width / 2,
    y: y - box.top - box.height / 2,
  });
  let nativeGesture = 0;
  const wheel = (e: WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    if (nativeGesture) return;
    const box = surface.getBoundingClientRect(),
      unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.height : 1;
    const factor = Math.exp(-clamp(e.deltaY * unit, 100) * 0.012);
    const anchor = middle(box, e.clientX, e.clientY);
    update((c) => scaleAt(c, c.scale * factor, box, anchor));
  };
  function readPair(touches: TouchList) {
    if (touches.length !== 2) return null;
    const [a, b] = Array.from(touches).sort(
      (u, v) => u.identifier - v.identifier,
    );
    return {
      ids: a.identifier + "/" + b.identifier,
      x: (a.clientX + b.clientX) / 2,
      y: (a.clientY + b.clientY) / 2,
      dist: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
    };
  }
  let pair: ReturnType<typeof readPair> = null;
  const touchStart = (e: TouchEvent) => {
    pair = readPair(e.touches);
    if (pair) {
      cancelDrag();
      e.preventDefault();
    }
  };
  const touchMove = (e: TouchEvent) => {
    const next = readPair(e.touches),
      last = pair;
    pair = next;
    if (!next) return;
    e.preventDefault();
    if (!last || last.ids !== next.ids || !last.dist || !next.dist) return;
    const box = surface.getBoundingClientRect();
    update((c) =>
      scaleAt(
        c,
        (c.scale * next.dist) / last.dist,
        box,
        middle(box, last.x, last.y),
        middle(box, next.x, next.y),
      ),
    );
  };
  const touchEnd = (e: TouchEvent) => {
    pair = readPair(e.touches);
  };
  type SafariGesture = Event & {
    scale: number;
    clientX?: number;
    clientY?: number;
  };
  const start = (e: Event) => {
    e.preventDefault();
    nativeGesture = (e as SafariGesture).scale || 1;
  };
  const change = (e: Event) => {
    e.preventDefault();
    const { scale, clientX, clientY } = e as SafariGesture;
    if (!nativeGesture || !(scale > 0) || !Number.isFinite(scale)) return;
    const factor = scale / nativeGesture;
    nativeGesture = scale;
    if (pair) return; // A touchscreen already supplies the two contact positions.
    const box = surface.getBoundingClientRect();
    const anchor = middle(
      box,
      clientX ?? box.left + box.width / 2,
      clientY ?? box.top + box.height / 2,
    );
    update((c) => scaleAt(c, c.scale * factor, box, anchor));
  };
  const end = (e: Event) => {
    e.preventDefault();
    nativeGesture = 0;
  };
  surface.addEventListener("wheel", wheel, options);
  surface.addEventListener("touchstart", touchStart, options);
  surface.addEventListener("touchmove", touchMove, options);
  surface.addEventListener("touchend", touchEnd);
  surface.addEventListener("touchcancel", touchEnd);
  surface.addEventListener("gesturestart", start, options);
  surface.addEventListener("gesturechange", change, options);
  surface.addEventListener("gestureend", end, options);
  const resize = new ResizeObserver(() =>
    update((c) => within(c, surface.getBoundingClientRect())),
  );
  resize.observe(surface);
  return () => {
    resize.disconnect();
    surface.removeEventListener("wheel", wheel);
    surface.removeEventListener("touchstart", touchStart);
    surface.removeEventListener("touchmove", touchMove);
    surface.removeEventListener("touchend", touchEnd);
    surface.removeEventListener("touchcancel", touchEnd);
    surface.removeEventListener("gesturestart", start);
    surface.removeEventListener("gesturechange", change);
    surface.removeEventListener("gestureend", end);
  };
}
