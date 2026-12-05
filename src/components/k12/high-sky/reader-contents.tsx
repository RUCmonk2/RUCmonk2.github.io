"use client";
import { useEffect, useRef, useState } from "react";

export function ReaderContents({ selected }: { selected: string }) {
  const nav = useRef<HTMLElement>(null);
  const [sections, setSections] = useState<HTMLElement[]>([]);
  useEffect(() => {
    const main = nav.current?.previousElementSibling;
    if (!main) return;
    const collect = () =>
      setSections(
        [...main.querySelectorAll<HTMLElement>("h2")].filter(
          (h) => h.getClientRects().length > 0,
        ),
      );
    collect();
    const observer = new MutationObserver(collect);
    observer.observe(main, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
    });
    return () => observer.disconnect();
  }, [selected]);
  return (
    <nav ref={nav} className="tcs-toc" aria-label="本篇目录">
      <b>本篇</b>
      {sections.map((h, i) => (
        <button
          key={i}
          type="button"
          onClick={() => {
            const panel = h.closest<HTMLElement>(".tcs-cosmos-reader");
            if (!panel) return;
            const top =
              h.getBoundingClientRect().top -
              panel.getBoundingClientRect().top +
              panel.scrollTop;
            panel.scrollTo({
              top: top - (window.innerWidth <= 720 ? 110 : 92),
              behavior: "instant",
            });
            h.tabIndex = -1;
            h.focus({ preventScroll: true });
          }}
        >
          {h.textContent}
        </button>
      ))}
    </nav>
  );
}
