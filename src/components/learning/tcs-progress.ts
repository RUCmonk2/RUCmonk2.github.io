import { useSyncExternalStore } from "react";

/**
 * Self-study progress for the TCS sky, kept in localStorage.
 * "read" = the reader opened the long article and reached its end;
 * "mastered" = the reader marked it as understood (after the self-checks).
 */
export type Mastery = "read" | "mastered";

const storageKey = "tcs-sky-progress-v1";
const listeners = new Set<() => void>();
let cache: ReadonlyMap<string, Mastery> | null = null;
const empty: ReadonlyMap<string, Mastery> = new Map();

function load(): ReadonlyMap<string, Mastery> {
  if (cache) return cache;
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(storageKey) || "{}");
    const entries =
      raw && typeof raw === "object"
        ? Object.entries(raw).filter(
            (entry): entry is [string, Mastery] =>
              entry[1] === "read" || entry[1] === "mastered",
          )
        : [];
    cache = new Map(entries);
  } catch {
    cache = new Map();
  }
  return cache;
}

function save(next: Map<string, Mastery>) {
  cache = next;
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(next)));
  } catch {
    // Private mode or a full quota: progress stays for this visit only.
  }
  for (const listener of listeners) listener();
}

export function getProgress() {
  return typeof window === "undefined" ? empty : load();
}

// When each star was last mastered, and how many times: [epoch ms, reviews].
const stampKey = "tcs-sky-review-v1";
let stamps: Record<string, [number, number]> | null = null;
function loadStamps() {
  if (stamps) return stamps;
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(stampKey) || "{}");
    stamps =
      raw && typeof raw === "object"
        ? (raw as Record<string, [number, number]>)
        : {};
  } catch {
    stamps = {};
  }
  return stamps;
}

export function setMastery(id: string, value: Mastery | null) {
  const next = new Map(load());
  if (value) next.set(id, value);
  else next.delete(id);
  if (value === "mastered") {
    const all = { ...loadStamps() };
    all[id] = [Date.now(), (all[id]?.[1] ?? -1) + 1];
    stamps = all;
    try {
      localStorage.setItem(stampKey, JSON.stringify(all));
    } catch {
      // Same as progress: this visit only.
    }
  }
  save(next);
}

const day = 86_400_000;
/**
 * Mastered stars due for spaced review: 2 days after the first mastery,
 * then 4, 8, 16… — each successful review doubles the gap.
 */
export function dueReviews(
  progress: ReadonlyMap<string, Mastery>,
  now = Date.now(),
): string[] {
  if (typeof window === "undefined") return [];
  const all = loadStamps();
  return studyPath.filter((id) => {
    const stamp = all[id];
    if (progress.get(id) !== "mastered" || !stamp) return false;
    return now - stamp[0] > 2 * day * 2 ** Math.min(stamp[1], 5);
  });
}

/** Opening an article to its end counts as read, but never downgrades "mastered". */
export function markRead(id: string) {
  if (!load().has(id)) setMastery(id, "read");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey && event.key !== stampKey) return;
    cache = null;
    stamps = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress() {
  return useSyncExternalStore(subscribe, getProgress, () => empty);
}

/**
 * A suggested order through every long article: machines, then algorithms, then
 * hardness, lower bounds, information, randomness, cryptography and the frontier.
 */
export const studyPath = [
  "finite-automata",
  "pushdown-automata",
  "turing-machines",
  "halting-problem",
  "rice-theorem",
  "kolmogorov",
  "shortest-paths",
  "dynamic-programming",
  "mst",
  "max-flow",
  "linear-programming",
  "sorting-networks",
  "online-algorithms",
  "p-vs-np",
  "sat-completeness",
  "two-sat",
  "vertex-cover",
  "eth",
  "seth",
  "matrix-exponent",
  "descriptive-complexity",
  "resolution",
  "proof-simplification",
  "circuit-lower-bounds",
  "decision-trees",
  "boolean-fourier",
  "communication",
  "rectangles",
  "log-rank",
  "index",
  "entropy",
  "prefix-codes",
  "information-complexity",
  "markov-chains",
  "primality",
  "pit",
  "derandomization",
  "expanders",
  "error-correcting-codes",
  "interactive-proofs",
  "pcp-theorem",
  "one-way-functions",
  "pseudorandom-functions",
  "public-key",
  "zero-knowledge",
  "lattice-crypto",
  "differential-privacy",
  "pac-learning",
  "graph-streams",
  "nash-ppad",
  "quantum-shor",
] as const;

/** The next stop: the first unmastered station, preferring ones not yet read. */
export function nextStop(
  progress: ReadonlyMap<string, Mastery>,
  after?: string,
) {
  const start = after ? studyPath.indexOf(after as never) + 1 : 0;
  const order = [...studyPath.slice(start), ...studyPath.slice(0, start)];
  return (
    order.find((id) => id !== after && !progress.has(id)) ??
    order.find((id) => id !== after && progress.get(id) !== "mastered") ??
    null
  );
}
