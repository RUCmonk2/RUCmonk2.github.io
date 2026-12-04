// Small mathematical plates in the margin of each chart. Coordinates here
// are drawing units and carry no navigational meaning.
export function FieldPlate({ id }: { id: string }) {
  switch (id) {
    case "reason":
      return (
        <>
          <path d="M-67 0H70 M-49 -17H32 M-10 15H52" />
          <circle cx="-49" cy="-17" r="3" fill="currentColor" />
          <circle cx="32" cy="-17" r="3" />
          <circle cx="-10" cy="15" r="3" fill="currentColor" />
          <circle cx="52" cy="15" r="3" fill="currentColor" />
          <text x="-47" y="41">
            A ∩ B
          </text>
        </>
      );
    case "functions":
      return (
        <>
          <path d="M-68 21H68 M0 -49V38 M-60 -29Q-45 5 -37 21 Q0 -47 37 21 Q45 5 60 -29 M-66 -1H66" />
          <text x="-53" y="49">
            y = |x² − 1|
          </text>
        </>
      );
    case "rotation":
      return (
        <>
          <circle r="36" />
          <path d="M-53 0H56 M0 -50V50 M0 0L18 -31.177V0 M9 0A9 9 0 0 0 4.5 -7.794" />
          <circle cx="18" cy="-31.177" r="2.8" fill="currentColor" />
          <text x="-57" y="65">
            e
            <tspan baselineShift="super" fontSize="11">
              iπ
            </tspan>{" "}
            + 1 = 0
          </text>
        </>
      );
    case "vectors":
      return (
        <>
          <circle r="39" />
          <path d="M-39 0H39L0 -39Z M-5 -34L0 -29 5 -34" />
          <text x="-53" y="61">
            ∠APB = 90°
          </text>
        </>
      );
    case "space":
      return (
        <>
          <path d="M-48 -18L9 0 44 -20 -13 -38Z M-48 -18V30L9 48 44 28V-20 M9 0V48 M-48 30L44 28 -13 -38Z" />
          <path d="M-13 -38V10L-48 30 M-13 10L44 28" strokeDasharray="3 3" />
          <text x="-46" y="68">
            x + y + z = 1
          </text>
        </>
      );
    case "conics":
      return (
        <>
          <ellipse rx="56" ry="28" />
          <path d="M-62 0H62" />
          {[-0.5, 0, 0.5].map((b) => {
            const half = Math.sqrt(2 - b * b),
              x = -b,
              y = b / 2;
            return (
              <g key={b}>
                <path
                  d={`M${28 * (x - half)} ${-28 * (y - half / 2)}L${28 * (x + half)} ${-28 * (y + half / 2)}`}
                />
                <circle cx={28 * x} cy={-28 * y} r="1.6" fill="currentColor" />
              </g>
            );
          })}
          <path d="M-39.6 -19.8L39.6 19.8" strokeDasharray="3 3" />
          <text x="-59" y="56">
            x²/4 + y² = 1
          </text>
        </>
      );
    case "series":
      return (
        <>
          <path d="M-66 28H66 M-61 -34H68" strokeDasharray="3 4" />
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <path
              key={n}
              d={`M${-56 + n * 22} 28v${-62 * (1 - 2 ** -n)}`}
              strokeWidth="4"
            />
          ))}
          <text x="-58" y="54">
            aₙ = 1 − 2
            <tspan baselineShift="super" fontSize="10">
              −n
            </tspan>
          </text>
        </>
      );
    case "slopes":
      return (
        <>
          <path d="M-65 22H63 M-41 37V-46" />
          <path
            d={Array.from({ length: 61 }, (_, i) => {
              const x = 0.3 + i * 0.095;
              return (
                (i ? "L" : "M") +
                (-41 + 18 * x).toFixed(2) +
                " " +
                (22 - 30 * Math.log(x)).toFixed(2)
              );
            }).join(" ")}
          />
          <path d={`M-41 22L67 ${22 - 180 / Math.E}`} />
          <text x="-58" y="59">
            ln x ≤ x/e
          </text>
        </>
      );
    case "counting":
      return (
        <>
          {[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]].map(
            (row, j) =>
              row.map((value, i) => (
                <text
                  key={j + "-" + i}
                  textAnchor="middle"
                  x={(i - (row.length - 1) / 2) * 25}
                  y={j * 17 - 32}
                >
                  {value}
                </text>
              )),
          )}
        </>
      );
    case "chance":
      return (
        <>
          <path d="M-56 4L-15 -19 34 -35 M-15 -19L34 -8 M-56 4L-15 26 34 13 M-15 26L34 41" />
          {[
            [-56, 4],
            [-15, -19],
            [-15, 26],
            [34, -35],
            [34, -8],
            [34, 13],
            [34, 41],
          ].map(([x, y]) => (
            <circle
              key={x + "," + y}
              cx={x}
              cy={y}
              r="2.5"
              fill="currentColor"
            />
          ))}
          <text x="-48" y="68">
            P(A ∩ B)
          </text>
        </>
      );
    case "statistics":
      return (
        <>
          <path d="M-65 28H65 M-54 39V-39 M-51 12L58 -25" />
          <path d="M-47 11V22 M0 -5V-27 M47 -21V-10" strokeDasharray="3 2" />
          {[
            [-47, 22],
            [0, -27],
            [47, -10],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="3" fill="currentColor" />
          ))}
          <text x="-57" y="56">
            Σ (yᵢ − ŷᵢ)²
          </text>
        </>
      );
    case "models":
      return (
        <>
          <path d="M-64 29H64 M-56 38V-51 M-54 23L55 -26 M-54 23Q0 12 55 -46" />
          <text x="-47" y="56">
            N(t) = N₀a
            <tspan baselineShift="super" fontSize="10">
              t
            </tspan>
          </text>
        </>
      );
    default:
      return null;
  }
}
