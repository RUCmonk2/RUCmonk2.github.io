"use client";

import { useState, useSyncExternalStore } from "react";

import { coreBodyById, coreNode, coreTours, skyIdOf } from "@/data/tcs-core";
import { corePath } from "@/data/tcs-core-path";
import type { TcsNode } from "@/data/tcs-map";

import { cosmosNodeById } from "./tcs-cosmos-stage";
import { atLeast, useProgress } from "./tcs-progress";

export const coreSkyNode = (cid: string): TcsNode =>
  cosmosNodeById.get(skyIdOf(cid)) ?? coreNode(coreBodyById.get(cid)!);

/** The bar that walks a learning route star by star, over the sky. */
export function TcsCorePath({
  en,
  onGo,
}: {
  en: boolean;
  onGo: (node: TcsNode) => void;
}) {
  const path = useSyncExternalStore(
    corePath.subscribe,
    corePath.get,
    () => null,
  );
  const progress = useProgress();
  const [menu, setMenu] = useState(false);
  const legend = (
    <ul className="tcs-core-legend" aria-label={en ? "Legend" : "图例"}>
      <li data-k="star">{en ? "Star" : "恒星"}</li>
      <li data-k="planet">{en ? "Planet" : "行星"}</li>
      <li data-k="tech">{en ? "Technique" : "技巧"}</li>
      <li data-k="open">{en ? "Open problem" : "开放问题"}</li>
      <li data-k="uses">{en ? "uses" : "用到"}</li>
      <li data-k="generalizes">{en ? "generalizes" : "推广"}</li>
    </ul>
  );
  if (!path)
    return (
      <>
        {legend}
        <div className="tcs-core-tours" data-open={menu}>
          {menu && (
            <ul>
              {coreTours.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(false);
                      const steps = t.stops.map(([id]) => id);
                      corePath.set({
                        target: steps[steps.length - 1],
                        steps,
                        index: 0,
                        tour: t.id,
                      });
                      onGo(coreSkyNode(steps[0]));
                    }}
                  >
                    <b>{t.zh}</b>
                    <span>
                      {t.sub} · {t.stops.length} 站
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className="tcs-core-tours-open"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            ✦ {en ? "Theme tours" : "主题巡游"}
          </button>
        </div>
      </>
    );
  const locale = en ? "en" : "zh";
  const tour = path.tour
    ? coreTours.find((t) => t.id === path.tour)
    : undefined;
  const go = (i: number) => {
    corePath.go(i);
    onGo(
      coreSkyNode(path.steps[Math.max(0, Math.min(path.steps.length - 1, i))]),
    );
  };
  const step = path.steps[path.index];
  const done = (cid: string) => atLeast(progress.get(skyIdOf(cid)), "basic");
  const left = path.steps.filter((cid) => !done(cid)).length;
  return (
    <nav
      className="tcs-core-path"
      aria-label={en ? "Learning route" : "学习路径"}
    >
      <p className="tcs-core-path-head">
        {tour ? (
          <span>
            ✦ <b>{tour.zh}</b>
          </span>
        ) : (
          <span>
            {en ? "Route to " : "通往 "}
            <b>{coreSkyNode(path.target).title[locale]}</b>
          </span>
        )}
        <button
          type="button"
          aria-label={en ? "End the route" : "结束路线"}
          onClick={() => corePath.set(null)}
        >
          ×
        </button>
      </p>
      <p className="tcs-core-path-now">
        <span>
          {en
            ? `Step ${path.index + 1} of ${path.steps.length}`
            : `第 ${path.index + 1} / ${path.steps.length} 步`}
        </span>
        <b>{coreSkyNode(step).title[locale]}</b>
      </p>
      {tour?.stops[path.index]?.[1] && (
        <p className="tcs-core-path-story">{tour.stops[path.index][1]}</p>
      )}
      <ol>
        {path.steps.map((cid, i) => (
          <li key={cid}>
            <button
              type="button"
              title={coreSkyNode(cid).title[locale]}
              aria-current={i === path.index ? "step" : undefined}
              data-done={done(cid) || undefined}
              data-star={coreBodyById.get(cid)!.tier === "S" || undefined}
              onClick={() => go(i)}
            />
          </li>
        ))}
      </ol>
      <p className="tcs-core-path-actions">
        <button
          type="button"
          disabled={path.index === 0}
          onClick={() => go(path.index - 1)}
        >
          {en ? "← Back" : tour ? "← 上一站" : "← 上一颗"}
        </button>
        <span>
          {tour
            ? en
              ? `${path.steps.length} stops`
              : `共 ${path.steps.length} 站`
            : en
              ? `${left} left to learn`
              : `还有 ${left} 颗没学会`}
        </span>
        <button
          type="button"
          disabled={path.index === path.steps.length - 1}
          onClick={() => go(path.index + 1)}
        >
          {en ? "Next →" : tour ? "下一站 →" : "下一颗 →"}
        </button>
      </p>
    </nav>
  );
}
