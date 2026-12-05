"use client";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { constellations, groupForStar, skyStars } from "@/data/k12/high-sky";
import { skyStudies } from "@/data/k12/sky-studies";

const keywords: Record<string, string> = {
  reason: "区间 包含 量词 充分条件 必要条件",
  functions: "零点 个数 绝对值 水平线 分段函数",
  rotation: "欧拉公式 欧拉恒等式 Euler 复指数 e^(iπ) 单位根 复数乘法 三角函数",
  vectors: "圆周角 直径圆 点积 投影 等值线",
  space: "点面距离 正方体 法向量 截面 斜截面 等体积",
  conics: "圆锥曲线 弦中点 中点弦 韦达定理 点差法 椭圆 轨迹",
  series: "极限 充电 不动点 递推 等比",
  slopes: "最佳常数 恒成立 对数不等式 切线 参变分离",
  counting: "组合数 不相邻 插空法 一一对应 帕斯卡",
  chance: "贝叶斯 条件概率 抽样 概率树 全概率 放回",
  statistics: "最小二乘法 回归线 平方误差 残差 样本中心",
  models: "建模 拟合 预测 留出验证 误差区间 指数增长",
};
const names: Record<string, string> = {
  "problem-table-size": "卡方 独立性检验 χ² chi-square",
  "problem-pooling": "辛普森悖论 Simpson 分层权重",
  "problem-alarms": "贝叶斯 后验 基础率 条件独立 贝叶斯更新",
  "problem-great-circle": "球面距离 经纬度 纬线 大圆 天球 球心角",
  "problem-ellipse-light": "椭圆反射 光学性质 焦点光路",
  "problem-support": "柯西不等式 线性目标 支持线 投影",
  "problem-newton": "牛顿法 牛顿迭代 Newton 切线法",
  "problem-two-axes": "抽象函数 对称性 周期性",
  "problem-dice": "隔板法 容斥原理 生成函数",
  "problem-variance-tail": "切比雪夫 Chebyshev 标准差 尾概率",
  "problem-necklaces": "项链 群作用 旋转等价 双重计数",
  "problem-odd-part": "抽屉原理 鸽巢原理 整除",
  "problem-runs": "等待时间 首达 状态方程 条件期望",
  "problem-contact": "极线 极点 切点弦 抛物线",
  "problem-mirrors": "共轭 复数旋转 镜面反射",
};
const studyIndex = new Map(
  skyStudies.map((s) => [
    s.id,
    [
      s.id,
      s.label,
      s.title,
      s.question,
      names[s.id] ?? "",
      s.source === "observations" ? keywords[s.field] : "",
      ...s.connections.map(
        ([id, why]) => skyStars.get(id)!.topic.title + " " + why,
      ),
    ].join(" "),
  ]),
);
export function SkySearch({ onSelect }: { onSelect: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const term = query.trim();
  const tokens = term
    .normalize("NFKC")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  function matches(text: string) {
    const normalized = text.normalize("NFKC").toLowerCase();
    return tokens.every(
      (t) =>
        normalized.includes(t) ||
        (t.length > 1 && normalized.replaceAll("的", "").includes(t)),
    );
  }
  const matched = [...skyStars.values()].filter((s) =>
    matches(
      [s.label, s.topic.title, s.topic.goal, s.topic.formula, s.id].join(" "),
    ),
  );
  const fields = constellations.filter((g) => matches(g.title));
  const investigations = skyStudies.filter((g) =>
    matches(studyIndex.get(g.id)!),
  );
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function choose(id: string) {
    setOpen(false);
    setQuery("");
    onSelect(id);
  }
  return (
    <div
      className="hs-search"
      role="search"
      aria-label="星图检索"
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          input.current?.focus();
          setOpen(false);
        }
      }}
    >
      <Search size={15} />
      <input
        type="search"
        ref={input}
        aria-label="搜索星图"
        value={query}
        placeholder="找知识点或观测题，如「椭圆」"
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || !term || !open) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            root.current
              ?.querySelector<HTMLElement>(".hs-results button, .hs-results a")
              ?.focus();
          }
          if (e.key === "Enter") {
            e.preventDefault();
            root.current
              ?.querySelector<HTMLElement>(".hs-results button, .hs-results a")
              ?.click();
          }
        }}
      />
      {open && term && (
        <div
          className="hs-results"
          role="region"
          aria-label="星图搜索结果"
          onKeyDown={(e) => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            const items = Array.from(
              e.currentTarget.querySelectorAll<HTMLElement>("button,a"),
            );
            const i = items.indexOf(document.activeElement as HTMLElement);
            e.preventDefault();
            if (e.key === "ArrowUp" && i <= 0) input.current?.focus();
            else
              items[
                Math.min(
                  items.length - 1,
                  Math.max(0, i + (e.key === "ArrowDown" ? 1 : -1)),
                )
              ]?.focus();
          }}
        >
          <p role="status">
            {fields.length} 个星座 · {matched.length} 个知识点 ·{" "}
            {investigations.length} 道综合问题
          </p>
          {fields.map((g) => (
            <button key={g.id} onClick={() => choose("sky-" + g.id)}>
              {g.title}
              <small>星座</small>
            </button>
          ))}
          {matched.map((s) => (
            <button key={s.id} onClick={() => choose(s.id)}>
              {s.topic.title}
              <small>{groupForStar(s.id)!.title}</small>
            </button>
          ))}
          {investigations.map((g) => (
            <button key={g.id} onClick={() => choose(g.id)}>
              {g.title}
              <small>综合问题</small>
            </button>
          ))}
          {!fields.length && !matched.length && !investigations.length && (
            <p>换个短词试试，如「向量」或「复数」。</p>
          )}
        </div>
      )}
    </div>
  );
}
