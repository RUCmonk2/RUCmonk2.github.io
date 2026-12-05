"use client";
import { useMemo } from "react";

import {
  LessonBody,
  type ReadingMode,
  ReadingModes,
  useMathLesson,
} from "@/components/math-map/lesson-reader";

import { useReadingValue } from "./reading-values";

export default function SkyLesson({ id }: { id: string }) {
  const [mode, setMode] = useReadingValue<ReadingMode>("lesson.mode", () => {
    try {
      return window.localStorage.getItem("mathmap-reading-mode") === "formal"
        ? "formal"
        : "beginner";
    } catch {
      return "beginner";
    }
  });
  function changeMode(next: ReadingMode) {
    setMode(next);
    try {
      window.localStorage.setItem("mathmap-reading-mode", next);
    } catch {
      /* The choice still applies to this lesson. */
    }
  }
  const lesson = useMathLesson(id, "zh", "k12-lessons");
  const body = useMemo(() => {
    const source = lesson.lesson;
    if (!source) return null;
    const authored = (s: string) =>
      s.replace(
        /<!-- lesson-resources -->[\s\S]*?<!-- \/lesson-resources -->/g,
        "",
      );
    return {
      ...source,
      beginner: authored(source.beginner),
      formal: authored(source.formal),
    };
  }, [lesson.lesson]);
  return (
    <div className="hs-inline-lesson">
      <ReadingModes
        label="讲义阅读深度"
        mode={mode}
        onChange={changeMode}
        en={false}
      />
      <LessonBody
        key={id + mode}
        mode={mode}
        en={false}
        {...lesson}
        lesson={body}
      />
    </div>
  );
}
