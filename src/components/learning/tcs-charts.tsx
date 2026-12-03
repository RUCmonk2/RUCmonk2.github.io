"use client";

import papers from "@/data/tcs-papers.json";

const decades = [
  ...new Set(papers.map((p) => Math.floor(p.year / 10) * 10)),
].sort((a, b) => a - b);
const methods = [...new Set(papers.map((p) => p.method))].sort();
type Props = {
  en: boolean;
  method: string;
  decade: number | null;
  select: (method: string, decade: number | null) => void;
};
export function MethodHeatmap({ en, method, decade, select }: Props) {
  const bins = methods.map((m) =>
    decades.map(
      (d) =>
        papers.filter(
          (p) => p.method === m && Math.floor(p.year / 10) * 10 === d,
        ).length,
    ),
  );
  const peak = Math.max(...bins.flat());
  return (
    <figure className="tcs-paper-chart">
      <figcaption>{en ? "Method by decade" : "研究手法 × 年代"}</figcaption>
      <p>
        {en
          ? "Each cell counts the selected editions in this reading list. Choose one to see its papers."
          : "格中数字是本页选读篇数。点有数字的格子，看构成它的论文。"}
      </p>
      <div className="tcs-heat-scroll">
        <table className="tcs-heat">
          <thead>
            <tr>
              <td />
              {decades.map((d) => (
                <th key={d} scope="col">
                  {d}s
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {methods.map((m, i) => (
              <tr
                key={m}
                data-main-method={m === "矩形分解" || m === "证明度量"}
              >
                <th scope="row" lang="zh">
                  {m}
                </th>
                {decades.map((d, j) => {
                  const n = bins[i][j];
                  return (
                    <td key={d}>
                      {n ? (
                        <button
                          aria-label={`${m} · ${d}–${d + 9} · ${n}`}
                          aria-pressed={method === m && decade === d}
                          style={{
                            backgroundColor:
                              n / peak >= 0.8
                                ? "var(--note-accent)"
                                : `color-mix(in srgb, var(--note-accent) ${12 + Math.round((38 * n) / peak)}%, var(--note-paper))`,
                            color:
                              n / peak >= 0.8
                                ? "var(--note-paper)"
                                : "var(--note-ink)",
                          }}
                          onClick={() => select(m, d)}
                        >
                          {n}
                        </button>
                      ) : (
                        <span aria-label="0">·</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
