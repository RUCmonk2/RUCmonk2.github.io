import type { ReactNode } from "react";

import type { LearningLocale, Localized } from "@/data/learning/types";

export type Rgb = readonly [number, number, number];

export type CosmosNebula = {
  id: string;
  x: number;
  y: number;
  z: number;
  r: number;
  color: Rgb;
};

export type CosmosStar = {
  id: string;
  x: number;
  y: number;
  field: string;
  dz: number;
  classic?: boolean;
  /** core radius in px at zoom 1 */
  size: number;
  /** 1 = research line (always visible), 2 = main problem, 3 = appears when zoomed in */
  importance: 1 | 2 | 3;
};

export type CosmosPlanet = {
  id: string;
  parent: string;
  dx: number;
  dy: number;
  exercise?: boolean;
};

export type CosmosLens = "research" | "classic" | "fields";
export type SkyNode = {
  id: string;
  title: Localized;
  question: Localized;
  mapLabel?: Partial<Localized>;
};
export type SkyAssociation = {
  a: string;
  b: string;
  type: "prerequisite" | "method";
};
export type CosmosAtlas = {
  separateLabels?: boolean;
  fullWidthReaderBelow?: number;
  arrowKeys?: "orbit" | "pan";
  nodes: ReadonlyMap<string, SkyNode>;
  fields: readonly CosmosNebula[];
  stars: readonly CosmosStar[];
  satellites: readonly CosmosPlanet[];
  edges: ReadonlyArray<readonly [string, string]>;
  relations: Readonly<Record<string, Localized>>;
  associations: readonly SkyAssociation[];
  primary: ReadonlySet<string>;
  parents: ReadonlyMap<string, string>;
  peers: (id: string | null | undefined) => readonly string[];
  degree: ReadonlyMap<string, number>;
  kindName: (id: string, locale: LearningLocale) => string;
  lensNames: Record<CosmosLens, Localized>;
  name: Localized;
  background: string;
  skyFigures?: readonly {
    image: string;
    position: readonly [number, number, number];
    size: readonly [number, number];
  }[];
  indexHref: string;
  prerequisiteHeading?: Localized;
};
export type CosmosProps = {
  atlas: CosmosAtlas;
  locale: LearningLocale;
  lens: CosmosLens;
  title: string;
  subtitle: string;
  indexLabel: string;
  onLens: (lens: CosmosLens) => void;
  onSelect: (id: string) => void;
  selected?: string | null;
  reader?: ReactNode;
  readerScroll?: number;
  onClose?: () => void;
};
