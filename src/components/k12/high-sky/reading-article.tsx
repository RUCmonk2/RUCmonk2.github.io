"use client";
import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { skyStars } from "@/data/k12/high-sky";
import { mathCosmos } from "@/data/k12/math-cosmos";

import { ReadingValues } from "./reading-values";

type Entry = {
  bookmark?: { top: number; open: Set<string> };
  values: Map<string, unknown>;
};
export type ReadingHistory = Map<string, Entry>;
let sequence = 0;
export function visitStar(hash: string) {
  const from = location.hash.slice(1);
  if (hash === from) return;
  window.dispatchEvent(new Event("math-sky-leave"));
  const url = new URL(location.href);
  url.hash = hash;
  history.pushState(
    { ...history.state, mathSky: { hash, key: ++sequence, from } },
    "",
    url,
  );
  window.dispatchEvent(new Event("hashchange"));
}
function nodeId(hash: string) {
  return hash.startsWith("via-") ? hash.split("/")[1] : hash;
}

export function ReadingArticle({
  hash,
  kind,
  onSelect,
  children,
  store,
}: {
  hash: string;
  kind: "lesson" | "study" | "field";
  onSelect: (id: string) => void;
  children: ReactNode;
  store: ReadingHistory;
}) {
  const root = useRef<HTMLElement>(null);
  const entry =
    typeof window !== "undefined" && history.state?.mathSky?.hash === hash
      ? history.state.mathSky
      : null;
  const key = hash + "@" + (entry?.key ?? "initial");
  const [record] = useState<Entry>(() => {
    const known = store.get(key);
    if (known) return known;
    const created = { values: new Map<string, unknown>() };
    store.set(key, created);
    return created;
  });
  const previous = entry?.from
    ? mathCosmos.nodes.get(nodeId(entry.from))
    : undefined;
  useLayoutEffect(() => {
    const article = root.current;
    const title = article?.querySelector("h1");
    if (!article || !title) return;
    // On entry the focus card becomes inert and the sheet becomes visible.
    // Focus the mounted title after those changes reach the browser.
    const frame = requestAnimationFrame(() => {
      if (!article.contains(document.activeElement))
        title.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  useEffect(() => {
    const article = root.current,
      panel = article?.closest<HTMLElement>(".tcs-cosmos-reader");
    if (!article || !panel) return;
    let waiting = record.bookmark,
      frame = 0;
    const disclosures = () => [...article.querySelectorAll("details")];
    const name = (d: HTMLDetailsElement, i: number) =>
      i + "|" + d.querySelector("summary")?.textContent;
    const save = () => {
      if (waiting || location.hash.slice(1) !== hash) return;
      record.bookmark = {
        top: panel.scrollTop,
        open: new Set(
          disclosures().flatMap((d, i) => (d.open ? [name(d, i)] : [])),
        ),
      };
    };
    const restore = () => {
      frame = 0;
      if (!waiting) return;
      const ready =
        kind === "lesson"
          ? article.querySelector(".mathmap-lesson-prose") &&
            article.querySelector(".hs-check")
          : article.querySelector(".math-study");
      if (!ready) return;
      const bookmark = waiting;
      waiting = undefined;
      disclosures().forEach((d, i) => {
        d.open = bookmark.open.has(name(d, i));
      });
      panel.scrollTo({ top: bookmark.top, behavior: "instant" });
    };
    const schedule = () => {
      if (waiting && !frame) frame = requestAnimationFrame(restore);
    };
    const observer = new MutationObserver(schedule);
    if (waiting) observer.observe(article, { childList: true, subtree: true });
    schedule();
    panel.addEventListener("scroll", save, { passive: true });
    article.addEventListener("toggle", save, true);
    window.addEventListener("math-sky-leave", save);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      panel.removeEventListener("scroll", save);
      article.removeEventListener("toggle", save, true);
      window.removeEventListener("math-sky-leave", save);
    };
  }, [hash, kind, record]);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      for (const block of el.querySelectorAll<HTMLElement>(".katex-display")) {
        if (
          block.clientWidth > 0 &&
          block.scrollWidth > block.clientWidth + 1
        ) {
          block.tabIndex = 0;
          block.setAttribute("role", "group");
          block.setAttribute("aria-label", "可横向滚动的公式");
        } else {
          block.removeAttribute("tabindex");
          block.removeAttribute("role");
          block.removeAttribute("aria-label");
        }
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const size = new ResizeObserver(schedule);
    size.observe(el);
    const contents = new MutationObserver(schedule);
    contents.observe(el, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
    });
    document.fonts?.addEventListener("loadingdone", schedule);
    schedule();
    return () => {
      size.disconnect();
      contents.disconnect();
      cancelAnimationFrame(frame);
      document.fonts?.removeEventListener("loadingdone", schedule);
    };
  }, [key]);
  return (
    <article
      ref={root}
      className="tcs-article math-sky-article"
      lang="zh"
      onClick={(event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        const a =
          event.target instanceof Element
            ? event.target.closest<HTMLAnchorElement>(
                ".mathmap-lesson-prose a,.math-study a",
              )
            : null;
        if (!a || a.origin !== location.origin) return;
        if (
          a.pathname === location.pathname &&
          mathCosmos.nodes.has(a.hash.slice(1))
        ) {
          event.preventDefault();
          onSelect(a.hash.slice(1));
          return;
        }
        const id = a.pathname.match(
          /\/learning\/k12\/lesson\/([^/]+)\/?$/,
        )?.[1];
        if (id && skyStars.has(id)) {
          event.preventDefault();
          onSelect(id);
        }
      }}
    >
      {previous && (
        <button className="math-reading-return" onClick={() => history.back()}>
          ← 接着读{previous.mapLabel?.zh ?? previous.title.zh}
        </button>
      )}
      <ReadingValues.Provider value={record.values}>
        {children}
      </ReadingValues.Provider>
    </article>
  );
}
