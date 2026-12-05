"use client";
import "../../cosmos/cosmos.css";
import "./sky.css";
import "./math-cosmos.css";
import "katex/dist/katex.min.css";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import type { CosmosLens } from "@/components/cosmos/model";
import { k12LessonHref, k12LevelLabel } from "@/data/k12";
import {
  constellations,
  groupForStar,
  observationHref,
  skyStars,
} from "@/data/k12/high-sky";
import { skyRoutes } from "@/data/k12/high-sky-routes";
import { mathCosmos } from "@/data/k12/math-cosmos";
import { families } from "@/data/k12/sky-families";
import { formulaNotes } from "@/data/k12/sky-formula-notes";
import { skyInquiries } from "@/data/k12/sky-inquiries";
import {
  skyStudies,
  studyById,
  studyConnections,
  studySlug,
} from "@/data/k12/sky-studies";

import { LessonLinks, ShareStar } from "./lesson-links";
import { ReaderContents } from "./reader-contents";
import {
  ReadingArticle,
  type ReadingHistory,
  visitStar as navigate,
} from "./reading-article";
import { SkySearch } from "./sky-search";
const StudyRoute = dynamic(() =>
  import("./study-route").then((m) => m.StudyRoute),
);
const Cosmos = dynamic(() => import("@/components/cosmos/cosmos-3d"), {
  ssr: false,
  loading: () => (
    <section className="tcs-cosmos math-cosmos-loading" aria-busy="true">
      <header className="tcs-cosmos-title">
        <h1>高中数学星图</h1>
      </header>
      <a className="tcs-cosmos-papers" href="#learning-index">
        学习索引 ↓
      </a>
    </section>
  ),
});
const Lesson = dynamic(() => import("./sky-lesson"), {
  loading: () => <p role="status">正在载入讲义…</p>,
});
const Formula = dynamic(() =>
  import("@/components/math-lab/galois-shared").then((m) => m.MathFormula),
);
const Check = dynamic(() => import("./star-check"));
const StudyReader = dynamic(() => import("./study-reader"));
function subscribe(notify: () => void) {
  window.addEventListener("hashchange", notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener("hashchange", notify);
    window.removeEventListener("popstate", notify);
  };
}
function snapshot() {
  return location.hash.slice(1);
}
export function HighSky({ locale }: { locale: "zh" | "en" }) {
  const prefix = locale === "en" ? "/en" : "";
  const hash = useSyncExternalStore(subscribe, snapshot, () => "");
  const [via, stop] = hash.split("/");
  const route = skyRoutes.find(
    (r) => "via-" + r.id === via && r.nodes.includes(stop),
  );
  const id = route ? stop : hash;
  const node = mathCosmos.nodes.get(id);
  const star = skyStars.get(id),
    study = studyById.get(id);
  const group = star
    ? groupForStar(id)
    : constellations.find((g) => "sky-" + g.id === id || g.id === study?.field);
  const [readingHistory] = useState<ReadingHistory>(() => new Map());
  const [lens, setLens] = useState<CosmosLens>("research");
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (node) title.current?.focus({ preventScroll: true });
  }, [node]);
  function select(next: string) {
    navigate(
      route?.nodes.includes(next) ? "via-" + route.id + "/" + next : next,
    );
  }
  const jump = (target: string, label?: string) => (
    <button key={target} onClick={() => select(target)}>
      {label ?? mathCosmos.nodes.get(target)?.mapLabel?.zh}
    </button>
  );
  const problems = (field: string) =>
    skyStudies.filter((s) => s.field === field);
  const linkedStudies = star
    ? skyStudies.filter((s) => s.connections.some(([key]) => key === id))
    : [];
  const reader =
    node && group ? (
      <ReadingArticle
        store={readingHistory}
        key={hash}
        hash={hash}
        kind={star ? "lesson" : study ? "study" : "field"}
        onSelect={select}
      >
        <div className="tcs-article-main">
          <header>
            <span className="tcs-kicker">
              {group.title} ·{" "}
              {star
                ? k12LevelLabel[star.topic.level]
                : study
                  ? "综合问题"
                  : "知识分支"}
            </span>
            <h1 tabIndex={-1} ref={title}>
              {node.title.zh}
            </h1>
          </header>
          {route && (
            <StudyRoute
              route={route}
              step={id}
              select={navigate}
              prefix={prefix}
            />
          )}
          {star ? (
            <>
              <p className="tcs-dek">{skyInquiries[id][0]}</p>
              <p className="math-sky-insight">{skyInquiries[id][1]}</p>
              <div className="math-sky-formula">
                <Formula value={star.topic.formula} />
                {formulaNotes[id] && <p>{formulaNotes[id]}</p>}
              </div>
              <Lesson id={id} />
              <Check id={id} />
              <LessonLinks star={star} prefix={prefix} onSelect={select} />
              {linkedStudies.length > 0 && (
                <section className="math-sky-links">
                  <h2>用在这些问题里</h2>
                  {linkedStudies.map((s) => (
                    <button key={s.id} onClick={() => select(s.id)}>
                      <b>{s.label}</b>
                      <span>{s.connections.find(([k]) => k === id)?.[1]}</span>
                    </button>
                  ))}
                </section>
              )}
              <footer>
                <Link href={prefix + k12LessonHref(id)}>打开独立讲义 ↗</Link>
                <ShareStar id={id} />
              </footer>
            </>
          ) : study ? (
            <>
              <StudyReader id={study.id} experiment={studySlug(study)} />
              <section className="math-sky-links">
                <h2>推导用到的知识</h2>
                {study.connections.map(([key, reason]) => (
                  <button key={key} onClick={() => select(key)}>
                    <b>{skyStars.get(key)?.label}</b>
                    <span>{reason}</span>
                  </button>
                ))}
              </section>
              <StudyNeighbours id={id} select={select} />
              <footer>
                <Link href={prefix + observationHref(studySlug(study))}>
                  打开独立题解 ↗
                </Link>
                <ShareStar id={id} />
              </footer>
            </>
          ) : (
            <>
              <p className="tcs-dek">{families[group.id].lead}</p>
              <StudyReader id={id} />
              <h2>这一章怎么读</h2>
              {families[group.id].branches.map(([hub, ...rest]) => (
                <div className="math-sky-family" key={hub}>
                  <h3>{jump(hub)}</h3>
                  <p>{skyStars.get(hub)!.topic.goal}。</p>
                  <div>{rest.map((k) => jump(k))}</div>
                </div>
              ))}
              <h2>把知识用在一道题里</h2>
              <div className="math-sky-links">
                {problems(group.id).map((s) => (
                  <button key={s.id} onClick={() => select(s.id)}>
                    <b>{s.title}</b>
                    <span>{s.question}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <ReaderContents selected={id} />
      </ReadingArticle>
    ) : undefined;
  return (
    <div className="hs-atlas math-cosmos">
      <Cosmos
        atlas={mathCosmos}
        locale={locale}
        lens={lens}
        onLens={setLens}
        title={locale === "en" ? "High-school mathematics" : "高中数学星图"}
        subtitle="一条弦的中点走过哪里？怎样用一次乘法记下两个转角？"
        indexLabel={
          locale === "en"
            ? `Study index · ${skyStudies.length} problems ↓`
            : `学习索引 · ${skyStudies.length} 道综合题 ↓`
        }
        onSelect={select}
        selected={node?.id ?? null}
        onClose={() => navigate("")}
        reader={reader ?? null}
      />
      <section id="learning-index" className="math-sky-index">
        <header>
          <h2>学习索引</h2>
          <SkySearch onSelect={select} />
        </header>
        <nav aria-label="学习目录">
          <a href="#observations">综合问题 ↓</a>
          <a href="#catalog">逐节讲义 ↓</a>
          <Link href={prefix + "/learning/k12/mathematics"}>
            中小学数学总览 ↗
          </Link>
        </nav>
        {locale === "en" && (
          <p lang="en">The lesson texts and worked problems are in Chinese.</p>
        )}
        <h3>学习路线</h3>
        <div className="math-sky-routes">
          {skyRoutes.map((r) => (
            <button
              key={r.id}
              onClick={() => navigate("via-" + r.id + "/" + r.nodes[0])}
            >
              {r.title}
            </button>
          ))}
        </div>
        <h3 id="observations">综合问题</h3>
        {constellations.map((g) => (
          <section key={g.id} className="math-sky-index-row" id={"sky-" + g.id}>
            {jump("sky-" + g.id, g.title)}
            <div>
              {problems(g.id).map((s) => (
                <a
                  key={s.id}
                  href={prefix + observationHref(studySlug(s))}
                  onClick={(event) => {
                    if (
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey
                    )
                      return;
                    event.preventDefault();
                    select(s.id);
                  }}
                >
                  {s.title}
                </a>
              ))}
            </div>
          </section>
        ))}
      </section>
    </div>
  );
}

function StudyNeighbours({
  id,
  select,
}: {
  id: string;
  select: (id: string) => void;
}) {
  const pairs = studyConnections.filter(([a, b]) => a === id || b === id);
  if (!pairs.length) return null;
  return (
    <section className="math-sky-links">
      <h2>换一道题用同一思路</h2>
      {pairs.map(([a, b, reason]) => {
        const next = studyById.get(a === id ? b : a)!;
        return (
          <button key={next.id} onClick={() => select(next.id)}>
            <b>{next.label}</b>
            <span>{reason}</span>
          </button>
        );
      })}
    </section>
  );
}
