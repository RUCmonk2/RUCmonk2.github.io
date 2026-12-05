"use client";

import type { TcsNode } from "@/data/tcs-map";

import { cosmosNodeById } from "./tcs-cosmos-stage";
import {
  atLeast,
  prerequisites,
  successors,
  useProgress,
} from "./tcs-progress";

/** "Before you start": the stars this one builds on, and where it leads next. */
export function TcsPrereqs({
  id,
  en,
  onJump,
}: {
  id: string;
  en: boolean;
  onJump: (node: TcsNode) => void;
}) {
  const progress = useProgress();
  const name = (s: string) =>
    cosmosNodeById.get(s)?.title[en ? "en" : "zh"] ?? s;
  const before = prerequisites[id] ?? [];
  const after = successors(id);
  const missing = before.filter((s) => !atLeast(progress.get(s), "basic"));
  if (!before.length && !after.length) return null;

  const chip = (s: string) => {
    const node = cosmosNodeById.get(s);
    return (
      <button
        key={s}
        type="button"
        data-mastery={progress.get(s) ?? "new"}
        onClick={() => node && onJump(node)}
      >
        {name(s)}
      </button>
    );
  };

  return (
    <aside
      className="tcs-prereqs"
      data-ready={missing.length === 0}
      aria-label={en ? "Before you start" : "开始之前"}
    >
      <div className="tcs-prereqs-chain">
        {before.length > 0 ? (
          <div>
            <small>{en ? "BUILDS ON" : "必要前置"}</small>
            {before.map(chip)}
          </div>
        ) : (
          <div>
            <small>{en ? "STARTING STAR" : "起点星"}</small>
            <span>{en ? "No prerequisites" : "无需前置，可以直接读"}</span>
          </div>
        )}
        <i aria-hidden="true">→</i>
        <div>
          <small>{en ? "THIS STAR" : "本篇"}</small>
          <b>{name(id)}</b>
        </div>
        {after.length > 0 && (
          <>
            <i aria-hidden="true">→</i>
            <div>
              <small>{en ? "LEADS TO" : "可继续进入"}</small>
              {after.map(chip)}
            </div>
          </>
        )}
      </div>
      {before.length > 0 && (
        <p>
          {missing.length === 0
            ? en
              ? "Every prerequisite is at basic or above. Go ahead."
              : "前置都已达到基础，可以放心往下读。"
            : en
              ? `This article assumes ${missing.map(name).join(", ")}. Not yet at basic. If unsure, start there.`
              : `这一篇要用到 ${missing.map(name).join("、")}，${missing.length > 1 ? "它们" : "它"}还没有达到基础。没把握的话，先去那里。`}
        </p>
      )}
    </aside>
  );
}
