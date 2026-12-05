"use client";

import { useState } from "react";

import type { TcsNode } from "@/data/tcs-map";

import { dueReviews, nextStop, studyPath, useProgress } from "./tcs-progress";

/** Progress ring, the next stop and the whole route, pinned to the sky's corner. */
export function TcsStudyHud({
  en,
  reading,
  onSelect,
  nodes,
}: {
  nodes: ReadonlyMap<string, TcsNode>;
  en: boolean;
  reading: boolean;
  onSelect: (node: TcsNode) => void;
}) {
  const progress = useProgress();
  const [open, setOpen] = useState(false);
  const mastered = studyPath.filter((id) => progress.get(id) === "mastered");
  const read = studyPath.filter((id) => progress.get(id) === "read");
  const due = dueReviews(progress);
  const next = nextStop(progress);
  const nextNode = next ? nodes.get(next) : undefined;
  const total = studyPath.length;
  const r = 15,
    c = 2 * Math.PI * r;
  const name = (id: string) => nodes.get(id)?.title[en ? "en" : "zh"] ?? id;

  return (
    <div className="tcs-study-hud" data-chrome inert={reading} data-open={open}>
      <button
        type="button"
        className="tcs-study-ring"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        title={en ? "Study route" : "自学路线"}
      >
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r={r} className="track" />
          <circle
            cx="20"
            cy="20"
            r={r}
            className="read"
            strokeDasharray={`${(c * (mastered.length + read.length)) / total} ${c}`}
          />
          <circle
            cx="20"
            cy="20"
            r={r}
            className="done"
            strokeDasharray={`${(c * mastered.length) / total} ${c}`}
          />
        </svg>
        <span>
          <b>
            {mastered.length}
            <small>/{total}</small>
          </b>
          <em>{en ? "mastered" : "已掌握"}</em>
        </span>
      </button>
      {nextNode && (
        <button
          type="button"
          className="tcs-study-next"
          onClick={() => onSelect(nextNode)}
        >
          <small>
            {progress.size === 0
              ? en
                ? "START HERE"
                : "从这里开始"
              : en
                ? "NEXT STOP"
                : "下一站"}
          </small>
          {name(nextNode.id)} →
        </button>
      )}
      {due.length > 0 && (
        <button
          type="button"
          className="tcs-study-next tcs-study-review"
          onClick={() => {
            const node = nodes.get(due[0]);
            if (node) onSelect(node);
          }}
        >
          <small>
            {en
              ? `${due.length} DUE FOR REVIEW`
              : `${due.length} 颗到了复习时间`}
          </small>
          {name(due[0])} ↺
        </button>
      )}
      {open && (
        <ol
          className="tcs-study-route"
          aria-label={en ? "Study route" : "自学路线"}
        >
          {studyPath.map((id, i) => (
            <li
              key={id}
              data-mastery={progress.get(id) ?? "new"}
              data-due={due.includes(id) || undefined}
            >
              <button
                type="button"
                onClick={() => {
                  const node = nodes.get(id);
                  if (node) onSelect(node);
                }}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {name(id)}
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
