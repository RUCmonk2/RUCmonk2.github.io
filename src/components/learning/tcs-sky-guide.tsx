"use client";

import { type RefObject, useEffect, useState } from "react";

const seenKey = "tcs-sky-guide";

type Step = { title: string; mouse: string; touch: string };

const steps: { zh: Step; en: Step }[] = [
  {
    zh: {
      title: "飞行",
      mouse: "拖动鼠标转动星空；触控板双指滑动平移，捏合（或按住 Ctrl 滚动）向前飞。",
      touch: "单指拖动转动星空；双指捏合向前飞，双指一起滑动平移。",
    },
    en: {
      title: "Fly",
      mouse:
        "Drag to turn the sky; swipe two fingers on the trackpad to slide it, pinch (or Ctrl + scroll) to fly forward.",
      touch:
        "Drag one finger to turn the sky; pinch to fly forward, move two fingers together to slide it.",
    },
  },
  {
    zh: {
      title: "双击",
      mouse: "点一下星星，它会移到中央；连点两下，就飞到它身边。",
      touch: "轻点一颗星，它会移到中央；连点两下，就飞到它身边。",
    },
    en: {
      title: "Double-click",
      mouse: "Click a star to bring it to the centre; click twice to fly right up to it.",
      touch: "Tap a star to bring it to the centre; tap twice to fly right up to it.",
    },
  },
  {
    zh: {
      title: "阅读",
      mouse: "星卡出现后点「进入阅读」。读完按 Esc，或点「回到星空」。",
      touch: "星卡出现后点「进入阅读」。读完把页面往下拉，就回到星空。",
    },
    en: {
      title: "Read",
      mouse: "When the star card appears, choose Read. Press Esc, or Back to the sky, when you are done.",
      touch: "When the star card appears, tap Read. Pull the page down to return to the sky.",
    },
  },
];

/**
 * First visit only: three short steps on how to move through the sky. Each step
 * also moves on by itself once the visitor has done what it describes.
 */
export function TcsSkyGuide({
  root,
  en,
  reading,
}: {
  root: RefObject<HTMLElement | null>;
  en: boolean;
  reading: boolean;
}) {
  // -1: hidden. Starts hidden so the server and the first client render agree.
  const [step, setStep] = useState(-1);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    let seen = true;
    try {
      seen = localStorage.getItem(seenKey) === "done";
    } catch {
      // Storage blocked: show the guide, it just will not remember.
      seen = false;
    }
    if (seen) return;
    const sky = root.current;
    // Wait until the sky has drawn and finished its opening glide.
    let timer = 0;
    const check = () => {
      if (!sky?.dataset.ready) {
        timer = window.setTimeout(check, 600);
        return;
      }
      setTouch(window.matchMedia("(pointer: coarse)").matches);
      setStep(0);
    };
    timer = window.setTimeout(check, 3600);
    return () => window.clearTimeout(timer);
  }, [root]);

  const finish = () => {
    setStep(-1);
    try {
      localStorage.setItem(seenKey, "done");
    } catch {
      // ignore
    }
  };

  // Advance once the visitor has done what the step says.
  useEffect(() => {
    const sky = root.current;
    if (step < 0 || !sky) return;
    if (step === 0) {
      let moved = 0;
      const nudge = () => {
        moved += 1;
        if (moved > 4) setStep(1);
      };
      const onMove = (e: PointerEvent) => {
        if (sky.dataset.dragging) nudge();
        else if (e.pointerType === "touch" && e.buttons) nudge();
      };
      sky.addEventListener("pointermove", onMove, { passive: true });
      sky.addEventListener("wheel", nudge, { passive: true });
      return () => {
        sky.removeEventListener("pointermove", onMove);
        sky.removeEventListener("wheel", nudge);
      };
    }
    if (step === 1) {
      // The star card shows once a star has been brought close.
      const card = sky.querySelector(".tcs-cosmos-focus");
      if (!card) return;
      const watch = new MutationObserver(() => {
        if (card.getAttribute("data-on") === "true") setStep(2);
      });
      watch.observe(card, { attributes: true, attributeFilter: ["data-on"] });
      return () => watch.disconnect();
    }
  }, [step, root]);

  useEffect(() => {
    if (reading && step === 2) finish();
  }, [reading, step]);

  if (step < 0 || reading) return null;
  const text = steps[step][en ? "en" : "zh"];
  const last = step === steps.length - 1;
  return (
    <aside
      className="tcs-sky-guide"
      data-chrome
      aria-live="polite"
      aria-label={en ? "How to explore the sky" : "星空的用法"}
    >
      <ol aria-hidden="true">
        {steps.map((s, i) => (
          <li key={s.en.title} data-state={i < step ? "done" : i === step ? "now" : "todo"} />
        ))}
      </ol>
      <b>
        <small>{step + 1} / 3</small> {text.title}
      </b>
      <p>{touch ? text.touch : text.mouse}</p>
      <div>
        <button type="button" onClick={finish}>
          {en ? "Skip" : "跳过"}
        </button>
        <button
          type="button"
          data-act="next"
          onClick={() => (last ? finish() : setStep(step + 1))}
        >
          {last ? (en ? "Got it" : "知道了") : en ? "Next →" : "下一步 →"}
        </button>
      </div>
    </aside>
  );
}
