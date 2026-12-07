import "katex/dist/katex.min.css";
import "../math-map/math-map.css";
import "./tcs-map.css";
import "./tcs-sky.css";
import "./tcs-cosmos.css";
import "./tcs-core.css";

import type { Metadata } from "next";

import { TcsInkMap } from "@/components/learning/tcs-ink-map";
import { TcsPapers } from "@/components/learning/tcs-papers";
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
      {/* Page-only web fonts, split by character range so only what is shown is fetched. */}
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&display=swap"
        precedence="default"
      />
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/@free-fonts/zhuque-fangsong@1.0.0/zhuque-fangsong.css"
        precedence="default"
      />
      <div className="mathmap-shell tcs-shell">
        <TcsInkMap
          locale={language}
          title={item.title[language]}
          subtitle={
            en
              ? "How much communication can low rank save? When do two proofs collapse into one idea?"
              : "低秩能省下多少通信？一段长证明，能否压成一个理由？"
          }
        />
        <TcsPapers en={en} />
      </div>
    </main>
  );
}
