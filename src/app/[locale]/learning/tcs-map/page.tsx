import "katex/dist/katex.min.css";
import "../math-map/math-map.css";
import "./tcs-map.css";

import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { TcsPapers } from "@/components/learning/tcs-papers";
import { TcsInkMap } from "@/components/learning/tcs-ink-map";
import { getLearningItem } from "@/data/learning/catalog";
import { constructMetadata } from "@/lib/metadata";

const item = getLearningItem("tcs-map");

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const language = locale === "en" ? "en" : "zh";
  return constructMetadata({
    title: item.title[language],
    description: item.description[language],
    path: item.href,
    locale: language,
  });
}

export default async function TcsMapPage({ params }: Props) {
  const { locale } = await params;
  const en = locale === "en";
  const language = en ? "en" : "zh";

  return (
    <main
      data-edition={process.env.GITHUB_SHA?.slice(0, 12)}
      className="notes-page mathmap-page tcs-page"
    >
      <div className="mathmap-shell tcs-shell">
        <Link className="notes-back" href={en ? "/en/learning" : "/learning"}>
          <ArrowLeft size={14} aria-hidden="true" />
          {en ? "Back to learning" : "返回学习目录"}
        </Link>
        <header className="tcs-hero">
          <h1>{item.title[language]}</h1>
          <p>
            {en
              ? "How much communication can low rank save? When do two proofs collapse into one idea? Follow the questions back to their papers."
              : "低秩能省下多少通信？一段长证明，能否压成一个理由？沿着问题读到引理与原论文。"}
          </p>
        </header>
        <TcsInkMap locale={language} />
        <TcsPapers en={en} />
      </div>
    </main>
  );
}
