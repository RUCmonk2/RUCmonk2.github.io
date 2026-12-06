"use client";

import { useEffect, useState } from "react";

import { coreBodies, skyIdOf } from "@/data/tcs-core";

import { atLeast, type Mastery, setMastery, useProgress } from "./tcs-progress";

const notesKey = "tcs-core-notes-v1";
function readNotes(): Record<string, string> {
  try {
    const v = JSON.parse(localStorage.getItem(notesKey) || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function writeNote(id: string, text: string) {
  const all = readNotes();
  if (text.trim()) all[id] = text;
  else delete all[id];
  try {
    localStorage.setItem(notesKey, JSON.stringify(all));
  } catch {
    // Private mode or a full quota: the note lives for this visit only.
  }
}

const levels: {
  value: Mastery;
  zh: string;
  en: string;
  hint: [string, string];
}[] = [
  { value: "read", zh: "看过", en: "Seen", hint: ["读过一遍", "Read it once"] },
  {
    value: "basic",
    zh: "理解",
    en: "Understood",
    hint: ["能用自己的话讲清楚", "Can explain it in my own words"],
  },
  {
    value: "mastered",
    zh: "能证明",
    en: "Can prove",
    hint: ["能独立写出证明或实现", "Can write the proof or code alone"],
  },
];

/** The learner's trace on one body: a level that brightens its star, and a private note. */
export function TcsCoreTrace({ skyId, en }: { skyId: string; en: boolean }) {
  const progress = useProgress();
  const level = progress.get(skyId);
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const text = readNotes()[skyId] ?? "";
    setNote(text);
    setOpen(!!text);
  }, [skyId]);
  return (
    <div className="tcs-core-trace">
      <div
        className="tcs-core-levels"
        role="group"
        aria-label={en ? "How well I know it" : "我掌握到哪一步"}
      >
        {levels.map((l) => (
          <button
            key={l.value}
            type="button"
            title={l.hint[en ? 1 : 0]}
            aria-pressed={level === l.value}
            data-reached={atLeast(level, l.value) || undefined}
            onClick={() =>
              setMastery(skyId, level === l.value ? null : l.value)
            }
          >
            {en ? l.en : l.zh}
          </button>
        ))}
        <button
          type="button"
          className="tcs-core-note-toggle"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {note ? (en ? "My note ✎" : "我的笔记 ✎") : en ? "+ Note" : "+ 笔记"}
        </button>
      </div>
      {open && (
        <textarea
          className="tcs-core-note"
          value={note}
          rows={3}
          placeholder={
            en
              ? "In my own words… (kept in this browser only)"
              : "用自己的话写下来……（只保存在这个浏览器里）"
          }
          onChange={(e) => {
            setNote(e.target.value);
            writeNote(skyId, e.target.value);
          }}
        />
      )}
    </div>
  );
}

const coreSkyIds = [...new Set(coreBodies.map((b) => skyIdOf(b.id)))];
/** How much of the core circle the learner has touched. */
export function useCoreTally() {
  const progress = useProgress();
  const count = (l: Mastery) =>
    coreSkyIds.filter((id) => atLeast(progress.get(id), l)).length;
  return {
    total: coreSkyIds.length,
    read: count("read"),
    basic: count("basic"),
    mastered: count("mastered"),
  };
}
