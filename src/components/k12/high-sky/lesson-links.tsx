"use client";
import { useState } from "react";

import Link from "@/components/blocks/directory-link";
import { k12LessonHref, k12Topic, k12Topics } from "@/data/k12";
import { companionLinks, type SkyStar, skyStars } from "@/data/k12/high-sky";
import { priorReason } from "@/data/k12/sky-prerequisites";
export function LessonLinks({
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
      <h2>这些知识怎样连起来</h2>
      <h3>建议先学</h3>
      <ul>
        {star.topic.prerequisites.map((id) => (
          <li key={id}>
            {topicLink(id)}
            {skyStars.has(id) && <span>{priorReason[star.id]?.[id]}</span>}
          </li>
        ))}
      </ul>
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
export function ShareStar({ id }: { id: string }) {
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
