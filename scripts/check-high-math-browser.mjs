// Run inside a browser task with a real local preview, passing its managed Page.
// This acceptance check is deliberately independent of the renderer's camera math.
import assert from "node:assert/strict";

export async function checkHighMathBrowser(page, url) {
  await page.goto(url);
  await page.waitForSelector(
    '.tcs-cosmos[data-mode="3d"][data-renderer] canvas',
  );
  const snapshot = () =>
    page.evaluate(() => {
      const stage = document.querySelector(".tcs-cosmos"),
        rect = stage.getBoundingClientRect();
      const labels = [
        ...stage.querySelectorAll(".tcs-cosmos-labels [data-readable=true]"),
      ];
      const points = Object.fromEntries(
        labels.map((button) => {
          const text = button.querySelector(".tcs-cosmos-name") ?? button;
          const r = text.getBoundingClientRect();
          return [
            button.dataset.id,
            [(r.left + r.right) / 2, (r.top + r.bottom) / 2],
          ];
        }),
      );
      // Choose empty sky away from visible objects and controls. A drag starting
      // on a star intentionally moves the star; that would be a different test.
      const clear = [];
      for (let x = rect.width * 0.1; x < rect.width * 0.85; x += 32) {
        for (let y = rect.height * 0.24; y < rect.height * 0.85; y += 32) {
          const hit = document.elementFromPoint(x, y);
          if (
            !hit?.closest(".tcs-cosmos") ||
            hit.closest("button,[data-chrome]")
          )
            continue;
          const gap = Math.min(
            ...Object.values(points).map(([a, b]) => Math.hypot(x - a, y - b)),
          );
          clear.push({ gap, x, y });
        }
      }
      return {
        renderer: stage.dataset.renderer,
        width: rect.width,
        height: rect.height,
        top: rect.top,
        clear: clear.sort((a, b) => b.gap - a.gap),
        points,
      };
    });
  await page.waitForFunction(
    () =>
      document.querySelectorAll('.tcs-cosmos-labels [data-readable="true"]')
        .length > 4,
  );
  const before = await snapshot();
  assert(
    Math.abs(before.top) < 2 && before.clear.length,
    "The spatial sky must be the actual entry",
  );
  let start;
  for (const point of before.clear) {
    await page.mouse.move(point.x, point.y);
    const restingOnStar = await page.evaluate(async () => {
      await new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      );
      return document.querySelector(".tcs-cosmos-peek").dataset.on === "true";
    });
    if (!restingOnStar) {
      start = point;
      break;
    }
  }
  assert(start, "The initial map must leave some clear sky for orbiting");
  const { x, y } = start;
  await page.mouse.down();
  await page.mouse.move(x + Math.min(95, before.width * 0.12), y - 28, {
    steps: 12,
  });
  // Stop the pointer before releasing it, exactly as a user can stop coasting.
  await new Promise((done) => setTimeout(done, 130));
  await page.mouse.up();
  await page.waitForFunction(
    (old) =>
      Object.entries(old).filter(([id, xy]) => {
        const b = document.querySelector(
          '.tcs-cosmos-labels [data-id="' + id + '"]',
        );
        if (!b || b.dataset.readable !== "true") return false;
        const r = (
          b.querySelector(".tcs-cosmos-name") ?? b
        ).getBoundingClientRect();
        return (
          Math.hypot(
            (r.left + r.right) / 2 - xy[0],
            (r.top + r.bottom) / 2 - xy[1],
          ) > 5
        );
      }).length >= 3,
    before.points,
  );
  const after = await snapshot();
  const shifts = Object.entries(before.points).flatMap(([id, [x, y]]) => {
    const q = after.points[id];
    return q ? [[q[0] - x, q[1] - y]] : [];
  });
  assert(
    shifts.some((p) =>
      shifts.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 3),
    ),
    "The drag must change relative projections, not just translate a flat chart",
  );
  // Let the eased camera reach its pose before pressing a projected name.
  await page.evaluate(async () => {
    const first = document.querySelector(
      ".tcs-cosmos-star[data-readable=true]",
    );
    let last = "",
      stable = 0;
    for (let i = 0; i < 60 && stable < 3; i++) {
      await new Promise((done) => setTimeout(done, 50));
      const r = first.getBoundingClientRect();
      const key = Math.round(r.left) + "," + Math.round(r.top);
      stable = key === last ? stable + 1 : 0;
      last = key;
    }
  });
  const target = await page.evaluate(() => {
    const candidates = [
      ...document.querySelectorAll('.tcs-cosmos-star[data-readable="true"]'),
    ];
    for (const button of candidates) {
      const text = button.querySelector(".tcs-cosmos-name"),
        r = text.getBoundingClientRect();
      const x = (r.left + r.right) / 2,
        y = (r.top + r.bottom) / 2;
      if (document.elementFromPoint(x, y)?.closest("button") === button)
        return { id: button.dataset.id, x, y };
    }
    return null;
  });
  assert(target, "A named star must be reachable in the viewport");
  await page.mouse.click(target.x, target.y);
  await page.waitForFunction(
    (id) =>
      document.querySelector(
        '.tcs-cosmos-focus[data-on="true"] [data-act="read"]',
      )?.dataset.id === id,
    target.id,
  );
  const title = await page.evaluate(
    () => document.querySelector(".tcs-cosmos-focus b").textContent,
  );
  await page.click(".tcs-cosmos-focus [data-act=read]");
  await page.waitForFunction(
    ({ id, title }) =>
      location.hash === "#" + id &&
      document.querySelector(".math-sky-article h1")?.textContent === title,
    { id: target.id, title },
  );
  await page.keyboard.press("Escape");
  await page.waitForFunction(
    () => document.querySelector(".tcs-cosmos").dataset.reading === "false",
  );
  return {
    renderer: before.renderer,
    matchedStars: shifts.length,
    opened: title,
  };
}
