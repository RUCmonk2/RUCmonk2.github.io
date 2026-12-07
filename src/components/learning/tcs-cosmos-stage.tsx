"use client";

import {
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import type { LearningLocale } from "@/data/learning/types";
import { clrsNodes, sameTheme } from "@/data/tcs-clrs";
import { tcsSatellites } from "@/data/tcs-constellations";
import { natureOf } from "@/data/tcs-core";
import {
  cosmosNebulae,
  cosmosPlanets,
  cosmosStars,
  researchLens,
} from "@/data/tcs-cosmos";
import { tcsEdges, type TcsNode, tcsNodes } from "@/data/tcs-map";
import checks from "@/data/tcs-self-checks.json";

import {
  dueReviews,
  foundation,
  getProgress,
  maxFoundation,
  prerequisites,
  studyPath,
  useProgress,
} from "./tcs-progress";
import { TcsSearch } from "./tcs-search";
import { TcsSkyGuide } from "./tcs-sky-guide";
import { TcsStudyHud } from "./tcs-study-hud";
import { TcsTimeRiver } from "./tcs-time-river";

export type CosmosLens = "research" | "classic" | "fields";
export const cosmosNodeById = new Map(
  [...tcsNodes, ...clrsNodes, ...tcsSatellites.map((item) => item.node)].map(
    (node) => [node.id, node],
  ),
);
const degree = new Map<string, number>();
for (const [a, b] of tcsEdges) {
  degree.set(a, (degree.get(a) ?? 0) + 1);
  degree.set(b, (degree.get(b) ?? 0) + 1);
}
export type CosmosProps = {
  locale: LearningLocale;
  lens: CosmosLens;
  title: string;
  subtitle: string;
  paperCount: number;
  onLens: (lens: CosmosLens) => void;
  onSelect: (node: TcsNode) => void;
  /** Reading state: the open node, the article beside the sky, and how to leave. */
  selected?: string | null;
  reader?: ReactNode;
  readerScroll?: number;
  onClose?: () => void;
};

export function cosmosElements(root: HTMLElement) {
  const labels = new Map(
    Array.from(
      root.querySelectorAll<HTMLButtonElement>("[data-id]"),
      (el) => [el.dataset.id!, el] as const,
    ),
  );
  return {
    labels,
    peek: root.querySelector<HTMLElement>(".tcs-cosmos-peek")!,
    focus: root.querySelector<HTMLElement>(".tcs-cosmos-focus")!,
    scale: root.querySelector<HTMLElement>(".tcs-cosmos-scale i")!,
  };
}

const checkCount = new Map<string, number>();
for (const { id } of checks as { id: string }[])
  checkCount.set(id, (checkCount.get(id) ?? 0) + 1);
// The progress the card was last filled from, so marking a star refreshes it.
let peekProgress: unknown = null;

export function updatePeek(
  box: HTMLElement,
  id: string | null,
  pos: readonly [number, number] | null,
  locale: LearningLocale,
) {
  const node = id ? cosmosNodeById.get(id) : null;
  if (!node || !pos) {
    box.dataset.on = "false";
    return;
  }
  if (
    box.dataset.node !== id ||
    box.lang !== locale ||
    peekProgress !== getProgress()
  ) {
    peekProgress = getProgress();
    box.lang = locale;
    const en = locale === "en";
    const kind = {
      research: en ? "Research line" : "研究主线",
      case: en ? "Classic problem" : "经典问题",
      core: en ? "Field" : "学科",
      branch: en ? "Field" : "学科分支",
    }[node.kind];
    box.querySelector("b")!.textContent = node.title[locale];
    box.querySelector("span")!.textContent = node.question[locale];
    box.querySelector("em")!.textContent =
      node.tag?.[locale] ??
      `${kind} · ${degree.get(node.id) ?? 0} ${en ? "links" : "条连线"}`;
    box.dataset.node = node.id;
    // The study side: real counts from the prerequisite graph, the checks and your progress.
    const study = studyPath.includes(node.id as never);
    box.dataset.study = String(study);
    if (study) {
      const progress = getProgress();
      const set = (k: string, text: string) =>
        (box.querySelector(`[data-k="${k}"]`)!.textContent = text);
      const weight = foundation.get(node.id) ?? 0;
      const mastery = progress.get(node.id);
      set("before", String(prerequisites[node.id]?.length ?? 0));
      set("supports", String(weight));
      set("checks", String(checkCount.get(node.id) ?? 0));
      set(
        "state",
        dueReviews(progress).includes(node.id)
          ? en
            ? "review"
            : "该复习"
          : mastery === "mastered"
            ? en
              ? "proficient"
              : "熟练"
            : mastery === "basic"
              ? en
                ? "basic"
                : "基础"
              : mastery === "read"
                ? en
                  ? "read"
                  : "读过"
                : en
                  ? "new"
                  : "未读",
      );
      box.dataset.state = mastery ?? "new";
      const level = weight ? Math.ceil((5 * weight) / maxFoundation) : 0;
      box
        .querySelector<HTMLElement>(".tcs-peek-found i")!
        .style.setProperty("--level", String(level));
      set(
        "found",
        weight
          ? en
            ? `Foundation ${level}/5 · ${weight} stars build on it`
            : `基础度 ${level}/5 · ${weight} 颗星建立在它之上`
          : en
            ? "A frontier star: nothing on the map builds on it yet"
            : "前沿星：图上还没有星以它为前置",
      );
    }
  }
  const left = pos[0] < 380;
  box.dataset.side = left ? "right" : "left";
  box.style.left = `${left ? pos[0] + 34 : pos[0] - 294}px`;
  box.style.top = `${pos[1] - 46}px`;
  box.dataset.on = "true";
}

export function CosmosStage({
  root,
  mode,
  locale,
  lens,
  title,
  subtitle,
  paperCount,
  onLens,
  onSelect,
  selected,
  reader,
  readerScroll,
  onClose,
}: CosmosProps & { root: RefObject<HTMLElement | null>; mode: "flat" | "3d" }) {
  const en = locale === "en";
  const [river, setRiver] = useState(false);
  // Night reading: a dark, translucent page with the sky showing through. Cream stays the default.
  const [night, setNight] = useState(false);
  useEffect(() => {
    if (localStorage.getItem("tcs-reader-theme") === "night") setNight(true);
  }, []);
  const toggleNight = () =>
    setNight((on) => {
      localStorage.setItem("tcs-reader-theme", on ? "paper" : "night");
      return !on;
    });
  // Pull the sky up under the floating navigation so it fills the viewport.
  // (Before the effect below, which scrolls to the sky's top once it is placed.)
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const fit = () => {
      el.style.marginTop = "0px";
      const top = el.getBoundingClientRect().top + window.scrollY;
      el.style.marginTop = `${-top}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [root]);
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    panel.current?.scrollTo({ top: readerScroll ?? 0, behavior: "instant" });
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (selected && Math.abs(top) > 1) window.scrollTo(0, window.scrollY + top);
  }, [selected, readerScroll, root]);
  const progress = useProgress();
  const peers = new Set(sameTheme(selected));
  const reading = !!selected;
  useEffect(() => {
    if (mode !== "3d") return;
    document.documentElement.dataset.tcsReading = reading ? "on" : "off";
    return () => {
      delete document.documentElement.dataset.tcsReading;
    };
  }, [reading, mode]);
  // On a phone the page is a bottom sheet: pulled down from its top, it closes.
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const sheet = panel.current;
    if (mode !== "3d" || !sheet) return;
    let start: number | null = null;
    let pull = 0;
    const narrow = () => sheet.getBoundingClientRect().left < 1;
    const down = (e: TouchEvent) => {
      start =
        e.touches.length === 1 && sheet.scrollTop <= 0 && narrow()
          ? e.touches[0].clientY
          : null;
      pull = 0;
    };
    const move = (e: TouchEvent) => {
      if (start === null) return;
      pull = e.touches[0].clientY - start;
      if (pull <= 0 || sheet.scrollTop > 0) {
        start = pull < 0 ? null : start;
        sheet.style.translate = "";
        return;
      }
      e.preventDefault();
      sheet.style.transition = "none";
      sheet.style.translate = `0 ${pull * 0.8}px`;
    };
    const up = () => {
      if (start === null) return;
      start = null;
      sheet.style.transition = "";
      sheet.style.translate = "";
      if (pull > 90) close.current?.();
    };
    sheet.addEventListener("touchstart", down, { passive: true });
    sheet.addEventListener("touchmove", move, { passive: false });
    sheet.addEventListener("touchend", up);
    sheet.addEventListener("touchcancel", up);
    return () => {
      sheet.removeEventListener("touchstart", down);
      sheet.removeEventListener("touchmove", move);
      sheet.removeEventListener("touchend", up);
      sheet.removeEventListener("touchcancel", up);
    };
  }, [mode, reader === undefined]);

  const choose = (id: string) => (event: MouseEvent<HTMLButtonElement>) => {
    // The 3D pointer handler waits for a potential second tap before opening the reader.
    if (mode === "flat" || event.detail === 0)
      onSelect(cosmosNodeById.get(id)!);
  };
  const label = (id: string) => {
    const node = cosmosNodeById.get(id)!;
    return node.mapLabel?.[locale] ?? node.title[locale];
  };

  return (
    <section
      ref={root}
      className="tcs-cosmos"
      data-mode={mode}
      data-reading={!!selected}
      data-night={night && mode === "3d"}
      data-river={river && mode === "3d"}
      tabIndex={0}
      aria-label={en ? "Explore the TCS sky" : "探索 TCS 星空"}
    >
      {mode === "flat" && <div className="tcs-cosmos-far" aria-hidden="true" />}
      {mode === "flat" && (
        <canvas className="tcs-cosmos-canvas" aria-hidden="true" />
      )}
      <div className="tcs-cosmos-labels">
        {cosmosNebulae.map((n) => (
          <button
            key={n.id}
            data-id={n.id}
            data-kind="field"
            className="tcs-cosmos-field"
            onClick={choose(n.id)}
          >
            {label(n.id)}
          </button>
        ))}
        {cosmosStars.map((s) => (
          <button
            key={s.id}
            data-id={s.id}
            data-kind="star"
            data-same-theme={peers.has(s.id)}
            data-primary={s.importance === 1}
            data-nature={natureOf(s.id, researchLens.has(s.id))}
            data-mastery={progress.get(s.id)}
            className="tcs-cosmos-star"
            onClick={choose(s.id)}
          >
            <span className="tcs-cosmos-hit" aria-hidden="true" />
            <span className="tcs-cosmos-name">{label(s.id)}</span>
          </button>
        ))}
        {cosmosPlanets.map((p) => (
          <button
            key={p.id}
            data-id={p.id}
            data-kind="planet"
            data-exercise={p.exercise || undefined}
            data-nature={natureOf(p.id)}
            data-mastery={progress.get(p.id)}
            data-same-theme={peers.has(p.id)}
            className="tcs-cosmos-planet"
            onClick={choose(p.id)}
          >
            {label(p.id)}
          </button>
        ))}
      </div>
      <div className="tcs-cosmos-peek" data-on="false" aria-hidden="true">
        <b />
        <span />
        <div className="tcs-peek-study">
          <dl>
            <div>
              <dt>{en ? "Builds on" : "前置"}</dt>
              <dd data-k="before" />
            </div>
            <div>
              <dt>{en ? "Supports" : "支撑"}</dt>
              <dd data-k="supports" />
            </div>
            <div>
              <dt>{en ? "Checks" : "自测"}</dt>
              <dd data-k="checks" />
            </div>
            <div>
              <dt>{en ? "You" : "你"}</dt>
              <dd data-k="state" />
            </div>
          </dl>
          <div className="tcs-peek-found">
            <i />
            <small data-k="found" />
          </div>
        </div>
        <em />
      </div>
      <div className="tcs-cosmos-vignette" aria-hidden="true" />
      {mode === "3d" && (
        <aside
          className="tcs-cosmos-focus"
          data-chrome
          data-on="false"
          inert
          aria-live="polite"
        >
          <b />
          <p />
          <div>
            <button data-act="read">{en ? "Read →" : "进入阅读 →"}</button>
            <button data-act="back">
              {en ? "← Back to the sky" : "← 回到全景"}
              <kbd>{en ? " (Esc)" : "（Esc）"}</kbd>
            </button>
          </div>
        </aside>
      )}

      <header className="tcs-cosmos-title" data-chrome inert={reading}>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </header>
      <a
        className="tcs-cosmos-papers"
        href="#papers"
        data-chrome
        inert={reading}
      >
        {en ? `Paper index · ${paperCount} ↓` : `论文索引 · ${paperCount} 篇 ↓`}
      </a>
      <TcsSearch
        en={en}
        nodes={cosmosNodeById}
        canFly={mode === "3d"}
        onSelect={onSelect}
      />
      <TcsStudyHud
        en={en}
        reading={reading}
        onSelect={onSelect}
        nodes={cosmosNodeById}
      />
      <div
        className="tcs-cosmos-lens"
        data-chrome
        inert={reading}
        role="group"
        aria-label={en ? "Lens" : "透镜"}
      >
        <small>{en ? "LENS" : "透镜"}</small>
        {(["research", "classic", "fields"] as const).map((key) => (
          <button
            key={key}
            aria-pressed={lens === key}
            onClick={() => onLens(key)}
          >
            {
              {
                research: en ? "Research" : "研究主线",
                classic: en ? "Classics" : "经典问题",
                fields: en ? "Fields" : "学科分支",
              }[key]
            }
          </button>
        ))}
        {mode === "3d" && (
          <button
            type="button"
            className="tcs-cosmos-river-toggle"
            aria-pressed={river}
            onClick={() => setRiver((v) => !v)}
          >
            {en ? "⏳ River of time" : "⏳ 时间之河"}
          </button>
        )}
      </div>
      {mode === "3d" && river && (
        <TcsTimeRiver
          en={en}
          reading={reading}
          nodes={cosmosNodeById}
          onSelect={onSelect}
          onClose={() => setRiver(false)}
        />
      )}
      {reading && peers.size > 0 && (
        <nav
          className="clrs-theme-rail"
          data-chrome
          aria-label={en ? "Other stars on this theme" : "同主题星点"}
        >
          {Array.from(peers).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(cosmosNodeById.get(id)!)}
            >
              <span aria-hidden="true">✦</span> {label(id)}
            </button>
          ))}
        </nav>
      )}
      <div className="tcs-cosmos-scale" data-chrome aria-hidden="true">
        {en ? "far" : "远"}
        <i />
        {en ? "near" : "近"}
      </div>
      {reader !== undefined && (
        <>
          <button
            className="tcs-cosmos-back"
            data-chrome
            onClick={onClose}
            inert={!reading}
          >
            {en ? "← Back to the sky" : "← 回到星空"}
            <kbd>{en ? " (Esc)" : "（Esc）"}</kbd>
          </button>
          {mode === "3d" && (
            <button
              type="button"
              className="tcs-reader-theme"
              data-chrome
              onClick={toggleNight}
              inert={!reading}
              aria-pressed={night}
              title={en ? "Night reading" : "夜读"}
            >
              {night ? (en ? "☀ Paper" : "☀ 纸面") : en ? "☾ Night" : "☾ 夜读"}
            </button>
          )}
          <div
            ref={panel}
            className="tcs-cosmos-reader"
            data-chrome
            data-on={reading}
            inert={!reading}
          >
            {reader}
          </div>
        </>
      )}
      {mode === "3d" && (
        <button
          type="button"
          className="tcs-cosmos-home"
          data-chrome
          data-act="home"
          inert={reading}
        >
          {en ? "⌂ Whole map" : "⌂ 回到全图"}
        </button>
      )}
      {mode === "3d" && <TcsSkyGuide root={root} en={en} reading={reading} />}
      <p className="tcs-cosmos-hint" data-chrome aria-hidden="true">
        {mode === "3d"
          ? en
            ? "Drag to orbit · two-finger swipe to pan · pinch to zoom · click a star to centre it"
            : "拖动转向 · 双指滑动平移 · 捏合缩放 · 点击星或连线居中"
          : en
            ? "Drag to roam · pinch to zoom · click a star to read"
            : "拖动漫游 · 双指捏合缩放 · 点击星辰深读"}
      </p>
    </section>
  );
}
