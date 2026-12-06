"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useMemo, useRef, useState } from "react";

import type { TcsNode } from "@/data/tcs-map";
import { nodePinyin } from "@/data/tcs-pinyin";

import { studyPath, useProgress } from "./tcs-progress";

type Entry = {
  node: TcsNode;
  names: string[];
  words: string[];
  question: string;
  pinyin: readonly [string, string] | undefined;
  article: boolean;
};

const squash = (s: string) =>
  s.toLowerCase().replace(/[\s·\-–—_/()（）]+/g, "");

/** Is every character of q found in s, in order? */
function subsequence(q: string, s: string) {
  let i = 0;
  for (const ch of s) if (ch === q[i]) i++;
  return i === q.length;
}

/** Exact, then prefix, then substring, then pinyin, then a loose subsequence. */
function score(entry: Entry, q: string) {
  let best = 0;
  for (const name of entry.names) {
    if (name === q) best = Math.max(best, 100);
    else if (name.startsWith(q)) best = Math.max(best, 82);
    else {
      const at = name.indexOf(q);
      if (at >= 0) best = Math.max(best, 64 - Math.min(at, 20) * 0.5);
    }
  }
  // A whole English word ("shor") beats a word that merely starts with it ("shortest").
  if (entry.words.includes(q)) best = Math.max(best, 90);
  const [full, initials] = entry.pinyin ?? ["", ""];
  if (q.length >= 2 && /^[a-z]+$/.test(q)) {
    if (initials === q) best = Math.max(best, 78);
    else if (initials.startsWith(q)) best = Math.max(best, 70);
    if (full.startsWith(q)) best = Math.max(best, 74);
    else if (full.includes(q)) best = Math.max(best, 52);
    if (initials.includes(q)) best = Math.max(best, 46);
  }
  if (!best && q.length >= 2 && entry.question.includes(q)) best = 28;
  if (!best && q.length >= 3 && entry.names.some((n) => subsequence(q, n)))
    best = 16;
  return best ? best + (entry.article ? 4 : 0) : 0;
}

/** "/" or ⌘K: find any star by name, pinyin or initials; fly there or open it. */
export function TcsSearch({
  en,
  nodes,
  canFly,
  onSelect,
}: {
  en: boolean;
  nodes: ReadonlyMap<string, TcsNode>;
  canFly: boolean;
  onSelect: (node: TcsNode) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const progress = useProgress();

  const entries = useMemo<Entry[]>(
    () =>
      [...nodes.values()].map((node) => ({
        node,
        names: [
          node.title.zh,
          node.title.en,
          node.mapLabel?.zh,
          node.mapLabel?.en,
        ]
          .filter((s): s is string => !!s)
          .map(squash),
        words: [node.title.en, node.mapLabel?.en ?? ""]
          .join(" ")
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter(Boolean),
        question: squash(`${node.question.zh} ${node.question.en}`),
        pinyin: nodePinyin[node.id],
        article: studyPath.includes(node.id as never),
      })),
    // The sky registers its core-circle bodies after load; rebuild when the box opens.
    [nodes, open],
  );

  const results = useMemo(() => {
    const q = squash(query);
    if (!q) {
      // Nothing typed yet: suggest the stars with long articles, in study order.
      const at = (e: Entry) => studyPath.indexOf(e.node.id as never);
      return entries
        .filter((e) => e.article)
        .sort((a, b) => at(a) - at(b))
        .slice(0, 8);
    }
    return entries
      .map((entry) => [entry, score(entry, q)] as const)
      .filter(([, s]) => s > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([entry]) => entry);
  }, [entries, query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target;
      const typing =
        target instanceof Element &&
        target.closest("input, textarea, select, [contenteditable=true]") !==
          null;
      if (
        (e.key === "k" && (e.metaKey || e.ctrlKey)) ||
        (e.key === "/" && !typing)
      ) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    list.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function choose(entry: Entry | undefined, read: boolean) {
    if (!entry) return;
    setOpen(false);
    setQuery("");
    setActive(0);
    if (read || !canFly) onSelect(entry.node);
    else
      window.dispatchEvent(
        new CustomEvent("tcs-sky-centre", { detail: entry.node.id }),
      );
  }

  const k = en ? "en" : "zh";
  const kind = (node: TcsNode) =>
    ({
      research: en ? "Research" : "研究主线",
      case: en ? "Classic" : "经典问题",
      core: en ? "Field" : "学科",
      branch: en ? "Field" : "学科分支",
    })[node.kind];

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setQuery("");
          setActive(0);
        }
      }}
    >
      <Dialog.Trigger asChild>
        <button type="button" className="tcs-search-trigger" data-chrome>
          {en ? "Search" : "搜索"} <kbd>/</kbd>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="tcs-search-overlay" />
        <Dialog.Content className="tcs-search" aria-describedby={undefined}>
          <Dialog.Title className="tcs-search-title">
            {en ? "Find a star" : "找一颗星"}
          </Dialog.Title>
          <input
            autoFocus
            value={query}
            placeholder={
              en
                ? "Name, pinyin or initials — e.g. sat, shor, gy"
                : "名称、拼音或首字母，比如 归约、guiyue、gy"
            }
            onChange={(e) => {
              setQuery(e.currentTarget.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                choose(results[active], e.metaKey || e.ctrlKey);
              }
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="tcs-search-results"
            aria-activedescendant={
              results[active]
                ? `tcs-search-${results[active].node.id}`
                : undefined
            }
          />
          <ol id="tcs-search-results" ref={list} role="listbox">
            {results.map((entry, i) => (
              <li
                key={entry.node.id}
                id={`tcs-search-${entry.node.id}`}
                role="option"
                aria-selected={i === active}
                data-index={i}
                data-mastery={progress.get(entry.node.id) ?? "new"}
                onMouseMove={() => setActive(i)}
                onClick={() => choose(entry, false)}
              >
                <b>{entry.node.title[k]}</b>
                <small>{kind(entry.node)}</small>
                <span>{entry.node.question[k]}</span>
                {entry.article && (
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.stopPropagation();
                      choose(entry, true);
                    }}
                  >
                    {en ? "Read →" : "阅读 →"}
                  </button>
                )}
              </li>
            ))}
            {results.length === 0 && (
              <li className="tcs-search-empty" aria-disabled="true">
                {en ? "No star by that name." : "没有找到这颗星。"}
              </li>
            )}
          </ol>
          <p className="tcs-search-keys">
            {canFly
              ? en
                ? "↑↓ choose · Enter fly there · ⌘/Ctrl+Enter read · Esc close"
                : "↑↓ 选择 · 回车 飞过去 · ⌘/Ctrl+回车 直接阅读 · Esc 关闭"
              : en
                ? "↑↓ choose · Enter read · Esc close"
                : "↑↓ 选择 · 回车 阅读 · Esc 关闭"}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
