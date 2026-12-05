"use client";
import { Dot, gold, Lab, Label, mint, pale, Segment, Slider } from "./lab-kit";
import { useReadingValue } from "./reading-values";

const rotate = (word: string, k: number) => word.slice(k) + word.slice(0, k);
function patterns(n: number) {
  const reps = new Map<string, Set<string>>();
  for (let mask = 0; mask < 2 ** n; mask++) {
    const word = mask.toString(2).padStart(n, "0");
    if ([...word].filter((c) => c === "1").length !== n / 2) continue;
    const versions = Array.from({ length: n }, (_, k) => rotate(word, k));
    const canonical = versions.slice().sort()[0];
    if (!reps.has(canonical)) reps.set(canonical, new Set(versions));
  }
  return [...reps].sort(([a], [b]) => a.localeCompare(b));
}
const necklaces = { 4: patterns(4), 6: patterns(6) };
export function NecklaceLab() {
  const [n, setN] = useReadingValue<4 | 6>("necklace.count", 4),
    [index, setIndex] = useReadingValue("necklace.class", 0),
    [turn, setTurn] = useReadingValue("necklace.turn", 0);
  const rows = necklaces[n],
    [rep, pictures] = rows[index] ?? rows[0],
    word = rotate(rep, turn);
  const positions = (s: string) =>
    [...s].flatMap((c, i) => (c === "1" ? [i + 1] : [])).join("、");
  const fixes = Array.from({ length: n }, (_, k) => k).filter(
    (k) => rotate(rep, k) === rep,
  );
  return (
    <Lab
      title="把同一条项链依次转一格"
      caption={`金珠现占第 ${positions(word)} 格。这条项链有 ${pictures.size} 张不同的编号照片。转 ${fixes.join("、")} 格会恢复原图。`}
      diagram={
        <>
          <circle cx="210" cy="129" r="74" fill="none" stroke={pale} />
          {[...word].map((c, i) => {
            const theta = -Math.PI / 2 + (i * 2 * Math.PI) / n,
              x = 210 + 74 * Math.cos(theta),
              y = 129 + 74 * Math.sin(theta);
            return (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r="16"
                  fill={c === "1" ? gold : "#192b34"}
                  stroke={c === "1" ? gold : mint}
                  strokeWidth={2}
                />
                <Label
                  x={210 + 102 * Math.cos(theta)}
                  y={134 + 102 * Math.sin(theta)}
                  anchor="middle"
                >
                  {i + 1}
                </Label>
              </g>
            );
          })}
          <Label x={210} y={134} anchor="middle">
            转 {turn} 格
          </Label>
        </>
      }
    >
      <p>
        编号留在原处，只转动珠子。实心金珠代表题中的黑珠，空心珠代表白珠，每个可选代表对应一种旋转类型。
      </p>
      <div className="hs-presets">
        {([4, 6] as const).map((v) => (
          <button
            key={v}
            aria-pressed={v === n}
            onClick={() => {
              setN(v);
              setIndex(0);
              setTurn(0);
            }}
          >
            {v} 颗
          </button>
        ))}
      </div>
      <label className="math-experiment-choice">
        代表的金珠位置
        <select
          value={index}
          onChange={(e) => {
            setIndex(Number(e.target.value));
            setTurn(0);
          }}
        >
          {rows.map(([s], i) => (
            <option value={i} key={s}>
              {positions(s)}
            </option>
          ))}
        </select>
      </label>
      <Slider
        label="逆时针转过的格数"
        value={turn}
        min={0}
        max={n - 1}
        step={1}
        onChange={setTurn}
      />
    </Lab>
  );
}
const chains = [[1, 2, 4, 8], [3, 6], [5], [7]];
export function OddPartLab() {
  const [chosen, setChosen] = useReadingValue<number[]>(
    "odd-part.chosen",
    [5, 6, 7, 8],
  );
  const pairs = chains.flatMap((row) => {
    const marked = row.filter((x) => chosen.includes(x));
    return marked.flatMap((a, i) => marked.slice(i + 1).map((b) => [a, b]));
  });
  const truePairs = chosen.flatMap((a) =>
    chosen.filter((b) => b > a && b % a === 0).map((b) => [a, b]),
  );
  return (
    <Lab
      title="按奇数部分给整数分组"
      caption={
        `已选 ${chosen.length} 个，有 ${pairs.length} 对处在同一行，所有整除对共 ${truePairs.length} 对。` +
        (pairs[0]
          ? `例如 ${pairs[0][1]} ÷ ${pairs[0][0]} = ${pairs[0][1] / pairs[0][0]}。`
          : "")
      }
      diagram={
        <>
          {chains.map((row, i) => (
            <g key={i}>
              <Label x={26} y={62 + i * 47}>
                奇部 {row[0]}
              </Label>
              {row.length > 1 && (
                <Segment
                  x1={126}
                  x2={126 + (row.length - 1) * 69}
                  y1={58 + i * 47}
                  y2={58 + i * 47}
                  color="#74868c"
                />
              )}
              {row.map((v, j) => (
                <g key={v}>
                  <Dot
                    x={126 + j * 69}
                    y={58 + i * 47}
                    r={15}
                    color={chosen.includes(v) ? gold : "#344752"}
                  />
                  <text
                    x={126 + j * 69}
                    y={63 + i * 47}
                    textAnchor="middle"
                    fill={chosen.includes(v) ? "#152832" : pale}
                  >
                    {v}
                  </text>
                </g>
              ))}
            </g>
          ))}
        </>
      }
    >
      <p>
        从 1 至 8 自选几个数。同一行中大数除以小数的商一定是 2
        的幂，不同行里也可能有整除关系。
      </p>
      <div className="hs-presets" role="group" aria-label="选入或移出整数">
        {Array.from({ length: 8 }, (_, i) => i + 1).map((v) => (
          <button
            key={v}
            aria-pressed={chosen.includes(v)}
            onClick={() =>
              setChosen((old) =>
                old.includes(v)
                  ? old.filter((x) => x !== v)
                  : [...old, v].sort((a, b) => a - b),
              )
            }
          >
            {v}
          </button>
        ))}
      </div>
      <div className="hs-presets">
        <button onClick={() => setChosen([5, 6, 7, 8])}>上半段四数</button>
        <button onClick={() => setChosen([1, 3, 4, 5, 7])}>
          五数但无两倍对
        </button>
      </div>
    </Lab>
  );
}
