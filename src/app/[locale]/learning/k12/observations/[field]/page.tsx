import "@/components/k12/high-sky/sky.css";
import "@/components/k12/high-sky/observation.css";
import "katex/dist/katex.min.css";

import { readFile } from "node:fs/promises";
import path from "node:path";

import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

import { experimentFor } from "@/components/k12/high-sky/experiments";
import { K12Shell } from "@/components/k12/k12-shell";
import { constellations, observationHref, skyStars } from "@/data/k12/high-sky";
import {
  skyStudies,
  studyById,
  studyConnections,
  studySlug,
} from "@/data/k12/sky-studies";
import { readMathStudy } from "@/lib/math-study-note";
import { constructMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ locale: string; field: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return skyStudies.map((s) => ({ field: studySlug(s) }));
}
function studyFor(id: string) {
  return skyStudies.find((s) => studySlug(s) === id) ?? notFound();
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { field, locale } = await params,
    study = studyFor(field);
  return constructMetadata({
    title: study.title,
    description: study.question,
    path: observationHref(field),
    locale: locale === "en" ? "en" : "zh",
  });
}
function Prose({ text }: { text: string }) {
  return (
    <ReactMarkdown
      components={{
        span({ node, ...props }) {
          if (node && props.className === "katex-display") {
            return (
              <span {...props} tabIndex={0} role="group" aria-label="公式" />
            );
          }
          return <span {...props} />;
        },
      }}
      remarkPlugins={[remarkMath]}
      rehypePlugins={[
        [rehypeKatex, { strict: "error", throwOnError: true, trust: false }],
      ]}
    >
      {text}
    </ReactMarkdown>
  );
}
export default async function Observation({ params }: Props) {
  const { field, locale } = await params,
    study = studyFor(field);
  const language = locale === "en" ? "en" : "zh",
    prefix = language === "en" ? "/en" : "";
  const map = prefix + "/learning/k12/high/";
  const group = constellations.find((g) => g.id === study.field)!;
  const note = readMathStudy(
    await readFile(
      path.join(process.cwd(), "content/k12", study.source, field + ".md"),
      "utf8",
    ),
  );
  const Experiment = experimentFor(field);
  return (
    <K12Shell locale={language} active="high">
      <article className="hs-observation" lang="zh">
        <a className="hs-ob-back" href={map + "#sky-" + group.id}>
          <ArrowLeft size={14} />
          返回{group.title}星座
        </a>
        <header>
          <p>
            {study.source === "observations" ? "跨章节观测手记" : "综合问题"}{" "}
            <span>／</span> {note.level}
          </p>
          <h1>{study.title}</h1>
        </header>
        <div className="hs-lead">
          <Prose text={note.lead} />
        </div>
        {Experiment && <Experiment />}
        <div className="hs-study-body">
          <aside aria-label="本题用到的知识">
            <h2>用到的知识</h2>
            <ol>
              {note.trail.map((id) => (
                <li key={id}>
                  <a href={map + "#" + id}>{skyStars.get(id)!.label}</a>
                </li>
              ))}
            </ol>
          </aside>
          <div className="hs-proof">
            <Prose text={note.body} />
            <div className="hs-transfer">
              <Prose text={note.transfer} />
              <details>
                <summary>展开变式解答</summary>
                <Prose text={note.solution} />
              </details>
            </div>
            {note.extensionTitle && (
              <details className="hs-further">
                <summary>拓展阅读 · {note.extensionTitle}</summary>
                <Prose text={note.extension} />
              </details>
            )}
          </div>
        </div>
        <section className="hs-study-follow">
          <h2>换一道题用同一思路</h2>
          {studyConnections
            .filter(([a, b]) => a === study.id || b === study.id)
            .map(([a, b, reason]) => {
              const other = studyById.get(a === study.id ? b : a)!;
              return (
                <div key={other.id}>
                  <a href={prefix + observationHref(studySlug(other)) + "/"}>
                    {other.title}
                  </a>
                  <p>{reason}</p>
                </div>
              );
            })}
        </section>
        <footer>
          <a href={map + "#sky-" + group.id}>
            <ArrowLeft size={14} />
            {group.title}星座
          </a>
          <a href={map + "#observations"}>
            其他观测手记
            <ArrowRight size={14} />
          </a>
        </footer>
      </article>
    </K12Shell>
  );
}
