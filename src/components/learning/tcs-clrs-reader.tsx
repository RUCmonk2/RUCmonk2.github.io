"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

import {
  clrsConnections,
  clrsParent,
  clrsSections,
  clrsUrl,
  sameTheme,
} from "@/data/tcs-clrs";
import lessonText from "@/data/tcs-clrs-notes.json";
import { type TcsNode } from "@/data/tcs-map";

import {
  CliqueMini,
  DynamicTableLab,
  QuicksortLab,
  ReductionGraph,
} from "./tcs-clrs-labs";
import { TcsRounding } from "./tcs-vertex";

const notes: Record<string, string> = lessonText;
const recall: Record<string, string> = {
  "clique-problem":
    "无向图中，一组顶点的任意两个不同顶点之间都有边，这组顶点就成团。CLIQUE 给定 G、k，问是否有至少 k 个两两相邻的点。下面的 ABC 三对都相连，ACD 却少了 AD。",
  "polynomial-reductions":
    "把源问题的每个输入变成目标问题的输入，同时保住是与否。变换时间须对源输入的编码长度是多项式。于是调用目标判定器一次，就能判定源输入。",
  "vertex-cover-hardness":
    "在无向图里挑一些点，让每条边至少碰到一个挑中的点。取补图会把团变成独立集，再取顶点集合的补集，得到顶点覆盖。",
};
const tableLabs = new Set([
  "amortized-analysis",
  "aggregate-analysis",
  "accounting-method",
  "potential-method",
  "dynamic-tables",
]);

export function TcsClrsReader({
  node,
  en,
  lookup,
  onJump,
  onFollow,
}: {
  node: TcsNode;
  en: boolean;
  lookup: (id: string) => TcsNode | undefined;
  onJump: (node: TcsNode) => void;
  onFollow: (node: TcsNode) => void;
}) {
  const [card, setCard] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (card && !dialog.current?.open) dialog.current?.showModal();
  }, [card]);
  const cardNode = card ? lookup(card) : undefined;
  const parent = clrsParent.get(node.id);
  const children = Array.from(clrsParent)
    .filter(([, id]) => id === node.id)
    .map(([id]) => id);
  const connections = clrsConnections.filter(
    (c) => c.a === node.id || c.b === node.id,
  );
  const moduleContents = notes[node.id];
  if (!moduleContents) return null;
  const chunks = moduleContents.split(/(?=^## )/m).filter(Boolean);
  const pathButton = (id: string, label?: string) => {
    const child = lookup(id);
    return (
      child && (
        <button key={id} type="button" onClick={() => onJump(child)}>
          {label ?? child.title.zh}
        </button>
      )
    );
  };
  const markdown = (value: string) => (
    <ReactMarkdown
      remarkPlugins={[remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={{
        a: ({ href, children }) => {
          const target = href?.startsWith("#recall-") ? href.slice(8) : "";
          return target && lookup(target) ? (
            <button
              type="button"
              className="clrs-recall"
              aria-haspopup="dialog"
              onClick={() => setCard(target)}
            >
              {children}
            </button>
          ) : (
            <a href={href}>{children}</a>
          );
        },
      }}
    >
      {value}
    </ReactMarkdown>
  );
  return (
    <article className="tcs-article clrs-article" lang="zh">
      <div className="tcs-article-main">
        <div className="clrs-course-ref">
          {clrsSections.get(node.id)}
          {en && <span lang="en"> · Lesson in Chinese</span>}
        </div>
        <h1 tabIndex={-1}>{node.title.zh}</h1>
        <p className="tcs-dek">{node.question.zh}</p>
        {chunks.map((chunk, i) => (
          <section key={i}>
            {chunk.startsWith("## 两个方向要分别证明") ? (
              <details className="tcs-proof clrs-formal-proof">
                <summary>展开归约的两个证明方向</summary>
                {markdown(chunk)}
              </details>
            ) : (
              markdown(chunk)
            )}
            {i === 0 && tableLabs.has(node.id) && <DynamicTableLab />}
            {i === 1 && node.id === "polynomial-reductions" && (
              <ReductionGraph />
            )}
            {i === 0 && node.id === "clique-problem" && <CliqueMini />}
            {i === 0 && node.id === "randomized-quicksort" && <QuicksortLab />}
            {i === 0 && node.id === "vertex-cover" && (
              <TcsRounding en={false} />
            )}
          </section>
        ))}
        {connections.length > 0 && (
          <section>
            <h2>沿连线读下去</h2>
            <div className="clrs-connections">
              {connections.map((c) => {
                const other = lookup(c.a === node.id ? c.b : c.a);
                return (
                  other && (
                    <button
                      type="button"
                      key={other.id}
                      data-relation={c.type}
                      onClick={() => onJump(other)}
                    >
                      <b>
                        {c.type === "prerequisite" ? "先修" : "共用方法"} ·{" "}
                        {other.title.zh}
                      </b>
                      <span>{c.reason.zh}</span>
                    </button>
                  )
                );
              })}
            </div>
          </section>
        )}
        {sameTheme(node.id).length > 0 && (
          <section>
            <h2>同主题的另一条路</h2>
            <div className="clrs-path">
              {sameTheme(node.id).map((id) => pathButton(id))}
            </div>
          </section>
        )}
        <p className="clrs-sources">
          <a href={clrsUrl}>《算法导论》第四版目录与书目信息 ↗</a> ·{" "}
          <a href="https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/pages/lecture-notes/">
            MIT 6.046J 讲义 ↗
          </a>
        </p>
      </div>
      <nav className="tcs-toc clrs-toc" aria-label="本区学习路径">
        {parent && pathButton(parent, "回到 " + lookup(parent)?.title.zh)}
        {children.map((id) => pathButton(id))}
      </nav>
      <dialog
        ref={dialog}
        className="clrs-recall-card"
        aria-label={cardNode?.title.zh ?? "速查卡"}
        onClose={() => setCard(null)}
      >
        {cardNode && (
          <>
            <form method="dialog">
              <button type="submit" autoFocus>
                关闭速查
              </button>
            </form>
            <h2>{cardNode.title.zh}</h2>
            <p>{recall[cardNode.id] ?? cardNode.description.zh}</p>
            {cardNode.id === "clique-problem" && <CliqueMini />}
            <button
              type="button"
              onClick={() => {
                dialog.current?.close();
                onFollow(cardNode);
              }}
            >
              读完整讲解 →
            </button>
          </>
        )}
      </dialog>
    </article>
  );
}
