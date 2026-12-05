"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

import type { TcsNode } from "@/data/tcs-map";
import rawChecks from "@/data/tcs-self-checks.json";

import { cosmosNodeById } from "./tcs-cosmos-stage";
import {
  dueReviews,
  markRead,
  nextStop,
  setMastery,
  studyPath,
  useProgress,
} from "./tcs-progress";

type Check = { id: string; level?: number; question: string; solution: string };
const checks = rawChecks as Check[];
const levels = {
  1: ["概念", "Concept"],
  2: ["动手算", "Compute"],
  3: ["追问证明", "Probe the proof"],
} as const;

/** Self-checks, a mastery switch and the next stop on the study path, at an article's end. */
export function TcsPractice({
  id,
  en,
  onJump,
}: {
  id: string;
  en: boolean;
  onJump: (node: TcsNode) => void;
}) {
  const k = en ? 1 : 0;
  const items = checks
    .filter((row) => row.id === id)
    .sort((a, b) => (a.level ?? 0) - (b.level ?? 0));
  const progress = useProgress();
  const mastery = progress.get(id);
  // Per question: undefined = not tried, true = got it, false = not yet.
  const [marks, setMarks] = useState<(boolean | undefined)[]>([]);
  // The latest marks, so several quick clicks before a re-render all count.
  const latest = useRef(marks);
  const [open, setOpen] = useState<boolean[]>([]);
  const sentinel = useRef<HTMLDivElement>(null);

  // Reaching the end of the article counts as having read it.
  useEffect(() => {
    const element = sentinel.current;
    if (!element) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        markRead(id);
        observer.disconnect();
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [id]);

  const solved = marks.filter(Boolean).length;

  const step = studyPath.indexOf(id as never);
  const next = nextStop(progress, id);
  const nextNode = next ? cosmosNodeById.get(next) : undefined;
  const done = studyPath.filter((s) => progress.get(s) === "mastered").length;

  function mark(index: number, value: boolean) {
    const before = latest.current;
    const after = [...before];
    after[index] = value;
    latest.current = after;
    setMarks(after);
    // Solving every check promotes the star once; unmarking afterwards is respected.
    const wasAll = items.every((_, i) => before[i]);
    if (value && !wasAll && items.every((_, i) => after[i]))
      setMastery(id, "mastered");
  }

  return (
    <div className="tcs-practice">
      <h2>{en ? "Check yourself" : "合上文章，自己做一遍"}</h2>
      {dueReviews(progress).includes(id) && (
        <p className="tcs-practice-due">
          {en
            ? "Review time. Redo the checks from memory; solving them all again pushes the next review further out."
            : "到复习时间了。凭记忆把下面几题再做一遍，全部做对后，下次复习会隔得更久。"}
        </p>
      )}
      {items.length > 0 ? (
        <ol className="tcs-practice-list">
          {items.map((item, i) => (
            <li key={i} data-state={String(marks[i])}>
              <div className="tcs-practice-q">
                {item.level && (
                  <span className="tcs-practice-level" data-level={item.level}>
                    {levels[item.level as 1 | 2 | 3][k]}
                  </span>
                )}
                <p lang="zh">{item.question}</p>
              </div>
              <details
                open={open[i] ?? false}
                onToggle={(event) => {
                  const now = event.currentTarget.open;
                  setOpen((before) => {
                    const after = [...before];
                    after[i] = now;
                    return after;
                  });
                }}
              >
                <summary>
                  {en ? "Show the reasoning · 中文" : "想好了，核对推理"}
                </summary>
                <p lang="zh">{item.solution}</p>
                <div className="tcs-practice-verdict">
                  <button
                    type="button"
                    aria-pressed={marks[i] === true}
                    onClick={() => mark(i, true)}
                  >
                    {en ? "✓ I had it" : "✓ 我做对了"}
                  </button>
                  <button
                    type="button"
                    aria-pressed={marks[i] === false}
                    onClick={() => mark(i, false)}
                  >
                    {en ? "Not yet" : "还没想通"}
                  </button>
                </div>
              </details>
            </li>
          ))}
        </ol>
      ) : (
        <p>
          {en
            ? "No exercises for this star yet. Try restating the main theorem and its proof idea in three sentences."
            : "这颗星还没有配练习。试着用三句话复述主定理和证明思路。"}
        </p>
      )}
      {marks.some((m) => m === false) && (
        <p className="tcs-practice-tip">
          {en
            ? "Stuck? Re-read the Formal and Proof sections, then try again tomorrow — spaced retrieval beats re-reading."
            : "卡住了就回到“形式化”和“证明”两节，隔一天再做一遍，比反复重读更有效。"}
        </p>
      )}
      <div className="tcs-practice-status" ref={sentinel}>
        <div>
          <small>
            {en ? "STUDY PATH" : "自学路线"}
            {step >= 0 && ` · ${step + 1} / ${studyPath.length}`}
          </small>
          <b>
            {mastery === "mastered"
              ? en
                ? "Mastered — the star now wears a gold orbit"
                : "已掌握：星空里这颗星会戴上金色轨道"
              : en
                ? `${solved} / ${items.length} checks solved`
                : `自测完成 ${solved} / ${items.length}`}
          </b>
          <i
            className="tcs-practice-bar"
            style={
              { "--p": `${(done / studyPath.length) * 100}%` } as CSSProperties
            }
          />
          <small>
            {en
              ? `${done} of ${studyPath.length} stars mastered`
              : `全图已掌握 ${done} / ${studyPath.length} 颗`}
          </small>
        </div>
        <div className="tcs-practice-actions">
          <button
            type="button"
            aria-pressed={mastery === "mastered"}
            onClick={() =>
              setMastery(id, mastery === "mastered" ? "read" : "mastered")
            }
          >
            {mastery === "mastered"
              ? en
                ? "Unmark"
                : "取消掌握"
              : en
                ? "Mark as mastered"
                : "标为已掌握"}
          </button>
          {nextNode && (
            <button
              type="button"
              className="tcs-practice-next"
              onClick={() => onJump(nextNode)}
            >
              {en ? "Next stop" : "下一站"} · {nextNode.title[en ? "en" : "zh"]}{" "}
              →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
