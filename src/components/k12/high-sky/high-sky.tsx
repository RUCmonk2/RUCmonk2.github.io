"use client";

import "./sky.css";
import "katex/dist/katex.min.css";

import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Compass,
  Telescope,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  type CSSProperties,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { k12LessonHref, k12LevelLabel, k12Topic, k12Topics } from "@/data/k12";
import {
  companionLinks,
  constellations,
  groupForStar,
  observationHref,
  skyBridges,
  type SkyStar,
  skyStars,
} from "@/data/k12/high-sky";
import { skyRoutes } from "@/data/k12/high-sky-routes";

import { SkyChart } from "./chart";
import { StarFigure } from "./sky-art";
import { SkySearch } from "./sky-search";
import { StudyRoute } from "./study-route";

const Globe = dynamic(() => import("./celestial-globe"), {
  loading: () => (
    <div className="hs-chart hs-globe-loading" role="status">
      正在打开天球仪…
    </div>
  ),
});
const Formula = dynamic(() =>
  import("@/components/math-lab/galois-shared").then((m) => m.MathFormula),
);
const StarCheck = dynamic(() => import("./star-check"));
const SkyLesson = dynamic(() => import("./sky-lesson"), {
  loading: () => <p role="status">正在打开讲义…</p>,
});
function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener("hashchange", notify);
    window.removeEventListener("popstate", notify);
  };
}
function snapshot() {
  return window.location.hash.slice(1);
}
function goTo(hash: string) {
  const next = new URL(window.location.href);
  next.hash = hash;
  if (next.href !== window.location.href) {
    window.history.pushState(window.history.state, "", next.href);
    window.dispatchEvent(new Event("hashchange"));
  }
}
const featured = constellations.find((g) => g.id === "rotation")!;
export function HighSky({ locale }: { locale: "zh" | "en" }) {
  const prefix = locale === "en" ? "/en" : "";
  const hash = useSyncExternalStore(subscribe, snapshot, () => "");
  const [pathId, stop] = hash.split("/");
  const route = skyRoutes.find(
    (r) => "via-" + r.id === pathId && r.nodes.includes(stop),
  );
  const star = skyStars.get(route ? stop : hash);
  const group = star
    ? groupForStar(star.id)
    : constellations.find((g) => "sky-" + g.id === hash);
  const chartTop = useRef<HTMLDivElement>(null);
  const routeTop = useRef<HTMLDivElement>(null);
  const readerTitle = useRef<HTMLHeadingElement>(null);
  const focusAfter = useRef(false);
  const firstVisit = useRef(true);
  function select(id: string) {
    if (id === hash) {
      (star ? readerTitle.current : chartTop.current)?.focus();
      return;
    }
    focusAfter.current = true;
    goTo(id);
  }
  function chooseOnChart(id: string) {
    select(route?.nodes.includes(id) ? "via-" + route.id + "/" + id : id);
  }
  useEffect(() => {
    if (hash !== snapshot()) return;
    const direct = firstVisit.current && !!(star || group || hash === "sphere");
    firstVisit.current = false;
    if (!direct && !focusAfter.current) return;
    focusAfter.current = false;
    const target = route
      ? routeTop.current
      : star
        ? readerTitle.current
        : chartTop.current;
    target?.focus({ preventScroll: true });
    if (target) {
      const box = target.getBoundingClientRect();
      if (direct || box.top < 80 || box.top > window.innerHeight * 0.77)
        target.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [hash, group, route, star]);
  return (
    <div className="hs-atlas" lang="zh">
      <header className="hs-heading">
        <div>
          <h1>高中数学星图</h1>
          <p>
            沿着星座找知识点，也可以从一道题出发，看看不同章节怎样用到一起。
          </p>
        </div>
        <nav aria-label="星图内导航">
          <a href="#observations">
            <Telescope />
            跨章探究
          </a>
          <a href="#catalog">
            <BookOpen />
            逐节目录
          </a>
        </nav>
      </header>
      <div className="hs-tools">
        <label className="hs-picker">
          <Compass size={16} />
          <select
            aria-label="切换数学星座"
            value={
              hash === "sphere"
                ? "sphere"
                : route
                  ? "via-" + route.id
                  : (group?.id ?? "")
            }
            onChange={(e) => {
              const id = e.target.value;
              const path = skyRoutes.find((r) => "via-" + r.id === id);
              select(
                id === "sphere"
                  ? "sphere"
                  : path
                    ? id + "/" + path.nodes[0]
                    : id
                      ? "sky-" + id
                      : "",
              );
            }}
          >
            <option value="">全部星座</option>
            <option value="sphere">数学天球仪</option>
            <optgroup label="按主题探索">
              {constellations.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </optgroup>
            <optgroup label="按学习路线">
              {skyRoutes.map((r) => (
                <option key={r.id} value={"via-" + r.id}>
                  {r.title}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <SkySearch prefix={prefix} onSelect={select} />
      </div>
      {route && star && (
        <div ref={routeTop} tabIndex={-1} className="hs-route-anchor">
          <StudyRoute
            route={route}
            step={star.id}
            select={select}
            prefix={prefix}
          />
        </div>
      )}
      <div
        className="hs-workspace"
        data-reading={!!star}
        ref={chartTop}
        tabIndex={-1}
        aria-label={group?.title ?? "数学星图总览"}
      >
        <div className="hs-chart-column">
          {hash === "sphere" ? (
            <Globe onSelect={select} />
          ) : (
            <SkyChart
              key={group?.id ?? "overview"}
              group={group}
              selected={star?.id}
              onSelect={chooseOnChart}
            />
          )}
          {group ? (
            <div className="hs-chart-note">
              <Telescope size={19} />
              <div>
                <small>星座观测题</small>
                <Link href={prefix + observationHref(group.id)}>
                  {group.question}
                  <ArrowRight size={16} />
                </Link>
                <p className="hs-note-summary">{group.summary}</p>
              </div>
            </div>
          ) : (
            <div className="hs-chart-note">
              <Telescope size={21} />
              <div>
                <small>从欧拉公式开始 · 拓展</small>
                <Link href={prefix + observationHref(featured.id)}>
                  {featured.question}
                  <ArrowRight size={16} />
                </Link>
              </div>
              <span className="hs-equation" aria-hidden="true">
                e<sup>iπ</sup> + 1 = 0
              </span>
            </div>
          )}
        </div>
        {group && star && (
          <aside className="hs-reader" key={star.id} aria-label="知识点阅读">
            <div className="hs-reader-top">
              <small>
                {group.title} · {k12LevelLabel[star.topic.level]}
              </small>
              <button
                onClick={() => select("sky-" + group.id)}
                aria-label="收起知识点"
              >
                <X size={17} />
              </button>
            </div>
            <h2 ref={readerTitle} tabIndex={-1}>
              {star.topic.title}
            </h2>
            <p>{star.topic.goal}。</p>
            <div className="hs-representative">
              <Formula value={star.topic.formula} />
            </div>
            <StarCheck id={star.id} />
            <LessonLinks star={star} prefix={prefix} onSelect={chooseOnChart} />
            <div className="hs-read-actions">
              <Link href={prefix + k12LessonHref(star.id)}>
                <BookOpen size={16} />
                独立讲义
                <ArrowRight size={15} />
              </Link>
              <ShareStar id={star.id} />
            </div>
          </aside>
        )}
      </div>
      {star && <InlineReading key={star.id} star={star} />}
      {group && (
        <section className="hs-related-fields" aria-label="相邻星座">
          <h2>与其他章节的联系</h2>
          <ul>
            {skyBridges
              .filter(([a, b]) => group.id === a || group.id === b)
              .map(([a, b, reason]) => {
                const next = constellations.find(
                  (g) => g.id === (a === group.id ? b : a),
                )!;
                return (
                  <li key={next.id}>
                    <button onClick={() => select("sky-" + next.id)}>
                      {next.title}
                      <ArrowRight size={14} />
                    </button>
                    <p>{reason}</p>
                  </li>
                );
              })}
          </ul>
        </section>
      )}
      <section
        className="hs-notebooks"
        id="observations"
        aria-labelledby="hs-notebooks-title"
      >
        <header>
          <div>
            <h2 id="hs-notebooks-title">跨章节观测手记</h2>
            <p>每一篇都有一幅可以调参数的图、一段推导和一道变式题。</p>
          </div>
          <a href="#catalog">
            找单节讲义 <ArrowDown size={14} />
          </a>
        </header>
        <div className="hs-notebooks-grid">
          {[featured, ...constellations.filter((g) => g !== featured)].map(
            (g) => (
              <Link
                key={g.id}
                prefetch={false}
                href={prefix + observationHref(g.id)}
                style={{ "--star": g.color } as CSSProperties}
              >
                <div className="hs-notebook-field">
                  <StarFigure group={g} />
                  <span>{g.title}</span>
                </div>
                <h3>{g.question}</h3>
                <ArrowRight className="hs-notebook-arrow" size={16} />
              </Link>
            ),
          )}
        </div>
      </section>
    </div>
  );
}

function LessonLinks({
  star,
  prefix,
  onSelect,
}: {
  star: SkyStar;
  prefix: string;
  onSelect: (id: string) => void;
}) {
  const after = k12Topics.filter(
    (t) => t.stage === "high" && t.prerequisites.includes(star.id),
  );
  function topicLink(id: string) {
    const t = k12Topic(id)!;
    return t.stage === "high" ? (
      <button onClick={() => onSelect(id)} key={id}>
        {skyStars.get(id)!.label}
      </button>
    ) : (
      <Link href={prefix + k12LessonHref(id)} key={id}>
        {t.title} ↗
      </Link>
    );
  }
  return (
    <div className="hs-connections">
      <h3>先修知识</h3>
      <div>{star.topic.prerequisites.map(topicLink)}</div>
      {after.length > 0 && (
        <>
          <h3>学完可接着读</h3>
          <div>{after.map((t) => topicLink(t.id))}</div>
        </>
      )}
      {companionLinks
        .filter(([a, b]) => a === star.id || b === star.id)
        .map(([a, b, note]) => (
          <p key={a + b}>
            {topicLink(a === star.id ? b : a)}
            {note}
          </p>
        ))}
    </div>
  );
}
function InlineReading({ star }: { star: SkyStar }) {
  const [opened, setOpened] = useState(false);
  return (
    <details
      className="hs-inline"
      onToggle={(e) => setOpened(e.currentTarget.open)}
    >
      <summary>
        <BookOpen size={17} />
        <span>在图下阅读《{star.topic.title}》</span>
      </summary>
      {opened && <SkyLesson id={star.id} />}
    </details>
  );
}

function ShareStar({ id }: { id: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const [url, setUrl] = useState("");
  async function copy() {
    const address = new URL(window.location.href);
    address.hash = id;
    try {
      await navigator.clipboard.writeText(address.href);
      setStatus("copied");
    } catch {
      setUrl(address.href);
      setStatus("manual");
    }
  }
  return (
    <div className="hs-share">
      <button type="button" onClick={copy}>
        复制星点链接
      </button>
      <span role="status">{status === "copied" ? "已复制" : ""}</span>
      {status === "manual" && (
        <label>
          可复制这个地址
          <input
            aria-label="星点链接"
            readOnly
            value={url}
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}
    </div>
  );
}
