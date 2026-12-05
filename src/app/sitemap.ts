import { MetadataRoute } from "next";

import { courseAtlases } from "@/data/course-maps";
import { k12Atlases, k12LessonHref, k12Topics, k12Updated } from "@/data/k12";
import { highSkyUpdated, observationHref } from "@/data/k12/high-sky";
import { skyStudies, studySlug } from "@/data/k12/sky-studies";
import { schoolSubjects, subjectHref } from "@/data/k12-subjects";
import { subjectAtlases } from "@/data/k12-subjects/atlas";
import { chapterPath, learningCourses } from "@/data/learning";
import {
  getLearningItem,
  learningCatalog,
  learningItemHref,
} from "@/data/learning/catalog";
import {
  physicsFormulaHref,
  physicsFormulaUpdated,
} from "@/data/physics-formulas";
import { midtermHref, midtermUpdated } from "@/data/physics-midterm";
import {
  mockExamHref,
  mockExamUpdated,
} from "@/data/physics-midterm/mock-exam";
import { siteConfig } from "@/data/site";
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/routing";
import { getBlogPosts } from "@/lib/blog";
import { postUpdatedDate } from "@/lib/blog-source";

export const dynamic = "force-static";

const siteUrl = siteConfig.url;
function localePathPrefix(locale: string): string {
  return locale === DEFAULT_LOCALE ? "" : `/${locale}`;
}

type ChangeFrequency =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never"
  | undefined;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticPages = [
    "",
    "/blog",
    "/links",
    "/learning",
    "/learning/lean-lab/handout",
  ];

  const chapterPages = LOCALES.flatMap((locale) =>
    learningCourses.flatMap((course) =>
      course.chapters.slice(1).map((chapter) => ({
        url:
          siteUrl +
          localePathPrefix(locale) +
          chapterPath(course.slug, chapter.id),
        lastModified: new Date(getLearningItem(course.slug).updated),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ),
  );

  const courseMapPages = courseAtlases.flatMap((atlas) =>
    LOCALES.map((locale) => ({
      url: siteUrl + localePathPrefix(locale) + atlas.href,
      lastModified: new Date(atlas.updated),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  );
  const catalogPages = learningCatalog.flatMap((item) =>
    (item.localized ? LOCALES : [DEFAULT_LOCALE]).map((locale) => ({
      url: siteUrl + learningItemHref(item, locale === "en" ? "en" : "zh"),
      lastModified: new Date(item.updated),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  );

  const pages = LOCALES.flatMap((locale) => {
    return staticPages.map((page) => ({
      url: `${siteUrl}${locale === DEFAULT_LOCALE ? "" : `/${locale}`}${page}`,
      changeFrequency: (["", "/blog"].includes(page)
        ? "weekly"
        : "monthly") as ChangeFrequency,
      priority: page === "" ? 1.0 : page === "/blog" ? 0.8 : 0.5,
    }));
  });

  const allBlogSitemapEntries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    const posts = await getBlogPosts(locale);
    posts.forEach((post) => {
      const slugPart = post.slug.replace(/^\//, "").replace(/^blogs\//, "");
      if (slugPart) {
        allBlogSitemapEntries.push({
          url: `${siteUrl}${localePathPrefix(locale)}/blog/${slugPart}`,
          lastModified: new Date(postUpdatedDate(post.metadata)),
          changeFrequency: "monthly" as ChangeFrequency,
          priority: 0.7,
        });
      }
    });
  }

  const uniqueBlogPostEntries = Array.from(
    new Map(allBlogSitemapEntries.map((entry) => [entry.url, entry])).values(),
  );

  return [
    ...pages,
    ...LOCALES.map((locale) => ({
      url: siteUrl + localePathPrefix(locale) + mockExamHref,
      lastModified: new Date(mockExamUpdated),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...LOCALES.map((locale) => ({
      url: siteUrl + localePathPrefix(locale) + midtermHref,
      lastModified: new Date(midtermUpdated),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...catalogPages,
    ...courseMapPages,
    ...LOCALES.flatMap((locale) =>
      skyStudies.map((study) => ({
        url:
          siteUrl +
          localePathPrefix(locale) +
          observationHref(studySlug(study)),
        lastModified: new Date(highSkyUpdated),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ),
    ...LOCALES.map((locale) => ({
      url: siteUrl + localePathPrefix(locale) + physicsFormulaHref,
      lastModified: new Date(physicsFormulaUpdated),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...LOCALES.map((locale) => ({
      url: siteUrl + localePathPrefix(locale) + "/learning/math-lab/fft",
      lastModified: new Date("2026-11-26"),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...LOCALES.flatMap((locale) =>
      ["mst", "matrices", "directed-graphs"].map((slug) => ({
        url: siteUrl + localePathPrefix(locale) + "/learning/math-lab/" + slug,
        lastModified: new Date("2026-11-26"),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
    ),
    ...LOCALES.map((locale) => ({
      url:
        siteUrl + localePathPrefix(locale) + "/learning/math-lab/fft/handout",
      lastModified: new Date("2026-11-27"),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...LOCALES.map((locale) => ({
      url: siteUrl + localePathPrefix(locale) + "/learning/math-lab/rotations",
      lastModified: new Date("2026-10-06"),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...LOCALES.map((locale) => ({
      url: siteUrl + localePathPrefix(locale) + "/learning/math-lab/galois",
      lastModified: new Date("2026-10-06"),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...LOCALES.map((locale) => ({
      url: siteUrl + localePathPrefix(locale) + "/learning/math-lab/folding",
      lastModified: new Date("2026-11-10"),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...LOCALES.map((locale) => ({
      url: siteUrl + localePathPrefix(locale) + "/learning/math-lab/klotski",
      lastModified: new Date("2026-11-10"),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...LOCALES.flatMap((locale) =>
      [
        ...k12Atlases.map((atlas) => atlas.href),
        ...subjectAtlases.map((atlas) => atlas.href),
        ...schoolSubjects.map((subject) => subjectHref(subject.id)),
        ...k12Topics.map((topic) => k12LessonHref(topic.id)),
        "/learning/math-lab/factorization",
      ].map((href) => ({
        url: siteUrl + localePathPrefix(locale) + href,
        lastModified: new Date(
          href === "/learning/k12/high" ? highSkyUpdated : k12Updated,
        ),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ),
    ...chapterPages,
    ...uniqueBlogPostEntries,
  ];
}
