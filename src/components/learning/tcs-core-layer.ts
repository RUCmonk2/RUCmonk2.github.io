import * as THREE from "three";

import {
  coreAncestors,
  coreBodies,
  type CoreBody,
  coreBodyById,
  coreDependents,
  coreFields,
  coreIdOf,
  coreNode,
  coreTours,
  natureHex,
  natureOf,
  skyIdOf,
} from "@/data/tcs-core";
import { type CorePath, corePath } from "@/data/tcs-core-path";
import type { TcsNode } from "@/data/tcs-map";

import { underReader } from "./tcs-cosmos-scene";
import type { CosmosLens } from "./tcs-cosmos-stage";
import { getProgress } from "./tcs-progress";

const mastery = { none: 0, read: 0.35, basic: 0.7, mastered: 1 } as const;
const learned = new THREE.Color(1, 0.97, 0.88);

/**
 * The core circle drawn into the cosmos: 30 field stars, the milestone stars around
 * them and the planets that orbit those. One Points cloud for the bodies, one
 * LineSegments for the prerequisite web, and a small pool of DOM labels.
 * Far away only stars burn; planets come out as the camera closes in.
 * Hovering or opening a body lights its whole prerequisite chain in gold.
 *
 * Brightness has three layers, kept apart on purpose:
 *  - base: kind and tier alone (field > star > planet; planets clearly fainter);
 *  - mastery: only warms the colour (the ring is drawn by the hand-placed sky);
 *  - hover, path and highlight: a temporary lift that fades when they end.
 */

const { smoothstep, lerp } = THREE.MathUtils;
const additive = {
  transparent: true,
  depthWrite: false,
  fog: false,
  blending: THREE.AdditiveBlending,
} as const;
const gold = new THREE.Color(0xe8c27a);
const cool = new THREE.Color(0x9fd0e6);
const white = new THREE.Color(0xfff6e6);
const scratch = new THREE.Color();
/** The fixed colours of the core circle's relations. */
export const relationColor: Record<string, THREE.Color> = {
  uses: new THREE.Color(0x7fe0b8),
  generalizes: new THREE.Color(0xc4a5ff),
  refutes: new THREE.Color(0xff8a7a),
};
const tourLine = new THREE.Color(0xfff0c8);
const dusk = new THREE.Color(0x5a5f8a);
const openHue = new THREE.Color(0xa99cff);
const techHue = new THREE.Color(0x7fe0b8);

type Body = CoreBody & {
  index: number;
  position: THREE.Vector3;
  base: THREE.Color;
  size: number;
  alpha: number;
  lit: number;
  /** 0..1, lit while the section being read names it */
  read: number;
  hue: THREE.Color;
  /** 0..1, lit by the river of time once its year is reached */
  born: number;
};

export type CoreFrame = {
  time: number;
  distance: number;
  lens: CosmosLens;
  /** sky ids of the hovered / centred / opened body */
  hover: string | null;
  focus: string | null;
  selected: string | null;
  year: number | null;
  camera: THREE.Camera;
  width: number;
  height: number;
  /** 0..1, how far the view has slid aside for the reader */
  shift: number;
  /** sky ids named by the section being read: lit in their nature's colour */
  reading?: ReadonlySet<string>;
  /** screen boxes already taken by the hand-placed sky's names */
  taken: readonly { x0: number; x1: number; y0: number; y1: number }[];
  locale: "zh" | "en";
};

function radialTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(0.35, "rgba(255,255,255,0.28)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createCoreLayer(
  scene: THREE.Scene,
  pixelRatio: number,
  positions: Map<string, THREE.Vector3>,
  nodes: Map<string, TcsNode>,
  labelRoot: HTMLElement,
  textures: Set<THREE.Texture>,
) {
  // Only bodies without a hand-placed twin are drawn here.
  const drawn = coreBodies.filter((b) => !b.alias);
  const bodies: Body[] = drawn.map((b, index) => {
    const field = coreFields.find((f) => f.id === b.sub)!;
    const tint = new THREE.Color(
      field.color[0] / 255,
      field.color[1] / 255,
      field.color[2] / 255,
    );
    // One visual language: open problems are dusk-violet dots that breathe,
    // techniques jade diamonds that flicker; everything else a round star in its field's hue.
    const base = b.open
      ? openHue.clone()
      : b.kind === "tech"
        ? techHue.clone().lerp(white, b.tier === "S" ? 0.3 : 0.1)
        : b.kind === "field"
          ? white.clone().lerp(gold, 0.35)
          : b.tier === "S"
            ? white.clone().lerp(tint, 0.35)
            : tint.clone().lerp(white, 0.3);
    const size =
      b.kind === "field"
        ? 30
        : b.tier === "S"
          ? 19
          : 7 + Math.min(6, Math.sqrt(b.dependents) * 2);
    const position = new THREE.Vector3(b.x, b.y, b.z);
    positions.set(b.id, position);
    const hue = new THREE.Color(natureHex[natureOf(b.id)]);
    return {
      ...b,
      index,
      position,
      base,
      size,
      alpha: 0,
      lit: 0,
      read: 0,
      hue,
      born: 1,
    };
  });
  const bodyById = new Map(bodies.map((b) => [b.id, b]));
  for (const b of coreBodies) if (!b.alias) nodes.set(b.id, coreNode(b));
  // Hand-placed twins keep their own card; only fill in what is missing.
  for (const b of coreBodies)
    if (b.alias && !nodes.has(b.alias)) nodes.set(b.alias, coreNode(b));

  // ---- bodies: one Points cloud
  const count = bodies.length;
  const geometry = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const alpha = new Float32Array(count);
  const phase = new Float32Array(count);
  const shape = new Float32Array(count);
  for (const b of bodies) {
    shape[b.index] = b.open ? 1 : b.kind === "tech" ? 2 : 0;
    pos.set([b.x, b.y, b.z], b.index * 3);
    col.set([b.base.r, b.base.g, b.base.b], b.index * 3);
    size[b.index] = b.size;
    phase[b.index] = (b.index * 2.399) % 6.283;
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const colorAttr = new THREE.BufferAttribute(col, 3);
  const sizeAttr = new THREE.BufferAttribute(size, 1);
  const alphaAttr = new THREE.BufferAttribute(alpha, 1);
  geometry.setAttribute("color", colorAttr);
  geometry.setAttribute("size", sizeAttr);
  geometry.setAttribute("alpha", alphaAttr);
  geometry.setAttribute("phase", new THREE.BufferAttribute(phase, 1));
  geometry.setAttribute("shape", new THREE.BufferAttribute(shape, 1));
  const material = new THREE.ShaderMaterial({
    ...additive,
    uniforms: { pr: { value: pixelRatio }, time: { value: 0 } },
    vertexShader: `attribute float size, alpha, phase, shape; attribute vec3 color; uniform float pr, time;
      varying vec3 vC; varying float vA, vS;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        // Near bodies grow, but only so far: overlapping glows must not merge.
        gl_PointSize = min(size * pr * min(900. / -mv.z, 3.), 44. * pr);
        vC = color;
        vS = shape;
        // twinkle by kind: stars shimmer, open problems breathe slowly, techniques flicker
        float tw = shape > 1.5 ? 0.8 + 0.2 * sin(time * 3.1 + phase)
          : shape > 0.5 ? 0.62 + 0.38 * sin(time * 0.6 + phase)
          : 0.88 + 0.12 * sin(time * 1.1 + phase);
        vA = alpha * tw;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying vec3 vC; varying float vA, vS;
      void main() {
        vec2 p = (gl_PointCoord - .5) * 2.;
        float d = length(p);
        if (d > 1.) discard;
        float halo = exp(-d * d * 8.) * .42;
        float body;
        if (vS > 1.5) {
          float m = abs(p.x) + abs(p.y);
          body = smoothstep(.42, .3, m) * 1.2;
        } else if (vS > .5) {
          // Open problems: a plain dot like the rest, told apart by its violet and slow breath.
          body = smoothstep(.2, 0., d) * 1.3;
        } else body = smoothstep(.22, 0., d) * 1.4;
        gl_FragColor = vec4(vC * (body + halo) * vA, 1.);
      }`,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  // ---- a faint cloud under each field, so the regions read at a glance
  const wisp = radialTexture();
  textures.add(wisp);
  const clouds = coreFields.map((f) => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        ...additive,
        map: wisp,
        color: new THREE.Color(
          f.color[0] / 255,
          f.color[1] / 255,
          f.color[2] / 255,
        ),
        opacity: 0,
      }),
    );
    const centre = positions.get(skyIdOf(f.id)) ?? new THREE.Vector3();
    sprite.position.copy(centre);
    sprite.position.z -= 30;
    sprite.scale.setScalar(f.r * 2.6);
    scene.add(sprite);
    return { field: f, sprite };
  });

  // ---- prerequisite web: one LineSegments, endpoints follow the live sky
  // Prerequisites always; typed relations only around the lit body; tour legs only on tour.
  type Edge = { from: string; to: string; a: string; b: string; type: string };
  const edge = (from: string, to: string, type: string): Edge => ({
    from,
    to,
    a: skyIdOf(from),
    b: skyIdOf(to),
    type,
  });
  const edges: Edge[] = [
    ...coreBodies.flatMap((b) => b.deps.map((d) => edge(d, b.id, "prereq"))),
    ...coreBodies.flatMap((b) =>
      (b.typed ?? []).map(([to, type]) => edge(b.id, to, type)),
    ),
    ...coreTours.flatMap((t) =>
      t.stops
        .slice(1)
        .map(([id], i) => edge(t.stops[i][0], id, `tour:${t.id}`)),
    ),
  ].filter((e) => coreBodyById.has(e.from) && coreBodyById.has(e.to));
  const ends = edges.map((e) => [positions.get(e.a), positions.get(e.b)]);
  const edgeGeometry = new THREE.BufferGeometry();
  const edgePos = new Float32Array(edges.length * 6);
  const edgeCol = new Float32Array(edges.length * 8);
  edgeGeometry.setAttribute("position", new THREE.BufferAttribute(edgePos, 3));
  const edgeColAttr = new THREE.BufferAttribute(edgeCol, 4);
  edgeGeometry.setAttribute("tint", edgeColAttr);
  const edgeMaterial = new THREE.ShaderMaterial({
    ...additive,
    vertexShader: `attribute vec4 tint; varying vec4 vT;
      void main() { vT = tint; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec4 vT; void main() { gl_FragColor = vec4(vT.rgb * vT.a, 1.); }`,
  });
  const web = new THREE.LineSegments(edgeGeometry, edgeMaterial);
  web.frustumCulled = false;
  scene.add(web);
  const edgeAlpha = new Float32Array(edges.length);

  // ---- flow: one mote per prerequisite thread, drifting from what you learn
  // first toward what it unlocks. A whisper at rest; brisker along a lit chain.
  const flowIndex = edges.flatMap((e, i) => (e.type === "prereq" ? [i] : []));
  const flowPos = new Float32Array(flowIndex.length * 3);
  const flowAlpha = new Float32Array(flowIndex.length);
  const flowPhase = Float32Array.from(flowIndex, (_, k) => (k * 0.6180339) % 1);
  const flowRun = new Float32Array(flowIndex.length);
  const flowGeometry = new THREE.BufferGeometry();
  flowGeometry.setAttribute("position", new THREE.BufferAttribute(flowPos, 3));
  const flowAlphaAttr = new THREE.BufferAttribute(flowAlpha, 1);
  flowGeometry.setAttribute("alpha", flowAlphaAttr);
  const flowMaterial = new THREE.ShaderMaterial({
    ...additive,
    uniforms: { pr: { value: pixelRatio } },
    vertexShader: `attribute float alpha; uniform float pr; varying float vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        gl_PointSize = clamp(2600. / -mv.z, 1.6, 3.4) * pr;
        vA = alpha;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying float vA;
      void main() {
        float d = length(gl_PointCoord - .5) * 2.;
        if (d > 1.) discard;
        gl_FragColor = vec4(vec3(1., .9, .72) * exp(-d * d * 4.) * vA, 1.);
      }`,
  });
  const flow = new THREE.Points(flowGeometry, flowMaterial);
  flow.frustumCulled = false;
  scene.add(flow);
  let flowTime = 0;

  // ---- labels: a pool of buttons, given to whichever bodies deserve a name this frame
  const pool = Array.from({ length: 44 }, () => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tcs-cosmos-core";
    button.tabIndex = -1;
    button.style.opacity = "0";
    button.style.pointerEvents = "none";
    labelRoot.append(button);
    return { button, id: "", shown: false };
  });

  // ---- chain state
  let chainKey: string | null = null;
  let chain = new Set<string>(); // ancestors (core ids)
  let after = new Set<string>(); // direct dependents (core ids)
  let chainTarget: string | null = null;
  let tourId: string | null = null;
  // Generation of each ancestor (1 = direct prerequisite), for the flicker sequence.
  let depth = new Map<string, number>();
  let deepest = 0,
    beat = 0.14,
    chainSince = -10;
  function setChain(skyId: string | null, tour: CorePath | null = null) {
    const key = tour?.tour ? `tour:${tour.tour}` : skyId;
    if (key === chainKey) return false;
    chainKey = key;
    depth = new Map();
    deepest = 0;
    if (tour?.tour) {
      tourId = tour.tour;
      chainTarget = null;
      chain = new Set(tour.steps);
      after = new Set();
      return true;
    }
    tourId = null;
    const id = skyId ? (coreIdOf.get(skyId) ?? skyId) : null;
    chainTarget = id && coreBodyById.has(id) ? id : null;
    chain = chainTarget ? coreAncestors(chainTarget) : new Set();
    after = new Set(chainTarget ? coreDependents(chainTarget) : []);
    if (chainTarget) {
      const queue = [chainTarget];
      depth.set(chainTarget, 0);
      while (queue.length) {
        const next = queue.shift()!;
        for (const dep of coreBodyById.get(next)?.deps ?? [])
          if (!depth.has(dep)) {
            depth.set(dep, depth.get(next)! + 1);
            queue.push(dep);
          }
      }
      depth.delete(chainTarget);
      deepest = Math.max(0, ...depth.values());
      // The whole sequence stays within about 1.3 s, however deep the chain.
      beat = Math.min(0.16, 1.3 / Math.max(1, deepest));
    }
    return true;
  }
  /** 0..1: an ancestor's double blink, deepest generation first, direct prerequisites last. */
  function flicker(time: number, id: string) {
    const d = depth.get(id);
    if (!d) return 0;
    const t = time - chainSince - 0.2 - (deepest - d) * beat;
    return (
      Math.exp(-((t / 0.09) ** 2)) + 0.5 * Math.exp(-(((t - 0.18) / 0.06) ** 2))
    );
  }

  const projected = new THREE.Vector3();
  function screen(
    v: THREE.Vector3,
    frame: Pick<CoreFrame, "camera" | "width" | "height">,
  ) {
    projected.copy(v).project(frame.camera);
    if (projected.z < -1 || projected.z > 1) return null;
    return {
      x: ((projected.x + 1) * frame.width) / 2,
      y: ((1 - projected.y) * frame.height) / 2,
    };
  }

  function visibility(b: Body, d: number) {
    if (b.kind === "field") return 1;
    if (b.tier === "S") return 0.95;
    return 0.6 * (1 - smoothstep(d, 760, 1150));
  }
  function labelVisibility(b: Body, d: number, lens: CosmosLens) {
    if (b.kind === "field")
      return lens === "fields"
        ? 1 - smoothstep(d, 1900, 2300)
        : 1 - smoothstep(d, 1150, 1450);
    if (b.tier === "S") return 1 - smoothstep(d, 820, 1000);
    return 1 - smoothstep(d, 470, 600);
  }

  let lastLocale = "";
  let lastTime = 0;
  function update(frame: CoreFrame) {
    const d = frame.distance;
    material.uniforms.time.value = frame.time;
    const route = corePath.get();
    const step = route ? route.steps[route.index] : null;
    if (
      setChain(
        route
          ? skyIdOf(route.target)
          : (frame.hover ?? frame.focus ?? frame.selected),
        route,
      )
    )
      chainSince = frame.time;
    const lens =
      frame.lens === "fields" ? 1 : frame.lens === "classic" ? 0.8 : 0.62;
    const year = frame.year;
    const river = year === null ? 1 : 0.12;
    const dt = Math.min(0.1, Math.max(0, frame.time - lastTime));
    lastTime = frame.time;
    const lighting = chainTarget !== null || tourId !== null;
    // bodies; what the learner knows only warms in colour, never in size or light
    const progress = getProgress();
    for (const b of bodies) {
      const hot = b.id === chainTarget || b.id === step;
      const inChain = hot || chain.has(b.id) || after.has(b.id);
      const known = mastery[progress.get(b.alias ?? b.id) ?? "none"];
      // River of time: dated bodies catch one by one; open problems stay dark.
      const want =
        year === null
          ? 1
          : b.open
            ? 0.16
            : b.year === undefined
              ? 0.1
              : +(b.year <= year);
      const rising = want > b.born;
      b.born += Math.max(-2.5 * dt, Math.min(1.2 * dt, want - b.born));
      const flash =
        year !== null && rising && b.year !== undefined
          ? Math.sin(Math.PI * b.born)
          : 0;
      const seen =
        year === null
          ? visibility(b, d)
          : b.year !== undefined && !b.open
            ? Math.max(visibility(b, d), 0.85) * b.born
            : visibility(b, d) * b.born;
      const target = inChain
        ? b.tier === "P" && !hot
          ? 0.8
          : 1
        : seen * lens * (lighting ? 0.45 : 1);
      b.read = lerp(b.read, frame.reading?.has(b.id) ? 1 : 0, 0.06);
      b.alpha = lerp(b.alpha, Math.max(target, b.read), 0.12);
      b.lit = lerp(
        b.lit,
        hot ? 1 : chain.has(b.id) ? 0.7 : after.has(b.id) ? 0.35 : 0,
        0.15,
      );
      const blink = flicker(frame.time, b.id);
      // Capped so a lit chain through a dense cluster cannot add up to a white blur.
      alpha[b.index] = Math.min(1, b.alpha + blink * 0.45);
      const c = scratch
        .copy(b.base)
        .lerp(learned, known * 0.5)
        .lerp(chain.has(b.id) || hot ? gold : cool, b.lit * 0.6)
        .lerp(b.hue, b.read * 0.55)
        .lerp(white, blink * 0.5);
      if (b.open && year !== null) c.lerp(dusk, 0.6);
      col[b.index * 3] = c.r;
      col[b.index * 3 + 1] = c.g;
      col[b.index * 3 + 2] = c.b;
      size[b.index] =
        b.size * (1 + b.lit * 0.3 + flash * 1.2 + blink * 0.5 + b.read * 0.35);
    }
    alphaAttr.needsUpdate = colorAttr.needsUpdate = sizeAttr.needsUpdate = true;
    // clouds
    const cloud =
      smoothstep(d, 400, 900) *
      (1 - smoothstep(d, 1700, 2300)) *
      0.11 *
      lens *
      river;
    for (const { sprite } of clouds) sprite.material.opacity = cloud;
    // web
    const planetsOut = 1 - smoothstep(d, 760, 1150);
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      const [p, q] = ends[i];
      if (!p || !q) continue;
      edgePos.set([p.x, p.y, p.z, q.x, q.y, q.z], i * 6);
      const from = bodyById.get(e.from) ?? coreBodyById.get(e.from)!;
      const to = bodyById.get(e.to) ?? coreBodyById.get(e.to)!;
      const stars = from.tier === "S" && to.tier === "S";
      // Long threads cross the whole sky; keep them a whisper so local structure reads.
      const span = p.distanceTo(q);
      const reach = 1 / (1 + (span / 260) ** 2);
      const born =
        year === null
          ? 1
          : Math.min(
              bodyById.get(e.from)?.born ?? 1,
              bodyById.get(e.to)?.born ?? 1,
            ) * 0.9;
      let a =
        (stars || year !== null ? 0.1 : 0.09 * planetsOut) *
        reach *
        lens *
        born;
      let color = cool;
      if (e.type.startsWith("tour:")) {
        a = e.type === `tour:${tourId}` ? 0.9 : 0;
        color = tourLine;
      } else if (e.type !== "prereq") {
        // uses / generalizes / refutes: only around the body in focus
        const near =
          chainTarget !== null &&
          (e.from === chainTarget || e.to === chainTarget);
        a = near ? 0.75 : 0;
        color = relationColor[e.type] ?? cool;
      } else if (lighting) {
        if (
          (e.to === chainTarget || chain.has(e.to)) &&
          (chain.has(e.from) || e.from === chainTarget)
        ) {
          a = 0.85;
          color = gold;
        } else if (e.from === chainTarget) {
          a = 0.5;
          color = cool;
        } else a *= 0.3;
      }
      edgeAlpha[i] = lerp(edgeAlpha[i], a, 0.15);
      for (const k of [0, 1])
        edgeCol.set([color.r, color.g, color.b, edgeAlpha[i]], i * 8 + k * 4);
    }
    edgeGeometry.attributes.position.needsUpdate = true;
    edgeColAttr.needsUpdate = true;
    // motes ride the threads: slow and faint at rest, quicker on a lit chain
    const flowDt = Math.min(0.05, Math.max(0, frame.time - flowTime));
    flowTime = frame.time;
    for (let k = 0; k < flowIndex.length; k++) {
      const i = flowIndex[k];
      const [p, q] = ends[i];
      const a = edgeAlpha[i];
      if (!p || !q || a < 0.02) {
        flowAlpha[k] = 0;
        continue;
      }
      const lit = a > 0.4;
      // world units per second, so long threads are not crossed faster
      const span = Math.max(1, p.distanceTo(q));
      flowRun[k] = (flowRun[k] + (flowDt * (lit ? 90 : 14)) / span) % 1;
      const u = (flowRun[k] + flowPhase[k]) % 1;
      flowPos[k * 3] = p.x + (q.x - p.x) * u;
      flowPos[k * 3 + 1] = p.y + (q.y - p.y) * u;
      flowPos[k * 3 + 2] = p.z + (q.z - p.z) * u;
      // fade in leaving the source, out arriving
      const ends01 = Math.sin(Math.PI * u);
      flowAlpha[k] = Math.min(0.6, a * (lit ? 0.75 : 1.1)) * ends01;
    }
    flowGeometry.attributes.position.needsUpdate = true;
    flowAlphaAttr.needsUpdate = true;
    labels(frame);
  }

  type Candidate = {
    b: Body;
    x: number;
    y: number;
    a: number;
    rank: number;
    /** under the open article: drawn faintly, never clickable */
    under: boolean;
  };
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
  function labels(frame: CoreFrame) {
    const d = frame.distance;
    const candidates: Candidate[] = [];
    const route = corePath.get();
    const step = route ? route.steps[route.index] : null;
    for (const b of bodies) {
      const hot = b.id === chainTarget || b.id === step;
      const inChain = hot || chain.has(b.id) || after.has(b.id);
      const read = !!frame.reading?.has(b.id);
      let a =
        inChain || read
          ? 1
          : labelVisibility(b, d, frame.lens) * Math.min(1, b.alpha * 1.4);
      if (a < 0.08) continue;
      const p = screen(b.position, frame);
      if (!p || p.x < 0 || p.x > frame.width || p.y < 0 || p.y > frame.height)
        continue;
      // While reading, names under the article stay quiet.
      const under =
        frame.shift > 0.5 && underReader(p.x, p.y, frame.width, frame.height);
      if (under) a = Math.min(a, 0.2);
      const rank =
        (hot ? 1e4 : 0) +
        (read ? 8e3 : 0) +
        (chain.has(b.id) ? 5e3 : 0) +
        (after.has(b.id) ? 2e3 : 0) +
        (b.kind === "field" ? 900 : b.tier === "S" ? 600 : 100) +
        b.dependents * 10;
      candidates.push({ b, x: p.x, y: p.y, a, rank, under });
    }
    candidates.sort((u, v) => v.rank - u.rank);
    placed.length = 0;
    placed.push(...frame.taken);
    let used = 0;
    for (const c of candidates) {
      if (used >= pool.length) break;
      const text = frame.locale === "en" ? c.b.en : c.b.zh;
      const w = text.length * (frame.locale === "en" ? 6.6 : 12) + 10;
      const top = c.y + (c.b.tier === "P" ? 9 : 12);
      const box = { x0: c.x - w / 2, x1: c.x + w / 2, y0: top, y1: top + 17 };
      if (
        placed.some(
          (r) =>
            r.x0 < box.x1 && box.x0 < r.x1 && r.y0 < box.y1 && box.y0 < r.y1,
        )
      )
        continue;
      placed.push(box);
      const slot = pool[used++];
      if (slot.id !== c.b.id || lastLocale !== frame.locale) {
        slot.id = c.b.id;
        slot.button.textContent = text;
        slot.button.dataset.id = c.b.id;
        slot.button.dataset.nature = natureOf(c.b.id);
        slot.button.dataset.kind =
          c.b.kind === "field"
            ? "core-field"
            : c.b.tier === "S"
              ? "core-star"
              : "core-planet";
      }
      slot.button.dataset.lit =
        c.b.id === chainTarget
          ? "hot"
          : chain.has(c.b.id)
            ? "chain"
            : after.has(c.b.id)
              ? "after"
              : frame.reading?.has(c.b.id)
                ? "read"
                : "";
      slot.button.style.transform = `translate(${c.x}px,${top}px) translate(-50%,0)`;
      slot.button.style.opacity = String(c.a);
      // Any name you can read can be clicked, even one dimmed while a chain is lit.
      const live = !c.under && c.a > 0.1;
      slot.button.style.pointerEvents = live ? "auto" : "none";
      slot.button.tabIndex = live ? 0 : -1;
      slot.shown = true;
    }
    for (let i = used; i < pool.length; i++) {
      const slot = pool[i];
      if (!slot.shown) continue;
      slot.shown = false;
      slot.button.style.opacity = "0";
      slot.button.style.pointerEvents = "none";
      slot.button.tabIndex = -1;
    }
    lastLocale = frame.locale;
  }

  /** Nearest visible body to a screen point, in px. */
  function pick(
    p: { x: number; y: number },
    frame: Pick<CoreFrame, "camera" | "width" | "height">,
  ) {
    let best: string | null = null,
      radius = Infinity;
    for (const b of bodies) {
      if (b.alpha < 0.12) continue;
      projected.copy(b.position).project(frame.camera);
      if (projected.z > 1) continue;
      const dist = Math.hypot(
        p.x - ((projected.x + 1) * frame.width) / 2,
        p.y - ((1 - projected.y) * frame.height) / 2,
      );
      const reach = b.kind === "field" ? 24 : b.tier === "S" ? 18 : 11;
      if (dist < reach && dist < radius) {
        radius = dist;
        best = b.id;
      }
    }
    return best ? { id: best, distance: radius } : null;
  }

  /** Sky ids worth keeping bright while this body is open. */
  function related(skyId: string) {
    const id = coreIdOf.get(skyId) ?? skyId;
    if (!coreBodyById.has(id)) return [];
    return [...coreAncestors(id), ...coreDependents(id)].map(skyIdOf);
  }

  return {
    /** Scene objects go with the scene; the label pool lives in the DOM. */
    dispose: () => {
      for (const { button } of pool) button.remove();
    },
    has: (id: string) => bodyById.has(id),
    /** how close to come when centring this body */
    closeness: (id: string) => {
      const b = bodyById.get(id);
      return !b ? 600 : b.kind === "field" ? 640 : b.tier === "S" ? 500 : 380;
    },
    /** rough world size of a body, for the highlight ring around it */
    sizeOf: (id: string) => {
      const b = bodyById.get(id);
      return !b
        ? undefined
        : b.kind === "field"
          ? 70
          : b.tier === "S"
            ? 48
            : 26;
    },
    update,
    pick,
    related,
    screen,
  };
}

export type CoreLayer = ReturnType<typeof createCoreLayer>;
