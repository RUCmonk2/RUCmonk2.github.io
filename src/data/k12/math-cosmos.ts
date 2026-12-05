import type {
  CosmosAtlas,
  CosmosNebula,
  CosmosPlanet,
  CosmosStar,
  Rgb,
  SkyAssociation,
  SkyNode,
} from "@/components/cosmos/model";

import {
  companionLinks,
  constellations,
  skyBridges,
  skyStars,
} from "./high-sky";
import { families } from "./sky-families";
import { skyInquiries } from "./sky-inquiries";
import { priorReason } from "./sky-prerequisites";
import { skyStudies, studyConnections } from "./sky-studies";
const local = (s: string) => ({ zh: s, en: s });
const nodes = new Map<string, SkyNode>();
const fields: CosmosNebula[] = [],
  stars: CosmosStar[] = [],
  satellites: CosmosPlanet[] = [];
const edges: [string, string][] = [];
const beacons = new Set([
  "function-definition",
  "trig-definition",
  "vector-dot",
  "ellipse",
  "derivative-monotone",
  "conditional-probability",
]);
const primary = new Set<string>([
    ...beacons,
    "geometric-sequence",
    "combinations",
    "regression",
    "plane-normals",
  ]),
  parents = new Map<string, string>(),
  degree = new Map<string, number>();
const relations: Record<string, ReturnType<typeof local>> = {},
  associations: SkyAssociation[] = [];
const seen = new Set<string>();
function connect(
  a: string,
  b: string,
  reason: string,
  type?: SkyAssociation["type"],
) {
  const key = [a, b].sort().join("|");
  if (seen.has(key)) return;
  seen.add(key);
  edges.push([a, b]);
  relations[a + "|" + b] = local(reason);
  if (type) associations.push({ a, b, type });
  for (const id of [a, b]) degree.set(id, (degree.get(id) ?? 0) + 1);
}
function node(id: string, title: string, label: string, question: string) {
  nodes.set(id, {
    id,
    title: local(title),
    mapLabel: local(label),
    question: local(question),
  });
}
for (const [index, group] of constellations.entries()) {
  const family = families[group.id],
    [x, y, z] = family.center,
    field = "sky-" + group.id;
  const color = group.color
    .slice(1)
    .match(/../g)!
    .map((h) => parseInt(h, 16)) as [number, number, number];
  fields.push({ id: field, x, y, z, r: 186, color: color as Rgb });
  node(field, group.title, group.title, family.lead);
  family.branches.forEach((ids, i) => {
    const [hub, ...children] = ids;
    const lesson = skyStars.get(hub)!;
    stars.push({
      id: hub,
      x: x + (i ? 78 : -85),
      y: y + (i ? 50 : -5),
      dz: i ? -80 : 90,
      field,
      size: beacons.has(hub) ? 6 : 3.8,
      importance: beacons.has(hub) ? 1 : 2,
    });
    node(hub, lesson.topic.title, lesson.label, skyInquiries[hub][0]);
    connect(field, hub, lesson.topic.goal + "。");
    children.forEach((id, j) => {
      const s = skyStars.get(id)!;
      const theta = (j / children.length) * 2 * Math.PI + index * 0.67 + i;
      satellites.push({
        id,
        parent: hub,
        dx: 110 * Math.cos(theta),
        dy: 85 * Math.sin(theta),
      });
      parents.set(id, hub);
      node(id, s.topic.title, s.label, skyInquiries[id][0]);
    });
  });
  const cases = skyStudies.filter((s) => s.field === group.id);
  cases.forEach((s, i) => {
    node(s.id, s.title, s.label, s.question);
    if (s.orbit) {
      const angle = index * 0.8 + 1.2;
      satellites.push({
        id: s.id,
        parent: s.orbit,
        dx: 128 * Math.cos(angle),
        dy: 105 * Math.sin(angle),
      });
      parents.set(s.id, s.orbit);
    } else {
      const dx = [13, -130, 115],
        dy = [-68, 75, -100];
      stars.push({
        id: s.id,
        field,
        x: x + dx[i % 3],
        y: y + dy[i % 3],
        dz: 30 - i * 95,
        size: i ? 3.8 : 4.6,
        classic: true,
        importance: 2,
      });
    }
    for (const [id, reason] of s.connections)
      connect(s.id, id, reason, "method");
    connect(field, s.id, s.question);
  });
}
for (const [id, star] of skyStars) {
  for (const prior of star.topic.prerequisites)
    if (skyStars.has(prior))
      connect(prior, id, priorReason[id][prior], "prerequisite");
}
for (const [a, b, n] of companionLinks) connect(a, b, n, "method");
for (const [a, b, n] of skyBridges) connect("sky-" + a, "sky-" + b, n);
const siblings = new Map<string, string[]>();
for (const [a, b, reason] of studyConnections) {
  connect(a, b, reason, "method");
  siblings.set(a, [...(siblings.get(a) ?? []), b]);
  siblings.set(b, [...(siblings.get(b) ?? []), a]);
}
export const mathCosmos: CosmosAtlas = {
  separateLabels: true,
  fullWidthReaderBelow: 720,
  arrowKeys: "orbit",
  fields,
  stars,
  satellites,
  nodes,
  primary,
  parents,
  degree,
  edges,
  associations,
  relations,
  peers: (id) => (id ? (siblings.get(id) ?? []) : []),
  lensNames: {
    research: { zh: "核心概念", en: "Core concepts" },
    classic: { zh: "典型问题", en: "Problems" },
    fields: { zh: "知识分支", en: "Fields" },
  },
  kindName: (id) =>
    id.startsWith("sky-")
      ? "知识分支"
      : skyStars.has(id)
        ? "知识点"
        : "综合问题",
  name: { zh: "探索高中数学三维星空", en: "Explore the mathematics sky" },
  indexHref: "#learning-index",
  prerequisiteHeading: { zh: "建议先读", en: "Read first" },
  background: "/images/tcs-ink-nebula.webp",
  skyFigures: [
    {
      image: "/images/k12/sky-unit-circle.webp",
      position: [1090, 310, -820],
      size: [540, 371.25],
    },
    {
      image: "/images/k12/sky-foci.webp",
      position: [-1060, -655, -1000],
      size: [565, 388.4375],
    },
  ],
};
