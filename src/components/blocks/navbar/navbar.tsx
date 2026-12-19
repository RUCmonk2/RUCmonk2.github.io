"use client";

import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import Link from "@/components/blocks/directory-link";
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
  const [warmWriting, setWarmWriting] = useState(false);

  // Avoid queueing the blog's nested route requests ahead of the learning
  // directory on startup. Pointer and keyboard intent still get priority.
  useEffect(() => {
    const timer = window.setTimeout(() => setWarmWriting(true), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    // A jump from a scrolled directory can reset scrollY before the next
    // listener is attached, with no further scroll event to reveal the bar.
    setIsHidden(false);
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
            <path
              className="study-brand-leaf"
              d="M619.4 106.2 C619.1 117.4 616.5 128.6 613.1 139.4 C609.7 150.3 605.4 160.9 600.5 171.2 C590.7 192.0 578.4 211.7 563.4 229.1 C533.8 263.6 493.6 289.2 450.5 302.9 C407.3 316.5 361.2 318.2 316.5 325.7 C294.0 329.5 271.8 334.7 250.8 343.7 C240.3 348.2 230.0 353.6 220.0 359.2 C210.3 364.6 200.9 370.2 191.2 374.3 C196.3 365.2 203.7 356.9 211.5 349.0 C219.0 341.3 226.9 333.9 234.8 326.7 C250.7 312.3 267.2 298.7 284.6 286.4 C319.4 261.5 357.7 241.6 397.6 226.2 C437.3 210.7 478.5 199.8 517.6 182.6 C537.4 173.8 556.7 163.5 573.9 150.4 C582.4 143.9 590.5 136.8 597.9 129.1 C605.4 121.4 612.3 113.3 619.4 106.2 Z"
            />
            <path
              className="study-brand-zhi"
              d="M239.0 679.7 C269.3 683.8 298.8 690.2 327.8 698.3 C356.3 706.2 384.3 715.8 412.4 725.3 C468.7 744.3 525.1 762.8 584.2 771.5 C614.4 775.9 645.3 777.8 676.1 778.0 C706.6 778.2 737.0 776.6 767.3 774.1 C797.4 771.6 827.4 768.0 856.6 761.6 C885.5 755.3 913.6 746.2 939.8 731.1 C930.2 750.4 915.2 767.3 898.8 782.4 C882.7 797.2 865.4 810.2 847.1 821.6 C810.4 844.5 770.2 861.2 728.5 872.6 C707.3 878.3 685.8 882.7 663.8 883.6 C642.3 884.6 620.3 882.3 599.4 877.1 C578.7 872.0 559.0 864.1 539.4 855.9 C519.7 847.7 500.0 839.1 480.3 830.6 C440.6 813.2 400.9 795.8 360.3 781.2 C319.4 766.5 277.5 754.7 233.8 752.7 C211.6 751.7 189.0 753.3 167.7 758.3 C147.1 763.2 127.7 771.4 107.3 778.8 C102.1 780.7 96.8 782.5 91.6 782.8 C86.2 783.1 80.9 781.7 76.4 778.9 C67.6 773.5 61.6 762.6 60.5 752.2 C59.2 741.3 63.3 730.9 65.7 720.3 C68.0 710.0 68.8 699.5 75.5 691.2 C87.5 686.7 101.1 689.3 114.2 688.8 C127.3 688.4 139.9 685.0 152.7 682.1 C165.4 679.2 178.2 676.8 190.4 672.4 C202.2 668.2 213.3 662.1 224.3 655.8 C269.1 630.1 311.6 600.9 353.4 570.6 C395.2 540.3 436.3 508.8 476.8 476.4 C497.1 460.2 517.2 443.7 536.8 426.5 C546.7 417.7 556.4 408.7 566.2 399.5 C575.6 390.6 585.0 381.5 590.2 370.2 C577.9 366.3 564.6 368.4 551.8 371.4 C539.1 374.4 526.8 378.4 514.8 383.1 C491.2 392.2 468.5 404.1 445.9 416.2 C400.6 440.5 355.7 465.6 310.3 489.3 C287.6 501.2 264.8 512.8 242.9 526.6 C231.7 533.7 220.7 541.4 208.1 544.0 C202.0 545.3 195.6 545.4 189.4 544.1 C183.2 542.8 177.2 540.2 171.9 536.8 C160.8 529.7 152.3 519.4 145.1 508.2 C138.3 497.4 132.7 485.7 130.7 473.4 C128.6 460.7 130.3 447.4 136.1 435.6 C141.8 424.2 151.3 414.2 161.4 408.2 C164.3 421.1 153.7 436.1 163.5 447.5 C174.4 455.6 187.3 452.5 199.7 449.1 C212.1 445.6 223.9 441.8 235.8 438.0 C259.6 430.4 283.6 422.6 307.5 415.0 C355.4 399.6 403.2 384.6 451.3 370.5 C499.5 356.3 548.0 343.0 596.2 329.8 C602.2 328.1 608.2 326.5 613.7 323.6 C619.3 320.8 624.5 316.7 630.1 313.5 C635.7 310.3 641.7 308.1 647.8 308.1 C653.9 308.0 659.9 310.2 665.8 312.7 C689.4 322.8 710.0 339.0 722.9 361.7 C729.4 372.9 733.9 385.8 729.2 397.1 C726.8 402.7 722.1 407.9 716.6 411.1 C711.0 414.2 704.6 415.3 698.4 416.8 C673.6 423.0 652.5 436.9 631.4 450.8 C589.1 478.7 547.0 506.6 504.0 533.1 C461.0 559.6 417.1 584.8 372.5 608.7 C328.1 632.6 283.0 655.3 239.0 679.7 Z"
            />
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
            eager
            aria-current={isLearningPage ? "page" : undefined}
          >
            {t("navigation.learning")}
          </Link>
          <Link
            href={blogHref}
            eager={warmWriting}
            aria-current={pathname.includes("/blog") ? "page" : undefined}
          >
            {t("blog.title")}
          </Link>
          <Link
            href={linksHref}
            eager
            aria-current={pathname.includes("/links") ? "page" : undefined}
          >
            {t("navigation.friends")}
          </Link>
        </nav>

        <div className="pure-nav-tools">
          <Link
            href={learningHref}
            eager
            className="pure-mobile-blog"
            aria-current={isLearningPage ? "page" : undefined}
          >
            {t("navigation.learning")}
          </Link>
          <Link
            href={blogHref}
            eager={warmWriting}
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
