"use client";

import { useEffect, useState } from "react";

import papers from "@/data/tcs-papers.json";

import { MethodHeatmap } from "./tcs-charts";
import { matchesVenue, VenueRing } from "./tcs-ring";

const methods = [...new Set(papers.map((paper) => paper.method))].sort();
const glossary: Record<string, string> = {
  证明度量: "Proof measures",
  计数归约: "Counting reductions",
  矩形分解: "Rectangles",
  通信下界: "Communication lower bounds",
  随机抽样: "Sampling",
  归约: "Reductions",
  松弛与舍入: "Relaxation & rounding",
  对偶证书: "Dual certificates",
  势函数: "Potentials",
  稀疏化: "Sparsification",
  谱方法: "Spectral methods",
  降随机化: "Derandomization",
  组合构造: "Constructions",
  秩与维数: "Rank & dimension",
  参数化: "Parameters",
  代数化: "Algebraization",
  限制与下界: "Restrictions",
  分隔与递归: "Separators",
  局部检验: "Local checks",
};
const topicByMethod: Record<string, string> = {
  证明度量: "proof-simplification",
  矩形分解: "log-rank",
  通信下界: "index",
  随机抽样: "mst",
  松弛与舍入: "vertex-cover",
  稀疏化: "graph-streams",
  秩与维数: "matrix-exponent",
  参数化: "eth",
  局部检验: "logic",
  分隔与递归: "algorithms",
  归约: "complexity",
};
function methodName(method: string, en: boolean) {
  return (en && glossary[method]) || method;
}
export function TcsPapers({ en }: { en: boolean }) {
  const [method, setMethod] = useState("");
  const [query, setQuery] = useState("");
  const [decade, setDecade] = useState<number | null>(null);
  const [venue, setVenue] = useState("");
  useEffect(() => {
    function follow() {
      if (location.hash === "#papers") {
        const m = new URLSearchParams(location.search).get("method") || "";
        if (methods.includes(m)) {
          setMethod(m);
          setQuery("");
          setDecade(null);
          setVenue("");
          document.getElementById("papers")?.scrollIntoView();
        }
      }
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  const selected = papers.filter(
    (paper) =>
      (!decade || Math.floor(paper.year / 10) * 10 === decade) &&
      matchesVenue(paper.venue, venue) &&
      (!method || paper.method === method) &&
      [
        paper.title,
        paper.authors,
        paper.venue,
        paper.year.toString(),
        paper.idea,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  selected.sort(
    (a, b) =>
      methods.indexOf(a.method) - methods.indexOf(b.method) ||
      a.year - b.year ||
      a.title.localeCompare(b.title, "en"),
  );
  return (
    <section
      className="tcs-papers"
      id="papers"
      aria-labelledby="tcs-papers-title"
    >
      <header>
        <h2 id="tcs-papers-title">
          {en ? "Research moves in papers" : "论文里的研究手法"}
        </h2>
        <p>
          {en
            ? "Selected papers and the step that changes each problem. Reading notes in Chinese."
            : "换一种表示、找一张证书、删去大部分边。沿着论文中真正改变问题的那一步读。"}
        </p>
      </header>
      <div className="tcs-distributions">
        <MethodHeatmap
          en={en}
          method={method}
          decade={decade}
          select={(m, d) => {
            setQuery("");
            setMethod(m);
            setDecade(d);
            setVenue("");
          }}
        />
        <VenueRing
          en={en}
          venue={venue}
          choose={(v) => {
            setQuery("");
            setMethod("");
            setDecade(null);
            setVenue(v);
          }}
        />
      </div>
      {(method || query || decade || venue || false) && (
        <a className="tcs-filter-jump" href="#tcs-paper-results">
          {en
            ? `Read ${selected.length} matching papers ↓`
            : `查看筛出的 ${selected.length} 篇论文 ↓`}
        </a>
      )}{" "}
      <div className="tcs-paper-filters">
        <label>
          {en ? "Find a paper" : "找论文"}
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={en ? "Title, author, or year" : "题名、作者、年份"}
          />
        </label>
        <label>
          {en ? "Method" : "研究手法"}
          <select
            value={method}
            onChange={(e) => {
              setMethod(e.target.value);
              setDecade(null);
              setVenue("");
            }}
          >
            <option value="">{en ? "All methods" : "全部手法"}</option>
            {methods.map((m) => (
              <option value={m} key={m}>
                {methodName(m, en)}
              </option>
            ))}
          </select>
        </label>
        {(method || query || decade || venue) && (
          <button
            onClick={() => {
              setMethod("");
              setQuery("");
              setDecade(null);
              setVenue("");
            }}
          >
            {en ? "Show all papers" : "显示全部论文"}
          </button>
        )}
      </div>
      <p role="status" id="tcs-paper-results" className="tcs-paper-count">
        {selected.length === papers.length
          ? en
            ? `${papers.length} selected papers`
            : `选读 ${papers.length} 篇`
          : en
            ? `${selected.length} of ${papers.length} papers`
            : `筛出 ${selected.length} / ${papers.length} 篇`}
      </p>
      <ul className="tcs-paper-list">
        {selected.map((paper, index) => (
          <li
            key={paper.doi}
            data-group-start={selected[index - 1]?.method !== paper.method}
          >
            <div className="tcs-paper-meta">
              <time>{paper.year}</time>
              {!method && <span>{methodName(paper.method, en)}</span>}
            </div>
            <div>
              <h3>
                <a href={`https://doi.org/${paper.doi}`}>{paper.title}</a>
              </h3>
              <small>
                {paper.authors} · {paper.venue}
              </small>
              <p lang="zh">{paper.idea}</p>
              {topicByMethod[paper.method] && (
                <a
                  className="tcs-paper-return"
                  href={
                    "?topic=" +
                    encodeURIComponent(topicByMethod[paper.method]) +
                    "#tcs-map"
                  }
                >
                  {en ? "Explore the related topic" : "读图中相连的问题"} ↗
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
      {selected.length === 0 && (
        <button
          onClick={() => {
            setMethod("");
            setQuery("");
            setDecade(null);
            setVenue("");
          }}
        >
          {en ? "Clear filters" : "清除筛选"}
        </button>
      )}
    </section>
  );
}
