"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

import { clrsConnections, sameTheme } from "@/data/tcs-clrs";
import { coreBodyById, coreIdOf, coreKindName } from "@/data/tcs-core";
import { cosmosRelations } from "@/data/tcs-cosmos";

import { readingStarsEvent } from "./tcs-article-motion";
import { type CoreLayer, createCoreLayer } from "./tcs-core-layer";
import { TcsCosmos } from "./tcs-cosmos";
import {
  createCosmosScene,
  readerArea,
  starVisibility,
  underReader,
} from "./tcs-cosmos-scene";
import {
  cosmosElements,
  cosmosNodeById,
  type CosmosProps,
  CosmosStage,
  updatePeek,
} from "./tcs-cosmos-stage";
import { getProgress } from "./tcs-progress";
import { getRiverYear } from "./tcs-river";

const { clamp, lerp, smoothstep } = THREE.MathUtils;
// Close enough to read a crowded planet cluster of the core circle.
// Backing out has no hard wall in practice: past `easeFrom` each step out
// counts for less and less, so the whole sky can shrink to a small cloud.
const minDistance = 22,
  easeFrom = 2400,
  maxDistance = 7000;
const maxPitch = 1.45;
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
  renderer: THREE.WebGLRenderer,
  composer: EffectComposer,
  camera: THREE.PerspectiveCamera,
  props: () => CosmosProps,
  fallback: () => void,
  signal: AbortSignal,
  core: CoreLayer,
) {
  const { labels, peek, scale, focus } = cosmosElements(section);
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
  const taken: { x0: number; x1: number; y0: number; y1: number }[] = [];
  // Buttons and cards over the sky (lens bar, tour card, focus card...): core names
  // keep clear of them, so no star name is printed through a button's label.
  let chromeAt = 0;
  let chromeList: typeof taken = [];
  function chromeBoxes() {
    const now = performance.now();
    if (now - chromeAt < 400) return chromeList;
    chromeAt = now;
    const origin = section.getBoundingClientRect();
    chromeList = [];
    const host = section.closest("#tcs-map") ?? section;
    for (const el of host.querySelectorAll<HTMLElement>(
      "[data-chrome], .tcs-core-path, .tcs-core-legend, .tcs-core-tours",
    )) {
      if (el.classList.contains("tcs-cosmos-reader")) continue;
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      if (getComputedStyle(el).opacity === "0") continue;
      chromeList.push({
        x0: box.left - origin.left - 6,
        x1: box.right - origin.left + 6,
        y0: box.top - origin.top - 6,
        y1: box.bottom - origin.top + 6,
      });
    }
    return chromeList;
  }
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
  let drift = 0,
    lastInput = performance.now();
  let shown: string | null | undefined;
  let before: Rig | null = null;
  let keep: Set<string> | null = null;
  // Stars the section being read talks about; the sky lights them while it is read.
  let reading = new Set<string>();
  // Velocity of the last drag, in px per frame, so orbit and pan coast after release.
  const coast = { x: 0, y: 0, pan: false };
  const parallax = new THREE.Vector2(),
    pointerParallax = new THREE.Vector2();
  const projected = new THREE.Vector3();
  // The reticle's readout: a line of small figures beside the centred star,
  // shown while the reticle locks on and gone a few seconds later.
  const readout = document.createElement("div");
  readout.className = "tcs-reticle-read";
  readout.setAttribute("aria-hidden", "true");
  section.append(readout);
  signal.addEventListener("abort", () => readout.remove());
  const labelRoot = section.querySelector<HTMLElement>(".tcs-cosmos-labels")!;
  let labelsShown = 1;
  let readId: string | null = null,
    readSince = 0;
  function readoutText(id: string, en: boolean) {
    const body = coreBodyById.get(coreIdOf.get(id) ?? id);
    if (!body) return "";
    const parts: string[] = [];
    if (body.year) parts.push(String(body.year));
    parts.push(en ? `${body.deps.length} before` : `前置 ${body.deps.length}`);
    parts.push(en ? `${body.dependents} after` : `后继 ${body.dependents}`);
    parts.push(
      body.open
        ? en
          ? "open"
          : "未解决"
        : coreKindName[body.kind][en ? "en" : "zh"],
    );
    return parts.join("  ·  ");
  }
  function placeReadout(now: number) {
    const target = props().selected ? null : focused;
    if (target !== readId) {
      readId = target;
      readSince = now;
      readout.textContent = target
        ? readoutText(target, props().locale === "en")
        : "";
    }
    const at = readId && readout.textContent ? sky.positions.get(readId) : null;
    let shown = 0;
    if (at) {
      projected.copy(at).project(camera);
      if (
        Math.abs(projected.x) <= 1 &&
        Math.abs(projected.y) <= 1 &&
        projected.z < 1
      ) {
        const x = ((projected.x + 1) * width) / 2,
          y = ((1 - projected.y) * height) / 2;
        readout.style.transform = `translate(${Math.round(x + 46)}px, ${Math.round(y - 52)}px)`;
        const age = (now - readSince) / 1000;
        shown = smoothstep(age, 0.7, 1.2) * (1 - smoothstep(age, 4, 5.5));
      }
    }
    readout.style.opacity = String(shown);
  }
  const resize = () => {
    const box = section.getBoundingClientRect();
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    composer.setSize(width, height);
    sky.setSize(width, height);
    homeDistance = clamp(
      // Wide enough for the core circle, whose fields reach past the hand-placed sky.
      Math.max(620 / halfFov, 960 / (halfFov * camera.aspect)),
      minDistance,
      maxDistance,
    );
    if (!touched) rig.distance = goal.distance = homeDistance;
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
    alpha *= sky.ignition(id);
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
    button.style.transform = `translate(${x}px,${y + (planet ? 8 : 0)}px) scale(${size}) translate(-50%,${field ? "-50%" : "0"})`;
    if (alpha > 0.25) {
      // Reserve the name's box so core-circle labels do not land on it.
      const w = (button.textContent?.length ?? 4) * (field ? 16 : 13) * size;
      const top = field ? y - 10 : y + (planet ? 8 : 0);
      taken.push({ x0: x - w / 2, x1: x + w / 2, y0: top, y1: top + 22 });
    }
    button.style.opacity = String(alpha);
    // While reading, labels under the article panel must not take clicks or focus.
    if (shift > 0.5 && underReader(x, y, width, height))
      alpha = Math.min(alpha, 0.2);
    const interactive = alpha > 0.3;
    button.style.pointerEvents = interactive ? "auto" : "none";
    button.tabIndex = interactive ? 0 : -1;
    if (id === hover && !planet)
      updatePeek(peek, interactive ? id : null, [x, y], props().locale);
  }

  function warp(fov: number) {
    if (Math.abs(camera.fov - fov) < 0.01) return;
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }

  function draw(now: number) {
    frame = 0;
    syncReading();
    if (flight) {
      const u = Math.min(1, (now - flight.start) / flight.duration);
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
      // Long flights widen the lens mid-way, like a short jump to warp.
      const travel = clamp(from.target.distanceTo(to.target) / 1200, 0, 1);
      warp(42 + 9 * travel * Math.sin(Math.PI * u) ** 2);
      if (u === 1) flight = null;
    } else {
      warp(42);
      if (!drag && Math.hypot(coast.x, coast.y) > 0.05) {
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
    parallax.lerp(pointerParallax, 0.04);
    // Left alone on the overview, the sky slowly sways, like drifting in orbit.
    const idle =
      !shown && !flight && !drag && hover === null && now - lastInput > 8000;
    drift = lerp(drift, idle ? 1 : 0, idle ? 0.006 : 0.08);
    const t = now / 1000;
    aim(
      camera,
      rig,
      rig.yaw + parallax.x + drift * 0.16 * Math.sin(t * 0.07),
      clamp(
        rig.pitch + parallax.y + drift * 0.05 * Math.sin(t * 0.05 + 1),
        -maxPitch,
        maxPitch,
      ),
    );
    if (shift > 0.001) {
      // Centre the sky in what the reading panel leaves uncovered.
      const area = readerArea(width, height);
      camera.setViewOffset(
        width,
        height,
        area.sheet ? 0 : (shift * area.w) / 2,
        area.sheet ? (shift * area.h) / 2 : 0,
        width,
        height,
      );
    }
    else camera.clearViewOffset();
    sky.dome.position.copy(camera.position);
    // Thin the haze as you back away, so the far-off whole stays visible.
    const fog = (sky.dome.parent as THREE.Scene | null)?.fog;
    if (fog instanceof THREE.FogExp2)
      fog.density = 0.00028 * clamp(easeFrom / rig.distance, 0.3, 1);
    const { lens } = props();
    const peers = new Set(sameTheme(focused ?? props().selected));
    const lit = hover ?? focused;
    for (const [id, element] of labels) {
      if (element.dataset.sameTheme !== String(peers.has(id)))
        element.dataset.sameTheme = String(peers.has(id));
      // The lit name draws itself out (tcs-cosmos.css), tinted by what it is.
      const hot = id === lit && element.dataset.kind !== "field";
      if ((element.dataset.hot === "true") !== hot)
        element.dataset.hot = String(hot);
    }
    sky.animate(
      now / 1000,
      rig.distance,
      lens,
      hover,
      focused,
      hover ? null : (hoverLink ?? focusLink),
      keep,
      {
        selected: props().selected,
        progress: getProgress(),
        camera,
        year: getRiverYear(),
        sizeOf: core.sizeOf,
        reading,
      },
    );
    try {
      composer.render();
    } catch {
      fallback();
      return;
    }
    placeReadout(now);
    // From far out the sky is one small cloud: names would only pile up, so they go.
    const named = 1 - smoothstep(rig.distance, 3000, 4200);
    if (named !== labelsShown) {
      labelsShown = named;
      labelRoot.style.opacity = named < 1 ? String(named) : "";
      labelRoot.style.pointerEvents = named < 0.3 ? "none" : "";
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
        peers.has(star.id) || reading.has(star.id)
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
    core.update({
      time: now / 1000,
      distance: rig.distance,
      lens,
      hover,
      focus: focused,
      selected: props().selected ?? null,
      year: getRiverYear(),
      camera,
      width,
      height,
      shift,
      locale: props().locale,
      reading,
      taken: [...taken, ...chromeBoxes()],
    });
    taken.length = 0;
    if (hover && core.has(hover)) {
      const at = core.screen(sky.positions.get(hover)!, {
        camera,
        width,
        height,
      });
      updatePeek(
        peek,
        at ? hover : null,
        at ? [at.x, at.y] : null,
        props().locale,
      );
    }
    scale.style.setProperty(
      "--p",
      `${(1 - (rig.distance - minDistance) / (maxDistance - minDistance)) * 100}%`,
    );
    // The first frame has placed every label: only now may the sky show them.
    if (!section.dataset.ready) section.dataset.ready = "true";
    frame = requestAnimationFrame(draw);
  }

  function setHover(id: string | null) {
    hover = id;
    if (!id || labels.get(id)?.dataset.kind === "planet")
      peek.dataset.on = "false";
  }
  function launch(to: Rig, duration = 1100, reading = false, toShift = shift) {
    setHover(null);
    // Yaw is unbounded now: turn the short way round to the destination.
    const turn = to.yaw - rig.yaw;
    to = { ...to, yaw: rig.yaw + Math.atan2(Math.sin(turn), Math.cos(turn)) };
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
    // The reader opens out of the star that was chosen (tcs-cosmos.css).
    // On a cold load the camera is not placed yet; the page then opens from its left edge.
    const reader = section.querySelector<HTMLElement>(".tcs-cosmos-reader");
    const at = id && entering && !first ? sky.positions.get(id) : undefined;
    if (at) projected.copy(at).project(camera);
    if (
      reader &&
      at &&
      Math.abs(projected.x) <= 1 &&
      Math.abs(projected.y) <= 1
    ) {
      const x = ((projected.x + 1) * width) / 2,
        y = ((1 - projected.y) * height) / 2;
      const area = readerArea(width, height);
      reader.style.setProperty("--from-x", `${x - area.x}px`);
      reader.style.setProperty("--from-y", `${y - area.y}px`);
    } else if (reader && entering) {
      reader.style.removeProperty("--from-x");
      reader.style.removeProperty("--from-y");
    }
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
    keep = new Set([id, ...core.related(id)]);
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
        yaw: goal.yaw + side * 0.18,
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
    roamed(false);
    focused = null;
    focusLink = null;
    touched = false;
    card(null);
    launch({ ...makeRig(), distance: homeDistance });
  }
  const name = (id: string) => cosmosNodeById.get(id)?.title[props().locale];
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
    const node = cosmosNodeById.get(id);
    if (!position || !node) return;
    focused = id;
    focusLink = null;
    // Stars come in close enough for their satellites to unfold; fields stay wider.
    const planet = sky.planets.find((p) => p.id === id);
    glide(
      position,
      planet
        ? planet.exercise
          ? 380
          : 540
        : sky.starById.has(id)
          ? 600
          : core.has(id)
            ? core.closeness(id)
            : 900,
    );
    card(node.title[props().locale], node.question[props().locale], id);
  }
  function dive(id: string) {
    const position = sky.positions.get(id);
    if (!position) return;
    const star = sky.starById.get(id);
    glide(position, star ? star.size * 14 : core.has(id) ? 45 : 60);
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
    const kind = clrsConnections.find(
      (item) =>
        (item.a === a && item.b === b) || (item.a === b && item.b === a),
    )?.type;
    const relation =
      cosmosRelations[`${a}|${b}`] ?? cosmosRelations[`${b}|${a}`];
    card(
      kind === "prerequisite"
        ? `${en ? "Prerequisite" : "先修"} · ${name(a)} → ${name(b)}`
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
  const ends = [new THREE.Vector3(), new THREE.Vector3()];
  function pickLink(p: Point) {
    let best: Link | null = null,
      radius = 9;
    for (const link of sky.links) {
      if (link.line.material.opacity < 0.05) continue;
      let previous: Point | null = null;
      for (let i = 0; i <= 16; i++) {
        const q = link.curve.getPoint(i / 16, ends[i % 2]).project(camera);
        const point =
          q.z > 1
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
    const body = core.pick(p, { camera, width, height });
    if (body && body.distance < radius) return body.id;
    return nearest;
  }

  // Anchor the dolly on the plane through the goal target. Consecutive pinch
  // samples accumulate against the goal even while the visible camera damps.
  const right = new THREE.Vector3(),
    up = new THREE.Vector3();
  function zoomAt(factor: number, p: Point) {
    touched = true;
    flight = null;
    // Far out, each step outward goes a shorter way: the sky slows you down.
    if (factor > 1 && goal.distance > easeFrom)
      factor =
        1 +
        (factor - 1) *
          clamp(1 - (goal.distance - easeFrom) / (maxDistance - easeFrom), 0.08, 1);
    const want = goal.distance * factor;
    const distance = clamp(want, minDistance, maxDistance);
    const span = (goal.distance - distance) * halfFov;
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    goal.target
      .addScaledVector(right, ((2 * p.x) / width - 1) * camera.aspect * span)
      .addScaledVector(up, (1 - (2 * p.y) / height) * span);
    goal.distance = distance;
    // Zoom and flight are one motion: past the closest orbit the camera keeps
    // going, carrying its pivot along the ray under the pointer.
    if (want < minDistance) {
      ray.setFromCamera(
        ndc.set((2 * p.x) / width - 1, 1 - (2 * p.y) / height),
        camera,
      );
      goal.target.addScaledVector(
        ray.ray.direction,
        (minDistance - want) * 2.2,
      );
    }
    bound();
  }
  function orbit(dx: number, dy: number) {
    // Turn freely around; tilt stops just short of straight up or down,
    // where the horizon would flip over.
    goal.yaw -= dx * 0.0042;
    goal.pitch = clamp(goal.pitch + dy * 0.0036, -maxPitch, maxPitch);
  }
  function pan(dx: number, dy: number) {
    const k = (rig.distance * halfFov * 2) / height;
    goal.target
      .addScaledVector(
        right.setFromMatrixColumn(camera.matrixWorld, 0),
        -dx * k,
      )
      .addScaledVector(up.setFromMatrixColumn(camera.matrixWorld, 1), dy * k);
    bound();
  }
  // Keep the look-at point near the map, so a long swipe cannot drift into the void.
  function bound() {
    const t = goal.target;
    t.x = clamp(t.x, homeTarget.x - 1100, homeTarget.x + 1100);
    t.y = clamp(t.y, homeTarget.y - 760, homeTarget.y + 760);
    t.z = clamp(t.z, homeTarget.z - 700, homeTarget.z + 700);
    roamed(true);
  }
  // Show the "back to the whole map" button once the reader has wandered off.
  let wandered = false;
  function roamed(on: boolean) {
    if (on === wandered) return;
    wandered = on;
    section.dataset.roamed = on ? "true" : "false";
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
  let pinchSpan = 0,
    safariScale = 0;
  // Midpoint of a two-finger touch: moving it slides the sky, as a trackpad swipe does.
  let pinchMid: Point | null = null;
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
      const node = id ? cosmosNodeById.get(id) : undefined;
      if (node) props().onSelect(node);
      return;
    }
    if (id) {
      // A second click on the same star flies right up to it.
      if (sameTap(id, p)) {
        clearTap();
        dive(id);
        return;
      }
      clearTap();
      centre(id);
      pending = {
        id,
        point: p,
        timer: window.setTimeout(() => (pending = null), 450),
      };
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
    try {
      section.setPointerCapture(e.pointerId);
    } catch {
      // The pointer already ended (a very quick tap): nothing to capture.
    }
    if (e.pointerType === "touch") {
      touches.set(e.pointerId, p);
      if (touches.size >= 2) {
        const [a, b] = touches.values();
        pinchSpan = Math.hypot(a.x - b.x, a.y - b.y);
        pinchMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        drag = null;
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
        const [a, b] = touches.values();
        const span = Math.hypot(a.x - b.x, a.y - b.y);
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        if (span && pinchSpan) zoomAt(pinchSpan / span, mid);
        if (pinchMid) {
          touched = true;
          flight = null;
          pan(mid.x - pinchMid.x, mid.y - pinchMid.y);
        }
        pinchSpan = span;
        pinchMid = mid;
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
    touches.delete(e.pointerId);
    if (touches.size < 2) {
      pinchSpan = 0;
      pinchMid = null;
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
        props().onSelect(cosmosNodeById.get(act.dataset.id)!);
    },
    options,
  );
  section.addEventListener(
    "click",
    (e) => {
      if ((e.target as Element).closest("[data-act=home]")) home();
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
      if (chrome(e.target)) return;
      // Inside the sky every wheel belongs to the sky: a two-finger swipe pans
      // it instead of scrolling the page down to the papers.
      e.preventDefault();
      if (safariScale || touches.size >= 2) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1;
      // Trackpads send small deltas; scale them up so a pinch or a two-finger
      // swipe moves the sky about as far as the fingers travel, not a fraction.
      if (e.ctrlKey)
        zoomAt(Math.exp(clamp(e.deltaY * unit * 0.024, -0.4, 0.4)), local(e));
      else {
        touched = true;
        flight = null;
        // Small deltas come from a trackpad; a mouse wheel's notches stay as they were.
        const gain =
          Math.abs(e.deltaX * unit) + Math.abs(e.deltaY * unit) < 60 ? 1.8 : 1;
        pan(
          -clamp(e.deltaX * unit * gain, -160, 160),
          -clamp(e.deltaY * unit * gain, -160, 160),
        );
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
            (safariScale / e.scale) ** 1.8,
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
    readingStarsEvent,
    (e) => {
      reading = new Set((e as CustomEvent<string[]>).detail);
    },
    options,
  );
  // The search box asks the sky to fly to a star without opening its article.
  window.addEventListener(
    "tcs-sky-centre",
    (e) => {
      const id = (e as CustomEvent<string>).detail;
      if (props().selected) props().onClose?.();
      centre(id);
    },
    options,
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.defaultPrevented || !inView || document.hidden) return;
      // Typing in a note or a field is not steering the sky.
      const field = e.target as HTMLElement | null;
      if (field?.closest?.("input, textarea, select, [contenteditable]"))
        return;
      if (e.key === "Escape") {
        clearTap();
        if (props().selected) props().onClose?.();
        else home();
        return;
      }
      if (!section.contains(e.target as Node)) return;
      const center = { x: width / 2, y: height / 2 };
      if (e.key === "+" || e.key === "=") zoomAt(1 / 1.2, center);
      else if (e.key === "-") zoomAt(1.2, center);
      else if (e.target === section && e.key.startsWith("Arrow")) {
        touched = true;
        flight = null;
        pan(
          e.key === "ArrowLeft" ? 60 : e.key === "ArrowRight" ? -60 : 0,
          e.key === "ArrowUp" ? 60 : e.key === "ArrowDown" ? -60 : 0,
        );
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
  // Opening shot: glide in from deep space, unless the page opened on a node.
  if (!props().selected && !location.hash.slice(1)) {
    const home = snapshot(rig);
    Object.assign(rig, {
      distance: homeDistance * 2.3,
      yaw: 0.42,
      pitch: -0.2,
    });
    launch(home, 3200, true);
  }
  for (const type of ["pointermove", "pointerdown", "wheel", "keydown"])
    section.addEventListener(type, () => (lastInput = performance.now()), {
      signal,
      passive: true,
    });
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
}

export default function TcsCosmos3D(props: CosmosProps) {
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLElement>(null);
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  }, [props]);

  useEffect(() => {
    const section = root.current;
    if (!section || failed) return;
    const canvas = document.createElement("canvas");
    canvas.className = "tcs-cosmos-canvas";
    canvas.setAttribute("aria-hidden", "true");
    const controller = new AbortController();
    const fallback = () => setFailed(true);
    const scene = new THREE.Scene();
    const textures = new Set<THREE.Texture>();
    let renderer: THREE.WebGLRenderer | undefined;
    let composer: EffectComposer | undefined;
    let core: CoreLayer | undefined;
    try {
      const context = canvas.getContext("webgl2", {
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      if (
        !context ||
        !(
          context.getExtension("EXT_color_buffer_float") ||
          context.getExtension("EXT_color_buffer_half_float")
        )
      ) {
        context?.getExtension("WEBGL_lose_context")?.loseContext();
        fallback();
        return;
      }
      section.prepend(canvas);
      renderer = new THREE.WebGLRenderer({
        canvas,
        context,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x06080b, 1);
      scene.fog = new THREE.FogExp2(0x06080b, 0.00028);
      const camera = new THREE.PerspectiveCamera(42, 1, 1, 16000);
      const sky = createCosmosScene(
        scene,
        renderer.getPixelRatio(),
        latest.current.lens,
        textures,
      );
      core = createCoreLayer(
        scene,
        renderer.getPixelRatio(),
        sky.positions,
        cosmosNodeById,
        section.querySelector<HTMLElement>(".tcs-cosmos-labels")!,
        textures,
      );
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(
        // Gentle bloom: enough to make stars glow, not enough to wash names out.
        new UnrealBloomPass(new THREE.Vector2(1, 1), 0.6, 0.5, 0.2),
      );
      composer.addPass(new OutputPass());
      canvas.addEventListener("webglcontextlost", fallback, {
        signal: controller.signal,
      });
      explore(
        section,
        sky,
        renderer,
        composer,
        camera,
        () => latest.current,
        fallback,
        controller.signal,
        core,
      );
    } catch {
      fallback();
    }
    return () => {
      controller.abort();
      core?.dispose();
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
  }, [failed]);

  return failed ? (
    <TcsCosmos {...props} />
  ) : (
    <CosmosStage {...props} root={root} mode="3d" />
  );
}
