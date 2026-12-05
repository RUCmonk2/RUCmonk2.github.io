"use client";
import {
  alarmInterval,
  type AlarmMode,
} from "@/lib/math-lab/high-school-problems";

import {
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

export function PoolingLab() {
  const [easyA, setA] = useReadingValue("PoolingLab.easyA", 10),
    [easyB, setB] = useReadingValue("PoolingLab.easyB", 100);
  const scoreA = (0.9 * easyA + 0.3 * (110 - easyA)) / 110,
    scoreB = (0.8 * easyB + 0.2 * (110 - easyB)) / 110;
  const x = (v: number) => 65 + 314 * v;
  const row = (label: string, y: number, n: number, p: number, q: number) => {
    const first = (n * p) / 110,
      total = first + ((110 - n) * q) / 110;
    return (
      <g>
        <Label x={45} y={y + 20} anchor="end">
          {label}
        </Label>
        <rect x={x(0)} y={y} width={314} height={28} fill="#293a46" />
        <rect x={x(0)} y={y} width={314 * first} height={28} fill={gold} />
        <rect
          x={x(first)}
          y={y}
          width={x(total) - x(first)}
          height={28}
          fill={mint}
        />
        <Label x={x(total)} y={y - 8} anchor="middle">
          {nfmt(total * 100, 1)}%
        </Label>
      </g>
    );
  };
  return (
    <Lab
      title="换一份题型配比"
      caption={
        `甲的预期总正确率为 ${nfmt(scoreA * 100, 2)}%，乙为 ${nfmt(scoreB * 100, 2)}%。` +
        (scoreA > scoreB
          ? "按当前配比合并，甲领先。"
          : "按当前配比合并，乙领先。")
      }
      diagram={
        <>
          {row("甲", 73, easyA, 0.9, 0.3)}
          {row("乙", 153, easyB, 0.8, 0.2)}
          <Segment x1={x(0)} x2={x(1)} y1={208} y2={208} />
          <Label x={x(0)} y={228}>
            0%
          </Label>
          <Label x={x(1)} y={228} anchor="end">
            100%
          </Label>
          <Label x={70} y={36} color={gold}>
            易题贡献
          </Label>
          <Label x={190} y={36} color={mint}>
            难题贡献
          </Label>
        </>
      }
    >
      <p>
        每人各做 110 道，固定四个分层正确率。条长表示各题型贡献的预期正确数除以
        110。
      </p>
      <Slider
        label="甲的易题数"
        min={0}
        max={110}
        step={1}
        value={easyA}
        onChange={setA}
      />
      <Slider
        label="乙的易题数"
        min={0}
        max={110}
        step={1}
        value={easyB}
        onChange={setB}
      />
      <div className="hs-presets">
        <button
          onClick={() => {
            setA(10);
            setB(100);
          }}
        >
          原题配比
        </button>
        <button
          onClick={() => {
            setA(55);
            setB(55);
          }}
        >
          同一份试卷
        </button>
      </div>
    </Lab>
  );
}
export function AlarmsLab() {
  const [percent, setPercent] = useReadingValue("AlarmsLab.percent", 1),
    [mode, setMode] = useReadingValue<AlarmMode>("AlarmsLab.mode", "single");
  const p = percent / 100,
    [low, high] = alarmInterval(p, mode),
    width = 334;
  const range = mode === "unknown",
    twice = mode !== "single";
  const caption = range
    ? `只知道单次性能时，双报后真实信号比例可在 ${nfmt(low * 100, 2)}% 到 ${nfmt(high * 100, 2)}% 之间。两端都可达到。`
    : `报警条件下，真实信号约占 ${nfmt(low * 100, 2)}%。` +
      (mode === "repeat" ? "第二条是转发，观察事件和单报相同。" : "");
  return (
    <Lab
      title="报警者中两种来源的比例"
      caption={caption}
      diagram={
        <>
          <Label x={42} y={64}>
            先验窗口中真实信号所占比例
          </Label>
          <rect x={42} y={79} width={width} height={26} fill={rose} />
          <rect x={42} y={79} width={width * p} height={26} fill={mint} />
          <Label x={42} y={150}>
            {twice ? "双报窗口" : "单报窗口"}中真实信号所占比例
          </Label>
          <rect
            x={42}
            y={166}
            width={width}
            height={26}
            fill={range ? "#273c48" : rose}
          />
          <rect x={42} y={166} width={width * low} height={26} fill={mint} />
          {range && (
            <rect
              x={42 + width * low}
              y={166}
              width={width * (high - low)}
              height={26}
              fill="none"
              stroke={gold}
              strokeDasharray="4 3"
            />
          )}
          <Label x={44} y={226} color={mint}>
            {range ? "保证的下界" : "真实信号"}
          </Label>
          <Label x={180} y={226} color={range ? gold : rose}>
            {range ? "虚框为其余可能范围" : "背景"}
          </Label>
        </>
      }
    >
      <p>
        两个色条各自归一化。灵敏度为 90%，误报率为
        5%。选择依赖未知时，虚框表示可行范围。
      </p>
      <Slider
        label="真实窗口比例"
        value={percent}
        min={0.1}
        max={25}
        step={0.1}
        formatted={nfmt(percent) + "%"}
        onChange={setPercent}
      />
      <div className="hs-presets">
        {(
          [
            ["single", "单报"],
            ["independent", "条件独立双报"],
            ["repeat", "重复转发"],
            ["unknown", "依赖未知"],
          ] as const
        ).map(([key, text]) => (
          <button
            key={key}
            aria-pressed={key === mode}
            onClick={() => setMode(key)}
          >
            {text}
          </button>
        ))}
      </div>
    </Lab>
  );
}
export function DiceLab() {
  const [sum, setSum] = useReadingValue("DiceLab.sum", 10);
  const counts = Array.from({ length: 6 }, (_, i) =>
    Array.from({ length: 6 }, (_, j) => {
      const k = sum - (i + 1) - (j + 1);
      return k >= 1 && k <= 6 ? 1 : 0;
    }).reduce<number>((a, b) => a + b, 0),
  );
  const total = counts.reduce((a, b) => a + b, 0);
  return (
    <Lab
      title="固定第一颗骰子逐层数"
      caption={`和为 ${sum} 共有 ${total} 种有序结果，概率为 ${total}/216。`}
      diagram={
        <>
          <Segment x1={37} x2={387} y1={210} y2={210} />
          {counts.map((n, i) => (
            <g key={i}>
              <rect
                x={51 + 56 * i}
                y={210 - 24 * n}
                width={28}
                height={24 * n}
                fill={i % 2 ? mint : gold}
              />
              <Label x={65 + 56 * i} y={202 - 24 * n} anchor="middle">
                {n}
              </Label>
              <Label x={65 + 56 * i} y={232} anchor="middle">
                {i + 1}
              </Label>
            </g>
          ))}
          <Label x={200} y={33} anchor="middle" color={pale}>
            柱高为余下两颗的合法排法数
          </Label>
        </>
      }
    >
      <p>
        横轴是第一颗骰子的点数。它固定后，枚举第二颗，第三颗必须落在 1 至 6
        之间。
      </p>
      <Slider
        label="目标点数和"
        value={sum}
        min={3}
        max={18}
        step={1}
        onChange={setSum}
        presets={[
          { text: "和 10", value: 10 },
          { text: "和 11", value: 11 },
          { text: "和 15", value: 15 },
        ]}
      />
    </Lab>
  );
}
