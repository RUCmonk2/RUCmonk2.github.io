// Distances are measured from the ray's endpoint in its positive direction.
export function ssaIntersections(
  angleDegrees: number,
  adjacent: number,
  opposite: number,
) {
  if (!(angleDegrees > 0 && angleDegrees < 180 && adjacent > 0 && opposite > 0))
    throw new RangeError(
      "Expected triangle data with positive sides and interior angle",
    );
  const angle = (angleDegrees * Math.PI) / 180;
  const height = adjacent * Math.sin(angle),
    foot = adjacent * Math.cos(angle);
  const delta = opposite ** 2 - height ** 2;
  const eps = 16 * Number.EPSILON * Math.max(opposite ** 2, adjacent ** 2);
  const offset = Math.sqrt(Math.max(0, delta));
  const positions =
    delta < -eps
      ? []
      : Math.abs(delta) <= eps
        ? [foot]
        : [foot - offset, foot + offset];
  return {
    height,
    foot,
    lengths: positions.filter((n) => n > Number.EPSILON * 16 * adjacent),
  };
}

export function hyperbolaIntersections(k: number, b: number) {
  if (!Number.isFinite(k) || !Number.isFinite(b))
    throw new RangeError("Expected a finite slope and intercept");
  if (Math.abs(k) === 1)
    return b === 0
      ? { kind: "asymptote" as const, roots: [] }
      : { kind: "ordinary" as const, roots: [-(1 + b * b) / (2 * k * b)] };
  const a = 1 - k * k,
    d = b * b + a;
  const roundoff = Number.EPSILON * 8 * (1 + b * b + k * k);
  if (d < -roundoff) return { kind: "none" as const, roots: [] };
  if (Math.abs(d) <= roundoff)
    return { kind: "tangent" as const, roots: [(k * b) / a] };
  // Compute the smaller-magnitude root from the product of the roots. Near
  // an asymptote the direct subtraction of two close terms loses precision.
  const q = k * b + (k * b < 0 ? -1 : 1) * Math.sqrt(d);
  return {
    kind: "secant" as const,
    roots: [q / a, -(1 + b * b) / q].sort((x, y) => x - y),
  };
}

export type AlarmMode = "single" | "independent" | "repeat" | "unknown";
export function alarmInterval(
  prior: number,
  mode: AlarmMode,
): [number, number] {
  if (!(prior >= 0 && prior <= 1))
    throw new RangeError("Expected a probability");
  if (prior === 0 || prior === 1) return [prior, prior];
  const posterior = (signal: number, background: number) => {
    const trueAlarm = prior * signal;
    return trueAlarm / (trueAlarm + (1 - prior) * background);
  };
  if (mode === "unknown") return [posterior(0.8, 0.05), posterior(0.9, 0)];
  const repeat = mode === "independent" ? 2 : 1;
  const value = posterior(0.9 ** repeat, 0.05 ** repeat);
  return [value, value];
}
