"use client";
import { MathProse } from "@/components/math-map/lesson-reader";
import checks from "@/data/k12/high-sky-checks.json";

export default function StarCheck({ id }: { id: string }) {
  const check = checks[id as keyof typeof checks];
  return (
    <section className="hs-check" aria-label="随星自测">
      <h3>试一道题</h3>
      <MathProse>{check.question}</MathProse>
      <details>
        <summary>提示</summary>
        <MathProse>{check.hint}</MathProse>
      </details>
      <details>
        <summary>核对解答</summary>
        <MathProse>{check.solution}</MathProse>
      </details>
    </section>
  );
}
