"use client";

import { useEffect, useState } from "react";

type Localized = { zh: string; en: string };
export type StudyGuide = {
  /** draft: AI-written; validated: cross-checked by a second model; reviewed: checked by a person. */
  status: "draft" | "validated" | "reviewed";
  goals: Localized[];
  pitfalls: { wrong: Localized; fix: Localized }[];
};

// Loaded once, the first time any article asks; every later article reuses it.
let guides: Promise<Record<string, StudyGuide>> | null = null;
function useGuide(id: string) {
  const [guide, setGuide] = useState<StudyGuide | null>(null);
  useEffect(() => {
    let live = true;
    // A failed chunk load is forgotten, so the next article tries again.
    guides ??= import("@/data/tcs-study-guides.json")
      .then((module) => module.default as Record<string, StudyGuide>)
      .catch(() => {
        guides = null;
        return {};
      });
    guides.then((all) => live && setGuide(all[id] ?? null));
    return () => {
      live = false;
    };
  }, [id]);
  return guide;
}

function Status({ status, en }: { status: StudyGuide["status"]; en: boolean }) {
  const text = {
    draft: en ? "AI draft · not yet checked" : "AI 草稿 · 尚未核对",
    validated: en
      ? "AI draft · cross-checked by a second model · not yet reviewed by a person"
      : "AI 起草 · 另一模型交叉核对 · 尚未人工审阅",
    reviewed: en ? "Reviewed by a person" : "已人工审阅",
  }[status];
  return (
    <small className="tcs-guide-status" data-status={status}>
      {text}
    </small>
  );
}

/** What a reader should be able to do after this article. */
export function TcsGoals({ id, en }: { id: string; en: boolean }) {
  const guide = useGuide(id);
  if (!guide?.goals.length) return null;
  return (
    <section
      className="tcs-goals"
      aria-label={en ? "Learning goals" : "学习目标"}
    >
      <h3>{en ? "After this article you can…" : "读完这一篇，你应该能……"}</h3>
      <ul>
        {guide.goals.map((goal, i) => (
          <li key={i}>{en ? goal.en : goal.zh}</li>
        ))}
      </ul>
      <Status status={guide.status} en={en} />
    </section>
  );
}

/** Misconceptions, each hidden behind "would you think this too?" so it is a retrieval prompt. */
export function TcsPitfalls({ id, en }: { id: string; en: boolean }) {
  const guide = useGuide(id);
  if (!guide?.pitfalls.length) return null;
  return (
    <>
      <h2>{en ? "Common misconceptions" : "常见误区"}</h2>
      <p className="tcs-pitfalls-lede">
        {en
          ? "Each line below is a tempting but wrong belief. Decide why it fails before opening the correction."
          : "下面每一条都是诱人但错误的想法。先自己想清楚它错在哪，再展开看纠正。"}
      </p>
      <div className="tcs-pitfalls">
        {guide.pitfalls.map((pitfall, i) => (
          <details key={i}>
            <summary>
              <span>{en ? "Misconception" : "误区"}</span>
              {en ? pitfall.wrong.en : pitfall.wrong.zh}
            </summary>
            <p>
              <span>{en ? "Correction" : "纠正"}</span>
              {en ? pitfall.fix.en : pitfall.fix.zh}
            </p>
          </details>
        ))}
      </div>
      <Status status={guide.status} en={en} />
    </>
  );
}

type Citation = {
  /** Full reference in one line: authors. Title. Venue, year (or book, chapter). */
  text: string;
  /** What this source supports in the section. */
  note: Localized;
  doi?: string;
  url?: string;
  /** true only when the DOI's metadata or the publisher's table of contents was checked. */
  verified: boolean;
};
type Citations = Record<
  string,
  Partial<Record<"formal" | "proof", Citation[]>>
>;

let citations: Promise<Citations> | null = null;

/** Sources for the Formal and Proof beats, each marked checked or not. */
export function TcsCitations({
  id,
  beat,
  en,
}: {
  id: string;
  beat: "formal" | "proof";
  en: boolean;
}) {
  const [list, setList] = useState<Citation[]>([]);
  useEffect(() => {
    let live = true;
    citations ??= import("@/data/tcs-citations.json")
      .then((module) => module.default as Citations)
      .catch(() => {
        citations = null;
        return {};
      });
    citations.then((all) => live && setList(all[id]?.[beat] ?? []));
    return () => {
      live = false;
    };
  }, [id, beat]);
  if (!list.length) return null;
  return (
    <aside className="tcs-cites" aria-label={en ? "Sources" : "出处"}>
      <b>{en ? "Sources" : "出处"}</b>
      <ol>
        {list.map((cite) => {
          const href = cite.doi ? `https://doi.org/${cite.doi}` : cite.url;
          return (
            <li key={cite.text}>
              <span className="tcs-cite-ref">
                {href ? (
                  <a href={href} target="_blank" rel="noreferrer">
                    {cite.text}
                  </a>
                ) : (
                  cite.text
                )}
              </span>
              <span className="tcs-cite-note">
                {en ? cite.note.en : cite.note.zh}
              </span>
              <small data-verified={cite.verified}>
                {cite.verified
                  ? en
                    ? "Checked"
                    : "已核验"
                  : en
                    ? "Not yet checked"
                    : "待核验"}
              </small>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
