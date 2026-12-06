// Prints the existing cosmos positions (world units, scene axes) as JSON for the core-layout script.
import { fileURLToPath } from "node:url";

import { createJiti } from "jiti";
const root = fileURLToPath(new URL("../../", import.meta.url));
const jiti = createJiti(import.meta.url, { alias: { "@": root + "src" } });
const { cosmosNebulae, cosmosStars, cosmosPlanets } = await jiti.import(
  root + "src/data/tcs-cosmos.ts",
);
const pos = {};
const z = Object.fromEntries(cosmosNebulae.map((n) => [n.id, n.z]));
for (const n of cosmosNebulae)
  pos[n.id] = { x: n.x, y: -n.y, z: n.z, kind: "field", r: n.r };
for (const s of cosmosStars)
  pos[s.id] = {
    x: s.x,
    y: -s.y,
    z: z[s.field] + s.dz,
    kind: "star",
    field: s.field,
  };
for (const p of cosmosPlanets) {
  const q = pos[p.parent];
  pos[p.id] = {
    x: q.x + p.dx,
    y: q.y - p.dy,
    z: q.z + (p.exercise ? 14 : 40),
    kind: "planet",
    parent: p.parent,
  };
}
console.log(JSON.stringify(pos));
