import { coreAncestors, coreBodyById } from "./tcs-core";

/**
 * A learning route through the core circle: every prerequisite of a target, transitively,
 * in an order where each step comes after everything it needs. The 3D sky lights the
 * route; the path bar walks it one star at a time.
 */
export type CorePath = {
  target: string;
  steps: string[];
  index: number;
  /** a theme tour instead of a prerequisite route */
  tour?: string;
};

let state: CorePath | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

export const corePath = {
  get: () => state,
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => void listeners.delete(fn);
  },
  set(next: CorePath | null) {
    state = next;
    emit();
  },
  go(index: number) {
    if (!state) return;
    state = {
      ...state,
      index: Math.max(0, Math.min(state.steps.length - 1, index)),
    };
    emit();
  },
};

/** Kahn's order over the target's prerequisites: shallow first, a field kept together. */
export function routeTo(target: string): string[] {
  const need = coreAncestors(target);
  need.add(target);
  const waiting = new Map<string, number>();
  for (const id of need)
    waiting.set(
      id,
      (coreBodyById.get(id)?.deps ?? []).filter((d) => need.has(d)).length,
    );
  const out: string[] = [];
  let last = "";
  while (out.length < need.size) {
    const ready = [...waiting].filter(([, n]) => n === 0).map(([id]) => id);
    if (!ready.length) break;
    ready.sort((a, b) => {
      const x = coreBodyById.get(a)!;
      const y = coreBodyById.get(b)!;
      return (
        Number(y.sub === last) - Number(x.sub === last) ||
        x.depth - y.depth ||
        a.localeCompare(b)
      );
    });
    const next = ready[0];
    out.push(next);
    last = coreBodyById.get(next)!.sub;
    waiting.delete(next);
    for (const [id] of waiting)
      if (coreBodyById.get(id)!.deps.includes(next))
        waiting.set(id, waiting.get(id)! - 1);
  }
  return out;
}
