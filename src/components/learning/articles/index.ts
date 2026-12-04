import type { Article } from "../tcs-article-kit";
import communication from "./communication";
import derandomization from "./derandomization";
import entropy from "./entropy";
import eth from "./eth";
import finiteAutomata from "./finite-automata";
import graphStreams from "./graph-streams";
import haltingProblem from "./halting-problem";
import indexProblem from "./index-problem";
import informationComplexity from "./information-complexity";
import maxFlow from "./max-flow";
import oneWayFunctions from "./one-way-functions";
import pVsNp from "./p-vs-np";
import pacLearning from "./pac-learning";
import pit from "./pit";
import prefixCodes from "./prefix-codes";
import proofSimplification from "./proof-simplification";
import publicKey from "./public-key";
import quantumShor from "./quantum-shor";
import rectangles from "./rectangles";
import satCompleteness from "./sat-completeness";
import sortingNetworks from "./sorting-networks";

// Registry of articles that live in their own files. Keys are cosmos node ids.
export const extraArticles: Record<string, Article> = {
  communication: communication,
  derandomization: derandomization,
  entropy: entropy,
  eth: eth,
  "finite-automata": finiteAutomata,
  "graph-streams": graphStreams,
  "halting-problem": haltingProblem,
  index: indexProblem,
  "information-complexity": informationComplexity,
  "max-flow": maxFlow,
  "one-way-functions": oneWayFunctions,
  "p-vs-np": pVsNp,
  "pac-learning": pacLearning,
  pit: pit,
  "prefix-codes": prefixCodes,
  "proof-simplification": proofSimplification,
  "public-key": publicKey,
  "quantum-shor": quantumShor,
  rectangles: rectangles,
  "sat-completeness": satCompleteness,
  "sorting-networks": sortingNetworks,
};
