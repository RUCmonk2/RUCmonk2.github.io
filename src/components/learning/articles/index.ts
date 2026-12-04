import type { Article } from "../tcs-article-kit";

// Registry of articles that live in their own files, keyed by cosmos node id.
// Each one is a separate chunk, fetched only when the reader opens that node.
export const articleLoaders: Record<string, () => Promise<{ default: Article }>> = {
  communication: () => import("./communication"),
  derandomization: () => import("./derandomization"),
  entropy: () => import("./entropy"),
  eth: () => import("./eth"),
  "finite-automata": () => import("./finite-automata"),
  "graph-streams": () => import("./graph-streams"),
  "halting-problem": () => import("./halting-problem"),
  index: () => import("./index-problem"),
  "information-complexity": () => import("./information-complexity"),
  "max-flow": () => import("./max-flow"),
  "one-way-functions": () => import("./one-way-functions"),
  "p-vs-np": () => import("./p-vs-np"),
  "pac-learning": () => import("./pac-learning"),
  pit: () => import("./pit"),
  "prefix-codes": () => import("./prefix-codes"),
  "proof-simplification": () => import("./proof-simplification"),
  "public-key": () => import("./public-key"),
  "quantum-shor": () => import("./quantum-shor"),
  rectangles: () => import("./rectangles"),
  "sat-completeness": () => import("./sat-completeness"),
  "sorting-networks": () => import("./sorting-networks"),
};
