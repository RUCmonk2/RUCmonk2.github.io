import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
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
const { mathCosmos: sky } = await jiti.import("../src/data/k12/math-cosmos.ts");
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
const { skyStudies, studySlug, problemStudies } = await jiti.import(
  "../src/data/k12/sky-studies.ts",
);
const { skyInquiries } = await jiti.import("../src/data/k12/sky-inquiries.ts");
assert.deepEqual(Object.keys(skyInquiries).sort(), expected);
for (const id of expected) assert(sky.nodes.has(id), "No placement for " + id);
for (const study of skyStudies) assert(sky.nodes.has(study.id), study.id);
assert.deepEqual(
  readdirSync("content/k12/problems")
    .filter((s) => s.endsWith(".md"))
    .sort(),
  problemStudies.map((s) => s.id + ".md").sort(),
);
for (const field of constellations) {
  const md = readFileSync(
    "content/k12/field-notes/" + field.id + ".md",
    "utf8",
  );
  validateMarkdown(md, field.id + " opening");
  for (const [, anchor] of md.matchAll(/\]\(#([^)]+)\)/g))
    assert(sky.nodes.has(anchor), field.id + " broken link to " + anchor);
}
const appliedLessons = new Set(
  skyStudies.flatMap((study) => study.connections.map(([lesson]) => lesson)),
);
assert.deepEqual(
  [...appliedLessons].sort(),
  expected,
  "Every high-school concept leads to a worked study that actually uses it",
);
for (const study of skyStudies) {
  const group = { id: studySlug(study) };
  for (const [k, why] of study.connections)
    assert(skyStars.has(k) && why.length > 8);
  const { content, data } = matter(
    readFileSync(
      "content/k12/" + study.source + "/" + group.id + ".md",
      "utf8",
    ),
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
  assert(parts[0].includes("## ") && /留给你算|变式/.test(parts[1]));
  assert(
    new Set(data.trail).size === data.trail.length && data.trail.length >= 2,
  );
  for (const id of data.trail)
    assert(skyStars.has(id), group.id + " trail: " + id);
  for (const part of parts) validateMarkdown(part, group.id);
}
for (const route of skyRoutes) {
  assert(
    skyStudies.some((s) => s.id === route.finish) &&
      route.nodes.length === Object.keys(route.steps).length &&
      new Set(route.nodes).size === route.nodes.length,
    route.id,
  );
  for (const id of route.nodes) {
    assert(skyStars.has(id), route.id + " missing " + id);
    validateMarkdown(route.steps[id].question, id);
    validateMarkdown(route.steps[id].solution, id);
  }
}
for (const route of k12Routes.filter((r) => r.stage === "high")) {
  assert(
    skyRoutes.some((r) => r.nodes.join() === route.nodes.join()),
    route.id + " is missing from the star map",
  );
}

const placements = [...sky.fields, ...sky.stars, ...sky.satellites];
assert.equal(new Set(placements.map((p) => p.id)).size, placements.length);
assert.deepEqual(
  new Set(placements.map((p) => p.id)),
  new Set(sky.nodes.keys()),
);
assert(
  new Set(sky.fields.map((p) => p.z)).size > 5,
  "Spatially separated nebulae",
);
for (const star of sky.stars)
  assert(sky.fields.some((f) => f.id === star.field));
for (const moon of sky.satellites)
  assert(sky.stars.some((s) => s.id === moon.parent));
for (const { id, topic } of allStars)
  for (const prior of topic.prerequisites.filter((k) => skyStars.has(k))) {
    assert(
      sky.associations.some(
        (e) => e.a === prior && e.b === id && e.type === "prerequisite",
      ),
      prior + " → " + id,
    );
  }
for (const [a, b] of sky.edges) {
  assert(sky.nodes.has(a) && sky.nodes.has(b));
  assert(sky.relations[a + "|" + b]?.zh.length > 4);
}
// These checks exercise the same numerical functions used to draw the diagrams.
const { ssaIntersections, hyperbolaIntersections, alarmInterval } =
  await jiti.import("../src/lib/math-lab/high-school-problems.ts");
for (const angle of [15, 30, 60, 90, 120, 150]) {
  const b = 4,
    h = b * Math.sin((angle * Math.PI) / 180);
  for (const a of [h / 2, h, (h + b) / 2, b, b + 0.001, 6]) {
    const { lengths } = ssaIntersections(angle, b, a);
    const expectedCount =
      angle >= 90 ? (a > b ? 1 : 0) : a < h ? 0 : a === h ? 1 : a < b ? 2 : 1;
    assert.equal(lengths.length, expectedCount, "SSA " + [angle, a]);
    for (const c of lengths)
      assert(
        Math.abs(
          b * b + c * c - 2 * b * c * Math.cos((angle * Math.PI) / 180) - a * a,
        ) < 1e-9 && c > 0,
      );
  }
}
for (const k of [-2, -1.25, -1, -0.5, 0, 0.5, 1, 1.25, 2]) {
  for (const b of [-1, -0.75, 0, 0.75, 1]) {
    const { roots, kind } = hyperbolaIntersections(k, b);
    for (const x of roots) {
      const y = k * x + b;
      assert(Math.abs((x - y) * (x + y) - 1) < 1e-9);
    }
    if (Math.abs(k) === 1) {
      assert.equal(roots.length, b === 0 ? 0 : 1);
      assert.notEqual(kind, "tangent");
    }
  }
}
assert.equal(hyperbolaIntersections(1.25, 0.75).kind, "tangent");
assert(
  Math.abs(
    hyperbolaIntersections(1 + 1e-10, 1).roots.find((x) => Math.abs(x) < 2) + 1,
  ) < 1e-8,
);
for (const [mode, num, den] of [
  ["single", 2, 13],
  ["repeat", 2, 13],
  ["independent", 36, 47],
  ["unknown", 16, 115],
]) {
  const [lo, hi] = alarmInterval(0.01, mode);
  assert(Math.abs(lo - num / den) < 1e-12);
  assert.equal(hi, mode === "unknown" ? 1 : lo);
}
const { fitNames } = await jiti.import(
  "../src/components/cosmos/label-layout.ts",
);
const candidates = [
  {
    id: "field",
    box: { left: 10, top: 55, right: 90, bottom: 73 },
    priority: 4,
    above: 0,
  },
  {
    id: "star",
    box: { left: 30, top: 55, right: 100, bottom: 75 },
    priority: 1,
    above: -32,
  },
];
assert.equal(fitNames(candidates, 150, 100, []).get("star"), -32);
assert.equal(
  fitNames(
    [
      {
        ...candidates.find((x) => x.id === "star"),
        priority: 200,
        preferAbove: true,
      },
    ],
    150,
    100,
    [],
  ).get("star"),
  -32,
);
const { pinchProjection } = await jiti.import(
  "../src/components/cosmos/pinch.ts",
);
const pinchBase = { x: 160, y: 210, span: 40, distance: 1000 },
  fov = Math.tan((21 * Math.PI) / 180);
for (const span of [10, 40, 80, 200])
  for (const dx of [-80, 0, 60]) {
    const end = { x: pinchBase.x + dx, y: pinchBase.y + 32, span };
    const v = pinchProjection(pinchBase, end, 390, 844, fov, 320, 2400);
    const s0 = (2 * fov * pinchBase.distance) / 844,
      s1 = (2 * fov * v.distance) / 844;
    assert(
      Math.abs((pinchBase.x - 195) * s0 - (v.right + (end.x - 195) * s1)) <
        1e-8,
    );
    assert(
      Math.abs((422 - pinchBase.y) * s0 - (v.up + (422 - end.y) * s1)) < 1e-8,
    );
  }
console.log(
  `High-school star atlas: ${fields.size} constellations, ${allStars.length} lessons and practice cards, ${skyRoutes.length} study routes, ${skyStudies.length} studies (${problemStudies.length} problem articles), ${formulaCount} checked formulas in new content.`,
);
