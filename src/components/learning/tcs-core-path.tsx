"use client";

import { useSyncExternalStore } from "react";

import { coreBodyById, coreNode, skyIdOf } from "@/data/tcs-core";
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
  if (!path) return null;
  const locale = en ? "en" : "zh";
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
        <span>
          {en ? "Route to " : "通往 "}
          <b>{coreSkyNode(path.target).title[locale]}</b>
        </span>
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
          {en ? "← Back" : "← 上一颗"}
        </button>
        <span>{en ? `${left} left to learn` : `还有 ${left} 颗没学会`}</span>
        <button
          type="button"
          disabled={path.index === path.steps.length - 1}
          onClick={() => go(path.index + 1)}
        >
          {en ? "Next →" : "下一颗 →"}
        </button>
      </p>
    </nav>
  );
}
