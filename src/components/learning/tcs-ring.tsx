"use client";

import { useId } from "react";

import papers from "@/data/tcs-papers.json";

const byVenue = new Map<string, number>();
for (const paper of papers)
  byVenue.set(paper.venue, (byVenue.get(paper.venue) ?? 0) + 1);
const ranked = [...byVenue].sort(
  ([a, n], [b, m]) => m - n || a.localeCompare(b, "en"),
);
const tail = ranked.slice(5);
const remaining = new Set(tail.map(([name]) => name));
const other = "all-other-venues";
const groups = ranked.slice(0, 5).map(([name, count]) => ({ name, count }));
if (tail.length)
  groups.push({ name: other, count: tail.reduce((sum, [, n]) => sum + n, 0) });
const shades = [
  "#3d665c",
  "#996e52",
  "#69758b",
  "#827084",
  "#70805a",
  "#aaa99a",
];
export function matchesVenue(name: string, filter: string) {
  return !filter || (filter === other ? remaining.has(name) : name === filter);
}
function point(fraction: number) {
  const angle = (fraction - 0.25) * Math.PI * 2;
  // Fixed precision keeps server and client markup identical (no hydration mismatch).
  return [55 + 42 * Math.cos(angle), 55 + 42 * Math.sin(angle)]
    .map((v) => v.toFixed(3))
    .join(" ");
}
export function VenueRing({
  en,
  venue,
  choose,
}: {
  en: boolean;
  venue: string;
  choose: (v: string) => void;
}) {
  const id = useId();
  const count = papers.filter((p) => matchesVenue(p.venue, venue)).length;
  const label = (name: string) =>
    name === other ? (en ? "Other journals" : "其余期刊") : name;
  let seen = 0;
  return (
    <figure className="tcs-paper-chart tcs-ring">
      <figcaption>
        {en ? "Journals in this selection" : "这批论文来自哪些期刊"}
      </figcaption>
      <div className="tcs-ring-body">
        <svg viewBox="0 0 110 110" role="img" aria-labelledby={id}>
          <title id={id}>
            {en ? "Selected editions by journal" : "选读篇目按期刊分布"}
          </title>
          {groups.map(({ name, count: n }, i) => {
            const start = seen / papers.length;
            seen += n;
            const end = seen / papers.length;
            const selected =
              venue === name || (name === other && remaining.has(venue));
            const path = `M ${point(start)} A 42 42 0 ${end - start > 0.5 ? 1 : 0} 1 ${point(end)}`;
            return (
              <path
                key={name}
                data-venue={name}
                d={path}
                fill="none"
                stroke={shades[i]}
                strokeWidth={selected ? 13 : 10}
                opacity={venue && !selected ? 0.45 : 1}
                onClick={() => choose(name)}
              >
                <title>{`${label(name)} · ${n}`}</title>
              </path>
            );
          })}
          <text x="55" y="59" textAnchor="middle">
            {count}
          </text>
        </svg>
        <div className="tcs-venue-list">
          {groups.map(({ name, count: n }, i) => (
            <button
              key={name}
              onClick={() => choose(name)}
              aria-pressed={venue === name}
            >
              <i aria-hidden="true" style={{ backgroundColor: shades[i] }} />
              {label(name)} <b>{n}</b>
            </button>
          ))}
          {tail.length > 0 && (
            <details>
              <summary>
                {en ? "Individual journals in this group" : "查看其余各刊"}
              </summary>
              {tail.map(([name, n]) => (
                <button
                  key={name}
                  onClick={() => choose(name)}
                  aria-pressed={venue === name}
                >
                  {name} <b>{n}</b>
                </button>
              ))}
            </details>
          )}
        </div>
      </div>
    </figure>
  );
}
