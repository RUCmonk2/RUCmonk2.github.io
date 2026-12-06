"use client";

import { type RefObject, useEffect, useState } from "react";

import { coreBodies, skyIdOf } from "@/data/tcs-core";
import { tcsNodes } from "@/data/tcs-map";

/** Event the sky listens to: the sky ids the section being read talks about. */
export const readingStarsEvent = "tcs-reading-stars";

export type BeatState = "todo" | "current" | "done";

// Every name a star goes by, longest first so "Log-rank 猜想" wins over a shorter name inside it.
type Name = { id: string; text: string };
let names: { zh: Name[]; en: Name[] } | null = null;
function starNames() {
  if (names) return names;
  const zh: Name[] = [],
    en: Name[] = [];
  const add = (id: string, z?: string, e?: string) => {
    // Short names ("秩", "graph") match far too much prose to mean anything.
    if (z && [...z].length >= 3) zh.push({ id, text: z });
    if (e && e.length >= 6) en.push({ id, text: e.toLowerCase() });
  };
  for (const node of tcsNodes) {
    add(node.id, node.title.zh, node.title.en);
    add(node.id, node.mapLabel?.zh, node.mapLabel?.en);
  }
  for (const body of coreBodies) add(skyIdOf(body.id), body.zh, body.en);
  const order = (a: Name, b: Name) => b.text.length - a.text.length;
  names = { zh: zh.sort(order), en: en.sort(order) };
  return names;
}

/** Stars named in a block of text, in order of first mention, at most `limit`. */
function starsIn(text: string, en: boolean, self: string, limit = 8) {
  let haystack = en ? text.toLowerCase() : text;
  const found: { id: string; at: number }[] = [];
  for (const { id, text: name } of starNames()[en ? "en" : "zh"]) {
    if (id === self || found.some((f) => f.id === id)) continue;
    const at = haystack.indexOf(name);
    if (at < 0) continue;
    found.push({ id, at });
    // Blank the match out so a shorter name inside it does not count again.
    haystack =
      haystack.slice(0, at) +
      " ".repeat(name.length) +
      haystack.slice(at + name.length);
  }
  return found
    .sort((a, b) => a.at - b.at)
    .slice(0, limit)
    .map((f) => f.id);
}

/**
 * Reading motion for a long-form article:
 *  - formula boxes and figures fade in as they enter view, gold section numbers draw in;
 *  - the section being read is tracked, so the table of contents can show progress;
 *  - the stars that section names are sent to the sky, which lights them.
 */
export function useReadingMotion(
  root: RefObject<HTMLElement | null>,
  id: string,
  en: boolean,
  ready: boolean,
) {
  const [states, setStates] = useState<Record<string, BeatState>>({});

  useEffect(() => {
    const article = root.current;
    if (!ready || !article) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Measured on scroll rather than with an IntersectionObserver: a fast fling
    // jumps straight over a box, and it must still be shown once it is above.
    let waiting: HTMLElement[] = [];
    if (!reduce) {
      waiting = Array.from(
        article.querySelectorAll<HTMLElement>(
          ".tcs-beat, .tcs-box, .tcs-figure, .tcs-lesson-figure, .galois-formula, .katex-display",
        ),
      ).filter(
        // A formula inside a box or figure arrives with it.
        (el) =>
          !el.parentElement?.closest(
            ".tcs-box, .tcs-figure, .tcs-lesson-figure, .galois-formula",
          ),
      );
      for (const el of waiting) el.dataset.reveal = "wait";
    }

    const sections = Array.from(
      article.querySelectorAll<HTMLElement>("section[data-beat]"),
    );
    const named = new Map(
      sections.map((s) => [
        s.dataset.beat!,
        starsIn(s.textContent ?? "", en, id),
      ]),
    );
    const panel = article.closest<HTMLElement>(".tcs-cosmos-reader");
    const scroller: HTMLElement | Window = panel ?? window;
    let current = "";
    let frame = 0;
    const measure = () => {
      frame = 0;
      const view = panel?.getBoundingClientRect() ?? {
        top: 0,
        height: window.innerHeight,
      };
      const bottom = view.top + view.height * 0.92;
      if (waiting.length)
        waiting = waiting.filter((el) => {
          if (el.getBoundingClientRect().top > bottom) return true;
          el.dataset.reveal = "in";
          return false;
        });
      // The section crossing 40% of the view is the one being read.
      const line = view.top + view.height * 0.4;
      let index = -1;
      sections.forEach((s, i) => {
        if (s.getBoundingClientRect().top <= line) index = i;
      });
      // At the very bottom, the last section counts as read too.
      const end =
        panel && panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 4;
      const next: Record<string, BeatState> = {};
      sections.forEach((s, i) => {
        next[s.dataset.beat!] =
          i < index || (end && i === index)
            ? "done"
            : i === index
              ? "current"
              : "todo";
      });
      setStates((prev) =>
        Object.keys(next).every((k) => prev[k] === next[k]) ? prev : next,
      );
      const key = index >= 0 && !end ? sections[index].dataset.beat! : "";
      if (key !== current) {
        current = key;
        window.dispatchEvent(
          new CustomEvent(readingStarsEvent, {
            detail: key ? (named.get(key) ?? []) : [],
          }),
        );
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.dispatchEvent(new CustomEvent(readingStarsEvent, { detail: [] }));
    };
  }, [root, id, en, ready]);

  return states;
}
