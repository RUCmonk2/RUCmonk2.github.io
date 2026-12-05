import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";

import type { CosmosAtlas, CosmosLens } from "./model";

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

const arc = new Float32Array(33 * 3),
  arcPoint = new THREE.Vector3(),
  arcDelta = new THREE.Vector3();
function updateArc(
  line: Line2,
  curve: THREE.QuadraticBezierCurve3,
  samples: THREE.Vector3[],
) {
  arcDelta.subVectors(curve.v2, curve.v0);
  curve.v1.lerpVectors(curve.v0, curve.v2, 0.5);
  curve.v1.add(
    arcPoint.set(
      -arcDelta.y * 0.14,
      arcDelta.x * 0.14,
      arcDelta.length() * 0.18,
    ),
  );
  for (let i = 0; i < samples.length; i++)
    curve.getPoint(i / (samples.length - 1), samples[i]);
  const geometry = line.geometry;
  if (!geometry.hasAttribute("instanceStart")) {
    samples.forEach((p, i) => p.toArray(arc, 3 * i));
    geometry.setPositions(arc);
    if (line.material.dashed) line.computeLineDistances();
    return;
  }
  // Dragging and unfolding change the points, not the segment count.
  // Keep the GPU buffers (including dash distances) and update their values.
  const start = geometry.getAttribute("instanceStart"),
    end = geometry.getAttribute("instanceEnd");
  const ds = geometry.getAttribute("instanceDistanceStart"),
    de = geometry.getAttribute("instanceDistanceEnd");
  let length = 0;
  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i],
      b = samples[i + 1];
    start.setXYZ(i, a.x, a.y, a.z);
    end.setXYZ(i, b.x, b.y, b.z);
    if (ds && de) {
      ds.setX(i, length);
      length += a.distanceTo(b);
      de.setX(i, length);
    }
  }
  start.needsUpdate = true;
  end.needsUpdate = true;
  if (ds && de) {
    ds.needsUpdate = true;
    de.needsUpdate = true;
  }
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}

// A damped spring, tuned to settle in about half a second with a slight overshoot.
const stiffness = 120,
  damping = 13;

export function createCosmosScene(
  atlas: CosmosAtlas,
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
  const loader = new THREE.TextureLoader();
  const backdrop = loader.load(atlas.background);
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
  const skyFigures = (atlas.skyFigures ?? []).map((figure) => {
    const map = loader.load(figure.image);
    map.colorSpace = THREE.SRGBColorSpace;
    textures.add(map);
    const art = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map,
        transparent: true,
        opacity: 0.33,
        fog: false,
        depthWrite: false,
      }),
    );
    art.position.set(...figure.position);
    art.scale.set(...figure.size, 1);
    scene.add(art);
    return art;
  });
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
  const fields = atlas.fields.map((field) => {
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
  const stars = atlas.stars.map((star) => {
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
      rest: position.clone(),
      velocity: new THREE.Vector3(),
      haloSize,
      halo: sprite(glow, primary ? gold : cool, haloSize, position),
      core: sprite(glow, 0xfffaf0, star.size * 3.2, position),
      flare: primary ? sprite(flare, gold, 150, position) : null,
    };
  });
  const starById = new Map(stars.map((star) => [star.id, star]));
  const planets = atlas.satellites.map((planet) => {
    const parent = positions.get(planet.parent)!;
    const offset = new THREE.Vector3(
      planet.dx,
      -planet.dy,
      planet.exercise ? 14 : 40,
    );
    const position = parent.clone().add(offset);
    positions.set(planet.id, position);
    const dot = sprite(glow, 0xf0e1c3, planet.exercise ? 7 : 14, position);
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
  const links = atlas.edges.flatMap(([a, b]) => {
    const from = anchors.get(a) ?? positions.get(a);
    const to = anchors.get(b) ?? positions.get(b);
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (!from || !to || seen.has(key)) return [];
    seen.add(key);
    const association = atlas.associations.find(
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
    const samples = Array.from({ length: 33 }, () => new THREE.Vector3());
    updateArc(line, curve, samples);
    scene.add(line);
    return [
      {
        a,
        b,
        curve,
        samples,
        line,
        association,
        field: !starById.has(a) || !starById.has(b),
      },
    ];
  });
  type CosmosLink = (typeof links)[number];
  const flows = Array.from({ length: 2 }, () =>
    sprite(glow, 0xffe6b4, 26, new THREE.Vector3()),
  );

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
    star.flare?.position.copy(star.position);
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
      Math.max(0.01, (planet.exercise ? 7 : 14) * Math.min(1.2, planet.spread)),
    );
    const geometry = planet.tether.geometry;
    const points = geometry.getAttribute("position"),
      lengths = geometry.getAttribute("lineDistance");
    points.setXYZ(0, parent.x, parent.y, parent.z);
    points.setXYZ(1, planet.position.x, planet.position.y, planet.position.z);
    points.needsUpdate = true;
    lengths.setX(1, parent.distanceTo(planet.position));
    lengths.needsUpdate = true;
    geometry.computeBoundingSphere();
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
        updateArc(link.line, link.curve, link.samples);
    dirty.clear();
  }
  function setSize(width: number, height: number) {
    for (const { line } of links) line.material.resolution.set(width, height);
  }

  const brightness = new Map<string, number>();
  const lensValue = (id: string, lens: CosmosLens) => {
    if (lens === "research") return atlas.primary.has(id) ? 1 : 0.45;
    if (lens === "classic") return starById.get(id)?.classic ? 1 : 0.4;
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

  function animate(
    time: number,
    distance: number,
    lens: CosmosLens,
    hover: string | null,
    focus: string | null,
    activeLink: CosmosLink | null = null,
    keep: Set<string> | null = null,
    quiet = false,
  ) {
    const dt = Math.min(1 / 30, Math.max(0, time - lastTime));
    lastTime = time;
    settle(dt);
    const focalCourse = focus ? atlas.parents.get(focus) : undefined;
    if (peerKey !== focus) {
      peerKey = focus;
      peerSince = time;
      peers = new Set(atlas.peers(focus));
      peerFields = new Set(
        Array.from(peers).flatMap((id) => {
          const field =
            starById.get(id)?.field ??
            starById.get(atlas.parents.get(id) ?? "")?.field;
          return field ? [field] : [];
        }),
      );
    }
    bloom(dt, distance, focus);
    const pulse = 0.82 + Math.max(0, 1 - (time - peerSince) / 0.85) * 0.18;
    // While a link is hovered or focused, it alone is lit.
    if (activeLink) hover = focus = null;
    const ambientTime = quiet ? 0 : time;
    dust.material.uniforms.time.value = ambientTime;
    for (const [id, alpha] of brightness)
      brightness.set(
        id,
        THREE.MathUtils.lerp(alpha, lensValue(id, lens), 0.08),
      );
    for (const star of stars) {
      const visible =
        visibility(star.id, distance) *
        brightness.get(star.id)! *
        (keep && !keep.has(star.id) ? 0.35 : 1);
      const hot = star.id === hover || star.id === focus;
      const twinkle = 0.9 + 0.1 * Math.sin(ambientTime * 1.3 + star.x);
      star.core.material.opacity = peers.has(star.id) ? pulse : visible;
      star.halo.material.opacity =
        (peers.has(star.id) ? pulse : visible) * (hot ? 1 : 0.8) * twinkle;
      const size = star.haloSize * (hot ? 1.35 : 1);
      star.halo.scale.set(size, size, 1);
      if (star.flare) star.flare.material.opacity = 0.5 * visible * twinkle;
    }
    for (const field of fields) {
      const opacity =
        (lens === "fields" ? 0.13 : 0.085) *
        (0.55 + 0.45 * brightness.get(field.id)!);
      for (const layer of field.layers)
        layer.material.opacity = peerFields.has(field.id)
          ? Math.max(opacity, 0.17 * pulse)
          : opacity;
    }
    for (const planet of planets) {
      const amount = Math.min(1, planet.spread);
      planet.dot.material.opacity = peers.has(planet.id)
        ? pulse
        : (planet.exercise ? 0.44 : 0.9) * amount;
      planet.tether.material.opacity = (planet.exercise ? 0.075 : 0.3) * amount;
      if (peers.has(planet.id) && amount < 0.2) planet.dot.scale.setScalar(11);
      else if (planet.id === focus || planet.id === focalCourse)
        planet.dot.material.opacity = 1;
    }
    const source = hover ?? focus;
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
        lens === "research" && atlas.primary.has(a) && atlas.primary.has(b);
      if (hot && field)
        for (const end of [a, b]) {
          const target = fields.find((f) => f.id === end);
          if (target) target.hot = true;
        }
      const base = hot
        ? field
          ? 0.55
          : 0.75
        : association
          ? 0.27
          : field
            ? 0
            : research
              ? 0.38
              : 0.16;
      line.material.color.setHex(
        association === "prerequisite"
          ? 0xaddecf
          : research || hot
            ? gold
            : cool,
      );
      // Links thicken as the camera closes in.
      line.material.linewidth =
        THREE.MathUtils.clamp(0.6 + 0.45 * (1500 / distance), 0.6, 2.2) *
        (hot ? 1.3 : 1);
      line.material.opacity =
        base *
        Math.min(visibility(a, distance), visibility(b, distance)) *
        (hot ? 1 : Math.min(brightness.get(a) ?? 1, brightness.get(b) ?? 1));
      if (
        !field &&
        (link === activeLink || a === source || b === source) &&
        flowIndex < flows.length
      ) {
        const u = (ambientTime * 0.32 + flowIndex * 0.5) % 1;
        const flow = flows[flowIndex++];
        link.curve.getPoint(b === source ? 1 - u : u, flow.position);
        flow.material.opacity = 0.95;
      }
    }
    for (; flowIndex < flows.length; flowIndex++)
      flows[flowIndex].material.opacity = 0;
    flush();
  }
  let lastTime = 0;
  return {
    positions,
    stars,
    fields,
    planets,
    links,
    dome,
    skyFigures,
    starById,
    brightness,
    moveStar,
    releaseStar,
    setSize,
    animate,
  };
}
