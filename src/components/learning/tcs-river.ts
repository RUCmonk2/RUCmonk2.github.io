import { useSyncExternalStore } from "react";

/**
 * The "river of time": while open, the sky shows only stars born by this year.
 * null = closed, the whole sky is lit. Kept outside React so the render loop
 * can read it every frame without re-rendering the stage.
 */
let year: number | null = null;
const listeners = new Set<() => void>();

export function getRiverYear() {
  return year;
}

export function setRiverYear(next: number | null) {
  if (next === year) return;
  year = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useRiverYear() {
  return useSyncExternalStore(subscribe, getRiverYear, () => null);
}
