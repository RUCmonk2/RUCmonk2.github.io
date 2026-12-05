import "@/app/[locale]/learning/learning.css";
import "@/app/[locale]/learning/math-map/math-map.css";
import "@/components/k12/k12.css";

import type { Metadata } from "next";

import { HighSky } from "@/components/k12/high-sky/high-sky";
import { K12Catalog } from "@/components/k12/k12-catalog";
import { constructMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return constructMetadata({
    title:
      locale === "en" ? "High-school mathematics star atlas" : "高中数学星图",
    description:
      locale === "en"
        ? "Explore high-school mathematics through constellations, worked investigations, and Chinese study guides."
        : "沿数学星座探索函数、几何、数列与概率，动手调参数、做自测，再沿先修关系阅读讲义。",
    path: "/learning/k12/high",
    locale: locale === "en" ? "en" : "zh",
  });
}
export default async function Page({ params }: Props) {
  const { locale } = await params,
    language = locale === "en" ? "en" : "zh";
  return (
    <main className="notes-page k12-page mathmap-page tcs-page">
      <div className="k12-shell">
        <HighSky locale={language} />
        <K12Catalog locale={language} stage="high" />
      </div>
    </main>
  );
}
