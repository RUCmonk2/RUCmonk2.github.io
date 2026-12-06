"use client";

import { useRef, useState } from "react";

import type { TcsNode } from "@/data/tcs-map";

import { useCoreTally } from "./tcs-core-trace";
import {
  atLeast,
  dueReviews,
  exportProgress,
  getLog,
  importProgress,
  type LogEvent,
  nextStop,
  studyPath,
  upcomingReviews,
  useProgress,
  useStudyRevision,
} from "./tcs-progress";

const day = 86_400_000;
const dayKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** Progress ring, the next stop, the whole route and a learning log, pinned to the sky's corner. */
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
  useStudyRevision();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"route" | "log">("route");
  const [notice, setNotice] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const count = (level: "read" | "basic" | "mastered") =>
    studyPath.filter((id) => atLeast(progress.get(id), level)).length;
  const [reached, basic, mastered] = [
    count("read"),
    count("basic"),
    count("mastered"),
  ];
  const core = useCoreTally();
  const due = dueReviews(progress);
  const next = nextStop(progress);
  const nextNode = next ? nodes.get(next) : undefined;
  const total = studyPath.length;
  const r = 15,
    c = 2 * Math.PI * r;
  const name = (id: string) => nodes.get(id)?.title[en ? "en" : "zh"] ?? id;
  const go = (id: string) => {
    const node = nodes.get(id);
    if (node) onSelect(node);
  };
  const arc = (n: number) => `${(c * n) / total} ${c}`;

  return (
    <div className="tcs-study-hud" data-chrome inert={reading} data-open={open}>
      <button
        type="button"
        className="tcs-study-ring"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        title={en ? "Study route and log" : "自学路线与日志"}
      >
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r={r} className="track" />
          <circle
            cx="20"
            cy="20"
            r={r}
            className="read"
            strokeDasharray={arc(reached)}
          />
          <circle
            cx="20"
            cy="20"
            r={r}
            className="basic"
            strokeDasharray={arc(basic)}
          />
          <circle
            cx="20"
            cy="20"
            r={r}
            className="done"
            strokeDasharray={arc(mastered)}
          />
        </svg>
        <span>
          <b>
            {mastered}
            <small>/{total}</small>
          </b>
          <em>{en ? "proficient" : "熟练"}</em>
        </span>
      </button>
      {core.read > 0 && (
        <p
          className="tcs-study-core"
          title={
            en
              ? "Core circle: seen · understood · can prove"
              : "核心星图：看过 · 理解 · 能证明"
          }
        >
          {en ? "Core" : "核心星图"} <b>{core.read}</b> · <b>{core.basic}</b> ·{" "}
          <b>{core.mastered}</b>
          <small> / {core.total}</small>
        </p>
      )}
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
          onClick={() => go(due[0])}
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
        <div className="tcs-study-panel">
          <div className="tcs-study-tabs" role="tablist">
            {(["route", "log"] as const).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
              >
                {key === "route"
                  ? en
                    ? "Route"
                    : "路线"
                  : en
                    ? "Log"
                    : "日志"}
              </button>
            ))}
          </div>
          {tab === "route" ? (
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
                  <button type="button" onClick={() => go(id)}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {name(id)}
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <StudyLog
              en={en}
              name={name}
              go={go}
              summary={[reached, basic, mastered, total]}
              upcoming={upcomingReviews(progress)}
            />
          )}
          <div className="tcs-study-backup">
            <button
              type="button"
              onClick={() => {
                const blob = new Blob([exportProgress()], {
                  type: "application/json",
                });
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                const d = new Date();
                const date = [d.getFullYear(), d.getMonth() + 1, d.getDate()]
                  .map((n) => String(n).padStart(2, "0"))
                  .join("-");
                link.download = `tcs-sky-progress-${date}.json`;
                // Safari needs the link in the document, and cancels the
                // download if the URL is revoked in the same task.
                document.body.append(link);
                link.click();
                link.remove();
                setTimeout(() => URL.revokeObjectURL(link.href), 1000);
                setNotice(en ? "Exported." : "已导出。");
              }}
            >
              {en ? "Export progress" : "导出进度"}
            </button>
            <button type="button" onClick={() => file.current?.click()}>
              {en ? "Import…" : "导入…"}
            </button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={async (e) => {
                const chosen = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                if (!chosen) return;
                if (
                  !window.confirm(
                    en
                      ? "Importing replaces the progress in this browser. Continue?"
                      : "导入会覆盖这个浏览器里的现有进度，继续吗？",
                  )
                )
                  return;
                const result = importProgress(await chosen.text());
                setNotice(
                  result.ok
                    ? en
                      ? "Imported."
                      : "已导入。"
                    : result.error === "newer"
                      ? en
                        ? "That file comes from a newer version of the site."
                        : "这个文件来自更新版本的网站，无法导入。"
                      : en
                        ? "Not a progress file from this site."
                        : "这不是本站导出的进度文件。",
                );
              }}
            />
            {notice && <small role="status">{notice}</small>}
          </div>
        </div>
      )}
    </div>
  );
}

function StudyLog({
  en,
  name,
  go,
  summary: [reached, basic, mastered, total],
  upcoming,
}: {
  en: boolean;
  name: (id: string) => string;
  go: (id: string) => void;
  summary: [number, number, number, number];
  upcoming: readonly (readonly [string, number])[];
}) {
  const log = getLog();
  const now = Date.now();
  // Activity per day for the last 12 weeks, ending with this week's column.
  const perDay = new Map<string, number>();
  for (const event of log)
    perDay.set(dayKey(event.t), (perDay.get(dayKey(event.t)) ?? 0) + 1);
  // Calendar days are built with the Date constructor, never by subtracting
  // 24 h, so a daylight-saving change cannot shift a square onto the wrong day.
  const today = new Date(now);
  const dayAt = (offset: number) =>
    new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + offset,
    ).getTime();
  const endOffset = 6 - today.getDay();
  const cells = Array.from({ length: 84 }, (_, i) => {
    const t = dayAt(endOffset - (83 - i));
    return { t, n: t > now ? -1 : (perDay.get(dayKey(t)) ?? 0) };
  });
  let streak = 0;
  while (perDay.has(dayKey(dayAt(-streak)))) streak++;
  const label = (event: LogEvent) => {
    const zh = {
      read: "读完",
      basic: "达到基础",
      mastered: "达到熟练",
      unmark: "取消等级",
      check: event.ok ? "自测做对" : "自测没想通",
      review: event.ok ? "复习通过" : "复习没过，退一级",
      credit: "从后续复习中顺带巩固",
    }[event.kind];
    const english = {
      read: "Read",
      basic: "Reached basic",
      mastered: "Reached proficient",
      unmark: "Level removed",
      check: event.ok ? "Solved a check" : "Missed a check",
      review: event.ok ? "Passed a review" : "Missed a review, dropped a level",
      credit: "Reinforced by a later review",
    }[event.kind];
    return en ? english : zh;
  };
  const when = (t: number) => {
    const days = Math.round((t - now) / day);
    if (days <= 0) return en ? "now" : "现在";
    return en ? `in ${days} d` : `${days} 天后`;
  };
  const recent = [...log].reverse().slice(0, 12);

  return (
    <div className="tcs-study-log">
      <p className="tcs-study-stats">
        <span>
          <b>{streak}</b>
          {en ? "day streak" : "天连续"}
        </span>
        <span>
          <b>{reached}</b>
          {en ? "read" : "读过"}
        </span>
        <span>
          <b>{basic}</b>
          {en ? "basic" : "基础"}
        </span>
        <span>
          <b>{mastered}</b>
          {en ? `/ ${total} proficient` : `/ ${total} 熟练`}
        </span>
      </p>
      <div
        className="tcs-study-heat"
        aria-label={en ? "Activity, last 12 weeks" : "近 12 周的学习记录"}
      >
        {cells.map(({ t, n }) => (
          <i
            key={t}
            data-level={n < 0 ? "future" : Math.min(4, Math.ceil(n / 3))}
            title={
              n >= 0 ? `${new Date(t).toLocaleDateString()} · ${n}` : undefined
            }
          />
        ))}
      </div>
      {upcoming.length > 0 && (
        <>
          <h4>{en ? "Upcoming reviews" : "接下来的复习"}</h4>
          <ul>
            {upcoming.slice(0, 5).map(([id, t]) => (
              <li key={id}>
                <button type="button" onClick={() => go(id)}>
                  <span>{when(t)}</span>
                  {name(id)}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <h4>{en ? "Recent" : "最近"}</h4>
      {recent.length === 0 ? (
        <p className="tcs-study-empty">
          {en
            ? "Nothing yet. Read an article to the end or solve a check."
            : "还没有记录。读完一篇或做一道自测就会出现在这里。"}
        </p>
      ) : (
        <ul>
          {recent.map((event, i) => (
            <li key={`${event.t}-${i}`}>
              <button type="button" onClick={() => go(event.id)}>
                <span>
                  {new Date(event.t).toLocaleDateString(en ? "en" : "zh", {
                    month: "numeric",
                    day: "numeric",
                  })}
                </span>
                {label(event)} · {name(event.id)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
