"use client";

import {
  type CSSProperties,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { coreBodies } from "@/data/tcs-core";
import type { TcsNode } from "@/data/tcs-map";
import { births } from "@/data/tcs-timeline";

import { useProgress } from "./tcs-progress";
import { setRiverYear } from "./tcs-river";

type RiverEvent = {
  id: string;
  year: number;
  label: string;
  zh: string;
  en: string;
};

// The early decades hold few stars, so 1900–1960 gets a fifth of the track.
const split = 0.22;
/** Dated, non-aliased bodies of the core circle; aliased ones are already in `births`. */
const coreDated = coreBodies.filter((b) => b.year && !b.alias && !b.open);
const first = 1900,
  middle = 1960,
  last = 2025;
const toYear = (u: number) =>
  u < split
    ? first + (u / split) * (middle - first)
    : middle + ((u - split) / (1 - split)) * (last - middle);
const toU = (year: number) =>
  year <= first
    ? 0
    : year < middle
      ? ((year - first) / (middle - first)) * split
      : Math.min(1, split + ((year - middle) / (last - middle)) * (1 - split));
const seconds = 45;
const ticks = [1900, 1940, 1960, 1980, 2000, 2025];

/** Scrub or play through the years; the sky lights each star as its question is born. */
export function TcsTimeRiver({
  en,
  reading,
  nodes,
  onSelect,
  onClose,
}: {
  en: boolean;
  reading: boolean;
  nodes: ReadonlyMap<string, TcsNode>;
  onSelect: (node: TcsNode) => void;
  onClose: () => void;
}) {
  const progress = useProgress();
  const [u, setU] = useState(0);
  const [playing, setPlaying] = useState(
    () =>
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [events, setEvents] = useState<RiverEvent[]>([]);
  const year = Math.floor(toYear(u));
  const latest = useRef(u);
  latest.current = u;

  useEffect(() => {
    let live = true;
    import("@/data/tcs-timeline-events.json").then((module) => {
      if (live) setEvents(module.default as RiverEvent[]);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => setRiverYear(year), [year]);
  useEffect(() => () => setRiverYear(null), []);

  useEffect(() => {
    if (!playing || reading) return;
    let frame = 0,
      before = performance.now();
    const step = (now: number) => {
      const next = Math.min(
        1,
        latest.current + (now - before) / 1000 / seconds,
      );
      before = now;
      setU(next);
      if (next >= 1) setPlaying(false);
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing, reading]);

  // The three newest events up to this year, newest first.
  const recent = useMemo(() => {
    const shown = events.filter((event) => event.year <= year);
    return shown.slice(-3).reverse();
  }, [events, year]);
  const born = Object.values(births).filter((b) => b <= year).length;
  const total = Object.keys(births).length;
  const coreBorn = coreDated.filter((b) => b.year! <= year).length;
  const name = (id: string) => nodes.get(id)?.title[en ? "en" : "zh"] ?? id;

  return (
    <div
      className="tcs-river"
      data-chrome
      inert={reading}
      role="group"
      aria-label={en ? "River of time" : "时间之河"}
    >
      <div className="tcs-river-head">
        <b aria-live="polite">{year}</b>
        <small>
          {en
            ? `${born} of ${total} stars born · core ${coreBorn} of ${coreDated.length}`
            : `已诞生 ${born} / ${total} 颗星 · 核心 ${coreBorn} / ${coreDated.length}`}
        </small>
        <button
          type="button"
          onClick={() => {
            if (u >= 1) setU(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? (en ? "❚❚ Pause" : "❚❚ 暂停") : en ? "▶ Play" : "▶ 播放"}
        </button>
        <button
          type="button"
          className="tcs-river-close"
          onClick={onClose}
          aria-label={en ? "Close the river of time" : "关闭时间之河"}
        >
          ✕
        </button>
      </div>
      <div className="tcs-river-track">
        {Object.entries(births).map(([id, b]) => (
          <i
            key={id}
            data-born={b <= year}
            data-mastery={progress.get(id)}
            style={{ "--u": toU(b) } as CSSProperties}
            title={`${b} · ${name(id)}`}
          />
        ))}
        {coreDated
          .filter((b) => b.tier === "S" && b.year! >= first)
          .map((b) => (
            <i
              key={b.id}
              data-core
              data-born={b.year! <= year}
              style={{ "--u": toU(b.year!) } as CSSProperties}
              title={`${b.year} · ${b.zh}`}
            />
          ))}
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(u * 1000)}
          aria-label={en ? "Year" : "年份"}
          aria-valuetext={String(year)}
          onChange={(event) => {
            setPlaying(false);
            setU(Number(event.currentTarget.value) / 1000);
          }}
        />
        <div className="tcs-river-ticks" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} style={{ "--u": toU(t) } as CSSProperties}>
              {t}
            </span>
          ))}
        </div>
      </div>
      <ol className="tcs-river-events">
        {recent.map((event) => {
          const node = nodes.get(event.id);
          return (
            <li key={`${event.id}-${event.label}-${event.zh.slice(0, 8)}`}>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  if (node) onSelect(node);
                }}
              >
                <span>{event.label}</span>
                <em>{name(event.id)}</em>
                {en ? event.en : event.zh}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
