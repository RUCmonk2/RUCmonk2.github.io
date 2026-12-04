import type { Article } from "../tcs-article-kit";

// Registry of articles that live in their own files, keyed by cosmos node id.
// Each one is a separate chunk, fetched only when the reader opens that node.
export const articleLoaders: Record<
  string,
  () => Promise<{ default: Article }>
> = {
  "circuit-lower-bounds": () => import("./circuit-lower-bounds"),
  communication: () => import("./communication"),
  derandomization: () => import("./derandomization"),
  "differential-privacy": () => import("./differential-privacy"),
  "dynamic-programming": () => import("./dynamic-programming"),
  entropy: () => import("./entropy"),
  eth: () => import("./eth"),
  "finite-automata": () => import("./finite-automata"),
  "graph-streams": () => import("./graph-streams"),
  "halting-problem": () => import("./halting-problem"),
  index: () => import("./index-problem"),
  "information-complexity": () => import("./information-complexity"),
  "interactive-proofs": () => import("./interactive-proofs"),
  kolmogorov: () => import("./kolmogorov"),
  "lattice-crypto": () => import("./lattice-crypto"),
  "linear-programming": () => import("./linear-programming"),
  "markov-chains": () => import("./markov-chains"),
  "max-flow": () => import("./max-flow"),
  "one-way-functions": () => import("./one-way-functions"),
  "online-algorithms": () => import("./online-algorithms"),
  "p-vs-np": () => import("./p-vs-np"),
  "pac-learning": () => import("./pac-learning"),
  "pcp-theorem": () => import("./pcp-theorem"),
  pit: () => import("./pit"),
  "prefix-codes": () => import("./prefix-codes"),
  "proof-simplification": () => import("./proof-simplification"),
  "public-key": () => import("./public-key"),
  "quantum-shor": () => import("./quantum-shor"),
  rectangles: () => import("./rectangles"),
  resolution: () => import("./resolution"),
  "sat-completeness": () => import("./sat-completeness"),
  "shortest-paths": () => import("./shortest-paths"),
  "sorting-networks": () => import("./sorting-networks"),
  "turing-machines": () => import("./turing-machines"),
};
