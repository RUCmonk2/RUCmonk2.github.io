import { useEffect, useRef } from "react";

type GestureScale = Event & { scale: number };

export function useSkyTrackpad(change: (factor: number) => void) {
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = surface.current;
    if (!element) return;

    let safariScale: number | null = null;
    const wheel = (event: WheelEvent) => {
      // Chromium exposes trackpad pinch as a cancelable wheel event with ctrlKey.
      if (!event.ctrlKey || event.deltaY === 0) return;
      event.preventDefault();
      if (safariScale !== null) return;
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
      change(
        Math.exp(Math.max(-0.22, Math.min(0.22, -event.deltaY * unit * 0.008))),
      );
    };
    const start = (event: Event) => {
      event.preventDefault();
      safariScale = 1;
    };
    const move = (event: Event) => {
      if (safariScale === null) return;
      event.preventDefault();
      const scale = (event as GestureScale).scale;
      if (Number.isFinite(scale) && scale > 0) {
        change(scale / safariScale);
        safariScale = scale;
      }
    };
    const end = (event: Event) => {
      if (safariScale === null) return;
      event.preventDefault();
      safariScale = null;
    };

    element.addEventListener("wheel", wheel, { passive: false });
    element.addEventListener("gesturestart", start, { passive: false });
    element.addEventListener("gesturechange", move, { passive: false });
    element.addEventListener("gestureend", end, { passive: false });
    return () => {
      element.removeEventListener("wheel", wheel);
      element.removeEventListener("gesturestart", start);
      element.removeEventListener("gesturechange", move);
      element.removeEventListener("gestureend", end);
    };
  }, [change]);
  return surface;
}
