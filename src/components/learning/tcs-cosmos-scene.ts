import * as THREE from "three";

import {
  cosmosNebulae,
  cosmosPlanets,
  cosmosStars,
  researchLens,
} from "@/data/tcs-cosmos";
import { tcsEdges } from "@/data/tcs-map";

import type { CosmosLens } from "./tcs-cosmos-stage";

const gold = 0xe8c27a;
const cool = 0xc8e2e8;
const additive = {
  transparent: true,
  depthWrite: false,
  fog: false,
  blending: THREE.AdditiveBlending,
} as const;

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
        gl_PointSize = size * pr * (900. / -mv.z);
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

function updateArc(line: THREE.Line, curve: THREE.QuadraticBezierCurve3) {
  const delta = new THREE.Vector3().subVectors(curve.v2, curve.v0);
  curve.v1.lerpVectors(curve.v0, curve.v2, 0.5);
  curve.v1.add(
    new THREE.Vector3(-delta.y * 0.14, delta.x * 0.14, delta.length() * 0.18),
  );
  line.geometry.setFromPoints(curve.getPoints(32));
  line.geometry.computeBoundingSphere();
}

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
  const flare = paintTexture(256, (ctx) => {
    ctx.translate(128, 128);
    for (const length of [128, 256 / 2.6]) {
      const gradient = ctx.createLinearGradient(-length, 0, length, 0);
      gradient.addColorStop(0, "rgba(255,255,255,0)");
      gradient.addColorStop(0.5, "rgba(255,255,255,.5)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(-length, -1, 2 * length, 2);
      ctx.rotate(Math.PI / 2);
    }
  });
  textures.add(flare);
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
    return { ...field, position, layers };
  });
  const stars = cosmosStars.map((star) => {
    const position = new THREE.Vector3(
      star.x,
      -star.y,
      positions.get(star.field)!.z + star.dz,
    );
    positions.set(star.id, position);
    const primary = star.importance === 1;
    const haloSize = star.size * (primary ? 16 : 12);
    return {
      ...star,
      position,
      haloSize,
      halo: sprite(glow, primary ? gold : cool, haloSize, position),
      core: sprite(glow, 0xfffaf0, star.size * 3.2, position),
      flare: primary ? sprite(flare, gold, 150, position) : null,
    };
  });
  const starById = new Map(stars.map((star) => [star.id, star]));
  const planets = cosmosPlanets.map((planet) => {
    const parent = positions.get(planet.parent)!;
    const offset = new THREE.Vector3(planet.dx, -planet.dy, 40);
    const position = parent.clone().add(offset);
    positions.set(planet.id, position);
    const dot = sprite(glow, 0xf0e1c3, 14, position);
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
    return { ...planet, position, offset, dot, tether };
  });
  const links = tcsEdges.flatMap(([a, b]) => {
    const from = positions.get(a);
    const to = positions.get(b);
    if (!from || !to) return [];
    const line = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial(additive),
    );
    const curve = new THREE.QuadraticBezierCurve3(
      from,
      new THREE.Vector3(),
      to,
    );
    updateArc(line, curve);
    scene.add(line);
    return [{ a, b, curve, line, field: !starById.has(a) || !starById.has(b) }];
  });
  type CosmosLink = (typeof links)[number];
  const flows = Array.from({ length: 2 }, () =>
    sprite(glow, 0xffe6b4, 26, new THREE.Vector3()),
  );

  function moveStar(id: string, point: THREE.Vector3) {
    const star = starById.get(id)!;
    star.position.copy(point);
    star.core.position.copy(point);
    star.halo.position.copy(point);
    star.flare?.position.copy(point);
    for (const link of links) {
      if (link.a === id || link.b === id) updateArc(link.line, link.curve);
    }
    for (const planet of planets) {
      if (planet.parent !== id) continue;
      planet.position.copy(point).add(planet.offset);
      planet.dot.position.copy(planet.position);
      planet.tether.geometry.setFromPoints([point, planet.position]);
      planet.tether.geometry.computeBoundingSphere();
      planet.tether.computeLineDistances();
    }
  }

  const brightness = new Map<string, number>();
  const lensValue = (id: string, lens: CosmosLens) => {
    if (lens === "research") return researchLens.has(id) ? 1 : 0.45;
    if (lens === "classic") return starById.get(id)?.classic ? 1 : 0.4;
    return 0.7;
  };
  for (const item of [...stars, ...fields])
    brightness.set(item.id, lensValue(item.id, initialLens));
  const visibility = (id: string, distance: number) =>
    starVisibility(starById.get(id)?.importance ?? 1, distance);

  function animate(
    time: number,
    distance: number,
    lens: CosmosLens,
    hover: string | null,
    focus: string | null,
    activeLink: CosmosLink | null = null,
  ) {
    // While a link is hovered or focused, it alone is lit.
    if (activeLink) hover = focus = null;
    dust.material.uniforms.time.value = time;
    for (const [id, alpha] of brightness)
      brightness.set(
        id,
        THREE.MathUtils.lerp(alpha, lensValue(id, lens), 0.08),
      );
    for (const star of stars) {
      const visible = visibility(star.id, distance) * brightness.get(star.id)!;
      const hot = star.id === hover || star.id === focus;
      const twinkle = 0.9 + 0.1 * Math.sin(time * 1.3 + star.x);
      star.core.material.opacity = visible;
      star.halo.material.opacity = visible * (hot ? 1 : 0.8) * twinkle;
      const size = star.haloSize * (hot ? 1.35 : 1);
      star.halo.scale.set(size, size, 1);
      if (star.flare) star.flare.material.opacity = 0.5 * visible * twinkle;
    }
    for (const field of fields) {
      const opacity =
        (lens === "fields" ? 0.13 : 0.085) *
        (0.55 + 0.45 * brightness.get(field.id)!);
      for (const layer of field.layers) layer.material.opacity = opacity;
    }
    const satellites = 1 - THREE.MathUtils.smoothstep(distance, 650, 850);
    for (const planet of planets) {
      planet.dot.material.opacity = 0.9 * satellites;
      planet.tether.material.opacity = 0.3 * satellites;
    }
    const source = hover ?? focus;
    let flowIndex = 0;
    for (const link of links) {
      const { a, b, field, line } = link;
      const hot =
        link === activeLink ||
        a === hover ||
        b === hover ||
        a === focus ||
        b === focus;
      const research =
        lens === "research" && researchLens.has(a) && researchLens.has(b);
      const base = hot
        ? field
          ? 0.35
          : 0.75
        : field
          ? 0
          : research
            ? 0.38
            : 0.16;
      line.material.color.setHex(research || hot ? gold : cool);
      line.material.opacity =
        base *
        Math.min(visibility(a, distance), visibility(b, distance)) *
        (hot ? 1 : Math.min(brightness.get(a)!, brightness.get(b)!));
      if (
        !field &&
        (link === activeLink || a === source || b === source) &&
        flowIndex < flows.length
      ) {
        const u = (time * 0.32 + flowIndex * 0.5) % 1;
        const flow = flows[flowIndex++];
        link.curve.getPoint(b === source ? 1 - u : u, flow.position);
        flow.material.opacity = 0.95;
      }
    }
    for (; flowIndex < flows.length; flowIndex++)
      flows[flowIndex].material.opacity = 0;
  }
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
    animate,
  };
}
