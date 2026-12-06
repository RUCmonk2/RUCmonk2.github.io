"use client";

import {
  coreAncestors,
  coreBodyById,
  coreDependents,
  coreFieldById,
  coreIdOf,
  coreNode,
  coreTag,
  skyIdOf,
} from "@/data/tcs-core";
import type { TcsNode } from "@/data/tcs-map";

import { cosmosNodeById } from "./tcs-cosmos-stage";

/** Where a body of the core circle sits: what it needs, what it opens, where to read. */
export default function TcsCoreDetails({
  id,
  en,
  onJump,
}: {
  id: string;
  en: boolean;
  onJump: (node: TcsNode) => void;
}) {
  const body = coreBodyById.get(coreIdOf.get(id) ?? id);
  if (!body) return null;
  const locale = en ? "en" : "zh";
  const node = (coreId: string) => {
    const b = coreBodyById.get(coreId)!;
    return cosmosNodeById.get(skyIdOf(coreId)) ?? coreNode(b);
  };
  const chip = (coreId: string) => {
    return (
      <li key={coreId}>
        <button type="button" onClick={() => onJump(node(coreId))}>
          {node(coreId).title[locale]}
        </button>
      </li>
    );
  };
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
  return (
    <section
      className="tcs-core-details"
      aria-label={en ? "Place in the map" : "在星图中的位置"}
    >
      <p className="tcs-core-source">{coreTag(body)[locale]}</p>
      {members.length > 0 && (
        <div>
          <p className="tcs-core-head">
            {en ? "Milestone stars of this field" : "这个子领域的里程碑恒星"}
          </p>
          <ul>{members.map(chip)}</ul>
        </div>
      )}
      {body.deps.length > 0 && (
        <div>
          <p className="tcs-core-head">
            {en
              ? `Learn first · ${chain} in the whole chain`
              : `先学这些 · 整条前置链共 ${chain} 颗`}
          </p>
          <ul>{body.deps.map(chip)}</ul>
        </div>
      )}
      {next.length > 0 && (
        <div>
          <p className="tcs-core-head">
            {en ? "It opens the way to" : "学会它，可以继续去"}
          </p>
          <ul>{next.map(chip)}</ul>
        </div>
      )}
      {body.source && (
        <p className="tcs-core-source">
          {en ? "Read: " : "读物："}
          {body.source}
          {field && body.kind !== "field" ? ` · ${field[locale]}` : ""}
        </p>
      )}
    </section>
  );
}
