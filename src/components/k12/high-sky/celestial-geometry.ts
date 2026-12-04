import { constellations } from "@/data/k12/high-sky";

export type Vector3 = readonly [number, number, number];
export type Look = { longitude: number; latitude: number };
export const radians = Math.PI / 180;
export function vectorAt(longitude: number, latitude: number): Vector3 {
  const u = longitude * radians,
    v = latitude * radians;
  return [Math.cos(v) * Math.sin(u), Math.sin(v), Math.cos(v) * Math.cos(u)];
}
export function basisAt({ longitude, latitude }: Look) {
  return [
    vectorAt(longitude + 90, 0),
    vectorAt(longitude, latitude + 90),
    vectorAt(longitude, latitude),
  ] as const;
}
export function dot3(a: Vector3, b: Vector3) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
export function project(p: Vector3, basis: ReturnType<typeof basisAt>) {
  const x = dot3(p, basis[0]),
    y = dot3(p, basis[1]),
    z = dot3(p, basis[2]);
  return { x: 200 + 164 * x, y: 200 - 164 * y, z };
}
export function place(longitude: number, latitude: number): Look {
  return {
    longitude: ((((longitude + 180) % 360) + 360) % 360) - 180,
    latitude: Math.max(-85, Math.min(85, latitude)),
  };
}
export const celestialFields = constellations.map((group) => {
  const center = {
    longitude: (group.point[0] - 50) * 3.6,
    latitude: (50 - group.point[1]) * 1.55,
  };
  const point = vectorAt(center.longitude, center.latitude);
  const basis = basisAt(center);
  const stars = group.stars.map((star) => {
    // Offset each topic into its constellation's tangent plane and project back to the unit sphere.
    const dx = (star.point[0] - 50) * 0.0045,
      dy = (50 - star.point[1]) * 0.0045;
    const norm = Math.hypot(1, dx, dy);
    const component = (i: number) =>
      (point[i] + basis[0][i] * dx + basis[1][i] * dy) / norm;
    const offset: Vector3 = [component(0), component(1), component(2)];
    return { id: star.id, point: offset };
  });
  return { group, center, point, stars };
});
export function greatArc(a: Vector3, b: Vector3, steps = 20): Vector3[] {
  const angle = Math.acos(Math.min(1, Math.max(-1, dot3(a, b))));
  if (angle < 1e-8) return [a, b];
  const denom = Math.sin(angle);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps,
      s = Math.sin((1 - t) * angle) / denom,
      e = Math.sin(t * angle) / denom;
    return [s * a[0] + e * b[0], s * a[1] + e * b[1], s * a[2] + e * b[2]];
  });
}
export const celestialGrid = [
  ...Array.from({ length: 12 }, (_, i) =>
    Array.from({ length: 73 }, (_, j) => vectorAt(i * 30, -90 + j * 2.5)),
  ),
  ...[-60, -30, 0, 30, 60].map((v) =>
    Array.from({ length: 145 }, (_, j) => vectorAt(j * 2.5, v)),
  ),
];
// Split strokes at the limb so hidden arcs can use a different weight.
export function projectedPath(
  points: Vector3[],
  basis: ReturnType<typeof basisAt>,
  front: boolean,
) {
  let path = "",
    previous: ReturnType<typeof project> | null = null;
  for (const point of points) {
    const p = project(point, basis);
    const visible = p.z >= 0 === front;
    if (previous && previous.z >= 0 !== p.z >= 0) {
      const f = previous.z / (previous.z - p.z);
      const x = previous.x + f * (p.x - previous.x),
        y = previous.y + f * (p.y - previous.y);
      path += (visible ? "M" : "L") + x.toFixed(2) + " " + y.toFixed(2);
    }
    if (visible)
      path += (previous ? "L" : "M") + p.x.toFixed(2) + " " + p.y.toFixed(2);
    previous = p;
  }
  return path;
}

/** The orthographic projection crowds names near the limb on a narrow screen.
 * Keep the nearest label in place and try the opposite side of its neighbour. */
export function labelOffsets(
  stars: { x: number; y: number; z: number; id: string; title: string }[],
  width: number,
  font: number,
) {
  const used: { left: number; right: number; top: number; bottom: number }[] =
    [];
  const offsets = new Map<string, number>();
  const height = font * 1.3 + 2;
  for (const star of [...stars].sort((a, b) => b.z - a.z)) {
    const x = (star.x * width) / 400,
      y = (star.y * width) / 400,
      half = (star.title.length * font + 8) / 2;
    const left = x - half,
      right = x + half;
    const choices = [9, -height - 9, height + 13, -2 * height - 13];
    const offset =
      choices.find(
        (d) =>
          y + d >= 0 &&
          y + d + height <= width &&
          !used.some(
            (b) =>
              left < b.right + 2 &&
              right > b.left - 2 &&
              y + d < b.bottom + 2 &&
              y + d + height > b.top - 2,
          ),
      ) ?? 9;
    used.push({ left, right, top: y + offset, bottom: y + offset + height });
    offsets.set(star.id, offset);
  }
  return offsets;
}
