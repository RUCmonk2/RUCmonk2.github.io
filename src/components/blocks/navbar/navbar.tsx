"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { LanguageToggle } from "@/components/blocks/navbar/language-toggle";
import { ModeToggle } from "@/components/blocks/navbar/mode-toggle";

export default function Navbar({
  translatedBlogSlugs,
}: {
  translatedBlogSlugs: string[];
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const isEnglish = locale === "en";
  const homeHref = isEnglish ? "/en" : "/";
  const blogHref = isEnglish ? "/en/blog" : "/blog";
  const learningHref = isEnglish ? "/en/learning" : "/learning";
  const tcsHref = learningHref + "/tcs-map";
  const isTcsPage = /\/learning\/tcs-map(?:\/|$)/.test(pathname);
  const labHref = learningHref + "/math-lab";
  const isLabPage = /\/learning\/math-lab(?:\/|$)/.test(pathname);
  const isLearningPage =
    !isTcsPage &&
    !isLabPage &&
    /\/(learning|tutorials|teaching)(\/|$)/.test(pathname);
  const linksHref = isEnglish ? "/en/links" : "/links";
  const t = useTranslations();

  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    let previousY = window.scrollY;
    let distance = 0;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - previousY;
      previousY = y;

      // Accumulate deliberate movement; ignore small trackpad reversals.
      if (delta === 0) return;
      if (Math.sign(delta) !== Math.sign(distance)) distance = 0;
      distance += delta;
      if (y < 96) {
        setIsHidden(false);
        distance = 0;
      } else if (distance > 32) {
        setIsHidden(true);
        distance = 0;
      } else if (distance < -16) {
        setIsHidden(false);
        distance = 0;
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const reveal = () => setIsHidden(false);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", reveal);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", reveal);
      window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <header
      className="pure-nav"
      data-hidden={isHidden}
      onFocusCapture={() => setIsHidden(false)}
    >
      <div className="pure-nav-inner">
        <Link
          href={homeHref}
          className="pure-brand"
          aria-label={isEnglish ? "Yaozhi Ye home" : "叶耀之首页"}
        >
          <Image src="/icon.svg" alt="" width={28} height={28} className="self-center" />
          <b>{isEnglish ? "Yaozhi Ye" : "叶耀之"}</b>
          <span>{isEnglish ? "A personal study" : "山水 · 笔墨"}</span>
        </Link>

        <nav
          className="pure-nav-links"
          aria-label={isEnglish ? "Primary navigation" : "主导航"}
        >
          <Link href={tcsHref} aria-current={isTcsPage ? "page" : undefined}>
            {isEnglish ? "TCS" : "TCS 自学"}
          </Link>
          <Link href={`${homeHref}#about`} className="">
            {t("navigation.about")}
          </Link>
          <Link
            href={learningHref}
            aria-current={isLearningPage ? "page" : undefined}
            className=""
          >
            {t("navigation.learning")}
          </Link>
          <Link href={labHref} aria-current={isLabPage ? "page" : undefined}>
            {isEnglish ? "Math Lab" : "数学实验室"}
          </Link>
          <Link
            href={blogHref}
            aria-current={pathname.includes("/blog") ? "page" : undefined}
            className=""
          >
            {t("blog.title")}
          </Link>
          <Link
            href={linksHref}
            aria-current={pathname.includes("/links") ? "page" : undefined}
            className=""
          >
            {t("navigation.friends")}
          </Link>
        </nav>

        <div className="pure-nav-tools">
          <Link
            className="pure-mobile-blog"
            href={tcsHref}
            aria-current={isTcsPage ? "page" : undefined}
          >
            TCS
          </Link>
          <Link
            href={learningHref}
            className="pure-mobile-blog"
            aria-current={isLearningPage ? "page" : undefined}
          >
            {t("navigation.learning")}
          </Link>
          <Link
            href={labHref}
            className="pure-mobile-blog"
            aria-current={isLabPage ? "page" : undefined}
            aria-label={isEnglish ? "Mathematics Lab" : "数学实验室"}
          >
            {isEnglish ? "Lab" : "实验"}
          </Link>
          <Link href={blogHref} className="pure-mobile-blog">
            {t("blog.title")}
          </Link>
          <ModeToggle />
          <LanguageToggle translatedBlogSlugs={translatedBlogSlugs} />
        </div>
      </div>
    </header>
  );
}
