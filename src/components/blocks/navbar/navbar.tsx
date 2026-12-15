"use client";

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
  const isLearningPage = /\/(learning|tutorials|teaching)(\/|$)/.test(pathname);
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
          <svg
            className="study-brand-mark"
            width="26"
            height="26"
            viewBox="0 0 1000 1000"
            aria-hidden="true"
          >
            <g transform="translate(25 22) scale(0.97)">
              <path
                className="study-brand-leaf"
                d="M370 310 C419 252 410 186 532 161 C577 152 614 146 646 109 C611 202 540 274 455 283 C417 287 396 295 370 310 Z"
              />
              <path
                className="study-brand-zhi"
                d="M223 386 Q234 402 271 397 Q503 349 602 319 C650 302 730 376 704 409 Q698 417 651 434 C577 465 395 608 302 665 C394 664 477 736 581 735 C721 734 813 673 957 669 C769 744 727 863 528 860 C398 858 316 747 217 747 C174 747 120 799 95 784 C66 765 95 700 136 686 C245 643 425 499 496 427 C430 440 345 481 269 520 C225 543 164 452 188 418 Q202 401 223 386 Z"
              />
            </g>
          </svg>
          <b>{isEnglish ? "Yaozhi Ye" : "叶耀之"}</b>
          <span>{isEnglish ? "A personal study" : "山水 · 笔墨"}</span>
        </Link>

        <nav
          className="pure-nav-links"
          aria-label={isEnglish ? "Primary navigation" : "主导航"}
        >
          <Link href={`${homeHref}#about`}>{t("navigation.about")}</Link>
          <Link
            href={learningHref}
            aria-current={isLearningPage ? "page" : undefined}
          >
            {t("navigation.learning")}
          </Link>
          <Link
            href={blogHref}
            aria-current={pathname.includes("/blog") ? "page" : undefined}
          >
            {t("blog.title")}
          </Link>
          <Link
            href={linksHref}
            aria-current={pathname.includes("/links") ? "page" : undefined}
          >
            {t("navigation.friends")}
          </Link>
        </nav>

        <div className="pure-nav-tools">
          <Link
            href={learningHref}
            className="pure-mobile-blog"
            aria-current={isLearningPage ? "page" : undefined}
          >
            {t("navigation.learning")}
          </Link>
          <Link
            href={blogHref}
            className="pure-mobile-blog"
            aria-current={pathname.includes("/blog") ? "page" : undefined}
          >
            {t("blog.title")}
          </Link>
          <ModeToggle />
          <LanguageToggle translatedBlogSlugs={translatedBlogSlugs} />
        </div>
      </div>
    </header>
  );
}
