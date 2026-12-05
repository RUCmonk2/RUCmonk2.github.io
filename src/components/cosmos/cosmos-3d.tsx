"use client";

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

import { type Box, fitNames, type NameCandidate } from "./label-layout";
import type { CosmosProps } from "./model";
import { pinchProjection } from "./pinch";
import { projectedRenderer } from "./projected-renderer";
import { createCosmosScene, starVisibility } from "./scene";
import { cosmosElements, CosmosStage, updatePeek } from "./stage";

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const minDistance = 320,
  maxDistance = 2400;
const halfFov = Math.tan(THREE.MathUtils.degToRad(21));
const homeTarget = new THREE.Vector3(20, -30, 0);

function makeRig() {
  return {
    target: homeTarget.clone(),
    distance: 1500,
    yaw: -0.05,
    pitch: 0.04,
  };
}
type Rig = ReturnType<typeof makeRig>;
type Point = { x: number; y: number };
type Sky = ReturnType<typeof createCosmosScene>;
type Link = Sky["links"][number];

function aim(
  camera: THREE.PerspectiveCamera,
  rig: Rig,
  yaw: number,
  pitch: number,
) {
  camera.position
    .set(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    )
    .multiplyScalar(rig.distance)
    .add(rig.target);
  camera.lookAt(rig.target);
  camera.updateMatrixWorld();
}

function explore(
  section: HTMLElement,
  sky: Sky,
  surface: { setSize: (w: number, h: number) => void; render: () => void },
  camera: THREE.PerspectiveCamera,
  props: () => CosmosProps,
  fallback: () => void,
  signal: AbortSignal,
) {
  const atlas = props().atlas;
  const { labels, peek, scale, focus } = cosmosElements(section);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const rig = makeRig(),
    goal = makeRig();
  const options = { signal };
  const activeOptions = { signal, passive: false };
  let width = 1,
    height = 1,
    homeDistance = 1500;
  let touched = false,
    inView = false,
    frame = 0;
  let hover: string | null = null,
    focused: string | null = null,
    hoverLink: Link | null = null,
    focusLink: Link | null = null;
  let flight: {
    from: Rig;
    to: Rig;
    start: number;
    duration: number;
    // Reading transitions decelerate like cubic-bezier(.22,1,.36,1); free flights ease in and out.
    reading: boolean;
    shift: [number, number];
  } | null = null;
  // 0 = sky centred in the viewport, 1 = centred in the left reading column (14% of the width).
  let shift = 0;
  let shown: string | null | undefined;
  let before: Rig | null = null;
  let keep: Set<string> | null = null;
  // Velocity of the last drag, in px per frame, so orbit and pan coast after release.
  const coast = { x: 0, y: 0, pan: false };
  const parallax = new THREE.Vector2(),
    pointerParallax = new THREE.Vector2();
  const projected = new THREE.Vector3();
  const dimensions = new Map<
    string,
    { w: number; h: number; offset: number }
  >();
  const names: NameCandidate[] = [];
  const above = new Set<string>();
  const shifts = new Map<
    string,
    { x: number; y: number; size: number; field: boolean; alpha: number }
  >();
  const hitPoints = new Map<string, Point>();
  let chromeKey = "",
    blocked: Box[] = [];
  function measureNames() {
    if (!atlas.separateLabels) return;
    for (const [id, button] of labels) {
      const text =
        button.querySelector<HTMLElement>(".tcs-cosmos-name") ?? button;
      dimensions.set(id, {
        w: text.offsetWidth,
        h: text.offsetHeight,
        offset: text === button ? 0 : text.offsetTop,
      });
    }
    chromeKey = "";
  }
  document.fonts?.addEventListener("loadingdone", measureNames, options);
  const resize = () => {
    const box = section.getBoundingClientRect();
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    surface.setSize(width, height);
    sky.setSize(width, height);
    homeDistance = clamp(
      Math.max(560 / halfFov, 880 / (halfFov * camera.aspect)),
      minDistance,
      maxDistance,
    );
    if (!touched) rig.distance = goal.distance = homeDistance;
    measureNames();
    if (inView) schedule();
  };

  function label(
    id: string,
    position: THREE.Vector3,
    alpha: number,
    lift = 0,
    field = false,
    planet = false,
  ) {
    const button = labels.get(id)!;
    projected.copy(position);
    projected.y += lift;
    projected.project(camera);
    const x = ((projected.x + 1) * width) / 2,
      y = ((1 - projected.y) * height) / 2;
    const depth = camera.position.distanceTo(position);
    const size = clamp(rig.distance / depth, 0.72, 1.25);
    if (!field) alpha *= clamp(1.4 - (depth - rig.distance) / 900, 0.35, 1);
    if (
      projected.z < -1 ||
      projected.z > 1 ||
      x < 0 ||
      x > width ||
      y < 0 ||
      y > height
    )
      alpha = 0;
    if (atlas.separateLabels) {
      const dims = dimensions.get(id);
      const y0 = y + (planet ? 8 : 0);
      const leftRegion = shift <= 0.5 || x <= width * 0.28;
      if (alpha > 0.3 && leftRegion && dims) {
        const w = dims.w * size,
          h = dims.h * size,
          top = field ? y0 - h / 2 : y0 + dims.offset * size;
        const important = sky.starById.get(id);
        const lens = props().lens;
        const role = field
          ? lens === "fields"
            ? 6
            : 1.5
          : planet
            ? 1
            : lens === "classic"
              ? important?.classic
                ? 6
                : 1
              : atlas.primary.has(id)
                ? 5
                : 2;
        names.push({
          id,
          box: { left: x - w / 2, right: x + w / 2, top, bottom: top + h },
          priority:
            (id === focused || id === hover || document.activeElement === button
              ? 100
              : 0) +
            role +
            alpha -
            depth / 1e5,
          preferAbove: above.has(id),
          above: field ? 0 : -(dims.offset * size + h + 9),
        });
        shifts.set(id, { x, y: y0, size, field, alpha });
      }
      if (!field && leftRegion) {
        const bright = planet
          ? alpha > 0.22
          : (sky.starById.get(id)?.core.material.opacity ?? 0) > 0.15;
        if (bright) {
          projected.copy(position).project(camera);
          const px = ((projected.x + 1) * width) / 2,
            py = ((1 - projected.y) * height) / 2;
          if (
            projected.z >= -1 &&
            projected.z <= 1 &&
            px >= 0 &&
            px <= width &&
            py >= 0 &&
            py <= height
          )
            hitPoints.set(id, { x: px, y: py });
        }
      }
      if (id === hover && !planet)
        updatePeek(atlas, peek, id, [x, y], props().locale);
      return;
    }
    button.style.transform = `translate(${x}px,${y + (planet ? 8 : 0)}px) scale(${size}) translate(-50%,${field ? "-50%" : "0"})`;
    button.style.opacity = String(alpha);
    // While reading, labels under the article panel must not take clicks or focus.
    if (shift > 0.5 && x > width * 0.28) alpha = Math.min(alpha, 0.2);
    const interactive = alpha > 0.3;
    button.style.pointerEvents = interactive ? "auto" : "none";
    button.tabIndex = interactive ? 0 : -1;
    if (id === hover && !planet)
      updatePeek(atlas, peek, interactive ? id : null, [x, y], props().locale);
  }

  function applyNames() {
    if (!atlas.separateLabels) return;
    const key = [
      width,
      height,
      props().selected,
      focus.dataset.on,
      focus.querySelector("b")?.textContent,
      document.documentElement.dataset.tcsSky,
    ].join("|");
    if (chromeKey !== key) {
      chromeKey = key;
      const base = section.getBoundingClientRect();
      const chrome = [
        ...section.querySelectorAll<HTMLElement>(
          ".tcs-cosmos-title,.tcs-cosmos-papers,.tcs-cosmos-lens,.tcs-cosmos-focus[data-on=true],.clrs-theme-rail,.tcs-cosmos-back",
        ),
      ];
      const nav = document.querySelector<HTMLElement>(".pure-nav-inner");
      if (nav) chrome.push(nav);
      blocked = chrome
        .filter(
          (e) =>
            !e.inert && (props().selected || !e.matches(".tcs-cosmos-back")),
        )
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.width && r.height)
        .map((r) => ({
          left: r.left - base.left,
          top: r.top - base.top,
          right: r.right - base.left,
          bottom: r.bottom - base.top,
        }));
    }
    const fitted = fitNames(names, width, height, blocked);
    for (const [id, button] of labels) {
      const dy = fitted.get(id),
        v = shifts.get(id);
      if (v && dy !== undefined) {
        if (dy < 0) above.add(id);
        else above.delete(id);
        button.style.transform = `translate(${v.x}px,${v.y + dy}px) scale(${v.size}) translate(-50%,${v.field ? "-50%" : "0"})`;
        button.style.opacity = String(v.alpha);
        button.style.pointerEvents =
          button.dataset.kind === "star" ? "none" : "auto";
        button.tabIndex = 0;
        if (button.dataset.readable !== "true") {
          button.dataset.readable = "true";
          button.removeAttribute("aria-hidden");
        }
      } else if (button.dataset.readable !== "false") {
        button.style.opacity = "0";
        button.style.pointerEvents = "none";
        button.tabIndex = -1;
        button.dataset.readable = "false";
        button.setAttribute("aria-hidden", "true");
      }
    }
  }
  function draw(now: number) {
    frame = 0;
    names.length = 0;
    shifts.clear();
    hitPoints.clear();
    syncReading();
    if (flight) {
      const u = motion.matches
        ? 1
        : Math.min(1, (now - flight.start) / flight.duration);
      const ease = flight.reading
        ? 1 - (1 - u) ** 5
        : u < 0.5
          ? 4 * u ** 3
          : 1 - (-2 * u + 2) ** 3 / 2;
      const { from, to } = flight;
      shift = lerp(flight.shift[0], flight.shift[1], ease);
      rig.target.lerpVectors(from.target, to.target, ease);
      rig.distance = lerp(from.distance, to.distance, ease);
      rig.yaw = lerp(from.yaw, to.yaw, ease);
      rig.pitch = lerp(from.pitch, to.pitch, ease);
      Object.assign(goal, {
        distance: rig.distance,
        yaw: rig.yaw,
        pitch: rig.pitch,
      });
      goal.target.copy(rig.target);
      if (u === 1) flight = null;
    } else {
      if (!motion.matches && !drag && Math.hypot(coast.x, coast.y) > 0.05) {
        if (coast.pan) pan(coast.x, coast.y);
        else orbit(coast.x, coast.y);
        coast.x *= 0.92;
        coast.y *= 0.92;
      }
      // An interrupted transition still settles the viewport where the reading state wants it.
      shift = lerp(shift, shown ? 1 : 0, 0.15);
      rig.target.lerp(goal.target, 0.11);
      rig.distance = lerp(rig.distance, goal.distance, 0.11);
      rig.yaw = lerp(rig.yaw, goal.yaw, 0.11);
      rig.pitch = lerp(rig.pitch, goal.pitch, 0.11);
    }
    if (motion.matches) pointerParallax.set(0, 0);
    parallax.lerp(pointerParallax, 0.04);
    aim(
      camera,
      rig,
      clamp(rig.yaw + parallax.x, -0.61, 0.61),
      clamp(rig.pitch + parallax.y, -0.35, 0.35),
    );
    if (shift > 0.001)
      camera.setViewOffset(
        width,
        height,
        shift * 0.36 * width,
        0,
        width,
        height,
      );
    else camera.clearViewOffset();
    sky.dome.position.copy(camera.position);
    const { lens } = props();
    const peers = new Set(atlas.peers(focused ?? props().selected));
    for (const [id, element] of labels)
      if (element.dataset.sameTheme !== String(peers.has(id)))
        element.dataset.sameTheme = String(peers.has(id));
    sky.animate(
      now / 1000,
      rig.distance,
      lens,
      hover,
      focused,
      hover ? null : (hoverLink ?? focusLink),
      keep,
      motion.matches,
    );
    try {
      surface.render();
    } catch {
      fallback();
      return;
    }
    for (const star of sky.stars) {
      const brightness = sky.brightness.get(star.id)!;
      const hot = star.id === hover || star.id === focused;
      // Semantic zoom: far away only lens-lit names show; the rest appear as you close in.
      const named =
        star.importance === 1 || brightness > 0.6
          ? 1
          : star.importance === 2
            ? 1 - smoothstep(rig.distance, 1150, 1400)
            : starVisibility(star.importance, rig.distance);
      // Hang the name below the halo, so a bright star never covers its own label up close.
      label(
        star.id,
        star.position,
        peers.has(star.id)
          ? 1
          : (hot
              ? 1
              : named * (brightness > 0.6 ? 1 : brightness * 0.9 + 0.3)) *
              (keep && !keep.has(star.id) ? 0.35 : 1),
        -star.haloSize * 0.12,
      );
    }
    for (const field of sky.fields) {
      const alpha =
        (lens === "fields" ? 1 : 0.62) *
        smoothstep(rig.distance, 500, 800) *
        (0.6 + 0.4 * sky.brightness.get(field.id)!);
      // A lit link that ends at a field must show where it lands, at any zoom.
      label(field.id, field.anchor, field.hot ? 1 : alpha, 0, true);
    }
    for (const planet of sky.planets)
      label(
        planet.id,
        planet.position,
        peers.has(planet.id) || planet.id === focused
          ? 1
          : planet.exercise
            ? 0.72 * (1 - smoothstep(rig.distance, 420, 540))
            : 1 - smoothstep(rig.distance, 650, 850),
        0,
        false,
        true,
      );
    applyNames();
    scale.style.setProperty(
      "--p",
      `${(1 - (rig.distance - minDistance) / (maxDistance - minDistance)) * 100}%`,
    );
    // On a narrow screen the opaque reading sheet covers the entire canvas.
    // Resume when props, visibility or the viewport changes.
    if (!(shown && width <= (atlas.fullWidthReaderBelow ?? 0) && !flight))
      frame = requestAnimationFrame(draw);
  }

  function setHover(id: string | null) {
    hover = id;
    if (!id || labels.get(id)?.dataset.kind === "planet")
      peek.dataset.on = "false";
  }
  function launch(to: Rig, duration = 1100, reading = false, toShift = shift) {
    setHover(null);
    pointerParallax.set(0, 0);
    flight = {
      from: { ...rig, target: rig.target.clone() },
      to,
      start: performance.now(),
      duration,
      reading,
      shift: [shift, toShift],
    };
  }
  const snapshot = (r: Rig): Rig => ({ ...r, target: r.target.clone() });
  // Follow the page's reading state: enter, switch between articles, or leave.
  function syncReading() {
    const id = props().selected ?? null;
    if (id === shown) return;
    const first = shown === undefined;
    const entering = !shown && id;
    shown = id;
    card(null);
    focusLink = null;
    focused = id;
    if (!id) {
      keep = null;
      const back = before ?? { ...makeRig(), distance: homeDistance };
      before = null;
      if (first) return;
      touched = true;
      launch(back, 700, true, 0);
      return;
    }
    keep = new Set([id]);
    for (const { a, b } of sky.links) {
      if (a === id) keep.add(b);
      if (b === id) keep.add(a);
    }
    const position = sky.positions.get(id) ?? goal.target;
    touched = true;
    if (first || entering) {
      // Leaving restores where the camera was headed, even if a glide was still running.
      before = snapshot(flight ? flight.to : goal);
      const side = position.x > goal.target.x ? -1 : 1;
      const to = {
        target: position.clone(),
        distance: clamp(goal.distance / 1.6, 420, maxDistance),
        yaw: clamp(goal.yaw + side * 0.18, -0.61, 0.61),
        pitch: goal.pitch,
      };
      if (first) {
        Object.assign(rig, snapshot(to));
        Object.assign(goal, snapshot(to));
        shift = 1;
        return;
      }
      launch(to, 700, true, 1);
    } else
      launch({ ...snapshot(goal), target: position.clone() }, 400, true, 1);
  }
  // Centre a point without turning the camera: only target and distance move.
  function glide(target: THREE.Vector3, distance: number) {
    touched = true;
    launch({
      target: target.clone(),
      distance: clamp(distance, minDistance, maxDistance),
      yaw: goal.yaw,
      pitch: goal.pitch,
    });
  }
  function home() {
    if (shown && !props().selected) syncReading();
    coast.x = coast.y = 0;
    focused = null;
    focusLink = null;
    touched = false;
    card(null);
    launch({ ...makeRig(), distance: homeDistance });
  }
  const name = (id: string) => atlas.nodes.get(id)?.title[props().locale];
  // The card's text is filled imperatively; reading opens only from its button.
  function card(title: string | null, text = "", read: string | null = null) {
    focus.dataset.on = title ? "true" : "false";
    focus.inert = !title;
    if (!title) return;
    focus.querySelector("b")!.textContent = title;
    focus.querySelector("p")!.textContent = text;
    const button = focus.querySelector<HTMLButtonElement>("[data-act=read]")!;
    button.hidden = !read;
    button.dataset.id = read ?? "";
  }
  function centre(id: string) {
    const position = sky.positions.get(id);
    const node = atlas.nodes.get(id);
    if (!position || !node) return;
    focused = id;
    focusLink = null;
    // Stars come in close enough for their satellites to unfold; fields stay wider.
    const planet = sky.planets.find((p) => p.id === id);
    glide(
      position,
      planet ? (planet.exercise ? 380 : 540) : sky.starById.has(id) ? 600 : 900,
    );
    card(node.title[props().locale], node.question[props().locale], id);
  }
  function centreLink(link: Link) {
    focused = null;
    focusLink = link;
    const { a, b, curve } = link;
    glide(
      curve.getPoint(0.5),
      Math.max(560, curve.v0.distanceTo(curve.v2) * 1.45),
    );
    const en = props().locale === "en";
    const kind = atlas.associations.find(
      (item) =>
        (item.a === a && item.b === b) || (item.a === b && item.b === a),
    )?.type;
    const relation =
      atlas.relations[`${a}|${b}`] ?? atlas.relations[`${b}|${a}`];
    card(
      kind === "prerequisite"
        ? `${atlas.prerequisiteHeading?.[props().locale] ?? (en ? "Prerequisite" : "先修")} · ${name(a)} → ${name(b)}`
        : `${name(a)} ↔ ${name(b)}`,
      relation?.[props().locale] ??
        (en ? "These two are linked on the map." : "这两颗星在图谱中相连。"),
    );
  }

  const local = (e: { clientX: number; clientY: number }): Point => {
    const rect = section.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const chrome = (el: EventTarget | null) =>
    el instanceof Element && el.closest("[data-chrome]");
  const labelId = (el: EventTarget | null) =>
    el instanceof Element
      ? (el.closest<HTMLElement>("[data-id]")?.dataset.id ?? null)
      : null;
  // Screen-space link picking: distance from the pointer to the projected curve.
  const arcSample = new THREE.Vector3();
  function pickLink(p: Point) {
    let best: Link | null = null,
      radius = 9;
    for (const link of sky.links) {
      if (link.line.material.opacity < 0.05) continue;
      let previous: Point | null = null;
      for (const sample of link.samples) {
        const q = arcSample.copy(sample).project(camera);
        const point =
          q.z > 1 || q.z < -1
            ? null
            : { x: ((q.x + 1) * width) / 2, y: ((1 - q.y) * height) / 2 };
        if (point && previous) {
          const vx = point.x - previous.x,
            vy = point.y - previous.y;
          const t = clamp(
            ((p.x - previous.x) * vx + (p.y - previous.y) * vy) /
              (vx * vx + vy * vy || 1),
            0,
            1,
          );
          const d = Math.hypot(
            previous.x + t * vx - p.x,
            previous.y + t * vy - p.y,
          );
          if (d < radius) {
            radius = d;
            best = link;
          }
        }
        previous = point;
      }
    }
    return best;
  }
  function pick(e: PointerEvent, p: Point) {
    const id = labelId(e.target);
    if (id) return id;
    let nearest: string | null = null,
      radius = 26;
    if (atlas.separateLabels) {
      for (const [candidate, xy] of hitPoints) {
        const distance = Math.hypot(p.x - xy.x, p.y - xy.y);
        if (distance < radius) {
          radius = distance;
          nearest = candidate;
        }
      }
      return nearest;
    }
    for (const star of sky.stars) {
      if (labels.get(star.id)!.tabIndex < 0) continue;
      projected.copy(star.position).project(camera);
      const distance = Math.hypot(
        p.x - ((projected.x + 1) * width) / 2,
        p.y - ((1 - projected.y) * height) / 2,
      );
      if (distance < radius) {
        nearest = star.id;
        radius = distance;
      }
    }
    return nearest;
  }

  // Anchor the dolly on the plane through the goal target. Consecutive pinch
  // samples accumulate against the goal even while the visible camera damps.
  const right = new THREE.Vector3(),
    up = new THREE.Vector3();
  function zoomAt(factor: number, p: Point) {
    touched = true;
    flight = null;
    const distance = clamp(goal.distance * factor, minDistance, maxDistance);
    const span = (goal.distance - distance) * halfFov;
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    goal.target
      .addScaledVector(right, ((2 * p.x) / width - 1) * camera.aspect * span)
      .addScaledVector(up, (1 - (2 * p.y) / height) * span);
    goal.distance = distance;
  }
  function orbit(dx: number, dy: number) {
    goal.yaw = clamp(goal.yaw - dx * 0.0042, -0.61, 0.61);
    goal.pitch = clamp(goal.pitch + dy * 0.0036, -0.35, 0.35);
  }
  function pan(dx: number, dy: number) {
    const k = (rig.distance * halfFov * 2) / height;
    goal.target
      .addScaledVector(
        right.setFromMatrixColumn(camera.matrixWorld, 0),
        -dx * k,
      )
      .addScaledVector(up.setFromMatrixColumn(camera.matrixWorld, 1), dy * k);
  }
  const ray = new THREE.Raycaster(),
    ndc = new THREE.Vector2(),
    hit = new THREE.Vector3();
  function intersect(p: Point, plane: THREE.Plane) {
    ray.setFromCamera(
      ndc.set((2 * p.x) / width - 1, 1 - (2 * p.y) / height),
      camera,
    );
    return ray.ray.intersectPlane(plane, hit);
  }
  let drag: {
    pointer: number;
    last: Point;
    id: string | null;
    moved: boolean;
    pan: boolean;
    plane: THREE.Plane | null;
    offset: THREE.Vector3;
  } | null = null;
  let coastAt = 0;
  const touches = new Map<number, Point>();
  function touchPair() {
    if (touches.size !== 2) return null;
    const [a, b] = touches.values();
    const span = Math.hypot(a.x - b.x, a.y - b.y);
    return span > 0 ? { span, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : null;
  }
  function pinchStart() {
    const pair = touchPair();
    return pair
      ? {
          ...pair,
          distance: goal.distance,
          target: goal.target.clone(),
          right: new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0),
          up: new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1),
        }
      : null;
  }
  let pinch: ReturnType<typeof pinchStart> = null,
    safariScale = 0;
  let pending: { id: string | null; point: Point; timer: number } | null = null;
  function clearTap() {
    if (pending) window.clearTimeout(pending.timer);
    pending = null;
  }
  function sameTap(id: string | null, p: Point) {
    return (
      pending?.id === id &&
      Math.hypot(p.x - pending.point.x, p.y - pending.point.y) < 18
    );
  }
  // One click centres a star or a link; a double click on empty sky zooms in.
  function tap(id: string | null, p: Point) {
    if (props().selected) {
      // While reading, the left column is a navigator: a star opens its article.
      const node = id ? atlas.nodes.get(id) : undefined;
      if (node) props().onSelect(node.id);
      return;
    }
    if (id) {
      clearTap();
      centre(id);
      return;
    }
    const link = pickLink(p);
    if (link) {
      clearTap();
      centreLink(link);
      return;
    }
    if (sameTap(null, p)) {
      clearTap();
      zoomAt(1 / 1.5, p);
      return;
    }
    clearTap();
    pending = {
      id: null,
      point: p,
      timer: window.setTimeout(() => (pending = null), 400),
    };
  }

  function down(e: PointerEvent) {
    if (chrome(e.target) || (e.button !== 0 && e.button !== 2)) {
      clearTap();
      return;
    }
    const p = local(e);
    section.setPointerCapture(e.pointerId);
    if (e.pointerType === "touch") {
      touches.set(e.pointerId, p);
      if (touches.size >= 2) {
        if (drag?.plane) sky.releaseStar();
        pinch = pinchStart();
        drag = null;
        flight = null;
        coast.x = coast.y = 0;
        clearTap();
        setHover(null);
        delete section.dataset.dragging;
        return;
      }
    }
    flight = null;
    coast.x = coast.y = 0;
    const id = pick(e, p);
    const pan = e.shiftKey || e.button === 2;
    // Hold the first selection while the second press may still turn into a drag.
    if (pending && !pan && sameTap(id, p)) window.clearTimeout(pending.timer);
    else clearTap();
    const star = !pan && id ? sky.starById.get(id) : null;
    const plane = star
      ? new THREE.Plane().setFromNormalAndCoplanarPoint(
          camera.getWorldDirection(new THREE.Vector3()),
          star.position,
        )
      : null;
    const offset = new THREE.Vector3();
    if (star && plane && intersect(p, plane))
      offset.subVectors(star.position, hit);
    drag = {
      pointer: e.pointerId,
      last: p,
      id,
      moved: false,
      pan,
      plane,
      offset,
    };
  }
  function move(e: PointerEvent) {
    const p = local(e);
    if (touches.has(e.pointerId)) {
      touches.set(e.pointerId, p);
      if (touches.size >= 2) {
        if (touches.size !== 2) return;
        const pair = touchPair();
        if (!pair) return;
        if (!pinch) pinch = pinchStart();
        if (pinch) {
          touched = true;
          flight = null;
          const change = pinchProjection(
            pinch,
            pair,
            width,
            height,
            halfFov,
            minDistance,
            maxDistance,
          );
          goal.distance = change.distance;
          goal.target
            .copy(pinch.target)
            .addScaledVector(pinch.right, change.right)
            .addScaledVector(pinch.up, change.up);
        }
        return;
      }
    }
    if (safariScale) return;
    if (!drag) {
      if (e.pointerType !== "touch") {
        pointerParallax.set(
          (p.x / width - 0.5) * 0.03,
          -(p.y / height - 0.5) * 0.02,
        );
        const id = chrome(e.target) ? null : pick(e, p);
        if (id && atlas.separateLabels) pointerParallax.copy(parallax);
        setHover(id);
        hoverLink = id || chrome(e.target) ? null : pickLink(p);
        section.dataset.linkHover = hoverLink ? "true" : "false";
      }
      return;
    }
    if (drag.pointer !== e.pointerId) return;
    const dx = p.x - drag.last.x,
      dy = p.y - drag.last.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    drag.last = p;
    touched = true;
    clearTap();
    setHover(null);
    section.dataset.dragging = "true";
    if (drag.pan) pan(dx, dy);
    else if (drag.plane && drag.id) {
      if (intersect(p, drag.plane)) sky.moveStar(drag.id, hit.add(drag.offset));
    } else orbit(dx, dy);
    if (!drag.plane) {
      coast.x = coast.x * 0.5 + dx * 0.5;
      coast.y = coast.y * 0.5 + dy * 0.5;
      coast.pan = drag.pan;
      coastAt = performance.now();
    }
  }
  function end(e: PointerEvent) {
    const wasMulti = touches.size >= 2;
    if (touches.delete(e.pointerId) && wasMulti) {
      pinch = pinchStart();
      if (touches.size === 1) {
        const [pointer, last] = touches.entries().next().value!;
        drag = {
          pointer,
          last,
          id: null,
          moved: true,
          pan: false,
          plane: null,
          offset: new THREE.Vector3(),
        };
      }
      return;
    }
    if (drag?.pointer !== e.pointerId) return;
    if (e.type === "pointerup" && !drag.moved && !drag.pan)
      tap(drag.id, local(e));
    if (e.type !== "pointerup") clearTap();
    // A pause before release means no throw.
    if (performance.now() - coastAt > 80) coast.x = coast.y = 0;
    if (drag.plane) sky.releaseStar();
    drag = null;
    delete section.dataset.dragging;
  }

  section.addEventListener("pointerdown", down, options);
  section.addEventListener("pointermove", move, options);
  section.addEventListener("pointerup", end, options);
  section.addEventListener("pointercancel", end, options);
  section.addEventListener("lostpointercapture", end, options);
  section.addEventListener(
    "pointerleave",
    () => {
      setHover(null);
      hoverLink = null;
      pointerParallax.set(0, 0);
    },
    options,
  );
  focus.addEventListener(
    "click",
    (e) => {
      const act = (e.target as Element).closest<HTMLElement>("[data-act]");
      if (act?.dataset.act === "back") home();
      else if (act?.dataset.act === "read" && act.dataset.id)
        props().onSelect(act.dataset.id);
    },
    options,
  );
  section.addEventListener(
    "contextmenu",
    (e) => {
      if (!chrome(e.target)) e.preventDefault();
    },
    options,
  );
  section.addEventListener(
    "focusin",
    (e) => setHover(labelId(e.target)),
    options,
  );
  section.addEventListener("focusout", () => setHover(null), options);
  section.addEventListener(
    "wheel",
    (e) => {
      if (e.target instanceof Element && e.target.closest(".tcs-cosmos-reader"))
        return;
      e.preventDefault();
      if (safariScale || touches.size >= 2) return;
      coast.x = coast.y = 0;
      clearTap();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1;
      const dx = e.deltaX * unit;
      const dy = e.deltaY * unit;
      if (e.ctrlKey) {
        zoomAt(Math.exp(clamp(dy * 0.01, -0.25, 0.25)), local(e));
      } else {
        touched = true;
        flight = null;
        // Wheel deltas describe the direction of scrolling. Pan moves the sky
        // in the opposite direction, matching the content motion of a scroll.
        pan(-clamp(dx, -120, 120), -clamp(dy, -120, 120));
      }
    },
    activeOptions,
  );
  section.addEventListener(
    "gesturestart",
    (e) => {
      if (chrome(e.target)) return;
      e.preventDefault();
      safariScale = 1;
      clearTap();
      drag = null;
      delete section.dataset.dragging;
    },
    activeOptions,
  );
  section.addEventListener(
    "gesturechange",
    (event) => {
      if (!safariScale) return;
      event.preventDefault();
      const e = event as MouseEvent & { scale: number };
      if (e.scale > 0 && Number.isFinite(e.scale)) {
        if (touches.size < 2)
          zoomAt(
            safariScale / e.scale,
            Number.isFinite(e.clientX)
              ? local(e)
              : { x: width / 2, y: height / 2 },
          );
        safariScale = e.scale;
      }
    },
    activeOptions,
  );
  section.addEventListener(
    "gestureend",
    (e) => {
      if (safariScale) e.preventDefault();
      safariScale = 0;
    },
    activeOptions,
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.defaultPrevented || document.hidden) return;
      if (!inView) {
        // Opening a sheet scrolls the stage into view synchronously. The
        // intersection observer can still describe the previous scroll position.
        if (e.key !== "Escape" || !props().selected) return;
        const { top, bottom } = section.getBoundingClientRect();
        if (bottom <= 0 || top >= window.innerHeight) return;
      }
      if (e.key === "Escape") {
        clearTap();
        if (props().selected) props().onClose?.();
        else home();
        return;
      }
      if (!section.contains(e.target as Node) || chrome(e.target)) return;
      const center = { x: width / 2, y: height / 2 };
      if (e.key === "+" || e.key === "=") zoomAt(1 / 1.2, center);
      else if (e.key === "-") zoomAt(1.2, center);
      else if (e.target === section && e.key.startsWith("Arrow")) {
        touched = true;
        flight = null;
        coast.x = coast.y = 0;
        const dx =
          e.key === "ArrowLeft" ? 60 : e.key === "ArrowRight" ? -60 : 0;
        const dy = e.key === "ArrowUp" ? 60 : e.key === "ArrowDown" ? -60 : 0;
        if (atlas.arrowKeys === "orbit" && !e.shiftKey) orbit(dx, dy);
        else pan(dx, dy);
      } else return;
      e.preventDefault();
    },
    options,
  );

  function schedule() {
    const active = inView && !document.hidden;
    document.documentElement.dataset.tcsSky = active ? "on" : "off";
    if (!active) {
      cancelAnimationFrame(frame);
      frame = 0;
      clearTap();
      setHover(null);
    } else if (!frame) frame = requestAnimationFrame(draw);
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(section);
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  });
  visibility.observe(section);
  document.addEventListener("visibilitychange", schedule, options);
  signal.addEventListener(
    "abort",
    () => {
      clearTap();
      observer.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      delete document.documentElement.dataset.tcsSky;
    },
    { once: true },
  );
  return schedule;
}

export default function Cosmos3D(
  props: CosmosProps & { fallbackView?: ReactNode },
) {
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLElement>(null);
  const hasFallback = !!props.fallbackView;
  const wake = useRef<null | (() => void)>(null);
  const latest = useRef(props);
  useLayoutEffect(() => {
    latest.current = props;
    wake.current?.();
  }, [props]);

  useEffect(() => {
    const section = root.current;
    if (!section || (failed && hasFallback)) return;
    let canvas = document.createElement("canvas");
    canvas.className = "tcs-cosmos-canvas";
    canvas.setAttribute("aria-hidden", "true");
    const controller = new AbortController();
    const fallback = () => setFailed(true);
    const scene = new THREE.Scene();
    const textures = new Set<THREE.Texture>();
    let renderer: THREE.WebGLRenderer | undefined;
    let composer: EffectComposer | undefined;
    try {
      let context: WebGL2RenderingContext | null = null;
      if (!failed) {
        try {
          context = canvas.getContext("webgl2", {
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          });
        } catch {
          /* Software projection uses the same camera. */
        }
      }
      const accelerated =
        context &&
        (context.getExtension("EXT_color_buffer_float") ||
          context.getExtension("EXT_color_buffer_half_float"));
      if (!accelerated && hasFallback) {
        context?.getExtension("WEBGL_lose_context")?.loseContext();
        fallback();
        return;
      }
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const camera = new THREE.PerspectiveCamera(42, 1, 10, 9000);
      const sky = createCosmosScene(
        props.atlas,
        scene,
        ratio,
        latest.current.lens,
        textures,
      );
      let surface: {
        setSize: (w: number, h: number) => void;
        render: () => void;
      };
      if (accelerated && context) {
        const gpu = new THREE.WebGLRenderer({
          canvas,
          context,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer = gpu;
        gpu.setPixelRatio(ratio);
        gpu.setClearColor(0x06080b, 1);
        scene.fog = new THREE.FogExp2(0x06080b, 0.00028);
        const passes = new EffectComposer(gpu);
        composer = passes;
        passes.addPass(new RenderPass(scene, camera));
        passes.addPass(
          new UnrealBloomPass(new THREE.Vector2(1, 1), 0.85, 0.55, 0.12),
        );
        passes.addPass(new OutputPass());
        surface = {
          setSize(w, h) {
            gpu.setSize(w, h, false);
            passes.setSize(w, h);
          },
          render() {
            passes.render();
          },
        };
        section.dataset.renderer = "webgl";
        canvas.addEventListener("webglcontextlost", fallback, {
          signal: controller.signal,
        });
      } else {
        if (context) {
          context.getExtension("WEBGL_lose_context")?.loseContext();
          canvas = document.createElement("canvas");
        }
        surface = projectedRenderer(canvas, camera, sky);
        section.dataset.renderer = "projected";
        canvas.style.backgroundImage = `linear-gradient(#06080b88,#06080b88),url("${props.atlas.background}")`;
        canvas.style.backgroundSize = "cover";
      }
      canvas.className = "tcs-cosmos-canvas";
      canvas.setAttribute("aria-hidden", "true");
      section.prepend(canvas);
      wake.current = explore(
        section,
        sky,
        surface,
        camera,
        () => latest.current,
        fallback,
        controller.signal,
      );
    } catch {
      fallback();
    }
    return () => {
      wake.current = null;
      controller.abort();
      for (const pass of composer?.passes ?? []) {
        if (pass instanceof UnrealBloomPass)
          pass.materialHighPassFilter.dispose();
        pass.dispose();
      }
      composer?.dispose();
      const geometries = new Set<THREE.BufferGeometry>();
      scene.traverse((object) => {
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.Line ||
          object instanceof THREE.Points ||
          object instanceof THREE.Sprite
        ) {
          geometries.add(object.geometry);
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          for (const material of materials) material.dispose();
        }
      });
      for (const geometry of geometries) geometry.dispose();
      for (const texture of textures) texture.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
      canvas.remove();
    };
  }, [failed, props.atlas, hasFallback]);

  return failed && props.fallbackView ? (
    props.fallbackView
  ) : (
    <CosmosStage {...props} root={root} mode="3d" />
  );
}
