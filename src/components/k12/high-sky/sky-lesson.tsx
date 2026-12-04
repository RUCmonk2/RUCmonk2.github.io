"use client";
import { useEffect, useState } from "react";

import {
  LessonBody,
  type ReadingMode,
  ReadingModes,
  useMathLesson,
} from "@/components/math-map/lesson-reader";

export default function SkyLesson({ id }: { id: string }) {
  const [mode, setMode] = useState<ReadingMode>("beginner");
  useEffect(() => {
    try {
      if (window.localStorage.getItem("mathmap-reading-mode") === "formal")
        setMode("formal");
    } catch {
      /* Reading is available without storage. */
    }
  }, []);
  function changeMode(next: ReadingMode) {
    setMode(next);
    try {
      window.localStorage.setItem("mathmap-reading-mode", next);
    } catch {
      /* The choice still applies to this lesson. */
    }
  }
  const lesson = useMathLesson(id, "zh", "k12-lessons");
  return (
    <div className="hs-inline-lesson">
      <ReadingModes
        label="讲义阅读深度"
        mode={mode}
        onChange={changeMode}
        en={false}
      />
      <LessonBody key={id + mode} mode={mode} en={false} {...lesson} />
    </div>
  );
}
