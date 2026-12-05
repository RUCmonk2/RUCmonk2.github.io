// Preserve the point on the camera-target plane beneath the starting
// centroid. Recompute from the start of the gesture: browsers may deliver
// the two contacts of a single physical movement as separate pointer events.
export function pinchProjection(
  start: { x: number; y: number; span: number; distance: number },
  current: { x: number; y: number; span: number },
  width: number,
  height: number,
  halfFov: number,
  min: number,
  max: number,
) {
  const distance = Math.max(
    min,
    Math.min(max, (start.distance * start.span) / current.span),
  );
  const before = (2 * start.distance * halfFov) / height,
    after = (2 * distance * halfFov) / height;
  return {
    distance,
    right: (start.x - width / 2) * before - (current.x - width / 2) * after,
    up: (current.y - height / 2) * after - (start.y - height / 2) * before,
  };
}
