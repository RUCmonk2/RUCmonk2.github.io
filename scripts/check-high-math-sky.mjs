import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import matter from "gray-matter";
import { createJiti } from "jiti";
import katex from "katex";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import { unified } from "unified";

const jiti = createJiti(import.meta.url, {
  jsx: true,
  alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) },
});
const { constellations, skyStars, skyBridges, companionLinks } =
  await jiti.import("../src/data/k12/high-sky.ts");
const { skyRoutes } = await jiti.import("../src/data/k12/high-sky-routes.ts");
const { k12Topics, k12Routes } = await jiti.import("../src/data/k12/index.ts");
const {
  basisAt,
  celestialFields,
  dot3,
  greatArc,
  labelOffsets,
  project,
  projectedPath,
  vectorAt,
} = await jiti.import("../src/components/k12/high-sky/celestial-geometry.ts");
const checks = JSON.parse(
  readFileSync("src/data/k12/high-sky-checks.json", "utf8"),
);
const expected = k12Topics
  .filter((t) => t.stage === "high")
  .map((t) => t.id)
  .sort();
const allStars = constellations.flatMap((g) => g.stars);
assert.deepEqual(
  allStars.map((s) => s.id).sort(),
  expected,
  "Each high-school lesson has exactly one home on the chart",
);
assert.deepEqual(
  Object.keys(checks).sort(),
  expected,
  "Each star has a practice question",
);
assert.equal(
  new Set(constellations.map((g) => g.id)).size,
  constellations.length,
);
const fields = new Map(constellations.map((g) => [g.id, g]));
const { skyExperiments } = await jiti.import(
  "../src/components/k12/high-sky/experiments.tsx",
);
assert.deepEqual(
  Object.keys(skyExperiments).sort(),
  [...fields.keys()].sort(),
  "Every observation has its own interactive figure",
);
for (const [edges, ids] of [
  [skyBridges, fields],
  [companionLinks, skyStars],
]) {
  const seen = new Set();
  for (const [a, b, note] of edges) {
    const key = [a, b].sort().join("/");
    assert(
      !seen.has(key) && a !== b && ids.has(a) && ids.has(b) && note.trim(),
      key,
    );
    seen.add(key);
  }
}
for (const group of constellations) {
  assert(
    skyBridges.some(([a, b]) => a === group.id || b === group.id),
    group.id + " has no neighbor",
  );
  for (const p of [
    group.point,
    group.mobile,
    ...group.stars.map((s) => s.point),
  ])
    assert(p.every((n) => Number.isFinite(n) && n >= 0 && n <= 100));
}
const authored = unified().use(remarkParse).use(remarkMath);
let formulaCount = 0;
function validateMarkdown(text, where) {
  assert(text?.trim(), where + " is empty");
  function walk(node) {
    if (node.type === "math" || node.type === "inlineMath") {
      katex.renderToString(node.value, {
        strict: "error",
        throwOnError: true,
        trust: false,
      });
      formulaCount++;
    }
    if (node.type === "text")
      assert(
        !node.value.includes("$") &&
          !/\\(?:frac|sum|sqrt|theta|mathrm|ln)/.test(node.value),
        where + ": unparsed math",
      );
    node.children?.forEach(walk);
  }
  walk(authored.parse(text));
}
for (const [id, card] of Object.entries(checks)) {
  for (const field of ["question", "hint", "solution"])
    validateMarkdown(card[field], id + " " + field);
}
for (const group of constellations) {
  const { content, data } = matter(
    readFileSync("content/k12/observations/" + group.id + ".md", "utf8"),
  );
  const [core, further, ...unexpected] = content.split("<!-- further -->");
  assert.equal(unexpected.length, 0, group.id + ": duplicate further reading");
  if (further) {
    assert(
      /^## .+\n/.test(further.trim()),
      group.id + ": title the further reading",
    );
    validateMarkdown(further, group.id + " further reading");
  }
  const parts = core.split(/<!-- (?:transfer|solution) -->/);
  assert.equal(
    parts.length,
    3,
    group.id + " has a question and a worked solution",
  );
  assert(
    content.indexOf("<!-- transfer -->") < content.indexOf("<!-- solution -->"),
  );
  assert(parts[0].includes("## ") && parts[1].includes("留给你算"));
  assert(
    new Set(data.trail).size === data.trail.length && data.trail.length >= 2,
  );
  for (const id of data.trail)
    assert(skyStars.has(id), group.id + " trail: " + id);
  for (const part of parts) validateMarkdown(part, group.id);
}
for (const route of skyRoutes) {
  assert(
    fields.has(route.finish) &&
      route.nodes.length === route.prompts.length &&
      new Set(route.nodes).size === route.nodes.length,
    route.id,
  );
  for (const id of route.nodes)
    assert(skyStars.has(id), route.id + " missing " + id);
}
for (const route of k12Routes.filter((r) => r.stage === "high")) {
  assert(
    skyRoutes.some((r) => r.nodes.join() === route.nodes.join()),
    route.id + " is missing from the star map",
  );
}

// A two-finger zoom must carry the old midpoint to the new midpoint.
const { scaleAt, homeCamera, within } = await jiti.import(
  "../src/components/k12/high-sky/sky-camera.ts",
);
const box = { width: 600, height: 360 };
const camera = scaleAt(homeCamera, 2, box, { x: 60, y: 20 }, { x: 70, y: 30 });
assert.deepEqual(camera, { scale: 2, x: -50, y: -10 });
assert.deepEqual(scaleAt(camera, 0.25, box), homeCamera);
assert.deepEqual(within({ scale: 2, x: 900, y: -800 }, box), {
  scale: 2,
  x: 300,
  y: -180,
});
assert.equal(scaleAt(camera, 12, box).scale, 2.5);

// The observer's meridian must land at the centre regardless of orientation;
// rotate two neighbouring constellations through the limb and check their paths.
for (const longitude of [-179, -91, -30, 0, 39, 130, 179]) {
  for (const latitude of [-80, -30, 0, 31, 80]) {
    const basis = basisAt({ longitude, latitude }),
      origin = project(vectorAt(longitude, latitude), basis);
    assert(
      Math.abs(origin.x - 200) < 1e-8 &&
        Math.abs(origin.y - 200) < 1e-8 &&
        Math.abs(origin.z - 1) < 1e-8,
    );
    for (const s of celestialFields.flatMap((f) => f.stars)) {
      const p = project(s.point, basis);
      assert(Math.abs(dot3(s.point, s.point) - 1) < 1e-8);
      assert(Math.hypot(p.x - 200, p.y - 200) <= 164 + 1e-7);
    }
    for (const [a, b] of skyBridges) {
      const va = celestialFields.find((f) => f.group.id === a).point,
        vb = celestialFields.find((f) => f.group.id === b).point;
      const arc = greatArc(va, vb);
      for (const v of arc) assert(Math.abs(dot3(v, v) - 1) < 1e-8);
      for (const front of [true, false]) {
        const d = projectedPath(arc, basis, front);
        assert(!d || (/^M/.test(d) && !/NaN|Infinity/.test(d)));
      }
    }
  }
}
// Sweep the orientations where the hemisphere compresses Chinese labels near its rim.
for (const width of [268, 340, 490]) {
  const font = width < 400 ? 12 : 14;
  for (let longitude = -180; longitude < 180; longitude += 10)
    for (let latitude = -80; latitude <= 80; latitude += 10) {
      const basis = basisAt({ longitude, latitude });
      const marks = celestialFields
        .map((f) => ({
          ...project(f.point, basis),
          id: f.group.id,
          title: f.group.title,
        }))
        .filter((f) => f.z > 0.16);
      const offsets = labelOffsets(marks, width, font);
      const boxes = marks.map((m) => ({
        x: (m.x * width) / 400,
        y: (m.y * width) / 400 + offsets.get(m.id),
        width: m.title.length * font + 6,
      }));
      for (let i = 0; i < boxes.length; i++)
        for (const b of boxes.slice(i + 1)) {
          const a = boxes[i];
          assert(
            Math.abs(a.x - b.x) >= (a.width + b.width) / 2 ||
              Math.abs(a.y - b.y) >= 1.3 * font + 2,
            "Globe label overlap at " + [width, longitude, latitude],
          );
        }
    }
}
console.log(
  `High-school star atlas: ${fields.size} constellations, ${allStars.length} lessons and practice cards, ${skyRoutes.length} study routes, ${formulaCount} checked formulas in new content.`,
);
