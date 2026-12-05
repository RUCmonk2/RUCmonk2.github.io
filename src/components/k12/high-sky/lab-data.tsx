"use client";
import {
  Axes,
  curve,
  Dot,
  gold,
  Lab,
  Label,
  mint,
  nfmt,
  pale,
  rose,
  Segment,
  Slider,
} from "./lab-kit";
import { useReadingValue } from "./reading-values";

function seatSelections(n: number, k: number) {
  const rows: number[][] = [];
  function choose(start: number, picked: number[]) {
    if (picked.length === k) {
      rows.push(picked);
      return;
    }
    for (let i = start; i <= n - 2 * (k - picked.length - 1); i++)
      choose(i + 2, [...picked, i]);
  }
  choose(1, []);
  return rows;
}
export function CountingLab() {
  const [n, setN] = useReadingValue("CountingLab.n", 7),
    [k, setK] = useReadingValue("CountingLab.k", 3),
    [index, setIndex] = useReadingValue("CountingLab.index", 0);
  const choices = seatSelections(n, k),
    selected = choices[index] ?? [];
  function row(count: number, positions: number[], y: number, colour: string) {
    const size = Math.min(32, 330 / count),
      x0 = (420 - size * count) / 2;
    return Array.from({ length: count }, (_, i) => {
      const x = x0 + i * size,
        active = positions.includes(i + 1);
      return (
        <g key={i}>
          <rect
            x={x + 1}
            y={y}
            width={size - 3}
            height={30}
            rx="3"
            stroke={active ? colour : "#81919a"}
            fill={active ? colour : "#14252e"}
          />
          <Label
            x={x + (size - 2) / 2}
            y={y + 20}
            color={active ? "#12222a" : pale}
            anchor="middle"
          >
            {i + 1}
          </Label>
        </g>
      );
    });
  }
  return (
    <Lab
      title="把间隔压缩成普通选座"
      caption={
        choices.length
          ? `共有 ${choices.length} 种选法。当前选中 ${selected.join("、")} 号，压缩为 ${selected.map((v, j) => v - j).join("、")} 号。`
          : "座位不够留出间隔，满足条件的选法为 0 种。"
      }
      diagram={
        <>
          <Label x={210} y={55} anchor="middle" color={gold}>
            原来的 {n} 个座位
          </Label>
          {row(n, selected, 69, gold)}
          {choices.length > 0 && (
            <>
              <path d="M210 112v33m-5-5 5 5 5-5" fill="none" stroke={pale} />
              <Label x={210} y={172} anchor="middle" color={mint}>
                压缩后的 {n - k + 1} 个位置
              </Label>
              {row(
                n - k + 1,
                selected.map((v, j) => v - j),
                185,
                mint,
              )}
            </>
          )}
        </>
      }
    >
      <p>
        上排选出互不相邻的位置。下排将第 j 个所选位置左移 j − 1
        格，两排的选法一一对应。
      </p>
      <Slider
        label="座位数 n"
        min={3}
        max={10}
        step={1}
        value={n}
        onChange={(v) => {
          setN(v);
          setIndex(0);
        }}
      />
      <Slider
        label="选中数 k"
        min={1}
        max={4}
        step={1}
        value={k}
        onChange={(v) => {
          setK(v);
          setIndex(0);
        }}
      />
      {choices.length > 1 && (
        <Slider
          label="查看第几种选法"
          min={1}
          max={choices.length}
          step={1}
          value={index + 1}
          onChange={(v) => setIndex(v - 1)}
        />
      )}
    </Lab>
  );
}
export function ChanceLab() {
  const [r, setR] = useReadingValue("ChanceLab.r", 3),
    [replace, setReplace] = useReadingValue("ChanceLab.replace", false),
    b = 2,
    n = r + b;
  const remaining = n - (replace ? 0 : 1);
  const redAfterRed = r - (replace ? 0 : 1);
  const both = (r / n) * (redAfterRed / remaining);
  const blueRed = (b / n) * (r / remaining);
  const leaves = [
    { from: 82, to: 52, colour: "红", count: redAfterRed, ink: rose },
    { from: 82, to: 111, colour: "蓝", count: b, ink: "#91a5b1" },
    { from: 181, to: 153, colour: "红", count: r, ink: rose },
    { from: 181, to: 218, colour: "蓝", count: remaining - r, ink: "#91a5b1" },
  ];
  return (
    <Lab
      title="只保留第二球为红的路径"
      caption={`先红后红的概率约为 ${nfmt(both, 3)}，先蓝后红约为 ${nfmt(blueRed, 3)}。已知第二球红，第一球红的概率为 ${redAfterRed}/${remaining}，约为 ${nfmt(both / (both + blueRed), 3)}。`}
      diagram={
        <>
          <Label x={30} y={27}>
            起点
          </Label>
          <Label x={148} y={27}>
            第一球
          </Label>
          <Label x={298} y={27}>
            第二球
          </Label>
          <Segment x1={42} y1={132} x2={172} y2={82} color={rose} />
          <Segment x1={42} y1={132} x2={172} y2={181} color={mint} />
          <Label x={82} y={99} color={rose}>
            红 {r}/{n}
          </Label>
          <Label x={82} y={175} color={mint}>
            蓝 {b}/{n}
          </Label>
          {leaves.map((leaf) => (
            <g key={leaf.to}>
              <Segment
                x1={172}
                y1={leaf.from}
                x2={292}
                y2={leaf.to}
                color={leaf.ink}
                dash={leaf.count === 0}
              />
              <Dot x={292} y={leaf.to} color={leaf.ink} />
              <Label x={302} y={leaf.to + 5} color={leaf.ink}>
                {leaf.colour} {leaf.count}/{remaining}
              </Label>
            </g>
          ))}
          <Dot x={42} y={132} color={pale} />
          <Dot x={172} y={82} color={rose} />
          <Dot x={172} y={181} color={mint} />
        </>
      }
    >
      <p>
        蓝球固定为 2
        个。沿一条路径把枝上的概率相乘，再比较两条以红球结尾的路径。
      </p>
      <Slider
        label="袋中红球数"
        min={1}
        max={7}
        step={1}
        value={r}
        onChange={setR}
      />
      <div className="hs-presets" role="group" aria-label="抽样方式">
        <button aria-pressed={!replace} onClick={() => setReplace(false)}>
          不放回
        </button>
        <button aria-pressed={replace} onClick={() => setReplace(true)}>
          放回
        </button>
      </div>
    </Lab>
  );
}
export function StatisticsLab() {
  const [b, setB] = useReadingValue("StatisticsLab.b", 0.5),
    [a, setA] = useReadingValue("StatisticsLab.a", 1);
  const sx = (x: number) => 84 + x * 113,
    sy = (y: number) => 204 - y * 40;
  const points = [
    [0, 1],
    [1, 3],
    [2, 2],
  ];
  const sum = points.reduce((s, [x, y]) => s + (y - a - b * x) ** 2, 0);
  return (
    <Lab
      title="平移直线，比较残差"
      caption={`预测直线的截距是 ${nfmt(a)}，残差平方和为 ${nfmt(sum, 4)}。固定当前斜率，最佳截距是 ${nfmt(2 - b)}。`}
      diagram={
        <>
          <Axes x={sx(0)} y={sy(0)} />
          {[1, 2].map((x) => (
            <Label key={x} x={sx(x)} y={sy(0) + 17} anchor="middle">
              {x}
            </Label>
          ))}
          {[1, 2, 3].map((y) => (
            <Label key={y} x={sx(0) - 10} y={sy(y) + 4} anchor="end">
              {y}
            </Label>
          ))}
          <Segment
            x1={sx(-0.5)}
            y1={sy(a - 0.5 * b)}
            x2={sx(2.7)}
            y2={sy(a + 2.7 * b)}
            color={gold}
            width={2}
          />
          {points.map(([x, y]) => (
            <g key={x}>
              <Segment
                x1={sx(x)}
                x2={sx(x)}
                y1={sy(y)}
                y2={sy(a + b * x)}
                color={rose}
                width={3}
              />
              <Dot x={sx(x)} y={sy(y)} color={mint} />
            </g>
          ))}
          <circle cx={sx(1)} cy={sy(2)} r="6" stroke={gold} fill="none" />
          <Label x={sx(1) + 10} y={sy(2) + 16} color={gold}>
            中心 (1, 2)
          </Label>
        </>
      }
    >
      <p>
        竖线段表示每个样本的预测误差。先固定斜率调截距，再改变斜率，比较经过样本中心的几条线。
      </p>
      <Slider
        label="斜率 b"
        min={-0.5}
        max={1.5}
        step={0.1}
        value={b}
        onChange={setB}
      />
      <Slider
        label="截距 a"
        min={0}
        max={3}
        step={0.1}
        value={a}
        onChange={setA}
        presets={[{ text: "移到样本中心", value: Number((2 - b).toFixed(1)) }]}
      />
    </Lab>
  );
}
export function ModelsLab() {
  const [z, setZ] = useReadingValue("ModelsLab.z", 8.6),
    sx = (t: number) => 60 + t * 128,
    sy = (y: number) => 215 - (y - 3) * 26;
  const eps = 0.2,
    lo = z - eps,
    hi = z + eps;
  const verdict =
    lo > 8.5 + 1e-8
      ? "整个误差区间都更接近指数预测。"
      : hi < 8.5 - 1e-8
        ? "整个误差区间都更接近线性预测。"
        : Math.abs(lo - 8.5) < 1e-8 || Math.abs(hi - 8.5) < 1e-8
          ? "区间端点落在分界处，那里两者误差相等。"
          : "误差区间跨过分界点，排序可能改变。";
  return (
    <Lab
      title="把第三个读数留作检验"
      caption={`读数 ${nfmt(z)}，允许的实际值是 [${nfmt(lo)}, ${nfmt(hi)}]。${verdict}`}
      diagram={
        <>
          <Segment x1={45} x2={385} y1={231} y2={231} />
          <Segment x1={60} x2={60} y1={29} y2={231} />
          {[4, 6, 8, 9].map((y) => (
            <g key={y}>
              <Segment x1={56} x2={64} y1={sy(y)} y2={sy(y)} color={pale} />
              <Label x={50} y={sy(y) + 4} anchor="end">
                {y}
              </Label>
            </g>
          ))}
          <path
            d={curve(0, 2.35, (t) => [sx(t), sy(4 * 1.5 ** t)])}
            fill="none"
            stroke={mint}
            strokeWidth="2.5"
          />
          <Segment
            x1={sx(0)}
            y1={sy(4)}
            x2={sx(2.35)}
            y2={sy(4 + 2 * 2.35)}
            color={gold}
            width={2.5}
          />
          {[0, 1].map((t) => (
            <Dot key={t} x={sx(t)} y={sy(4 + 2 * t)} color={pale} />
          ))}
          {[0, 1, 2].map((t) => (
            <Label key={t} x={sx(t)} y={249} anchor="middle">
              {t} h
            </Label>
          ))}
          <Segment
            x1={sx(2)}
            x2={sx(2)}
            y1={sy(lo)}
            y2={sy(hi)}
            color={rose}
            width={5}
          />
          <Dot x={sx(2)} y={sy(z)} color={rose} />
          <Label x={337} y={sy(9) - 13} color={mint}>
            指数
          </Label>
          <Label x={337} y={sy(8) + 16} color={gold}>
            线性
          </Label>
        </>
      }
    >
      <p>
        两条曲线通过前两个点。移动第 2 小时的独立读数，红点的上下范围表示 ±0.2
        的误差。
      </p>
      <Slider
        label="第 2 小时读数"
        min={7.5}
        max={9.5}
        step={0.05}
        value={z}
        onChange={setZ}
        presets={[
          { text: "等距", value: 8.5 },
          { text: "跨过分界", value: 8.6 },
          { text: "远离分界", value: 8.8 },
        ]}
      />
    </Lab>
  );
}
