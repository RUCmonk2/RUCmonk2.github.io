"use client";

import {
  type MouseEvent,
  type RefObject,
  useLayoutEffect,
  useRef,
} from "react";

import type { LearningLocale } from "@/data/learning/types";

import type { CosmosAtlas, CosmosProps } from "./model";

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

export function updatePeek(
  atlas: CosmosAtlas,
  box: HTMLElement,
  id: string | null,
  pos: readonly [number, number] | null,
  locale: LearningLocale,
) {
  const node = id ? atlas.nodes.get(id) : null;
  if (!node || !pos) {
    box.dataset.on = "false";
    return;
  }
  if (box.dataset.node !== id || box.lang !== locale) {
    box.lang = locale;
    const en = locale === "en";
    const kind = atlas.kindName(node.id, locale);
    box.querySelector("b")!.textContent = node.title[locale];
    box.querySelector("span")!.textContent = node.question[locale];
    box.querySelector("em")!.textContent =
      `${kind} · ${atlas.degree.get(node.id) ?? 0} ${en ? "links" : "条连线"}`;
    box.dataset.node = node.id;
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
  atlas,
  indexLabel,
  onLens,
  onSelect,
  selected,
  reader,
  readerScroll,
  onClose,
}: CosmosProps & { root: RefObject<HTMLElement | null>; mode: "flat" | "3d" }) {
  const en = locale === "en";
  const panel = useRef<HTMLDivElement>(null);
  const lastReading = useRef<string | null | undefined>(selected);
  const peers = new Set(atlas.peers(selected));
  const reading = !!selected;
  // Pull the sky up under the floating navigation so it fills the viewport.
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

  useLayoutEffect(() => {
    panel.current?.scrollTo({ top: readerScroll ?? 0, behavior: "instant" });
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (selected && Math.abs(top) > 1)
      window.scrollTo({ top: window.scrollY + top, behavior: "instant" });
    if (mode === "3d" && !selected && lastReading.current && root.current) {
      const button = root.current.querySelector<HTMLButtonElement>(
        `.tcs-cosmos-labels [data-id="${CSS.escape(lastReading.current)}"]`,
      );
      (button && button.tabIndex >= 0 ? button : root.current).focus({
        preventScroll: true,
      });
    }
    lastReading.current = selected;
  }, [selected, readerScroll, root, atlas, mode]);

  const choose = (id: string) => (event: MouseEvent<HTMLButtonElement>) => {
    // The 3D pointer handler waits for a potential second tap before opening the reader.
    if (mode === "flat" || event.detail === 0) onSelect(id);
  };
  const label = (id: string) => {
    const node = atlas.nodes.get(id)!;
    return node.mapLabel?.[locale] ?? node.title[locale];
  };

  return (
    <section
      ref={root}
      className="tcs-cosmos"
      data-mode={mode}
      data-reading={!!selected}
      tabIndex={0}
      aria-label={atlas.name[locale]}
      aria-description={
        atlas.arrowKeys === "orbit"
          ? en
            ? "Arrow keys orbit; Shift and arrow keys pan. Plus and minus zoom."
            : "方向键转向，Shift 加方向键平移，加减键缩放，Esc 返回。"
          : undefined
      }
    >
      {mode === "flat" && <div className="tcs-cosmos-far" aria-hidden="true" />}
      {mode === "flat" && (
        <canvas className="tcs-cosmos-canvas" aria-hidden="true" />
      )}
      <div className="tcs-cosmos-labels">
        {atlas.fields.map((n) => (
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
        {atlas.stars.map((s) => (
          <button
            key={s.id}
            data-id={s.id}
            data-kind="star"
            data-same-theme={peers.has(s.id)}
            data-primary={s.importance === 1}
            className="tcs-cosmos-star"
            onClick={choose(s.id)}
          >
            <span className="tcs-cosmos-hit" aria-hidden="true" />
            <span className="tcs-cosmos-name">{label(s.id)}</span>
          </button>
        ))}
        {atlas.satellites.map((p) => (
          <button
            key={p.id}
            data-id={p.id}
            data-kind="planet"
            data-exercise={p.exercise || undefined}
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
              {en ? "← Back to the sky (Esc)" : "← 回到全景（Esc）"}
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
        href={atlas.indexHref}
        data-chrome
        inert={reading}
      >
        {indexLabel}
      </a>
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
            {atlas.lensNames[key][locale]}
          </button>
        ))}
      </div>
      {reading && peers.size > 0 && (
        <nav
          className="clrs-theme-rail"
          data-chrome
          aria-label={en ? "Other stars on this theme" : "同主题星点"}
        >
          {Array.from(peers).map((id) => (
            <button key={id} type="button" onClick={() => onSelect(id)}>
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
            {en ? "← Back to the sky (Esc)" : "← 回到星空（Esc）"}
          </button>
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
      <p className="tcs-cosmos-hint" data-chrome aria-hidden="true">
        {mode === "3d"
          ? en
            ? "Drag to orbit · Two-finger swipe to pan · Pinch to zoom · Click a star to centre it"
            : "拖动空处转向 · 双指滑动平移 · 捏合缩放 · 点击星或连线居中"
          : en
            ? "Drag to roam · pinch to zoom · click a star to read"
            : "拖动漫游 · 双指捏合缩放 · 点击星辰深读"}
      </p>
    </section>
  );
}
