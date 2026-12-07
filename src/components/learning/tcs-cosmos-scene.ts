import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";

import { clrsConnections, clrsParent, sameTheme } from "@/data/tcs-clrs";
import { natureHex, natureOf } from "@/data/tcs-core";
import {
  cosmosLinks,
  cosmosNebulae,
  cosmosPlanets,
  cosmosStars,
  researchLens,
} from "@/data/tcs-cosmos";
import { tcsEdges } from "@/data/tcs-map";
import { births } from "@/data/tcs-timeline";

import type { CosmosLens } from "./tcs-cosmos-stage";
import {
  atLeast,
  foundation,
  type Mastery,
  maxFoundation,
  prerequisites,
  studyPath,
} from "./tcs-progress";

/** Per-frame state the scene needs beyond hover/focus: what is open and what is learned. */
export type SkyExtras = {
  selected?: string | null;
  progress?: ReadonlyMap<string, Mastery>;
  camera?: THREE.Camera;
  /** The river of time: show only stars born by this year; null shows all. */
  year?: number | null;
  /** World size of a body the hand-placed sky does not own (the core circle's). */
  sizeOf?: (id: string) => number | undefined;
  /** Stars the section being read names: lit softly in their nature's colour. */
  reading?: ReadonlySet<string>;
};

const gold = 0xe8c27a;
const cool = 0xc8e2e8;
const additive = {
  transparent: true,
  depthWrite: false,
  fog: false,
  blending: THREE.AdditiveBlending,
} as const;

/** Width of the reading panel; tcs-cosmos.css draws it as min(72%, 940px). */
export const readerWidth = (width: number) => Math.min(width * 0.72, 940);

/** Below this width the reading panel is a bottom sheet instead of a side page. */
export const sheetBelow = 720;
/** Share of the height the bottom sheet covers; tcs-cosmos.css draws it as 64%. */
const sheetShare = 0.64;

/** Where the reading panel sits: a page on the right, or a sheet on the bottom. */
export function readerArea(width: number, height: number) {
  if (width < sheetBelow) {
    const h = Math.round(height * sheetShare);
    return { x: 0, y: height - h, w: width, h, sheet: true };
  }
  const w = readerWidth(width);
  return { x: width - w, y: 0, w, h: height, sheet: false };
}

/** Is a screen point covered by the open reading panel? */
export function underReader(x: number, y: number, width: number, height: number) {
  const r = readerArea(width, height);
  return x > r.x && y > r.y;
}

export function starVisibility(importance: number, distance: number) {
  if (importance === 1) return 1;
  const [near, far] = importance === 2 ? [2300, 2700] : [1150, 1350];
  return 1 - THREE.MathUtils.smoothstep(distance, near, far);
}

function paintTexture(
  size: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas texture unavailable");
  paint(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function cloudTexture(random: () => number) {
  return paintTexture(256, (ctx) => {
    for (let i = 0; i < 70; i++) {
      const angle = random() * 6.28;
      const distance = random() ** 0.7 * 256 * 0.32;
      const x = 128 + Math.cos(angle) * distance;
      const y = 128 + Math.sin(angle) * distance;
      const radius = 256 * (0.06 + random() * 0.16);
      const cloud = ctx.createRadialGradient(x, y, 0, x, y, radius);
      cloud.addColorStop(0, `rgba(255,255,255,${0.05 + random() * 0.06})`);
      cloud.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = cloud;
      ctx.fillRect(0, 0, 256, 256);
    }
    ctx.globalCompositeOperation = "destination-in";
    const mask = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    mask.addColorStop(0, "black");
    mask.addColorStop(0.55, "rgba(0,0,0,.6)");
    mask.addColorStop(1, "transparent");
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, 256, 256);
  });
}

function makeDust(random: () => number, pixelRatio: number) {
  // A slab of dust around the map, plus a far shell so every direction has stars.
  const slab = 7000,
    count = slab + 4500;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    if (i < slab)
      positions.set(
        [
          (random() - 0.5) * 4200,
          (random() - 0.5) * 2800,
          -1800 + random() * 2200,
        ],
        i * 3,
      );
    else {
      const u = random() * 2 - 1,
        theta = random() * 6.283,
        r = 2800 + random() * 2200,
        q = Math.sqrt(1 - u * u);
      positions.set(
        [r * q * Math.cos(theta), r * u, r * q * Math.sin(theta)],
        i * 3,
      );
    }
    colors.set(random() < 0.12 ? [0.95, 0.8, 0.55] : [0.84, 0.89, 0.92], i * 3);
    sizes[i] =
      i >= slab
        ? random() < 0.05
          ? 7 + random() * 4
          : 3 + random() * 3
        : random() < 0.04
          ? 5 + random() * 4
          : 1.2 + random() * 2.6;
    phases[i] = random() * 6.28;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("phase", new THREE.BufferAttribute(phases, 1));
  const material = new THREE.ShaderMaterial({
    ...additive,
    uniforms: { time: { value: 0 }, pr: { value: pixelRatio } },
    vertexShader: `attribute float size, phase; attribute vec3 color; uniform float time, pr;
      varying vec3 vC; varying float vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        gl_PointSize = min(size * pr * (900. / -mv.z), 14. * pr);
        vC = color;
        vA = (.62 + .38 * sin(time * .9 + phase)) * clamp(1.6 - (-mv.z) / 2600., .18, 1.);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying vec3 vC; varying float vA;
      void main() {
        float d = length(gl_PointCoord - .5);
        float a = 1. - smoothstep(0., .5, d);
        gl_FragColor = vec4(vC * a * a * vA * .9, 1.);
      }`,
  });
  return new THREE.Points(geometry, material);
}

const arc = new Float32Array(33 * 3),
  arcPoint = new THREE.Vector3(),
  arcDelta = new THREE.Vector3();
function updateArc(line: Line2, curve: THREE.QuadraticBezierCurve3) {
  arcDelta.subVectors(curve.v2, curve.v0);
  curve.v1.lerpVectors(curve.v0, curve.v2, 0.5);
  curve.v1.add(
    arcPoint.set(
      -arcDelta.y * 0.14,
      arcDelta.x * 0.14,
      arcDelta.length() * 0.18,
    ),
  );
  for (let i = 0; i <= 32; i++) {
    curve.getPoint(i / 32, arcPoint);
    arc.set([arcPoint.x, arcPoint.y, arcPoint.z], i * 3);
  }
  line.geometry.setPositions(arc);
}

// A damped spring, tuned to settle in about half a second with a slight overshoot.
const stiffness = 120,
  damping = 13;

export function createCosmosScene(
  scene: THREE.Scene,
  pixelRatio: number,
  initialLens: CosmosLens,
  textures: Set<THREE.Texture>,
) {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const glow = paintTexture(128, (ctx) => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [stop, alpha] of [
      [0, 1],
      [0.12, 0.55],
      [0.35, 0.12],
      [1, 0],
    ]) {
      gradient.addColorStop(stop, `rgba(255,255,255,${alpha})`);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  });
  textures.add(glow);
  // Diffraction spikes, as a reflecting telescope draws them: four hairlines that
  // taper from the star outward. Screen-aligned, the way real spikes are.
  const flare = paintTexture(512, (ctx) => {
    ctx.translate(256, 256);
    for (let k = 0; k < 4; k++) {
      const gradient = ctx.createLinearGradient(0, 0, 252, 0);
      gradient.addColorStop(0, "rgba(255,255,255,.95)");
      gradient.addColorStop(0.18, "rgba(255,255,255,.45)");
      gradient.addColorStop(0.55, "rgba(255,255,255,.12)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(0, -1.6);
      ctx.lineTo(252, 0);
      ctx.lineTo(0, 1.6);
      ctx.closePath();
      ctx.fill();
      ctx.rotate(Math.PI / 2);
    }
  });
  textures.add(flare);
  const ring = paintTexture(256, (ctx) => {
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.shadowColor = "white";
    ctx.shadowBlur = 14;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(128, 128, 104, 0, Math.PI * 2);
    ctx.stroke();
  });
  textures.add(ring);
  // An instrument's reticle: a hairline circle with fine graduations, a longer
  // mark every 30°, and short crosshair stubs at the four cardinal points.
  const reticle = paintTexture(512, (ctx) => {
    ctx.translate(256, 256);
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 200, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 120; k++) {
      const major = k % 10 === 0;
      const a = (k / 120) * Math.PI * 2;
      const r0 = 200,
        r1 = major ? 218 : 207;
      ctx.lineWidth = major ? 1.8 : 1;
      ctx.globalAlpha = major ? 0.95 : 0.55;
      ctx.beginPath();
      ctx.moveTo(r0 * Math.cos(a), r0 * Math.sin(a));
      ctx.lineTo(r1 * Math.cos(a), r1 * Math.sin(a));
      ctx.stroke();
    }
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(150, 0);
      ctx.lineTo(186, 0);
      ctx.stroke();
      ctx.rotate(Math.PI / 2);
    }
  });
  textures.add(reticle);
  // A dotted orbit, drawn once and spun in the material, marks a mastered star.
  const orbit = paintTexture(256, (ctx) => {
    ctx.fillStyle = "white";
    for (let k = 0; k < 28; k++) {
      const angle = (k / 28) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(
        128 + 100 * Math.cos(angle),
        128 + 100 * Math.sin(angle),
        k % 7 === 0 ? 7 : 3.2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  });
  textures.add(orbit);
  // A meteor: bright head on the right, tail fading to the left.
  const streak = paintTexture(256, (ctx) => {
    const tail = ctx.createLinearGradient(0, 0, 256, 0);
    tail.addColorStop(0, "rgba(255,255,255,0)");
    tail.addColorStop(0.85, "rgba(255,244,220,0.55)");
    tail.addColorStop(1, "rgba(255,255,255,1)");
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.lineTo(246, 120);
    ctx.arc(246, 128, 8, -Math.PI / 2, Math.PI / 2);
    ctx.closePath();
    ctx.fill();
  });
  textures.add(streak);
  const clouds = Array.from({ length: 3 }, () => {
    const texture = cloudTexture(random);
    textures.add(texture);
    return texture;
  });

  // Register the texture and mesh immediately, including while the image is loading.
  const backdrop = new THREE.TextureLoader().load(
    "/images/tcs-ink-nebula.webp",
  );
  backdrop.colorSpace = THREE.SRGBColorSpace;
  // A full inside-out sphere that rides with the camera, so no edge is ever visible.
  // One mirrored tile spans 180°, centred straight ahead; the seams sit at ±90° and
  // at the poles, outside the orbit limits.
  backdrop.wrapS = backdrop.wrapT = THREE.MirroredRepeatWrapping;
  backdrop.repeat.set(2, 1);
  textures.add(backdrop);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(6000, 64, 32),
    new THREE.MeshBasicMaterial({
      map: backdrop,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.42,
      fog: false,
      depthWrite: false,
    }),
  );
  dome.renderOrder = -1;
  scene.add(dome);
  const dust = makeDust(random, pixelRatio);
  scene.add(dust);

  const positions = new Map<string, THREE.Vector3>();
  function sprite(
    texture: THREE.Texture,
    color: number,
    size: number,
    position: THREE.Vector3,
  ) {
    const object = new THREE.Sprite(
      new THREE.SpriteMaterial({ ...additive, map: texture, color }),
    );
    object.scale.set(size, size, 1);
    object.position.copy(position);
    scene.add(object);
    return object;
  }
  const fields = cosmosNebulae.map((field) => {
    const position = new THREE.Vector3(field.x, -field.y, field.z);
    positions.set(field.id, position);
    const [r, g, b] = field.color;
    const color = (r << 16) | (g << 8) | b;
    const layers = Array.from({ length: 7 }, (_, k) => {
      const rotation = random() * 6.28;
      const size = field.r * (1.4 + random() * 1.3);
      const layer = sprite(clouds[k % 3], color, size, position);
      layer.material.rotation = rotation;
      layer.position.add(
        new THREE.Vector3(
          (random() - 0.5) * field.r * 0.7,
          (random() - 0.5) * field.r * 0.5,
          (random() - 0.5) * field.r * 0.9,
        ),
      );
      return layer;
    });
    // Links to a field end at its name, which hangs above the nebula's centre.
    const anchor = position
      .clone()
      .add(new THREE.Vector3(0, field.r * 0.45, 0));
    return { ...field, position, anchor, layers, hot: false };
  });
  const anchors = new Map(fields.map((field) => [field.id, field.anchor]));
  const stars = cosmosStars.map((star) => {
    const position = new THREE.Vector3(
      star.x,
      -star.y,
      positions.get(star.field)!.z + star.dz,
    );
    positions.set(star.id, position);
    // Every star is drawn to one standard: size and halo follow importance only.
    // Diffraction spikes: faint at rest, sharper while hovered or centred.
    const haloSize = star.size * 12;
    return {
      ...star,
      position,
      rest: position.clone(),
      velocity: new THREE.Vector3(),
      haloSize,
      hot: 0,
      read: 0,
      halo: sprite(glow, cool, haloSize, position),
      core: sprite(glow, 0xfffaf0, star.size * 3.2, position),
      flare: sprite(
        flare,
        natureHex[natureOf(star.id, researchLens.has(star.id))],
        150,
        position,
      ),
    };
  });
  const starById = new Map(stars.map((star) => [star.id, star]));
  // Planets are clearly fainter than any star: smaller dots, lower light.
  const planetSize = (p: { exercise?: boolean }) => (p.exercise ? 5 : 9);
  const planetLight = (p: { exercise?: boolean }) => (p.exercise ? 0.3 : 0.55);
  const planets = cosmosPlanets.map((planet) => {
    const parent = positions.get(planet.parent)!;
    const offset = new THREE.Vector3(
      planet.dx,
      -planet.dy,
      planet.exercise ? 14 : 40,
    );
    const position = parent.clone().add(offset);
    positions.set(planet.id, position);
    const dot = sprite(glow, 0xf0e1c3, planetSize(planet), position);
    dot.scale.setScalar(0.01);
    const tether = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([parent, position]),
      new THREE.LineDashedMaterial({
        color: gold,
        dashSize: 4,
        gapSize: 6,
        transparent: true,
        fog: false,
      }),
    );
    tether.computeLineDistances();
    scene.add(tether);
    // spread: 0 = folded into the parent, 1 = fully open.
    return { ...planet, position, offset, dot, tether, spread: 0, speed: 0 };
  });
  const seen = new Set<string>();
  const links = [...tcsEdges, ...cosmosLinks].flatMap(([a, b]) => {
    const from = anchors.get(a) ?? positions.get(a);
    const to = anchors.get(b) ?? positions.get(b);
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (!from || !to || seen.has(key)) return [];
    seen.add(key);
    const association = clrsConnections.find(
      (item) =>
        (item.a === a && item.b === b) || (item.a === b && item.b === a),
    )?.type;
    const line = new Line2(
      new LineGeometry(),
      new LineMaterial({
        ...additive,
        color: cool,
        linewidth: 1,
        dashed: association === "prerequisite",
        dashSize: 6,
        gapSize: 5,
      }),
    );
    const curve = new THREE.QuadraticBezierCurve3(
      from,
      new THREE.Vector3(),
      to,
    );
    updateArc(line, curve);
    scene.add(line);
    return [
      {
        a,
        b,
        curve,
        line,
        association,
        field: !starById.has(a) || !starById.has(b),
      },
    ];
  });
  type CosmosLink = (typeof links)[number];
  // Comets run along the links of the hovered or open star: a head and a fading tail.
  const cometTail = 5;
  const comets = Array.from({ length: 14 }, () =>
    Array.from({ length: cometTail }, (_, k) =>
      sprite(
        glow,
        k ? 0xffd79a : 0xfff1d6,
        26 * (1 - k * 0.15),
        new THREE.Vector3(),
      ),
    ),
  );
  // The open star: a shockwave when it opens, then a slow halo ring that breathes.
  const shock = sprite(ring, gold, 1, new THREE.Vector3());
  const shock2 = sprite(ring, 0xbfe6ff, 1, new THREE.Vector3());
  const crown = sprite(ring, gold, 1, new THREE.Vector3());
  for (const item of [shock, shock2, crown]) item.material.opacity = 0;
  let crownId: string | null = null,
    crownSince = -10;
  // Learned stars carry a ring: thin for read, a spinning dotted orbit for mastered.
  const marks = new Map<string, THREE.Sprite>();
  const marksOn = false;
  // Meteors live in a group that rides with the camera, so they cross the screen.
  const meteorGroup = new THREE.Group();
  scene.add(meteorGroup);
  const meteors = Array.from({ length: 3 }, () => {
    const object = new THREE.Sprite(
      new THREE.SpriteMaterial({ ...additive, map: streak, color: 0xfff3dc }),
    );
    object.material.opacity = 0;
    object.center.set(1, 0.5);
    meteorGroup.add(object);
    return {
      object,
      start: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      born: -10,
      life: 1,
      next: 2 + random() * 6,
    };
  });

  type Star = (typeof stars)[number];
  const neighbours = new Map<string, Star[]>();
  for (const { a, b, field } of links) {
    if (field) continue;
    neighbours.set(a, [...(neighbours.get(a) ?? []), starById.get(b)!]);
    neighbours.set(b, [...(neighbours.get(b) ?? []), starById.get(a)!]);
  }
  const dirty = new Set<string>();
  function place(star: Star) {
    star.core.position.copy(star.position);
    star.halo.position.copy(star.position);
    star.flare.position.copy(star.position);
    dirty.add(star.id);
  }
  function placePlanet(planet: (typeof planets)[number]) {
    const parent = positions.get(planet.parent)!;
    planet.position
      .copy(planet.offset)
      .multiplyScalar(planet.spread)
      .add(parent);
    dirty.add(planet.id);
    planet.dot.position.copy(planet.position);
    planet.dot.scale.setScalar(
      Math.max(0.01, planetSize(planet) * Math.min(1.2, planet.spread)),
    );
    planet.tether.geometry.setFromPoints([parent, planet.position]);
    planet.tether.geometry.computeBoundingSphere();
    planet.tether.computeLineDistances();
  }
  // Dragging pulls linked stars a fifth of the way along; on release they spring back.
  let dragging: Star | null = null;
  function moveStar(id: string, point: THREE.Vector3) {
    dragging = starById.get(id)!;
    dragging.position.copy(point);
    dragging.velocity.set(0, 0, 0);
    place(dragging);
  }
  function releaseStar() {
    if (dragging) dragging.rest.copy(dragging.position);
    dragging = null;
  }
  const pull = new THREE.Vector3(),
    force = new THREE.Vector3();
  function settle(dt: number) {
    const pulled = dragging ? neighbours.get(dragging.id) : undefined;
    if (dragging) pull.subVectors(dragging.position, dragging.rest);
    for (const star of stars) {
      if (star === dragging) continue;
      force.copy(star.rest);
      if (pulled?.includes(star)) force.addScaledVector(pull, 0.22);
      force.sub(star.position);
      if (force.lengthSq() < 1e-4 && star.velocity.lengthSq() < 1e-4) {
        if (!star.position.equals(force.add(star.position))) {
          star.position.copy(force);
          place(star);
        }
        continue;
      }
      force.multiplyScalar(stiffness).addScaledVector(star.velocity, -damping);
      star.velocity.addScaledVector(force, dt);
      star.position.addScaledVector(star.velocity, dt);
      place(star);
    }
  }
  // Satellites unfold from their parent on an underdamped spring, so they overshoot a little.
  function bloom(dt: number, distance: number, focus: string | null) {
    for (const planet of planets) {
      const open =
        planet.id === focus || peers.has(planet.id)
          ? 1
          : planet.exercise
            ? 1 - THREE.MathUtils.smoothstep(distance, 420, 540)
            : 1 - THREE.MathUtils.smoothstep(distance, 650, 850);
      const before = planet.spread;
      planet.speed += ((open - planet.spread) * 90 - planet.speed * 9) * dt;
      planet.spread += planet.speed * dt;
      if (Math.abs(planet.spread - before) > 1e-4 || dirty.has(planet.parent))
        placePlanet(planet);
    }
  }
  function flush() {
    if (!dirty.size) return;
    for (const link of links)
      if (dirty.has(link.a) || dirty.has(link.b))
        updateArc(link.line, link.curve);
    dirty.clear();
  }
  function setSize(width: number, height: number) {
    for (const { line } of links) line.material.resolution.set(width, height);
    trail.material.resolution.set(width, height);
    lineSize.set(width, height);
    for (const { line } of roots) line.material.resolution.set(width, height);
  }

  // Opening: stars ignite in a wave running outward from the centre of the sky.
  let bornAt: number | null = null,
    age = 99;
  const centre = new THREE.Vector3(20, -30, 0);
  function opening(id: string) {
    if (age > 4) return 1;
    const position = positions.get(id);
    const reach = position ? position.distanceTo(centre) : 0;
    return THREE.MathUtils.clamp((age - 0.2 - reach / 1500) / 0.55, 0, 1);
  }
  // The river of time: each star eases toward lit once its birth year is reached.
  // Stars without a dated article stay faint while the river is open.
  const river = new Map<string, number>();
  let riverYear: number | null = null;
  function flowRiver(dt: number, year: number | null | undefined) {
    riverYear = year ?? null;
    for (const id of positions.keys()) {
      const birth = births[id];
      const target =
        riverYear === null
          ? 1
          : birth === undefined
            ? 0.3
            : +(birth <= riverYear);
      const value = river.get(id) ?? 1;
      const rate = target > value ? 1.25 : 2.5;
      river.set(
        id,
        value + THREE.MathUtils.clamp(target - value, -rate * dt, rate * dt),
      );
    }
  }
  /** Rising toward lit after its birth year: drives a flash like the opening ignition. */
  function birthing(id: string) {
    if (riverYear === null || births[id] === undefined) return 0;
    const value = river.get(id) ?? 1;
    return births[id] <= riverYear && value < 1 ? value : 0;
  }
  function ignition(id: string) {
    return opening(id) * (0.06 + 0.94 * (river.get(id) ?? 1));
  }
  /** A flash as each star catches: 0 before and after, peaking mid-ignition. */
  const flash = (u: number) => (u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0);

  const brightness = new Map<string, number>();
  const lensValue = (id: string, lens: CosmosLens) => {
    // A lens leans the sky, it does not black it out: the research lens is the
    // default view, so its own stars may only stand slightly above the rest.
    // (Above 0.6 a name stays up at every distance; below it, names follow zoom.)
    if (lens === "research") return researchLens.has(id) ? 0.82 : 0.58;
    if (lens === "classic") return starById.get(id)?.classic ? 0.85 : 0.5;
    return 0.7;
  };
  for (const item of [...stars, ...fields])
    brightness.set(item.id, lensValue(item.id, initialLens));
  const planetById = new Map(planets.map((p) => [p.id, p]));
  const visibility = (id: string, distance: number) => {
    const planet = planetById.get(id);
    return planet
      ? Math.min(1, planet.spread)
      : starVisibility(starById.get(id)?.importance ?? 1, distance);
  };
  let peerKey: string | null = null,
    peerSince = 0;
  let peers = new Set<string>();
  let peerFields = new Set<string>();

  // ---- link widths: world units turned into pixels at a given depth
  const mid = new THREE.Vector3();
  /** World width of an ordinary link; a hovered one is a third wider. */
  const linkWorld = 1.1;
  let viewHeight = 1,
    tanHalf = Math.tan(THREE.MathUtils.degToRad(21));
  const pxPerUnit = (depth: number) =>
    viewHeight / (2 * tanHalf * Math.max(1, depth));
  /** On-screen diameter of a body's bright dot, at a given depth. */
  function dotPx(id: string, depth: number) {
    const star = starById.get(id);
    const planet = planetById.get(id);
    const world = star
      ? star.core.scale.x * 0.35
      : planet
        ? planet.dot.scale.x * 0.45
        : Infinity; // field anchors: no dot to measure against
    return world * pxPerUnit(depth);
  }

  function animate(
    time: number,
    distance: number,
    lens: CosmosLens,
    hover: string | null,
    focus: string | null,
    activeLink: CosmosLink | null = null,
    keep: Set<string> | null = null,
    extras: SkyExtras = {},
  ) {
    const dt = Math.min(1 / 30, Math.max(0, time - lastTime));
    lastTime = time;
    if (extras.camera instanceof THREE.PerspectiveCamera) {
      tanHalf = Math.tan(THREE.MathUtils.degToRad(extras.camera.fov / 2));
      viewHeight = lineSize.y;
    }
    bornAt ??= time;
    age = time - bornAt;
    settle(dt);
    flowRiver(dt, extras.year);
    const focalCourse = focus ? clrsParent.get(focus) : undefined;
    if (peerKey !== focus) {
      peerKey = focus;
      peerSince = time;
      peers = new Set(sameTheme(focus));
      peerFields = new Set(
        Array.from(peers).flatMap((id) => {
          const field =
            starById.get(id)?.field ??
            starById.get(clrsParent.get(id) ?? "")?.field;
          return field ? [field] : [];
        }),
      );
    }
    bloom(dt, distance, focus);
    const pulse = 0.82 + Math.max(0, 1 - (time - peerSince) / 0.85) * 0.18;
    // While a link is hovered or focused, it alone is lit.
    if (activeLink) hover = focus = null;
    dust.material.uniforms.time.value = time;
    for (const [id, alpha] of brightness)
      brightness.set(
        id,
        THREE.MathUtils.lerp(alpha, lensValue(id, lens), 0.08),
      );
    // Below the old closest zoom (320), bodies stop growing so a star never floods the view.
    const shrink = THREE.MathUtils.clamp(distance / 320, 0.05, 1);
    for (const star of stars) {
      star.core.scale.setScalar(star.size * 3.2 * shrink);
      const visible =
        visibility(star.id, distance) *
        brightness.get(star.id)! *
        (keep && !keep.has(star.id) ? 0.35 : 1);
      const hot = star.id === hover || star.id === focus;
      star.hot = THREE.MathUtils.lerp(star.hot, hot ? 1 : 0, 0.12);
      const twinkle = 0.9 + 0.1 * Math.sin(time * 1.3 + star.x);
      // Prerequisites of the lit star flicker one after another, oldest first.
      const blink = flicker(time, star.id);
      star.read = THREE.MathUtils.lerp(
        star.read,
        extras.reading?.has(star.id) ? 1 : 0,
        0.06,
      );
      const lit = ignition(star.id);
      const burst = flash(opening(star.id)) + flash(birthing(star.id));
      star.core.material.opacity = (peers.has(star.id) ? pulse : visible) * lit;
      star.halo.material.opacity = Math.min(
        1,
        (peers.has(star.id) ? pulse : visible) *
          (0.8 + 0.2 * star.hot) *
          twinkle *
          lit +
          burst * 0.6 +
          blink * 0.7 +
          star.read * 0.5,
      );
      // Foundational stars, the ones much of the map rests on, burn larger.
      const weight = Math.sqrt((foundation.get(star.id) ?? 0) / maxFoundation);
      const size =
        star.haloSize *
        (1 + 0.45 * weight) *
        (1 + 0.35 * star.hot) *
        (1 + burst * 1.4 + blink * 0.8 + star.read * 0.3) *
        shrink;
      star.halo.scale.set(size, size, 1);
      const spark = Math.max(star.hot, star.read * 0.6);
      // Every star carries faint spikes, longer for the ones the map rests on;
      // they sharpen a little when the star is hovered or centred.
      const rest =
        star.importance === 1 ? 0.2 : star.importance === 2 ? 0.1 : 0.05;
      star.flare.scale.setScalar(
        star.haloSize * (2.2 + 0.8 * weight) * shrink * (1 + 0.35 * spark),
      );
      star.flare.material.opacity =
        ((rest + 0.25 * spark) * visible * twinkle +
          burst * 0.6 +
          blink * 0.2) *
        lit;
    }
    for (const field of fields) {
      const opacity =
        (lens === "fields" ? 0.13 : 0.085) *
        (0.55 + 0.45 * brightness.get(field.id)!);
      const dawn = THREE.MathUtils.smoothstep(age, 0, 1.6);
      for (const layer of field.layers)
        layer.material.opacity =
          (peerFields.has(field.id)
            ? Math.max(opacity, 0.17 * pulse)
            : opacity) * dawn;
    }
    for (const planet of planets) {
      const amount = Math.min(1, planet.spread);
      planet.dot.material.opacity =
        peers.has(planet.id) || extras.reading?.has(planet.id)
          ? pulse
          : planetLight(planet) * amount;
      planet.tether.material.opacity = (planet.exercise ? 0.075 : 0.3) * amount;
      if (peers.has(planet.id) && amount < 0.2) planet.dot.scale.setScalar(11);
      else if (shrink < 1)
        planet.dot.scale.setScalar(
          Math.max(0.01, planetSize(planet) * Math.min(1.2, amount) * shrink),
        );
      else if (planet.id === focus || planet.id === focalCourse)
        planet.dot.material.opacity = 0.9;
    }
    const source = hover ?? focus ?? extras.selected ?? null;
    let flowIndex = 0;
    for (const field of fields) field.hot = false;
    for (const link of links) {
      const { a, b, field, line, association } = link;
      const hot =
        link === activeLink ||
        a === hover ||
        b === hover ||
        a === focus ||
        b === focus;
      const research =
        lens === "research" && researchLens.has(a) && researchLens.has(b);
      if (hot && field)
        for (const end of [a, b]) {
          const target = fields.find((f) => f.id === end);
          if (target) target.hot = true;
        }
      // At rest links are faint threads; the hovered star's own links light up.
      const base = hot
        ? field
          ? 0.5
          : 0.68
        : association
          ? 0.2
          : field
            ? 0
            : research
              ? 0.26
              : 0.11;
      line.material.color.setHex(
        association === "prerequisite"
          ? 0xaddecf
          : research || hot
            ? gold
            : cool,
      );
      // A link has a real width in the sky: wider up close, finer far off, and
      // never more than half as wide as the smaller dot it joins.
      link.curve.getPoint(0.5, mid);
      const near = extras.camera
        ? extras.camera.position.distanceTo(mid)
        : distance;
      const span = Math.min(dotPx(a, near), dotPx(b, near));
      line.material.linewidth = THREE.MathUtils.clamp(
        Math.min(linkWorld * (hot ? 1.3 : 1) * pxPerUnit(near), span * 0.5),
        0.45,
        hot ? 1.6 : 1.3,
      );
      // Far links thin out to a whisper, so the sky stays clear at a distance.
      const far = THREE.MathUtils.clamp(1.25 - near / 3200, 0.35, 1);
      line.material.opacity =
        far *
        base *
        Math.min(visibility(a, distance), visibility(b, distance)) *
        (hot ? 1 : Math.min(brightness.get(a) ?? 1, brightness.get(b) ?? 1)) *
        Math.min(ignition(a), ignition(b));
      if (
        !field &&
        (link === activeLink || a === source || b === source) &&
        flowIndex < comets.length
      ) {
        // Comets leave the source star, staggered so neighbouring links don't pulse together.
        const phase = (time * 0.3 + flowIndex * 0.37) % 1;
        const comet = comets[flowIndex++];
        const fade = Math.sin(Math.PI * phase);
        comet.forEach((part, k) => {
          const u = Math.max(0, phase - k * 0.022);
          link.curve.getPoint(b === source ? 1 - u : u, part.position);
          part.material.opacity =
            (k ? 0.55 * (1 - k / cometTail) : 0.95) * fade;
        });
      }
    }
    for (; flowIndex < comets.length; flowIndex++)
      for (const part of comets[flowIndex]) part.material.opacity = 0;
    flush();
    halo(time, extras.selected ?? null, distance);
    // One ring on screen at most: the open star keeps its crown, otherwise the
    // centred one gets a ring. Hovering only brightens.
    spotlight(
      time,
      extras.selected ? null : focus,
      extras.selected ?? null,
      distance,
      extras.sizeOf,
    );
    lineage(time, source, extras.progress);
    learned(time, extras.progress, distance);
    if (extras.camera) shower(time, extras.camera);
  }

  function halo(time: number, id: string | null, distance: number) {
    if (id !== crownId) {
      crownId = id;
      crownSince = time;
    }
    const position = id ? positions.get(id) : undefined;
    if (!position) {
      for (const item of [shock, shock2, crown]) item.material.opacity = 0;
      return;
    }
    const planet = planetById.get(id!);
    const base = planet
      ? planet.exercise
        ? 30
        : 48
      : (starById.get(id!)?.haloSize ?? 60) * 0.9;
    const age = time - crownSince;
    // Two shockwaves, a beat apart, race outward and fade.
    [shock, shock2].forEach((wave, k) => {
      const u = THREE.MathUtils.clamp((age - k * 0.18) / 1.3, 0, 1);
      wave.position.copy(position);
      const size = base * (0.6 + 6 * (1 - (1 - u) ** 3));
      wave.scale.set(size, size, 1);
      wave.material.opacity = u > 0 && u < 1 ? 0.9 * (1 - u) ** 1.6 : 0;
    });
    const breathe = 1 + 0.06 * Math.sin(time * 2.2);
    const grow = THREE.MathUtils.smoothstep(age, 0.4, 1.1);
    const size = base * 1.7 * breathe;
    crown.position.copy(position);
    crown.scale.set(size, size, 1);
    crown.material.opacity =
      0.55 * grow * THREE.MathUtils.clamp(1600 / distance, 0.4, 1);
  }

  // The highlight of a hovered or centred body: a ring of light races out once,
  // then a fine ring stays while it is lit. Gold for proven results, violet for
  // open problems, jade for techniques. The opened star keeps its own crown.
  const wave = sprite(ring, gold, 1, new THREE.Vector3());
  const band = sprite(reticle, gold, 1, new THREE.Vector3());
  for (const item of [wave, band]) item.material.opacity = 0;
  let beamId: string | null = null,
    beamSince = -10,
    beamFade = 0;
  function spotlight(
    time: number,
    id: string | null,
    selected: string | null,
    distance: number,
    sizeOf?: (id: string) => number | undefined,
  ) {
    const target = id && id !== selected && positions.has(id) ? id : null;
    if (target && target !== beamId) {
      beamId = target;
      beamSince = time;
      const hue = natureHex[natureOf(target, researchLens.has(target))];
      wave.material.color.setHex(hue);
      band.material.color.setHex(hue);
    }
    beamFade = THREE.MathUtils.lerp(beamFade, target ? 1 : 0, 0.14);
    const position = beamId ? positions.get(beamId) : undefined;
    if (!position || beamFade < 0.01) {
      wave.material.opacity = band.material.opacity = 0;
      if (!target) beamId = null;
      return;
    }
    const planet = planetById.get(beamId!);
    const own = planet
      ? planet.exercise
        ? 22
        : 34
      : (starById.get(beamId!)?.haloSize ?? sizeOf?.(beamId!) ?? 40) * 0.8;
    // Never smaller than a few percent of the view, so the ring reads from afar too.
    const base =
      Math.max(own, distance * 0.05) *
      THREE.MathUtils.clamp(distance / 320, 0.05, 1);
    const age = time - beamSince;
    const u = THREE.MathUtils.clamp(age / 1.05, 0, 1);
    wave.position.copy(position);
    const reach = base * (0.5 + 3.4 * (1 - (1 - u) ** 3));
    wave.scale.set(reach, reach, 1);
    wave.material.opacity = u < 1 ? 0.35 * (1 - u) ** 1.8 * beamFade : 0;
    // The reticle closes in and turns a few degrees as it locks on, holds while
    // the readout shows, then settles to a whisper.
    const grow = THREE.MathUtils.smoothstep(age, 0.15, 0.9);
    const hold = 1 - 0.7 * THREE.MathUtils.smoothstep(age, 4, 5.5);
    const size = base * (1.9 - 0.5 * grow);
    band.position.copy(position);
    band.scale.set(size, size, 1);
    band.material.rotation = (1 - grow) * 0.5;
    band.material.opacity =
      0.4 *
      grow *
      hold *
      beamFade *
      THREE.MathUtils.clamp(1600 / distance, 0.5, 1);
  }

  // The lineage: arcs that climb from a star back through everything it builds on.
  // Prerequisites already mastered glow gold; the rest stay cool, a hint to go there first.
  const lineSize = new THREE.Vector2(1, 1);
  let roots: { line: Line2; depth: number }[] = [];
  let rootKey: string | null = null;
  let rootSince = 0;
  // Generation of each prerequisite (1 = direct) and the beat between generations.
  let rootDepth = new Map<string, number>();
  let rootBeat = 0.28,
    rootDeepest = 0;
  /** 0..1: a prerequisite's double blink, the deepest generation first, the direct ones last. */
  function flicker(time: number, id: string) {
    const d = rootDepth.get(id);
    if (!d) return 0;
    const t = time - rootSince - 0.2 - (rootDeepest - d) * rootBeat;
    return (
      Math.exp(-((t / 0.1) ** 2)) + 0.55 * Math.exp(-(((t - 0.2) / 0.07) ** 2))
    );
  }
  function lineage(
    time: number,
    id: string | null,
    progress: ReadonlyMap<string, Mastery> | undefined,
  ) {
    const key = id && prerequisites[id] ? id : null;
    if (key !== rootKey) {
      rootKey = key;
      rootSince = time;
      for (const { line } of roots) {
        scene.remove(line);
        line.geometry.dispose();
        line.material.dispose();
      }
      roots = [];
      // Breadth-first from the star: depth 1 = direct prerequisites, and so on.
      const depth = new Map<string, number>(key ? [[key, 0]] : []);
      const queue = key ? [key] : [];
      while (queue.length) {
        const child = queue.shift()!;
        for (const parent of prerequisites[child] ?? []) {
          const a = positions.get(parent),
            b = positions.get(child);
          if (!a || !b) continue;
          const d = depth.get(child)! + 1;
          const mid = a.clone().lerp(b, 0.5);
          mid.z += a.distanceTo(b) * 0.28;
          mid.y += a.distanceTo(b) * 0.08;
          const points = new THREE.QuadraticBezierCurve3(
            a.clone(),
            mid,
            b.clone(),
          ).getPoints(40);
          const geometry = new LineGeometry();
          geometry.setPositions(points.flatMap((p) => [p.x, p.y, p.z]));
          const line = new Line2(
            geometry,
            new LineMaterial({
              ...additive,
              color: atLeast(progress?.get(parent), "basic") ? gold : 0x8fd3ee,
              linewidth: d === 1 ? 1.6 : 1.1,
              dashed: true,
              dashSize: 10,
              gapSize: 7,
              opacity: 0,
            }),
          );
          line.computeLineDistances();
          line.material.resolution.copy(lineSize);
          scene.add(line);
          roots.push({ line, depth: d });
          if (!depth.has(parent)) {
            depth.set(parent, d);
            queue.push(parent);
          }
        }
      }
      depth.delete(key ?? "");
      rootDepth = depth;
      rootDeepest = Math.max(0, ...depth.values());
      rootBeat = Math.min(0.28, 1.2 / Math.max(1, rootDeepest));
    }
    // Each generation lights up a beat after the one before, flowing toward the star.
    for (const { line, depth } of roots) {
      const u = THREE.MathUtils.smoothstep(
        time - rootSince - 0.2 - (rootDeepest - depth) * rootBeat,
        0,
        0.6,
      );
      line.material.opacity =
        u * (depth === 1 ? 0.85 : 0.5) * (0.85 + 0.15 * Math.sin(time * 2.4));
      line.material.dashOffset = -time * 22;
    }
  }

  // The journey: a gold thread through every star learned so far, in study-path order.
  const trail = new Line2(
    new LineGeometry(),
    new LineMaterial({
      ...additive,
      color: gold,
      linewidth: 1.2,
      dashed: true,
      dashSize: 14,
      gapSize: 10,
      opacity: 0,
    }),
  );
  scene.add(trail);
  let trailKey = "";
  function journey(
    time: number,
    progress: ReadonlyMap<string, Mastery> | undefined,
  ) {
    const stops = studyPath.filter(
      (id) => progress?.has(id) && positions.has(id),
    );
    const key = stops.join("|");
    if (key !== trailKey) {
      trailKey = key;
      if (stops.length >= 2) {
        const curve = new THREE.CatmullRomCurve3(
          stops.map((id) => positions.get(id)!.clone()),
          false,
          "centripetal",
        );
        const points = curve.getPoints(stops.length * 24);
        trail.geometry.dispose();
        trail.geometry = new LineGeometry();
        trail.geometry.setPositions(points.flatMap((p) => [p.x, p.y, p.z]));
        trail.computeLineDistances();
      }
    }
    trail.visible = stops.length >= 2;
    trail.material.dashOffset = -time * 18;
    trail.material.opacity =
      (0.32 + 0.08 * Math.sin(time * 1.7)) *
      THREE.MathUtils.smoothstep(age, 1.5, 3);
  }

  function learned(
    time: number,
    progress: ReadonlyMap<string, Mastery> | undefined,
    distance: number,
  ) {
    journey(time, progress);
    // Learned stars no longer wear rings (mastery shows in their colour), so
    // any mark left from an older build is cleared and none are drawn.
    for (const [id, mark] of marks)
      if (!marksOn || !progress?.has(id)) {
        scene.remove(mark);
        mark.material.dispose();
        marks.delete(id);
      }
    if (!progress || !marksOn) return;
    for (const [id, mastery] of progress) {
      const position = positions.get(id);
      if (!position) continue;
      let mark = marks.get(id);
      // read: a cool ring; basic: a pale, slow orbit; mastered: the bright gold orbit.
      const texture = mastery === "read" ? ring : orbit;
      if (!mark || mark.userData.level !== mastery) {
        if (mark) {
          scene.remove(mark);
          mark.material.dispose();
        }
        mark = sprite(
          texture,
          mastery === "mastered"
            ? gold
            : mastery === "basic"
              ? 0xd8cfae
              : 0x9fd8c8,
          1,
          position,
        );
        mark.userData.level = mastery;
        marks.set(id, mark);
      }
      const planet = planetById.get(id);
      const star = starById.get(id);
      const base = planet
        ? planet.exercise
          ? 22
          : 34
        : (star?.size ?? 4) * 14;
      const size =
        base * (mastery === "mastered" ? 1.6 : mastery === "basic" ? 1.35 : 1);
      mark.position.copy(position);
      mark.scale.set(size, size, 1);
      if (mastery !== "read")
        mark.material.rotation = time * (mastery === "mastered" ? 0.25 : 0.08);
      mark.material.opacity =
        (mastery === "mastered" ? 0.8 : mastery === "basic" ? 0.45 : 0.5) *
        visibility(id, distance) *
        (planet ? Math.min(1, planet.spread) : 1);
    }
  }

  const local = new THREE.Vector3();
  function shower(time: number, camera: THREE.Camera) {
    meteorGroup.position.copy(camera.position);
    meteorGroup.quaternion.copy(camera.quaternion);
    for (const meteor of meteors) {
      const age = time - meteor.born;
      if (age > meteor.life) {
        meteor.object.material.opacity = 0;
        if (time < meteor.next) continue;
        // Spawn in the upper part of the view, slanting down across it.
        const side = random() < 0.5 ? -1 : 1;
        const depth = 2600 + random() * 800;
        meteor.start.set(
          (random() - 0.5) * depth * 0.9,
          depth * (0.12 + random() * 0.25),
          -depth,
        );
        const speed = depth * (0.35 + random() * 0.25);
        const angle = -0.35 - random() * 0.5;
        meteor.velocity.set(
          side * Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          0,
        );
        meteor.born = time;
        meteor.life = 0.9 + random() * 0.7;
        meteor.next = time + meteor.life + 3 + random() * 9;
        meteor.object.material.rotation = Math.atan2(
          meteor.velocity.y,
          meteor.velocity.x,
        );
        const length = depth * (0.08 + random() * 0.06);
        meteor.object.scale.set(length, length * 0.035, 1);
        continue;
      }
      const u = age / meteor.life;
      local.copy(meteor.start).addScaledVector(meteor.velocity, age);
      meteor.object.position.copy(local);
      meteor.object.material.opacity = 0.8 * Math.sin(Math.PI * u) ** 0.7;
    }
  }
  let lastTime = 0;
  return {
    positions,
    stars,
    fields,
    planets,
    links,
    dome,
    starById,
    brightness,
    moveStar,
    releaseStar,
    setSize,
    animate,
    ignition,
  };
}
