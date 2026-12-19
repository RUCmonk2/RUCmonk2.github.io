import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { Locale } from "next-intl";

import Link, { WarmRoute } from "@/components/blocks/directory-link";
import { CourseDrawing } from "@/components/learning/course-drawing";
import { learningCourses, type LearningLocale } from "@/data/learning";
import {
  learningCatalog,
  learningCategories,
  learningItemHref,
} from "@/data/learning/catalog";
import { constructMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return constructMetadata({
    title: locale === "en" ? "Learning" : "学习",
    description:
      locale === "en"
        ? "Course notes and practical guides, together in one learning directory."
        : "按课程打基础，围绕具体问题动手实践。课程笔记、代码伴读与技术指南的统一目录。",
    path: "/learning",
    locale: locale as Locale,
  });
}

export default async function LearningPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const language: LearningLocale = locale === "en" ? "en" : "zh";
  const isEnglish = language === "en";
  const prefix = isEnglish ? "/en" : "";
  const courses = learningCatalog.filter((item) => item.category === "course");
  const mathematics = learningCatalog.filter(
    (item) => item.category === "math",
  );
  const schools = learningCatalog.filter((item) => item.category === "school");
  const atlases = learningCatalog.filter((item) => item.category === "atlas");
  const people = learningCatalog.filter((item) => item.category === "people");
  const guides = learningCatalog.filter((item) => item.category === "guide");

  return (
    <main className="notes-page notes-library">
      <div className="notes-library-shell">
        <WarmRoute href={prefix + "/learning/k12/"} />
        <Link className="notes-back" href={prefix || "/"}>
          <ArrowLeft size={14} aria-hidden="true" />
          {isEnglish ? "Back home" : "返回主页"}
        </Link>
        <header className="notes-library-heading">
          <div>
            <span className="notes-overline">A PERSONAL STUDY / LEARNING</span>
            <h1>
              {isEnglish
                ? "Learn, then put it into practice."
                : "学习，也动手实践。"}
            </h1>
          </div>
          <p>
            {isEnglish
              ? "Follow a course to build foundations, or a practical guide to work through a specific task."
              : "沿着课程打基础，也围绕一个具体问题，逐步理解、动手和验证。"}
          </p>
        </header>
        <Link
          className="learning-lab-entry"
          href={prefix + "/learning/math-lab/"}
        >
          <span>
            <strong>{isEnglish ? "Mathematics Lab" : "数学实验室"}</strong>
            <small>
              {isEnglish
                ? "FFT, rotating cubes, paper folds, and sliding puzzles"
                : "FFT、三维旋转、折纸和华容道"}
            </small>
          </span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <nav
          className="learning-jump-links"
          aria-label={isEnglish ? "Learning categories" : "学习分类"}
        >
          {learningCategories.map((category) => (
            <a href={"#" + category.anchor} key={category.id}>
              {category.title[language]}
              <span>
                {String(
                  learningCatalog.filter(
                    (item) => item.category === category.id,
                  ).length,
                ).padStart(2, "0")}
              </span>
              <ArrowRight size={14} aria-hidden="true" />
            </a>
          ))}
        </nav>

        <section
          className="learning-section"
          id="courses"
          aria-labelledby="courses-title"
        >
          <header className="learning-section-heading">
            <div>
              <span>01 / COURSES</span>
              <h2 id="courses-title">{isEnglish ? "Courses" : "课程学习"}</h2>
            </div>
            <p>
              {isEnglish
                ? "Read, calculate, and check your understanding."
                : "按章节阅读，用例题与练习检查理解。"}
            </p>
          </header>
          <div className="notes-course-grid">
            {courses.map((course) => {
              const chapterCount = learningCourses.find(
                (item) => item.slug === course.id,
              )?.chapters.length;
              const href = learningItemHref(course, language);
              return (
                <article
                  className={"notes-course-card notes-" + course.id}
                  key={course.id}
                >
                  <Link
                    href={href}
                    className="notes-course-cover"
                    aria-label={course.title[language]}
                  >
                    <span>{course.topic[language]}</span>
                    <CourseDrawing kind={course.id} />
                  </Link>
                  <div className="notes-course-copy">
                    <div className="notes-course-meta">
                      <span>{course.scope[language]}</span>
                      {chapterCount && (
                        <span>
                          {chapterCount} {isEnglish ? "chapters" : "节"}
                        </span>
                      )}
                    </div>
                    <h3>
                      <Link href={href}>{course.title[language]}</Link>
                    </h3>
                    <p>{course.description[language]}</p>
                    <div className="learning-card-footer">
                      <Link className="notes-read-link" href={href}>
                        {isEnglish ? "Start reading" : "开始阅读"}
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                      <time dateTime={course.updated}>
                        {course.updated.replaceAll("-", ".")}
                      </time>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section
          className="learning-section"
          id="schools"
          aria-labelledby="schools-title"
        >
          <header className="learning-section-heading">
            <div>
              <span>02 / SCHOOL LEARNING</span>
              <h2 id="schools-title">
                {isEnglish ? "School learning" : "中小学学习"}
              </h2>
            </div>
            <p>
              {isEnglish
                ? "Find a starting point across subjects."
                : "服务家教与自学：找到起点，动手练习，再连接不同学科。"}
            </p>
          </header>
          <div className="learning-guide-grid">
            {schools.map((item) => (
              <Link
                href={learningItemHref(item, language)}
                className="learning-guide-card"
                key={item.id}
              >
                <div className="learning-guide-topline">
                  <span>{item.topic[language]}</span>
                  <ArrowRight size={16} />
                </div>
                <h3>{item.title[language]}</h3>
                <p>{item.description[language]}</p>
                <div className="learning-guide-meta">
                  <span>{item.scope[language]}</span>
                  <time dateTime={item.updated}>
                    {item.updated.replaceAll("-", ".")}
                  </time>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section
          className="learning-section"
          id="mathematics"
          aria-labelledby="mathematics-title"
        >
          <header className="learning-section-heading">
            <div>
              <span>03 / MATHEMATICS</span>
              <h2 id="mathematics-title">
                {isEnglish ? "Mathematics" : "数学探索"}
              </h2>
            </div>
            <p>
              {isEnglish
                ? "Connect school mathematics, advanced ideas and hands-on experiments."
                : "从中小学基础走向高等数学，用讲义和小实验把知识连起来。"}
            </p>
          </header>
          <div className="learning-guide-grid">
            {mathematics.map((item) => (
              <Link
                key={item.id}
                href={learningItemHref(item, language)}
                className="learning-guide-card"
              >
                <div className="learning-guide-topline">
                  <span>{item.topic[language]}</span>
                  <ArrowRight size={16} />
                </div>
                <h3>{item.title[language]}</h3>
                <p>{item.description[language]}</p>
                <div className="learning-guide-meta">
                  <span>{item.scope[language]}</span>
                  <time dateTime={item.updated}>
                    {item.updated.replaceAll("-", ".")}
                  </time>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section
          className="learning-section"
          id="atlases"
          aria-labelledby="atlases-title"
        >
          <header className="learning-section-heading">
            <div>
              <span>04 / KNOWLEDGE ATLASES</span>
              <h2 id="atlases-title">
                {isEnglish ? "Knowledge atlases" : "专业知识网络"}
              </h2>
            </div>
            <p>
              {isEnglish
                ? "Connect professional foundations with advanced study, one prerequisite at a time."
                : "从本科主干到研究专题，沿着先修关系找到下一步。"}
            </p>
          </header>
          <div className="learning-guide-grid">
            {atlases.map((item) => (
              <Link
                key={item.id}
                href={learningItemHref(item, language)}
                className="learning-guide-card"
              >
                <div className="learning-guide-topline">
                  <span>{item.topic[language]}</span>
                  <ArrowRight size={16} />
                </div>
                <h3>{item.title[language]}</h3>
                <p>{item.description[language]}</p>
                <div className="learning-guide-meta">
                  <span>{item.scope[language]}</span>
                  <time dateTime={item.updated}>
                    {item.updated.replaceAll("-", ".")}
                  </time>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section
          className="learning-section"
          id="people"
          aria-labelledby="people-title"
        >
          <header className="learning-section-heading">
            <div>
              <span>05 / SCIENTIFIC LIVES</span>
              <h2 id="people-title">
                {isEnglish ? "Scientific lives" : "科学人物志"}
              </h2>
            </div>
            <p>
              {isEnglish
                ? "Meet the people behind discoveries, and trace how their ideas connect."
                : "认识发现背后的人，沿着问题与学术关系继续探索。"}
            </p>
          </header>
          <div className="learning-guide-grid">
            {people.map((item) => (
              <Link
                key={item.id}
                href={learningItemHref(item, language)}
                className="learning-guide-card"
              >
                <div className="learning-guide-topline">
                  <span>{item.topic[language]}</span>
                  <ArrowRight size={16} />
                </div>
                <h3>{item.title[language]}</h3>
                <p>{item.description[language]}</p>
                <div className="learning-guide-meta">
                  <span>{item.scope[language]}</span>
                  <time dateTime={item.updated}>
                    {item.updated.replaceAll("-", ".")}
                  </time>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section
          className="learning-section"
          id="guides"
          aria-labelledby="guides-title"
        >
          <header className="learning-section-heading">
            <div>
              <span>06 / PRACTICE</span>
              <h2 id="guides-title">
                {isEnglish ? "Practical guides" : "实践指南"}
              </h2>
            </div>
            <p>
              {isEnglish
                ? "Start with a task. Work toward a result you can verify."
                : "从具体任务出发，走到可以验证的结果。"}
            </p>
          </header>
          <div className="learning-guide-grid">
            {guides.map((guide) => (
              <Link
                href={learningItemHref(guide, language)}
                className="learning-guide-card"
                key={guide.id}
              >
                <div className="learning-guide-topline">
                  <span>{guide.topic[language]}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </div>
                <h3>{guide.title[language]}</h3>
                <p>{guide.description[language]}</p>
                <div className="learning-guide-meta">
                  <span>{guide.scope[language]}</span>
                  <time dateTime={guide.updated}>
                    {guide.updated.replaceAll("-", ".")}
                  </time>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <p className="notes-library-footnote">
          {isEnglish
            ? "Dates reflect content updates. For reflections and progress notes, visit "
            : "日期为内容更新时间。随想与阶段记录，收在"}
          <Link href={prefix + "/blog"}>
            {isEnglish ? "Writing" : "「写作」"}
          </Link>
          {isEnglish ? "." : "。"}
        </p>
      </div>
    </main>
  );
}
