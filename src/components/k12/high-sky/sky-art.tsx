import type { Constellation } from "@/data/k12/high-sky";
import { companionLinks } from "@/data/k12/high-sky";

import { FieldPlate } from "./field-plate";

export function localEdges(group: Constellation) {
  const ids = new Set(group.stars.map((star) => star.id));
  const prerequisites = group.stars.flatMap((star) =>
    star.topic.prerequisites
      .filter((id) => ids.has(id))
      .map((id) => ({ a: id, b: star.id, prerequisite: true })),
  );
  return [
    ...prerequisites,
    ...companionLinks
      .filter(([a, b]) => ids.has(a) && ids.has(b))
      .map(([a, b]) => ({ a, b, prerequisite: false })),
  ];
}

// A miniature of each constellation uses the same stars and lines as its detail view.
export function StarFigure({ group }: { group: Constellation }) {
  const byId = new Map(group.stars.map((s) => [s.id, s]));
  return (
    <svg
      className="hs-figure"
      aria-hidden="true"
      viewBox="0 0 100 66"
      fill="none"
    >
      {localEdges(group).map(({ a, b, prerequisite }) => {
        const [x1, y1] = byId.get(a)!.point,
          [x2, y2] = byId.get(b)!.point;
        return (
          <line
            key={a + b}
            x1={x1}
            y1={y1 * 0.65}
            x2={x2}
            y2={y2 * 0.65}
            stroke="currentColor"
            opacity={prerequisite ? 0.7 : 0.45}
            strokeDasharray={prerequisite ? undefined : "2 3"}
          />
        );
      })}
      {group.stars.map((s, i) => (
        <circle
          key={s.id}
          cx={s.point[0]}
          cy={s.point[1] * 0.65}
          r={i === 0 ? 3.4 : 2.1}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

export function ChartEngraving({ field }: { field?: string }) {
  return (
    <>
      <svg
        className="hs-engraving"
        viewBox="0 0 1100 450"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <g className="hs-graticule" transform="rotate(-17 540 220)">
          {[75, 160, 240, 330, 425, 520, 620].map((r) => (
            <ellipse key={r} cx="555" cy="197" rx={r * 1.65} ry={r * 0.83} />
          ))}
          {[-600, -390, -220, -100, 0, 100, 220, 390, 600].map((n) => (
            <path key={n} d={`M555 -440 Q${555 + n * 3.3} 200 555 840`} />
          ))}
        </g>
        <g className="hs-etch" transform="translate(70 303) rotate(-11)">
          <ellipse rx="58" ry="30" />
          <path d="M-70 0H71 M0 -38V40 M-49.64 0L20 -28.16L49.64 0" />
          <circle cx="-49.64" r="2" fill="currentColor" />
          <circle cx="49.64" r="2" fill="currentColor" />
          <text x="-54" y="55">
            PF₁ + PF₂ = 2a
          </text>
        </g>
        <g className="hs-etch" transform="translate(568 330) rotate(-9)">
          <path d="M-49 32H54 M0 48V-40 M-40 -32Q0 96 40 -32 M-4 54.4L47 -27.2" />
          <text x="-22" y="68">
            y = x²
          </text>
        </g>
      </svg>
      <svg
        className="hs-corner-plate"
        viewBox="-85 -63 170 150"
        fill="none"
        aria-hidden="true"
      >
        {field ? (
          <g className="hs-etch hs-field-etch" transform="rotate(-7)">
            <FieldPlate id={field} />
          </g>
        ) : (
          <g className="hs-etch">
            <circle r="49" />
            <ellipse rx="61" ry="17" transform="rotate(-24)" />
            <path d="M-64 0H62 M0 -59V56 M-49 0A49 49 0 0 1 49 0" />
            <path d="M0 0L30 -38.74V0" strokeDasharray="3 3" />
            <circle cx="30" cy="-38.74" r="2.5" fill="currentColor" />
            <text x="-72" y="76">
              e
              <tspan baselineShift="super" fontSize="11">
                iθ
              </tspan>{" "}
              = cos θ + i sin θ
            </text>
          </g>
        )}
      </svg>
    </>
  );
}
