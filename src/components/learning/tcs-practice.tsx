"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

import type { TcsNode } from "@/data/tcs-map";
import rawChecks from "@/data/tcs-self-checks.json";

import { cosmosNodeById } from "./tcs-cosmos-stage";
import {
  atLeast,
  clearChecks,
  dueReviews,
  getChecks,
  markRead,
  nextStop,
  review,
  setCheck,
  setMastery,
  studyPath,
  useProgress,
  useStudyRevision,
} from "./tcs-progress";

type Localized = { zh: string; en: string };
type Check = {
  id: string;
  level?: number;
  question: string;
  solution: string;
  rubric?: Localized[];
};
const checks = (rawChecks as Check[]).map((check, index) => ({
  ...check,
  index,
}));
const levels = {
  1: ["概念", "Concept"],
  2: ["动手算", "Compute"],
  3: ["追问证明", "Probe the proof"],
} as const;
// Unlevelled checks count as concept questions.
const levelOf = (check: Check) => check.level ?? 1;

/** Self-checks, levels and the next stop on the study path, at an article's end. */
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
    .sort((a, b) => levelOf(a) - levelOf(b));
  const progress = useProgress();
  useStudyRevision();
  const mastery = progress.get(id);
  const results = getChecks();
  const due = dueReviews(progress).includes(id);
  // While reviewing, the old answers are cleared and judged afresh.
  const [reviewing, setReviewing] = useState(false);
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [ticks, setTicks] = useState<Record<number, boolean[]>>({});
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

  const okAt = (index: number) => getChecks()[index]?.ok;
  const solved = items.filter((item) => results[item.index]?.ok).length;
  const step = studyPath.indexOf(id as never);
  const next = nextStop(progress, id);
  const nextNode = next ? cosmosNodeById.get(next) : undefined;
  const done = studyPath.filter((s) => progress.get(s) === "mastered").length;
  const basicItems = items.filter((item) => levelOf(item) <= 2);
  // A review covers what the star's level was earned with: basic stars redo the
  // concept and compute checks, proficient ones every check.
  const reviewItems = mastery === "mastered" ? items : basicItems;

  function mark(index: number, value: boolean) {
    setCheck(id, index, value);
    if (reviewing && reviewItems.some((item) => item.index === index)) {
      // A review passes when its checks are solved again, and fails at the first miss.
      if (!value) {
        review(id, false);
        setReviewing(false);
        return;
      }
      if (!reviewItems.every((item) => okAt(item.index))) return;
      review(id, true);
      setReviewing(false);
      // Solving the proof probes too during a review earns proficient back.
      if (items.every((item) => okAt(item.index))) setMastery(id, "mastered");
      return;
    }
    const level = progress.get(id);
    if (items.every((item) => okAt(item.index))) {
      if (level !== "mastered") setMastery(id, "mastered");
    } else if (
      basicItems.length > 0 &&
      basicItems.every((item) => okAt(item.index)) &&
      !atLeast(level, "basic")
    )
      setMastery(id, "basic");
  }

  const levelText = {
    mastered: en ? "Proficient" : "熟练",
    basic: en ? "Basic" : "基础",
    read: en ? "Read" : "读过",
  };

  return (
    <div className="tcs-practice">
      <h2>{en ? "Check yourself" : "合上文章，自己做一遍"}</h2>
      {due && !reviewing && (
        <div className="tcs-practice-due">
          <p>
            {en
              ? "Review time. Redo the checks from memory: solve them all and the next review moves further out; miss one and this star drops a level."
              : "到复习时间了。凭记忆把下面几题重做一遍：全部做对，下次复习会隔得更久；有一题没想通，这颗星会退一级。"}
          </p>
          <button
            type="button"
            onClick={() => {
              clearChecks(reviewItems.map((item) => item.index));
              setOpen({});
              setTicks({});
              setDrafts({});
              setReviewing(true);
            }}
          >
            {en ? "Start the review" : "开始复习"}
          </button>
        </div>
      )}
      {items.length > 0 ? (
        <ol className="tcs-practice-list">
          {items.map((item) => {
            const i = item.index;
            const level = levelOf(item);
            const result = results[i]?.ok;
            const needsDraft = level === 2 && result === undefined;
            const draft = drafts[i] ?? "";
            const rubric = item.rubric ?? [];
            const ticked = ticks[i] ?? [];
            const allTicked =
              rubric.length === 0 || rubric.every((_, r) => ticked[r]);
            return (
              <li key={i} data-state={String(result)}>
                <div className="tcs-practice-q">
                  {item.level && (
                    <span className="tcs-practice-level" data-level={level}>
                      {levels[level as 1 | 2 | 3][k]}
                    </span>
                  )}
                  <p lang="zh">{item.question}</p>
                </div>
                {needsDraft && (
                  <textarea
                    className="tcs-practice-draft"
                    rows={2}
                    value={draft}
                    placeholder={
                      en
                        ? "Write your answer first — then compare."
                        : "先写下你的答案（几个数或一两句话），再核对。"
                    }
                    onChange={(e) => {
                      const text = e.currentTarget.value;
                      setDrafts((d) => ({ ...d, [i]: text }));
                    }}
                  />
                )}
                <details
                  open={open[i] ?? false}
                  onToggle={(event) => {
                    const now = event.currentTarget.open;
                    setOpen((o) => ({ ...o, [i]: now }));
                  }}
                >
                  <summary
                    aria-disabled={needsDraft && !draft.trim()}
                    onClick={(e) => {
                      if (needsDraft && !draft.trim()) e.preventDefault();
                    }}
                  >
                    {needsDraft && !draft.trim()
                      ? en
                        ? "Write an answer above to unlock the solution · 中文"
                        : "写下答案后才能核对"
                      : en
                        ? "Show the reasoning · 中文"
                        : "想好了，核对推理"}
                  </summary>
                  <p lang="zh">{item.solution}</p>
                  {rubric.length > 0 && (
                    <fieldset className="tcs-practice-rubric">
                      <legend>
                        {en
                          ? "Grade yourself: tick what your answer contains"
                          : "对照要点给自己评分：你的回答包含了哪些？"}
                      </legend>
                      {rubric.map((point, r) => (
                        <label key={r}>
                          <input
                            type="checkbox"
                            checked={!!ticked[r]}
                            onChange={(e) => {
                              const on = e.currentTarget.checked;
                              setTicks((t) => {
                                const row = [...(t[i] ?? [])];
                                row[r] = on;
                                return { ...t, [i]: row };
                              });
                            }}
                          />
                          {en ? point.en : point.zh}
                        </label>
                      ))}
                    </fieldset>
                  )}
                  <div className="tcs-practice-verdict">
                    <button
                      type="button"
                      aria-pressed={result === true}
                      disabled={!allTicked && result !== true}
                      title={
                        allTicked
                          ? undefined
                          : en
                            ? "Tick every point first"
                            : "先勾满所有要点"
                      }
                      onClick={() => mark(i, true)}
                    >
                      {en ? "✓ I had it" : "✓ 我做对了"}
                    </button>
                    <button
                      type="button"
                      aria-pressed={result === false}
                      onClick={() => mark(i, false)}
                    >
                      {en ? "Not yet" : "还没想通"}
                    </button>
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      ) : (
        <p>
          {en
            ? "No exercises for this star yet. Try restating the main theorem and its proof idea in three sentences."
            : "这颗星还没有配练习。试着用三句话复述主定理和证明思路。"}
        </p>
      )}
      {items.some((item) => results[item.index]?.ok === false) && (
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
            {mastery && ` · ${levelText[mastery]}`}
          </small>
          <b>
            {mastery === "mastered"
              ? en
                ? "Proficient — the star now wears a gold orbit"
                : "熟练：星空里这颗星戴上了金色轨道"
              : mastery === "basic"
                ? en
                  ? `Basic — solve the proof probes for proficient (${solved} / ${items.length})`
                  : `基础：做对追问证明就到熟练（${solved} / ${items.length}）`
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
              ? `${done} of ${studyPath.length} stars proficient`
              : `全图熟练 ${done} / ${studyPath.length} 颗`}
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
                : "取消熟练"
              : en
                ? "Mark as proficient"
                : "直接标为熟练"}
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
