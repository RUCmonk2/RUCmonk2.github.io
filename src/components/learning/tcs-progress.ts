import { useSyncExternalStore } from "react";

/**
 * Self-study progress for the TCS sky, kept in localStorage.
 * Levels, after Khan Academy's: "read" = reached the end of the long article;
 * "basic" = solved its concept and computation checks; "mastered" = solved every
 * check, the proof probes included. A failed review drops a star one level.
 */
export type Mastery = "read" | "basic" | "mastered";
const rank: Record<Mastery, number> = { read: 1, basic: 2, mastered: 3 };
/** Has this star reached at least the given level? */
export const atLeast = (value: Mastery | undefined, level: Mastery) =>
  !!value && rank[value] >= rank[level];

const keys = {
  progress: "tcs-sky-progress-v1",
  schedule: "tcs-sky-review-v2",
  legacyStamps: "tcs-sky-review-v1",
  checks: "tcs-sky-checks-v1",
  log: "tcs-sky-log-v1",
} as const;
const listeners = new Set<() => void>();
const empty: ReadonlyMap<string, Mastery> = new Map();
const day = 86_400_000;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const isFiniteNumber = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);
// Shape checks for everything kept in storage or imported from a backup:
// a bad value is dropped rather than allowed to crash every later visit.
function cleanSchedules(v: unknown): Record<string, Schedule> {
  if (!isRecord(v)) return {};
  const out: Record<string, Schedule> = {};
  for (const [id, s] of Object.entries(v))
    if (
      isRecord(s) &&
      isFiniteNumber(s.due) &&
      isFiniteNumber(s.interval) &&
      isFiniteNumber(s.ef) &&
      isFiniteNumber(s.reps)
    )
      out[id] = { due: s.due, interval: s.interval, ef: s.ef, reps: s.reps };
  return out;
}
function cleanChecks(v: unknown): Record<string, CheckResult> {
  if (!isRecord(v)) return {};
  const out: Record<string, CheckResult> = {};
  for (const [index, c] of Object.entries(v))
    if (isRecord(c) && typeof c.ok === "boolean" && isFiniteNumber(c.at))
      out[index] = { ok: c.ok, at: c.at };
  return out;
}
const logKinds = new Set<LogEvent["kind"]>([
  "read",
  "basic",
  "mastered",
  "unmark",
  "check",
  "review",
  "credit",
]);
function cleanLog(v: unknown): LogEvent[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter(
      (e): e is LogEvent =>
        isRecord(e) &&
        isFiniteNumber(e.t) &&
        typeof e.id === "string" &&
        logKinds.has(e.kind as LogEvent["kind"]) &&
        (e.ok === undefined || typeof e.ok === "boolean"),
    )
    .slice(-600);
}
function cleanProgress(v: unknown): Record<string, Mastery> {
  if (!isRecord(v)) return {};
  return Object.fromEntries(
    Object.entries(v).filter((entry): entry is [string, Mastery] =>
      ["read", "basic", "mastered"].includes(entry[1] as string),
    ),
  );
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or a full quota: progress stays for this visit only.
  }
}
// One revision counter for everything, so log and check views can re-render.
let revision = 0;
function changed() {
  revision++;
  for (const listener of listeners) listener();
}

// --- Levels ---------------------------------------------------------------
let cache: ReadonlyMap<string, Mastery> | null = null;
function load(): ReadonlyMap<string, Mastery> {
  if (cache) return cache;
  cache = new Map(Object.entries(cleanProgress(read(keys.progress))));
  return cache;
}
export function getProgress() {
  return typeof window === "undefined" ? empty : load();
}

// --- Spaced review: SM-2 per star ----------------------------------------
/** due: epoch ms; interval: days; ef: SM-2 ease factor; reps: successful reviews in a row. */
type Schedule = { due: number; interval: number; ef: number; reps: number };
let schedules: Record<string, Schedule> | null = null;
function loadSchedules() {
  if (schedules) return schedules;
  schedules = cleanSchedules(read(keys.schedule));
  // Migrate the first version's stamps once: [last mastered, reviews] with doubling gaps.
  const legacy = read(keys.legacyStamps);
  if (!isRecord(legacy)) return schedules;
  for (const [id, stamp] of Object.entries(legacy)) {
    if (!Array.isArray(stamp)) continue;
    const [at, reviews] = stamp as unknown[];
    if (!schedules[id] && isFiniteNumber(at) && isFiniteNumber(reviews)) {
      const interval = 2 * 2 ** Math.min(reviews, 5);
      schedules[id] = {
        due: at + interval * day,
        interval,
        ef: 2.5,
        reps: reviews + 1,
      };
    }
  }
  write(keys.schedule, schedules);
  try {
    localStorage.removeItem(keys.legacyStamps);
  } catch {
    // Storage unavailable: the migration simply runs again next visit.
  }
  return schedules;
}
function saveSchedules(next: Record<string, Schedule>) {
  schedules = next;
  write(keys.schedule, next);
}
/** SM-2 with a two-grade scale: passed = quality 4, failed = quality 1. */
function sm2(
  prev: Schedule | undefined,
  passed: boolean,
  now: number,
): Schedule {
  const q = passed ? 4 : 1;
  const ef = Math.max(
    1.3,
    (prev?.ef ?? 2.5) + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)),
  );
  const reps = passed ? (prev?.reps ?? 0) + 1 : 0;
  const interval = !passed
    ? 1
    : reps === 1
      ? 2
      : reps === 2
        ? 6
        : Math.round((prev?.interval ?? 6) * ef);
  return { due: now + interval * day, interval, ef, reps };
}

// --- Learning log ----------------------------------------------------------
export type LogEvent = {
  t: number;
  id: string;
  kind:
    "read" | "basic" | "mastered" | "unmark" | "check" | "review" | "credit";
  ok?: boolean;
};
let log: LogEvent[] | null = null;
export function getLog(): readonly LogEvent[] {
  if (typeof window === "undefined") return [];
  log ??= cleanLog(read(keys.log));
  return log;
}
function record(event: Omit<LogEvent, "t">, now = Date.now()) {
  log = [...getLog(), { t: now, ...event }].slice(-600);
  write(keys.log, log);
}

// --- Setting levels ----------------------------------------------------------
function saveProgress(next: Map<string, Mastery>) {
  cache = next;
  write(keys.progress, Object.fromEntries(next));
}
export function setMastery(id: string, value: Mastery | null) {
  const before = load().get(id);
  if (before === value) return;
  const next = new Map(load());
  if (value) next.set(id, value);
  else next.delete(id);
  saveProgress(next);
  // Reaching basic or mastered for the first time starts the review clock.
  if (value && value !== "read" && !atLeast(before, "basic")) {
    const all = { ...loadSchedules() };
    all[id] = sm2(undefined, true, Date.now());
    saveSchedules(all);
  }
  record({
    id,
    kind: value && atLeast(value, before ?? "read") ? value : "unmark",
  });
  changed();
}

/** Opening an article to its end counts as read, but never downgrades a level. */
export function markRead(id: string) {
  if (!load().has(id)) setMastery(id, "read");
}

/**
 * A spaced review of a star: passing pushes the next one further out and lends a
 * little credit to its direct prerequisites (after Math Academy's implicit
 * repetition); failing drops the star one level and brings it back tomorrow.
 */
export function review(id: string, passed: boolean, now = Date.now()) {
  const all = { ...loadSchedules() };
  all[id] = sm2(all[id], passed, now);
  const level = load().get(id);
  if (passed) {
    for (const parent of prerequisites[id] ?? []) {
      const s = all[parent];
      if (!s || !atLeast(load().get(parent), "basic")) continue;
      // Only part of a review: push the due date by a third of the gap, never past one full gap.
      const due = Math.min(
        s.due + (s.interval * day) / 3,
        now + s.interval * day,
      );
      if (due > s.due) {
        all[parent] = { ...s, due };
        record({ id: parent, kind: "credit" }, now);
      }
    }
  }
  saveSchedules(all);
  record({ id, kind: "review", ok: passed }, now);
  if (!passed && level && level !== "read") {
    const next = new Map(load());
    next.set(id, level === "mastered" ? "basic" : "read");
    saveProgress(next);
  }
  changed();
}

/** Stars at basic or above whose next review is due, in study-path order. */
export function dueReviews(
  progress: ReadonlyMap<string, Mastery>,
  now = Date.now(),
): string[] {
  if (typeof window === "undefined") return [];
  const all = loadSchedules();
  return studyPath.filter(
    (id) =>
      atLeast(progress.get(id), "basic") && (all[id]?.due ?? Infinity) <= now,
  );
}
/** Upcoming reviews, soonest first. */
export function upcomingReviews(progress: ReadonlyMap<string, Mastery>) {
  if (typeof window === "undefined") return [];
  const all = loadSchedules();
  return studyPath
    .filter((id) => atLeast(progress.get(id), "basic") && all[id])
    .map((id) => [id, all[id].due] as const)
    .sort((a, b) => a[1] - b[1]);
}

// --- Per-question results ------------------------------------------------------
/** Keyed by the question's index in tcs-self-checks.json. */
export type CheckResult = { ok: boolean; at: number };
let checks: Record<string, CheckResult> | null = null;
export function getChecks(): Readonly<Record<string, CheckResult>> {
  if (typeof window === "undefined") return {};
  checks ??= cleanChecks(read(keys.checks));
  return checks;
}
export function setCheck(id: string, index: number, ok: boolean | null) {
  const next = { ...getChecks() };
  if (ok === null) delete next[index];
  else next[index] = { ok, at: Date.now() };
  checks = next;
  write(keys.checks, next);
  if (ok !== null) record({ id, kind: "check", ok });
  changed();
}
/** Clear a star's answers so a review starts fresh. */
export function clearChecks(indices: readonly number[]) {
  const next = { ...getChecks() };
  for (const index of indices) delete next[index];
  checks = next;
  write(keys.checks, next);
  changed();
}

// --- Backup ----------------------------------------------------------------
const schemaVersion = 2;
type Backup = {
  app: "tcs-sky";
  schemaVersion: number;
  exportedAt: string;
  data: Record<string, unknown>;
};
// Each step upgrades a backup's data from version i+1 to i+2.
const migrations: ((
  data: Record<string, unknown>,
) => Record<string, unknown>)[] = [
  (data) => ({
    ...data,
    schedule: data.schedule ?? {},
    checks: data.checks ?? {},
    log: data.log ?? [],
  }),
];
export function exportProgress() {
  const backup: Backup = {
    app: "tcs-sky",
    schemaVersion,
    exportedAt: new Date().toISOString(),
    data: {
      progress: Object.fromEntries(load()),
      schedule: loadSchedules(),
      checks: getChecks(),
      log: getLog(),
    },
  };
  return JSON.stringify(backup, null, 1);
}
export function importProgress(
  text: string,
): { ok: true } | { ok: false; error: string } {
  let backup: unknown;
  try {
    backup = JSON.parse(text);
  } catch {
    return { ok: false, error: "json" };
  }
  if (
    !isRecord(backup) ||
    backup.app !== "tcs-sky" ||
    !Number.isInteger(backup.schemaVersion) ||
    (backup.schemaVersion as number) < 1 ||
    !isRecord(backup.data)
  )
    return { ok: false, error: "format" };
  const version = backup.schemaVersion as number;
  if (version > schemaVersion) return { ok: false, error: "newer" };
  let data = backup.data;
  for (let v = version; v < schemaVersion; v++) data = migrations[v - 1](data);
  write(keys.progress, cleanProgress(data.progress));
  write(keys.schedule, cleanSchedules(data.schedule));
  write(keys.checks, cleanChecks(data.checks));
  write(keys.log, cleanLog(data.log));
  try {
    localStorage.removeItem(keys.legacyStamps);
  } catch {
    // Nothing to clean up without storage.
  }
  cache = schedules = checks = log = null;
  changed();
  return { ok: true };
}

// Another tab wrote progress: drop the caches once and notify every subscriber.
function onStorage(event: StorageEvent) {
  if (event.key && !Object.values(keys).includes(event.key as never)) return;
  cache = schedules = checks = log = null;
  changed();
}
function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function useProgress() {
  return useSyncExternalStore(subscribe, getProgress, () => empty);
}
/** Re-render on any change: levels, schedules, answers or the log. */
export function useStudyRevision() {
  return useSyncExternalStore(
    subscribe,
    () => revision,
    () => 0,
  );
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

/**
 * What each star directly builds on: the few earlier stars a reader should be
 * comfortable with first. Every prerequisite sits earlier on the study path.
 */
export const prerequisites: Readonly<Record<string, readonly string[]>> = {
  "pushdown-automata": ["finite-automata"],
  "turing-machines": ["pushdown-automata"],
  "halting-problem": ["turing-machines"],
  "rice-theorem": ["halting-problem"],
  kolmogorov: ["halting-problem"],
  "dynamic-programming": ["shortest-paths"],
  "max-flow": ["shortest-paths"],
  "linear-programming": ["max-flow"],
  "p-vs-np": ["turing-machines"],
  "sat-completeness": ["p-vs-np"],
  "two-sat": ["sat-completeness"],
  "vertex-cover": ["sat-completeness", "linear-programming"],
  eth: ["sat-completeness"],
  seth: ["eth"],
  "descriptive-complexity": ["p-vs-np", "finite-automata"],
  resolution: ["sat-completeness"],
  "proof-simplification": ["resolution"],
  "circuit-lower-bounds": ["p-vs-np"],
  "boolean-fourier": ["decision-trees"],
  rectangles: ["communication"],
  "log-rank": ["rectangles"],
  index: ["communication"],
  "prefix-codes": ["entropy"],
  "information-complexity": ["communication", "entropy"],
  pit: ["primality"],
  derandomization: ["pit", "circuit-lower-bounds"],
  expanders: ["markov-chains"],
  "interactive-proofs": ["p-vs-np"],
  "pcp-theorem": [
    "interactive-proofs",
    "error-correcting-codes",
    "sat-completeness",
  ],
  "one-way-functions": ["p-vs-np"],
  "pseudorandom-functions": ["one-way-functions"],
  "public-key": ["one-way-functions", "primality"],
  "zero-knowledge": ["interactive-proofs", "one-way-functions"],
  "lattice-crypto": ["public-key"],
  "graph-streams": ["index"],
  "nash-ppad": ["p-vs-np", "linear-programming"],
  "quantum-shor": ["public-key"],
};

/** Every star this one rests on, nearest first (direct prerequisites, then theirs). */
export function ancestors(id: string) {
  const seen: string[] = [];
  const queue = [...(prerequisites[id] ?? [])];
  while (queue.length) {
    const next = queue.shift()!;
    if (seen.includes(next)) continue;
    seen.push(next);
    queue.push(...(prerequisites[next] ?? []));
  }
  return seen;
}

/** Stars that list this one as a direct prerequisite. */
export function successors(id: string) {
  return studyPath.filter((s) => prerequisites[s]?.includes(id));
}

/** How many stars rest on this one, directly or through others: its foundation weight. */
export const foundation: ReadonlyMap<string, number> = new Map(
  studyPath.map((id) => {
    const seen = new Set<string>();
    const queue = [id as string];
    while (queue.length) {
      const next = queue.shift()!;
      for (const child of successors(next))
        if (!seen.has(child)) {
          seen.add(child);
          queue.push(child);
        }
    }
    return [id, seen.size];
  }),
);
export const maxFoundation = Math.max(...foundation.values(), 1);
