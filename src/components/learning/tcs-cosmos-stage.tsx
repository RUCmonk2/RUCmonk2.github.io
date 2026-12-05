"use client";
import type { ReactNode, RefObject } from "react";

import type { LearningLocale } from "@/data/learning/types";
import {
  clrsConnections,
  clrsNodes,
  clrsParent,
  sameTheme,
} from "@/data/tcs-clrs";
import { tcsSatellites } from "@/data/tcs-constellations";
import {
  cosmosLinks,
  cosmosNebulae,
  cosmosPlanets,
  cosmosRelations,
  cosmosStars,
  researchLens,
} from "@/data/tcs-cosmos";
import { tcsEdges, type TcsNode, tcsNodes } from "@/data/tcs-map";

import type {
  CosmosAtlas,
  CosmosLens,
  CosmosProps as SharedProps,
} from "../cosmos/model";
import { CosmosStage as Stage, updatePeek as peek } from "../cosmos/stage";
export type { CosmosLens } from "../cosmos/model";
export { cosmosElements } from "../cosmos/stage";
export const cosmosNodeById = new Map(
  [...tcsNodes, ...clrsNodes, ...tcsSatellites.map((item) => item.node)].map(
    (node) => [node.id, node],
  ),
);
const degree = new Map<string, number>();
for (const [a, b] of tcsEdges) {
  degree.set(a, (degree.get(a) ?? 0) + 1);
  degree.set(b, (degree.get(b) ?? 0) + 1);
}
export type CosmosProps = {
  locale: LearningLocale;
  lens: CosmosLens;
  title: string;
  subtitle: string;
  paperCount: number;
  onLens: (lens: CosmosLens) => void;
  onSelect: (node: TcsNode) => void;
  /** Reading state: the open node, the article beside the sky, and how to leave. */
  selected?: string | null;
  reader?: ReactNode;
  readerScroll?: number;
  onClose?: () => void;
};

const kinds = {
  research: { zh: "研究主线", en: "Research line" },
  case: { zh: "经典问题", en: "Classic problem" },
  core: { zh: "学科", en: "Field" },
  branch: { zh: "学科分支", en: "Field" },
};
const atlas: CosmosAtlas = {
  nodes: cosmosNodeById,
  fields: cosmosNebulae,
  stars: cosmosStars,
  satellites: cosmosPlanets,
  edges: [...tcsEdges, ...cosmosLinks],
  relations: cosmosRelations,
  associations: clrsConnections,
  primary: researchLens,
  parents: clrsParent,
  peers: sameTheme,
  degree,
  kindName: (id, locale) => kinds[cosmosNodeById.get(id)!.kind][locale],
  lensNames: {
    research: { zh: "研究主线", en: "Research" },
    classic: { zh: "经典问题", en: "Classics" },
    fields: { zh: "学科分支", en: "Fields" },
  },
  name: { zh: "探索 TCS 星空", en: "Explore the TCS sky" },
  background: "/images/tcs-ink-nebula.webp",
  indexHref: "#papers",
};
export function stageProps(props: CosmosProps): SharedProps {
  return {
    ...props,
    atlas,
    indexLabel:
      props.locale === "en"
        ? `Paper index · ${props.paperCount} ↓`
        : `论文索引 · ${props.paperCount} 篇 ↓`,
    onSelect: (id) => props.onSelect(cosmosNodeById.get(id)!),
  };
}
export function updatePeek(
  box: HTMLElement,
  id: string | null,
  pos: readonly [number, number] | null,
  locale: LearningLocale,
) {
  peek(atlas, box, id, pos, locale);
}
export function CosmosStage(
  props: CosmosProps & {
    root: RefObject<HTMLElement | null>;
    mode: "flat" | "3d";
  },
) {
  return <Stage {...stageProps(props)} root={props.root} mode={props.mode} />;
}
