export type Box = { left: number; top: number; right: number; bottom: number };
export type NameCandidate = {
  id: string;
  box: Box;
  priority: number;
  above: number;
  preferAbove?: boolean;
};
const intersects = (a: Box, b: Box) =>
  a.left < b.right + 3 &&
  a.right > b.left - 3 &&
  a.top < b.bottom + 2 &&
  a.bottom > b.top - 2;

// Keep names tied to their projected object. A star may carry its name
// immediately above or below its halo; a more distant name yields if both
// positions are occupied. Its actual point is still available to the picker.
export function fitNames(
  candidates: NameCandidate[],
  width: number,
  height: number,
  blocked: Box[],
) {
  const occupied = blocked.slice(),
    visible = new Map<string, number>();
  for (const c of candidates.sort(
    (a, b) => b.priority - a.priority || (a.id < b.id ? -1 : 1),
  )) {
    for (const dy of c.above
      ? c.preferAbove
        ? [c.above, 0]
        : [0, c.above]
      : [0]) {
      const box = { ...c.box, top: c.box.top + dy, bottom: c.box.bottom + dy };
      if (
        box.left < 2 ||
        box.right > width - 2 ||
        box.top < 2 ||
        box.bottom > height - 2 ||
        occupied.some((o) => intersects(o, box))
      )
        continue;
      occupied.push(box);
      visible.set(c.id, dy);
      break;
    }
  }
  return visible;
}
