"use client";

import { type CSSProperties, useEffect, useId, useRef, useState } from "react";

import { TcsKW } from "@/components/learning/tcs-kw";
import { TcsProofPair } from "@/components/learning/tcs-proof-pair";
import { TcsRectangle } from "@/components/learning/tcs-rectangle";
import { TcsSelfCheck } from "@/components/learning/tcs-self-check";
import { TcsRounding } from "@/components/learning/tcs-vertex";
import { MathFormula } from "@/components/math-lab/galois-shared";
import { DWELL_MS } from "@/components/math-map/dwell";
import { inkMark } from "@/components/math-map/ink-mark";
import { useDwellFocus } from "@/components/math-map/use-dwell-focus";
import type { LearningLocale } from "@/data/learning/types";
import { tcsEdges, type TcsNode, tcsNodes } from "@/data/tcs-map";
import paperShelf from "@/data/tcs-papers.json";

const byId = new Map(tcsNodes.map((node) => [node.id, node]));
const ink = new Map(tcsNodes.map((node) => [node.id, inkMark(node.id)]));
const radius = { core: 10.5, branch: 8, case: 10, research: 13 };
const smallScreen = "(max-width: 720px)";
const first = tcsNodes[0];
type View = "research" | "classic" | "fields";
const researchLayout: ReadonlyArray<readonly [string, number, number]> = [
  ["log-rank", 26, 34],
  ["rectangles", 55, 17],
  ["index", 81, 34],
  ["models", 42, 59],
  ["proof-simplification", 68, 71],
  ["logic", 83, 87],
  ["sorting-networks", 28, 85],
];
const researchMap = connect(
  researchLayout.map(([id, x, y]) => ({ node: byId.get(id)!, x, y })),
);
function viewFor(node: TcsNode): View {
  if (node.kind === "research") return "research";
  return node.kind === "case" ? "classic" : "fields";
}

function makeMap(cases: boolean) {
  const nodes = tcsNodes.filter(
    (node) => viewFor(node) === (cases ? "classic" : "fields"),
  );
  const rows = Math.ceil(nodes.length / 3);
  const points = nodes.map((node, i) => {
    const row = Math.floor(i / 3);
    return {
      node,
      x: [17, 50, 83][i % 3] + (row % 2 === 0 ? -1 : 1),
      y: ((row + 0.32 + [0.02, 0, 0.04][i % 3]) / rows) * 100,
    };
  });
  return connect(points);
}
function connect(points: Array<{ node: TcsNode; x: number; y: number }>) {
  const positions = new Map(points.map((p) => [p.node.id, p]));
  const lines = tcsEdges.flatMap(([a, b]) => {
    const from = positions.get(a),
      to = positions.get(b);
    return from && to ? [{ from, to }] : [];
  });
  return { points, lines };
}
const classicMap = makeMap(true);
const fieldMap = makeMap(false);

export function TcsInkMap({ locale }: { locale: LearningLocale }) {
  const [selected, setSelected] = useState(first);
  const sheet = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLElement>(null);
  const maskId = useId();
  const [labelBoxes, setLabelBoxes] = useState<
    { x: number; y: number; width: number; height: number }[]
  >([]);
  const en = locale === "en";
  const [view, setView] = useState<View>("research");
  const maps = { research: researchMap, classic: classicMap, fields: fieldMap };
  const map = maps[view];
  const related = tcsNodes.filter((other) =>
    tcsEdges.some(
      ([a, b]) =>
        (a === selected.id && b === other.id) ||
        (b === selected.id && a === other.id),
    ),
  );

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const labels = Array.from(
      element.querySelectorAll(".tcs-node-label,.tcs-route-label"),
    );
    const measure = () => {
      const frame = element.getBoundingClientRect();
      if (!frame.width || !frame.height) return;
      setLabelBoxes(
        labels.map((label) => {
          const box = label.getBoundingClientRect();
          return {
            x: ((box.left - frame.left - 2) * 100) / frame.width,
            y: ((box.top - frame.top - 1) * 100) / frame.height,
            width: ((box.width + 4) * 100) / frame.width,
            height: ((box.height + 2) * 100) / frame.height,
          };
        }),
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    labels.forEach((label) => observer.observe(label));
    return () => observer.disconnect();
  }, [view, selected.id, locale]);
  function choose(
    node: TcsNode,
    historyMode: "push" | "replace",
    showSheet: boolean,
    nextView: View = map.points.some((p) => p.node.id === node.id)
      ? view
      : viewFor(node),
  ) {
    setView(nextView);
    setSelected(node);
    const hash =
      "#" +
      (nextView === "research" && node.kind !== "research" ? "research/" : "") +
      node.id;
    if (location.hash !== hash) {
      if (historyMode === "push") history.pushState(history.state, "", hash);
      else history.replaceState(history.state, "", hash);
    }
    if (showSheet && matchMedia(smallScreen).matches && !sheet.current?.open)
      sheet.current?.showModal();
  }

  const { pending, queue, cancel } = useDwellFocus((id) => {
    const node = byId.get(id);
    if (node && !matchMedia(smallScreen).matches)
      choose(node, "replace", false);
  });

  useEffect(() => {
    function restore() {
      cancel();
      const fragment = location.hash.slice(1);
      const id =
        fragment === "tcs-map"
          ? (new URLSearchParams(location.search).get("topic") ?? "")
          : fragment;
      const research = id.startsWith("research/");
      const node = byId.get(research ? id.slice(9) : id);
      setView(
        research && researchMap.points.some((p) => p.node === node)
          ? "research"
          : viewFor(node ?? first),
      );
      setSelected(node ?? first);
      if (node && matchMedia(smallScreen).matches) {
        if (!sheet.current?.open) sheet.current?.showModal();
      } else sheet.current?.close();
    }
    function resize(event: MediaQueryListEvent) {
      cancel();
      if (!event.matches) sheet.current?.close();
    }
    const media = matchMedia(smallScreen);
    restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", cancel);
    media.addEventListener("change", resize);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", cancel);
      media.removeEventListener("change", resize);
    };
  }, [cancel]);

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
  const targetMethod = paperMethods[selected.id];
  const shelfMethod = paperShelf.some((paper) => paper.method === targetMethod)
    ? targetMethod
    : undefined;
  const reader = (
    <article className="tcs-topic" key={selected.id}>
      <h3>{selected.title[locale]}</h3>
      <p className="tcs-question">{selected.question[locale]}</p>
      <p>{selected.description[locale]}</p>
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
          onClick={() => sheet.current?.close()}
        >
          {en ? "Read papers using this method" : shelfMethod + " · 看论文"} ↘
        </a>
      )}
      <h4>{en ? "Connected topics" : "接着读"}</h4>
      <div className="tcs-related">
        {related.map((node) => (
          <button
            key={node.id}
            onClick={() => {
              cancel();
              choose(node, "push", true);
            }}
          >
            {node.title[locale]}
          </button>
        ))}
      </div>
    </article>
  );

  return (
    <section
      id="tcs-map"
      className="tcs-map"
      aria-label={en ? "Subject map" : "学科地图"}
    >
      <div className="tcs-map-heading">
        <div className="tcs-switch" aria-label={en ? "Map view" : "地图视图"}>
          {(["research", "classic", "fields"] as const).map((key) => (
            <button
              key={key}
              aria-pressed={view === key}
              onClick={() => {
                cancel();
                if (view !== key)
                  choose(maps[key].points[0].node, "push", false, key);
              }}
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
      <div className="tcs-workspace">
        <nav
          ref={stage}
          className="tcs-map-stage"
          data-view={view}
          aria-label={en ? "Topics" : "主题"}
          onWheel={cancel}
          style={{ "--tcs-dwell": DWELL_MS + "ms" } as CSSProperties}
        >
          <svg
            className="tcs-map-connections"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <mask
                id={maskId}
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="100"
                height="100"
              >
                <rect width="100" height="100" fill="white" />
                {labelBoxes.map((box, index) => (
                  <rect key={index} {...box} fill="black" />
                ))}
              </mask>
            </defs>
            <g mask={`url(#${maskId})`}>
              {map.lines.map(({ from, to }) => (
                <line
                  key={from.node.id + "-" + to.node.id}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  vectorEffect="non-scaling-stroke"
                  data-proof={
                    from.node.id === "log-rank" && to.node.id === "rectangles"
                  }
                  data-related={
                    from.node.id === selected.id || to.node.id === selected.id
                  }
                />
              ))}
            </g>
          </svg>
          {view === "research" &&
            (selected.id === "log-rank" || selected.id === "rectangles") && (
              <button
                className="tcs-route-label"
                onClick={() => {
                  cancel();
                  choose(
                    byId.get(
                      selected.id === "log-rank" ? "rectangles" : "log-rank",
                    )!,
                    "push",
                    true,
                  );
                }}
              >
                {en ? "Protocol leaf → rectangle" : "协议叶 → 单色矩形"}
              </button>
            )}
          {map.points.map(({ node, x, y }) => (
            <button
              key={node.id}
              className="tcs-map-node"
              data-topic={node.id}
              data-main-question={
                node.id === "log-rank" || node.id === "proof-simplification"
              }
              data-neighbor={related.includes(node)}
              aria-pressed={selected.id === node.id}
              aria-label={node.title[locale]}
              data-kind={node.kind}
              data-pending={pending === node.id}
              style={{ left: x + "%", top: "calc(" + y + "% - 22px)" }}
              onPointerMove={(e) => {
                if (
                  e.pointerType === "mouse" &&
                  !e.buttons &&
                  node.id !== selected.id &&
                  !matchMedia(smallScreen).matches
                )
                  queue(node.id);
              }}
              onPointerLeave={cancel}
              onPointerDown={cancel}
              onPointerCancel={cancel}
              onClick={() => {
                cancel();
                choose(node, "push", true);
              }}
            >
              <svg
                className="tcs-node-mark"
                viewBox="-22 -22 44 44"
                aria-hidden="true"
              >
                <g transform={"scale(" + radius[node.kind] + ")"}>
                  <path
                    className="tcs-ink-edge"
                    d={ink.get(node.id)}
                    transform="scale(1.28)"
                  />
                  <path className="tcs-ink-body" d={ink.get(node.id)} />
                  <path
                    className="tcs-ink-pool"
                    d={ink.get(node.id)}
                    transform="translate(-.17 .1) scale(.64)"
                  />
                </g>
                <circle
                  className="tcs-node-progress"
                  r="17.3"
                  pathLength="1"
                  transform="rotate(-90)"
                />
              </svg>
              <span className="tcs-node-label">
                {node.mapLabel?.[locale] ?? node.title[locale]}
              </span>
            </button>
          ))}
        </nav>
        <aside
          className="tcs-side"
          aria-label={en ? "Topic details" : "节点讲解"}
        >
          {reader}
        </aside>
      </div>
      <dialog
        ref={sheet}
        className="tcs-sheet"
        aria-label={selected.title[locale]}
      >
        <div className="tcs-sheet-bar">
          <button autoFocus onClick={() => sheet.current?.close()}>
            {en ? "Back to map" : "返回地图"} ×
          </button>
        </div>
        {reader}
      </dialog>
    </section>
  );
}
