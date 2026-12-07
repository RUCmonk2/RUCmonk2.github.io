"use client";

import katex from "katex";
import { Fragment, type ReactNode, useMemo, useState } from "react";

import {
  coreAncestors,
  coreBodyById,
  coreDependents,
  coreFieldById,
  coreIdOf,
  coreNode,
  coreTag,
  coreTypedIn,
  coreTypedOut,
  skyIdOf,
} from "@/data/tcs-core";
import loreData from "@/data/tcs-core/lore.json";
import { corePath, routeTo } from "@/data/tcs-core-path";
import type { TcsNode } from "@/data/tcs-map";

import { CoreFigure } from "./tcs-core-figures";
import { TcsCoreTrace } from "./tcs-core-trace";
import { cosmosNodeById } from "./tcs-cosmos-stage";
import { atLeast, getProgress } from "./tcs-progress";

type Paper = {
  authors: string;
  year: string;
  title: string;
  venue: string;
  url?: string | null;
  verified?: boolean;
};
/** Everything the data thread may know about a body. Every field is optional. */
export type CoreLore = {
  origin?: string;
  year?: number;
  context?: string;
  status?: string;
  status_note?: string;
  statement?: string;
  proof_idea?: string;
  proof_sketch?: string;
  proof_full?: string;
  significance?: string;
  example?: string;
  misconceptions?: string[];
  exercise?: { q: string; hint?: string; answer?: string };
  related?: string[];
  papers?: Paper[];
};
const lore = loreData as Record<string, CoreLore>;

/** Text with $inline$ and $$display$$ maths. */
function Rich({ text, block = false }: { text: string; block?: boolean }) {
  const parts = useMemo(
    () =>
      text.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g).map((part) => {
        if (!part.startsWith("$")) return { text: part, html: "" };
        const display = part.startsWith("$$");
        const tex = part.slice(display ? 2 : 1, display ? -2 : -1);
        return {
          text: "",
          html: katex.renderToString(tex, {
            displayMode: display,
            throwOnError: false,
            trust: false,
          }),
        };
      }),
    [text],
  );
  const Tag = block ? "div" : "span";
  return (
    <Tag className={block ? "tcs-core-text" : undefined}>
      {parts.map((p, i) =>
        p.html ? (
          <span key={i} dangerouslySetInnerHTML={{ __html: p.html }} />
        ) : (
          <Fragment key={i}>{p.text}</Fragment>
        ),
      )}
    </Tag>
  );
}

const statusTone: Record<string, string> = {
  已证明: "proved",
  部分解决: "partial",
  猜想: "open",
  开放: "open",
  假设: "open",
  论题: "open",
  已推翻: "refuted",
};

/**
 * The card for a body of the core circle: statement, history, proof at three depths,
 * why it matters, a worked example, pitfalls, an exercise, and where it sits in the map.
 * Missing fields simply do not appear. `compact` is for stars that already have a long
 * article: only their place in the map is shown.
 */
export default function TcsCoreDetails({
  id,
  en,
  onJump,
  compact = false,
}: {
  id: string;
  en: boolean;
  onJump: (node: TcsNode) => void;
  compact?: boolean;
}) {
  const coreId = coreIdOf.get(id) ?? id;
  const body = coreBodyById.get(coreId);
  const info: CoreLore = lore[coreId] ?? {};
  const depths = (
    [
      ["proof_idea", en ? "In a line" : "一句话"],
      ["proof_sketch", en ? "In a paragraph" : "一段"],
      ["proof_full", en ? "Key steps" : "完整要点"],
    ] as const
  ).filter(([key]) => info[key]);
  const [depth, setDepth] = useState(0);
  const [hint, setHint] = useState(false);
  if (!body) return null;
  const locale = en ? "en" : "zh";
  const node = (cid: string) =>
    cosmosNodeById.get(skyIdOf(cid)) ?? coreNode(coreBodyById.get(cid)!);
  const chip = (cid: string) =>
    coreBodyById.has(cid) && (
      <li key={cid}>
        <button type="button" onClick={() => onJump(node(cid))}>
          {node(cid).title[locale]}
        </button>
      </li>
    );
  const field = coreFieldById.get(body.sub);
  const members =
    body.kind === "field"
      ? [...coreBodyById.values()]
          .filter(
            (b) => b.sub === body.sub && b.tier === "S" && b.kind !== "field",
          )
          .map((b) => b.id)
      : [];
  const chain = coreAncestors(body.id).size;
  const next = coreDependents(body.id);
  const proof = depths[Math.min(depth, depths.length - 1)];
  const section = (title: string, children: ReactNode) => (
    <section className="tcs-core-block">
      <p className="tcs-core-head">{title}</p>
      {children}
    </section>
  );
  const full = !compact;
  const out = coreTypedOut(body.id);
  const into = coreTypedIn(body.id);
  const pick = (list: typeof out, type: string) =>
    list.filter(([, t]) => t === type).map(([cid]) => cid);
  const relations = (
    [
      ["uses", en ? "Uses" : "用到的技巧", pick(out, "uses")],
      ["uses", en ? "Used by" : "被这些用到", pick(into, "uses")],
      ["generalizes", en ? "Generalizes" : "推广了", pick(out, "generalizes")],
      [
        "generalizes",
        en ? "Generalized by" : "被推广为",
        pick(into, "generalizes"),
      ],
      ["refutes", en ? "Refutes" : "推翻了", pick(out, "refutes")],
      ["refutes", en ? "Refuted by" : "被推翻", pick(into, "refutes")],
    ] as const
  ).filter(([, , ids]) => ids.length > 0);

  return (
    <div
      className="tcs-core-details"
      data-compact={compact}
      aria-label={en ? "Place in the map" : "在星图中的位置"}
    >
      <p className="tcs-core-meta">
        <span>{coreTag(body)[locale]}</span>
        {info.status && statusTone[info.status] && (
          <span className="tcs-core-status" data-tone={statusTone[info.status]}>
            {info.status}
          </span>
        )}
        {info.status_note && (
          <span className="tcs-core-gloss">{info.status_note}</span>
        )}
      </p>
      <TcsCoreTrace skyId={skyIdOf(body.id)} en={en} />
      {full && info.origin && (
        <p className="tcs-core-origin">
          {info.year ? `${info.year} · ` : ""}
          {info.origin}
        </p>
      )}

      {full && info.statement && (
        <div className="tcs-core-statement">
          <p className="tcs-core-head">{en ? "Statement" : "精确陈述"}</p>
          <Rich text={info.statement} block />
        </div>
      )}
      {full && <CoreFigure id={body.id} en={en} />}
      {full &&
        info.context &&
        section(
          en ? "Why it was asked" : "问题从哪来",
          <Rich text={info.context} block />,
        )}

      {full &&
        proof &&
        section(
          en ? "Proof idea" : "证明思路",
          <>
            {depths.length > 1 && (
              <div className="tcs-core-depth" role="tablist">
                {depths.map(([key, label], i) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={proof[0] === key}
                    onClick={() => setDepth(i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {info[proof[0]]!.split("\n").map((para, i) => (
              <Rich key={i} text={para} block />
            ))}
          </>,
        )}

      {full &&
        info.significance &&
        section(
          en ? "Why it matters" : "意义",
          <Rich text={info.significance} block />,
        )}
      {full &&
        info.example &&
        section(en ? "Example" : "例子", <Rich text={info.example} block />)}
      {full &&
        !!info.misconceptions?.length &&
        section(
          en ? "Common misreadings" : "常见误解",
          <ul className="tcs-core-pitfalls">
            {info.misconceptions.map((m, i) => (
              <li key={i}>
                <Rich text={m} />
              </li>
            ))}
          </ul>,
        )}
      {full &&
        info.exercise &&
        section(
          en ? "Try it" : "小练习",
          <div className="tcs-core-exercise">
            <Rich text={info.exercise.q} block />
            {info.exercise.hint && (
              <button type="button" onClick={() => setHint(!hint)}>
                {hint ? (en ? "Hide hint" : "收起提示") : en ? "Hint" : "提示"}
              </button>
            )}
            {hint && info.exercise.hint && (
              <Rich text={info.exercise.hint} block />
            )}
            {info.exercise.answer && (
              <details>
                <summary>{en ? "Answer" : "答案"}</summary>
                <Rich text={info.exercise.answer} block />
              </details>
            )}
          </div>,
        )}

      {members.length > 0 &&
        section(
          en ? "Milestone stars of this field" : "这个子领域的里程碑恒星",
          <ul className="tcs-core-chips">{members.map(chip)}</ul>,
        )}
      {body.deps.length > 0 &&
        section(
          en
            ? `Learn first · ${chain} in the whole chain`
            : `先学这些 · 整条前置链共 ${chain} 颗`,
          <>
            <ul className="tcs-core-chips">{body.deps.map(chip)}</ul>
            <button
              type="button"
              className="tcs-core-route"
              onClick={() => {
                const steps = routeTo(body.id);
                const progress = getProgress();
                const first = steps.findIndex(
                  (cid) => !atLeast(progress.get(skyIdOf(cid)), "basic"),
                );
                const index = first < 0 ? steps.length - 1 : first;
                corePath.set({ target: body.id, steps, index });
                onJump(node(steps[index]));
              }}
            >
              {en
                ? `Walk the route from zero · ${chain + 1} steps →`
                : `从零走到这里 · ${chain + 1} 步 →`}
            </button>
          </>,
        )}
      {next.length > 0 &&
        section(
          en ? "It opens the way to" : "学会它，可以继续去",
          <ul className="tcs-core-chips">{next.map(chip)}</ul>,
        )}
      {relations.map(([key, title, ids]) => (
        <Fragment key={title}>
          {section(
            title,
            <ul className="tcs-core-chips" data-rel={key}>
              {ids.map(chip)}
            </ul>,
          )}
        </Fragment>
      ))}
      {full &&
        !!info.related?.length &&
        section(
          en ? "Related" : "相关",
          <ul className="tcs-core-chips">{info.related.map(chip)}</ul>,
        )}
      {full &&
        !!info.papers?.length &&
        section(
          en ? "Papers" : "原始论文",
          <ol className="tcs-core-papers">
            {info.papers.map((p) => {
              const url = p.url && /^https?:\/\//.test(p.url) ? p.url : null;
              return (
                <li
                  key={`${p.authors}${p.year}${p.title}`}
                  data-verified={p.verified ? "yes" : "no"}
                >
                  {p.authors} ({p.year}).{" "}
                  {url ? (
                    <a href={url} target="_blank" rel="noreferrer">
                      {p.title}
                    </a>
                  ) : (
                    p.title
                  )}
                  . <i>{p.venue}</i>
                  {!p.verified && (
                    <span className="tcs-core-unverified">
                      {en ? "citation being checked" : "引文核对中"}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>,
        )}
      {body.source && (
        <p className="tcs-core-source">
          {en ? "Textbook: " : "教材："}
          {body.source}
          {field && body.kind !== "field" ? ` · ${field[locale]}` : ""}
        </p>
      )}
    </div>
  );
}
