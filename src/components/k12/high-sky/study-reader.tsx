"use client";
import "./observation.css";

import { useEffect, useState } from "react";

import { MathProse } from "@/components/math-map/lesson-reader";
import type { MathStudyNote } from "@/lib/math-study-note";

import { experimentFor } from "./experiments";
type ReadingPacket = Pick<MathStudyNote, "body"> & Partial<MathStudyNote>;
const cache = new Map<string, ReadingPacket>();
export default function StudyReader({
  id,
  experiment,
}: {
  id: string;
  experiment?: string;
}) {
  const [note, setNote] = useState(() => cache.get(id));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const known = cache.get(id);
    if (known) {
      setNote(known);
      return;
    }
    const abort = new AbortController();
    fetch("/assets/k12-lessons/sky/" + id + ".json", {
      signal: abort.signal,
    })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<ReadingPacket>;
      })
      .then((value) => {
        if (!abort.signal.aborted) {
          cache.set(id, value);
          setNote(value);
        }
      })
      .catch(() => {
        if (!abort.signal.aborted) setFailed(true);
      });
    return () => abort.abort();
  }, [id, attempt]);
  if (!note)
    return (
      <p role="status">
        {failed ? (
          <button
            onClick={() => {
              setFailed(false);
              setAttempt((i) => i + 1);
            }}
          >
            重新载入讲解
          </button>
        ) : (
          "正在载入讲解…"
        )}
      </p>
    );
  const Experiment = experiment ? experimentFor(experiment) : undefined;
  return (
    <div className="math-study">
      {note.level && (
        <p className="math-study-level">学习范围 · {note.level}</p>
      )}
      {note.lead && <MathProse>{note.lead}</MathProse>}
      {Experiment && <Experiment />}
      <MathProse>{note.body}</MathProse>
      {note.transfer && <MathProse>{note.transfer}</MathProse>}
      {note.solution && (
        <details>
          <summary>核对变式解答</summary>
          <MathProse>{note.solution}</MathProse>
        </details>
      )}
      {note.extension && (
        <details>
          <summary>{note.extensionTitle}</summary>
          <MathProse>{note.extension}</MathProse>
        </details>
      )}
    </div>
  );
}
