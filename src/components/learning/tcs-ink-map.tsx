"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { hasArticle, TcsArticle } from "@/components/learning/tcs-article";
import { TcsAutomataLesson } from "@/components/learning/tcs-automata-lesson";
import { TcsCosmos } from "@/components/learning/tcs-cosmos";
import { TcsFlowLesson } from "@/components/learning/tcs-flow-lesson";
import { TcsKW } from "@/components/learning/tcs-kw";
import { TcsMstLesson } from "@/components/learning/tcs-mst-lesson";
import { TcsProofPair } from "@/components/learning/tcs-proof-pair";
import { TcsReadingNotes } from "@/components/learning/tcs-reading-notes";
import { TcsRectangle } from "@/components/learning/tcs-rectangle";
import { TcsSelfCheck } from "@/components/learning/tcs-self-check";
import { type SkyView, TcsSky } from "@/components/learning/tcs-sky";
import { TcsSortLesson } from "@/components/learning/tcs-sort-lesson";
import { TcsRounding } from "@/components/learning/tcs-vertex";
import { MathFormula } from "@/components/math-lab/galois-shared";
import type { LearningLocale } from "@/data/learning/types";
import { clrsNodes, clrsParent, clrsSections } from "@/data/tcs-clrs";
import {
  satelliteById,
  skyLinks,
  tcsSatellites,
} from "@/data/tcs-constellations";
import { coreBodyById, coreIdOf, coreNode } from "@/data/tcs-core";
import { tcsEdges, type TcsNode, tcsNodes } from "@/data/tcs-map";
import paperShelf from "@/data/tcs-papers.json";

import type { CosmosProps } from "./tcs-cosmos-stage";

// The CLRS notes and Markdown renderer are only needed when opening a lesson.
const TcsClrsReader = dynamic(
  () => import("./tcs-clrs-reader").then((m) => m.TcsClrsReader),
  { loading: () => <div role="status" aria-busy="true">…</div> },
);

// Prerequisites and follow-ons from the core circle; its data loads with the reader.
const TcsCorePath = dynamic(
  () => import("./tcs-core-path").then((m) => m.TcsCorePath),
  { ssr: false },
);
const TcsCoreDetails = dynamic(() => import("./tcs-core-details"), {
  ssr: false,
});
const Cosmos3D = dynamic(() => import("./tcs-cosmos-3d"), {
  ssr: false,
  loading: () => <div className="tcs-cosmos" aria-busy="true" />,
});
const skyMedia =
  "(prefers-reduced-motion: no-preference)";
function subscribeSkyMedia(update: () => void) {
  const media = matchMedia(skyMedia);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
function useSky3D() {
  return useSyncExternalStore(
    subscribeSkyMedia,
    () => matchMedia(skyMedia).matches,
    () => false,
  );
}

const allEdges = [...tcsEdges, ...skyLinks];
const byId = new Map(
  [...tcsNodes, ...clrsNodes, ...tcsSatellites.map((item) => item.node)].map(
    (node) => [node.id, node],
  ),
);
const views = ["research", "classic", "fields"] as const;
const researchNodes = new Set(["index", "models", "logic", "sorting-networks"]);

function viewFor(node: TcsNode): SkyView {
  const parent = satelliteById.get(node.id)?.parent ?? clrsParent.get(node.id);
  if (parent) return viewFor(byId.get(parent)!);
  return node.kind === "research"
    ? "research"
    : node.kind === "case"
      ? "classic"
      : "fields";
}

export function TcsInkMap({
  locale,
  title: pageTitle,
  subtitle,
}: {
  locale: LearningLocale;
  title: string;
  subtitle: string;
}) {
  const [selected, setSelected] = useState<TcsNode | null>(null);
  const use3D = useSky3D();
  const [readingTrail, setReadingTrail] = useState<
    { node: TcsNode; scroll: number }[]
  >([]);
  const trailRef = useRef(readingTrail);
  const observedUrl = useRef<string | null>(null);
  trailRef.current = readingTrail;
  const [restoredScroll, setRestoredScroll] = useState<number | undefined>();
  const [view, setView] = useState<SkyView>("research");
  const en = locale === "en";
  const workspace = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const focusTitle = useRef(false);
  const focusLastNode = useRef<string | null>(null);
  const explorationOrigin = useRef<{ view: SkyView; firstNode: string } | null>(
    null,
  );
  const related = selected
    ? Array.from(byId.values()).filter((other) =>
        allEdges.some(
          ([a, b]) =>
            (a === selected.id && b === other.id) ||
            (b === selected.id && a === other.id),
        ),
      )
    : [];

  function writeLocation(hash: string) {
    const url = new URL(location.href);
    url.searchParams.delete("topic");
    url.searchParams.delete("method");
    url.hash = hash;
    if (url.href !== location.href) history.pushState(history.state, "", url);
    observedUrl.current = url.href;
  }

  function revealTop() {
    const element = workspace.current;
    const top = element?.getBoundingClientRect().top;
    if (typeof top === "number" && top < -100)
      element?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  function choose(node: TcsNode, keyboard = false, fromRecall = false) {
    setRestoredScroll(undefined);
    if (!fromRecall) setReadingTrail([]);

    if (!selected) explorationOrigin.current = { view, firstNode: node.id };
    const inResearch =
      view === "research" &&
      (node.kind === "research" || researchNodes.has(node.id));
    const nextView = inResearch ? "research" : viewFor(node);
    focusTitle.current =
      keyboard || window.matchMedia("(max-width: 720px)").matches;
    revealTop();
    // The 3D sky keeps the reader's lens; the flat fallback switches to the node's view.
    if (!use3D) setView(nextView);
    setSelected(node);
    writeLocation(
      (inResearch && node.kind !== "research" ? "research/" : "") + node.id,
    );
  }

  function followRecall(node: TcsNode) {
    if (!selected || selected.id === node.id) return;
    const panel = document.querySelector("#tcs-map .tcs-cosmos-reader");
    setReadingTrail((trail) => [
      ...trail,
      { node: selected, scroll: panel?.scrollTop ?? 0 },
    ]);
    choose(node, true, true);
  }

  function showOverview(nextView = view) {
    setReadingTrail([]);
    setRestoredScroll(undefined);
    if (selected)
      focusLastNode.current =
        explorationOrigin.current?.view === nextView
          ? explorationOrigin.current.firstNode
          : selected.id;
    explorationOrigin.current = null;
    revealTop();
    setView(nextView);
    setSelected(null);
    writeLocation(nextView === "research" ? "tcs-map" : nextView);
  }

  useEffect(() => {
    const restore = () => {
      if (observedUrl.current === location.href) return;
      observedUrl.current = location.href;
      const fragment = location.hash.slice(1);
      const id =
        fragment === "tcs-map"
          ? (new URLSearchParams(location.search).get("topic") ?? "")
          : fragment;
      const research = id.startsWith("research/");
      const key = research ? id.slice(9) : id;
      // A shared link may name any of the 728 core bodies, not only a hand-placed star.
      const core = coreBodyById.get(key);
      const node =
        byId.get(key) ??
        (core?.alias ? byId.get(core.alias) : core ? coreNode(core) : undefined);
      const overview = views.find((key) => key === id) ?? "research";
      const keepLens = node && matchMedia(skyMedia).matches;
      setView((current) =>
        keepLens
          ? current
          : node
            ? research
              ? "research"
              : viewFor(node)
            : overview,
      );
      const trailIndex = trailRef.current.findLastIndex(
        (entry) => entry.node.id === node?.id,
      );
      setRestoredScroll(
        trailIndex >= 0 ? trailRef.current[trailIndex].scroll : undefined,
      );
      setReadingTrail(
        trailIndex >= 0 ? trailRef.current.slice(0, trailIndex) : [],
      );
      setSelected(node ?? null);
    };
    restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, []);

  useEffect(() => {
    if (selected && focusTitle.current) {
      focusTitle.current = false;
      title.current?.focus({ preventScroll: true });
      // On a phone the flat map stacks the page under the sky, so jump to it; the 3D
      // sky opens its page as a sheet inside itself, so keep the whole sky in view.
      if (window.matchMedia("(max-width: 720px)").matches)
        (use3D
          ? document.getElementById("tcs-map")
          : title.current
        )?.scrollIntoView({
          block: "start",
          behavior: "instant",
        });
    }
    if (!selected && focusLastNode.current) {
      const last = focusLastNode.current;
      focusLastNode.current = null;
      workspace.current
        ?.querySelector<HTMLButtonElement>(`button[data-topic="${last}"]`)
        ?.focus({ preventScroll: true });
    }
  }, [selected, use3D]);

  useEffect(() => {
    if (!selected) return;
    const escape = (e: KeyboardEvent) => {
      if (
        e.key !== "Escape" ||
        e.defaultPrevented ||
        !(e.target instanceof Node) ||
        !workspace.current?.contains(e.target)
      )
        return;
      e.preventDefault();
      const origin = explorationOrigin.current;
      const destination = origin?.view ?? view;
      focusLastNode.current = origin?.firstNode ?? selected.id;
      explorationOrigin.current = null;
      setView(destination);
      if ((workspace.current?.getBoundingClientRect().top ?? 0) < -100)
        workspace.current?.scrollIntoView({
          block: "start",
          behavior: "instant",
        });
      setSelected(null);
      const url = new URL(location.href);
      url.searchParams.delete("topic");
      url.hash = destination === "research" ? "tcs-map" : destination;
      history.pushState(history.state, "", url);
      observedUrl.current = url.href;
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [selected, view]);

  const paperMethods: Record<string, string> = {
    "proof-simplification": "证明度量",
    "log-rank": "矩形分解",
    rectangles: "矩形分解",
    index: "通信下界",
    mst: "随机抽样",
    "vertex-cover": "松弛与舍入",
    "matrix-exponent": "秩与维数",
    "graph-streams": "稀疏化",
    randomness: "随机抽样",
    seth: "参数化",
    eth: "参数化",
    models: "归约",
    logic: "局部检验",
  };
  const relationText: Record<string, { zh: string; en: string }> = {
    "log-rank:rectangles": {
      zh: "把协议的叶子写成单色矩形，再用秩的次可加性证明通信下界。",
      en: "Write the protocol leaves as monochromatic rectangles and use rank subadditivity.",
    },
    "index:graph-streams": {
      zh: "把扫描状态当成 Alice 的一条消息，通信下界由此变成空间下界。",
      en: "Let the streaming state be Alice’s message, turning a communication lower bound into a space bound.",
    },
    "complexity:many-one": {
      zh: "追踪实例如何变换，再看判定、难度和输入规模如何传递。",
      en: "Track instance transformations, decision complexity, and the size of the output.",
    },
    "computability:halting-problem": {
      zh: "把机器描述也作为输入，对任意程序可判定性的极限做对角论证。",
      en: "Give machines their own descriptions as inputs to obtain a diagonal argument.",
    },
    "computability:finite-automata": {
      zh: "从有限状态入手，找一段前缀必须保存的信息。",
      en: "Start with finite state and ask what information about a prefix must survive.",
    },
    "computability:pushdown-automata": {
      zh: "给有限控制增加一个栈，观察记忆能力改变了什么。",
      en: "Add a stack to finite control and examine what extra information it can retain.",
    },
  };
  const targetMethod = selected ? paperMethods[selected.id] : undefined;
  const shelfMethod = paperShelf.some((paper) => paper.method === targetMethod)
    ? targetMethod
    : undefined;
  const reader =
    selected && hasArticle(selected.id) ? (
      <>
        <TcsArticle
          key={selected.id}
          node={selected}
          en={en}
          onJump={(node) => choose(node)}
        />
        {/* A long-form star that is also a core body: its card and place in the map follow. */}
        {coreIdOf.has(selected.id) && (
          <section className="tcs-core-after">
            <p className="tcs-core-kicker">
              {en ? "Card · in the core star map" : "卡片 · 在核心星图中"}
            </p>
            <TcsCoreDetails
              id={selected.id}
              en={en}
              onJump={(node) => choose(node)}
            />
          </section>
        )}
      </>
    ) : (
      selected && (
        <article className="tcs-topic" key={selected.id}>
          <h3 ref={title} tabIndex={-1}>
            {selected.title[locale]}
          </h3>
          <p className="tcs-question">{selected.question[locale]}</p>
          {!selected.core && (
            <p className="tcs-topic-lede">{selected.description[locale]}</p>
          )}
          <TcsCoreDetails
            id={selected.id}
            en={en}
            onJump={(node) => choose(node)}
          />
          {(selected.id === "log-rank" || selected.id === "rectangles") && (
            <TcsRectangle en={en} />
          )}
          {selected.formula && <MathFormula value={selected.formula} />}
          {selected.example &&
            (view === "research" ? (
              <details className="tcs-proof">
                <summary>{en ? "Work through the proof" : "展开推演"}</summary>
                <p>{selected.example[locale]}</p>
              </details>
            ) : (
              <p>{selected.example[locale]}</p>
            ))}
          {selected.id === "mst" && <TcsMstLesson en={en} />}
          {selected.id === "computability" && <TcsAutomataLesson en={en} />}
          {selected.id === "max-flow" && <TcsFlowLesson en={en} />}
          {selected.id === "sorting-networks" && <TcsSortLesson en={en} />}
          <TcsReadingNotes id={selected.id} en={en} />
          <TcsSelfCheck id={selected.id} en={en} />
          {selected.id === "proof-simplification" && <TcsProofPair en={en} />}
          {selected.id === "models" && <TcsKW en={en} />}
          {selected.id === "vertex-cover" && <TcsRounding en={en} />}
          {selected.sources && (
            <ul className="tcs-sources">
              {selected.sources.map((source) => (
                <li key={source.href}>
                  <a href={source.href}>{source.label} ↗</a>
                </li>
              ))}
            </ul>
          )}
          {shelfMethod && (
            <a
              className="tcs-paper-jump"
              href={"?method=" + encodeURIComponent(shelfMethod) + "#papers"}
            >
              {en ? "Read papers using this method" : shelfMethod + " · 看论文"}{" "}
              ↘
            </a>
          )}
          <h4>{en ? "Connected topics" : "接着读"}</h4>
          <div className="tcs-related">
            {related.map((node) => (
              <button
                key={node.id}
                onClick={(event) => choose(node, event.detail === 0)}
              >
                <span>{node.title[locale]}</span>
                {selected &&
                  (relationText[selected.id + ":" + node.id] ??
                    relationText[node.id + ":" + selected.id]) && (
                    <small>
                      {
                        (relationText[selected.id + ":" + node.id] ??
                          relationText[node.id + ":" + selected.id])[locale]
                      }
                    </small>
                  )}
              </button>
            ))}
          </div>
        </article>
      )
    );

  const readerFrames = selected ? (
    <>
      {readingTrail.length > 0 && (
        <button
          type="button"
          className="clrs-resume"
          onClick={() => history.back()}
        >
          {en ? "← Return to " : "← 接着读 "}
          {readingTrail.at(-1)?.node.title[locale]}
        </button>
      )}
      {[...readingTrail.map((entry) => entry.node), selected].map(
        (node, index, items) => {
          const active = index === items.length - 1;
          return (
            <div
              key={node.id + index}
              hidden={!active}
              inert={!active}
              data-reading-node={node.id}
            >
              {clrsSections.has(node.id) ? (
                <>
                  <TcsClrsReader
                    node={node}
                    en={en}
                    lookup={(id) => byId.get(id)}
                    onJump={(next) => choose(next)}
                    onFollow={followRecall}
                  />
                  {/* A CLRS study node that also has a long-form article keeps it below. */}
                  {active && hasArticle(node.id) && (
                    <TcsArticle
                      key={node.id}
                      node={node}
                      en={en}
                      onJump={(next) => choose(next)}
                    />
                  )}
                </>
              ) : active ? (
                reader
              ) : null}
            </div>
          );
        },
      )}
    </>
  ) : null;
  const skyProps: CosmosProps = {
    locale,
    lens: view,
    title: pageTitle,
    subtitle,
    paperCount: paperShelf.length,
    onLens: (key) => showOverview(key),
    onSelect: (node) => choose(node),
  };
  // Wide screens keep one 3D sky mounted: reading folds it into the left column.
  if (use3D)
    return (
      <section
        id="tcs-map"
        className="tcs-map"
        aria-label={en ? "Subject map" : "学科地图"}
      >
        <Cosmos3D
          {...skyProps}
          selected={selected?.id ?? null}
          reader={readerFrames}
          readerScroll={restoredScroll}
          onClose={() => showOverview(explorationOrigin.current?.view ?? view)}
        />
        <TcsCorePath en={en} onGo={(node) => choose(node)} />
      </section>
    );
  if (!selected || clrsSections.has(selected.id) || readingTrail.length > 0)
    return (
      <section
        id="tcs-map"
        className="tcs-map"
        aria-label={en ? "Subject map" : "学科地图"}
      >
        <TcsCosmos
          {...skyProps}
          selected={selected?.id ?? null}
          reader={readerFrames}
          readerScroll={restoredScroll}
          onClose={() => showOverview(explorationOrigin.current?.view ?? view)}
        />
      </section>
    );

  return (
    <section
      id="tcs-map"
      className="tcs-map"
      aria-label={en ? "Subject map" : "学科地图"}
    >
      <header className="tcs-hero">
        <h1>{pageTitle}</h1>
        <p>{subtitle}</p>
      </header>
      <div className="tcs-map-heading">
        <div className="tcs-switch" aria-label={en ? "Map view" : "地图视图"}>
          {views.map((key) => (
            <button
              key={key}
              aria-pressed={view === key}
              onClick={() => showOverview(key)}
            >
              {
                {
                  research: en ? "Research" : "研究主线",
                  classic: en ? "Problems & results" : "经典问题与结果",
                  fields: en ? "Fields" : "学科分支",
                }[key]
              }
            </button>
          ))}
        </div>
        <a className="tcs-paper-jump" href="#papers">
          {en ? "Paper index ↓" : "论文索引 ↓"}
        </a>
      </div>
      <div className="tcs-workspace" data-reading={!!selected} ref={workspace}>
        <TcsSky
          view={view}
          selected={selected?.id ?? null}
          locale={locale}
          onSelect={choose}
          onOverview={() =>
            showOverview(explorationOrigin.current?.view ?? view)
          }
        />
        {reader && (
          <aside
            className="tcs-side"
            aria-label={en ? "Topic details" : "节点讲解"}
          >
            {reader}
          </aside>
        )}
      </div>
    </section>
  );
}
