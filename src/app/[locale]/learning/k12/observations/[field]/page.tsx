import "@/components/k12/high-sky/sky.css";
import "@/components/k12/high-sky/observation.css";
import "katex/dist/katex.min.css";

import { readFile } from "node:fs/promises";
import path from "node:path";

import matter from "gray-matter";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

import { skyExperiments } from "@/components/k12/high-sky/experiments";
import { K12Shell } from "@/components/k12/k12-shell";
import { constellations, observationHref, skyStars } from "@/data/k12/high-sky";
import { constructMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ locale: string; field: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return constellations.map((g) => ({ field: g.id }));
}
function fieldById(id: string) {
  return constellations.find((g) => g.id === id) ?? notFound();
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { field, locale } = await params,
    group = fieldById(field);
  return constructMetadata({
    title: group.question,
    description: group.summary,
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
    group = fieldById(field);
  const language = locale === "en" ? "en" : "zh",
    prefix = language === "en" ? "/en" : "";
  const map = prefix + "/learning/k12/high/";
  const { data, content } = matter(
    await readFile(
      path.join(process.cwd(), "content/k12/observations", group.id + ".md"),
      "utf8",
    ),
  );
  const [core, further] = content.split("<!-- further -->");
  const [extraTitle, ...extraBody] = further?.trim().split("\n") ?? [];
  const [main, transfer, solution] = core.split(
    /<!-- (?:transfer|solution) -->/,
  );
  const section = main.indexOf("## ");
  const Experiment = skyExperiments[field as keyof typeof skyExperiments];
  return (
    <K12Shell locale={language} active="high">
      <article className="hs-observation" lang="zh">
        <a className="hs-ob-back" href={map + "#sky-" + group.id}>
          <ArrowLeft size={14} />
          返回{group.title}星座
        </a>
        <header>
          <p>
            跨章节观测手记 <span>／</span> {data.level}
          </p>
          <h1>{group.question}</h1>
        </header>
        <div className="hs-lead">
          <Prose text={main.slice(0, section)} />
        </div>
        <Experiment />
        <div className="hs-study-body">
          <aside aria-label="本题用到的知识">
            <h2>用到的知识</h2>
            <ol>
              {(data.trail as string[]).map((id) => (
                <li key={id}>
                  <a href={map + "#" + id}>{skyStars.get(id)!.label}</a>
                </li>
              ))}
            </ol>
          </aside>
          <div className="hs-proof">
            <Prose text={main.slice(section)} />
            <div className="hs-transfer">
              <Prose text={transfer} />
              <details>
                <summary>展开变式解答</summary>
                <Prose text={solution} />
              </details>
            </div>
            {extraTitle && (
              <details className="hs-further">
                <summary>拓展阅读 · {extraTitle.replace(/^## /, "")}</summary>
                <Prose text={extraBody.join("\n")} />
              </details>
            )}
          </div>
        </div>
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
