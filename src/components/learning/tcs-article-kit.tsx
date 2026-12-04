"use client";

import type { ReactNode } from "react";

export { MathFormula } from "@/components/math-lab/galois-shared";

// Shared building blocks for long-form TCS articles. Each article in ./articles/ uses only these.

export type Article = {
  kicker: [string, string];
  meta: [string, string];
  neighbours: string[];
  body: (en: boolean) => Record<string, ReactNode>;
  history: [string, string, string][];
  papers: [string, string][];
};

/** Inline mathematics in the serif italic of the figures. */
export const M = ({ children }: { children: ReactNode }) => (
  <i className="tcs-m">{children}</i>
);

export function Box({
  kind,
  title,
  children,
}: {
  kind: "theorem" | "conjecture" | "lemma";
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="tcs-box" data-kind={kind}>
      <div className="tcs-box-title">{title}</div>
      {children}
    </div>
  );
}

export function Step({
  n,
  idea,
  children,
  open,
}: {
  n: string;
  idea: ReactNode;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className="tcs-step" open={open}>
      <summary>
        <em>{n}</em>
        <span>{idea}</span>
      </summary>
      <div>{children}</div>
    </details>
  );
}

export function Figure({
  n,
  caption,
  children,
}: {
  n: number;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="tcs-figure">
      {children}
      <figcaption>
        <b>{`图 ${n}`}</b>
        {caption}
      </figcaption>
    </figure>
  );
}
