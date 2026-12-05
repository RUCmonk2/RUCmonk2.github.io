import type * as THREE from "three";
import { Vector3 } from "three";

import type { createCosmosScene } from "./scene";

// Project the same world, curves and perspective camera when WebGL is unavailable.
export function projectedRenderer(
  canvas: HTMLCanvasElement,
  camera: THREE.PerspectiveCamera,
  sky: ReturnType<typeof createCosmosScene>,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas needs a drawing context");
  const pen = ctx;
  let w = 1,
    h = 1;
  const pos = new Vector3();
  type Screen = { x: number; y: number; visible: boolean };
  const first: Screen = { x: 0, y: 0, visible: false },
    second = { ...first };
  function project(p: THREE.Vector3, out = first) {
    pos.copy(p).project(camera);
    out.x = ((pos.x + 1) * w) / 2;
    out.y = ((1 - pos.y) * h) / 2;
    out.visible = pos.z >= -1 && pos.z <= 1;
    return out;
  }
  let seed = 213;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dust = Array.from(
    { length: 850 },
    () =>
      new Vector3(
        (random() - 0.5) * 4500,
        (random() - 0.5) * 2700,
        -1800 + random() * 2100,
      ),
  );
  return {
    setSize(width: number, height: number) {
      w = width;
      h = height;
      const ratio = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    },
    render() {
      pen.clearRect(0, 0, w, h);
      for (const figure of sky.skyFigures) {
        const texture = figure.material.map?.image;
        if (!(texture instanceof HTMLImageElement) || !texture.naturalWidth)
          continue;
        const q = project(figure.position);
        if (!q.visible) continue;
        const depth = -pos
          .copy(figure.position)
          .applyMatrix4(camera.matrixWorldInverse).z;
        const pixels = (h * camera.projectionMatrix.elements[5]) / (2 * depth);
        const width = figure.scale.x * pixels,
          height = figure.scale.y * pixels;
        pen.globalAlpha = figure.material.opacity;
        pen.drawImage(
          texture,
          q.x - width / 2,
          q.y - height / 2,
          width,
          height,
        );
      }
      pen.globalAlpha = 1;
      pen.fillStyle = "rgba(218,229,235,.42)";
      for (const p of dust) {
        const q = project(p);
        if (q.visible) pen.fillRect(q.x, q.y, 1, 1);
      }
      for (const f of sky.fields) {
        const q = project(f.position);
        if (!q.visible) continue;
        const r = Math.max(
          2,
          (f.r * camera.getFocalLength() * h) /
            (18 * camera.position.distanceTo(f.position)),
        );
        const wash = pen.createRadialGradient(q.x, q.y, 0, q.x, q.y, r);
        wash.addColorStop(0, `rgba(${f.color.join(",")},.12)`);
        wash.addColorStop(1, "transparent");
        pen.fillStyle = wash;
        pen.fillRect(q.x - r, q.y - r, r * 2, r * 2);
      }
      for (const link of sky.links) {
        if (link.line.material.opacity < 0.025) continue;
        pen.strokeStyle = "#" + link.line.material.color.getHexString();
        pen.globalAlpha = link.line.material.opacity;
        pen.lineWidth = link.line.material.linewidth;
        pen.setLineDash(link.association === "prerequisite" ? [5, 4] : []);
        pen.beginPath();
        let connected = false;
        for (const sample of link.samples) {
          const q = project(sample);
          if (q.visible) {
            if (connected) pen.lineTo(q.x, q.y);
            else pen.moveTo(q.x, q.y);
          }
          connected = q.visible;
        }
        pen.stroke();
      }
      pen.setLineDash([4, 5]);
      pen.lineWidth = 1;
      pen.strokeStyle = "#e8c27a";
      for (const moon of sky.planets) {
        if (moon.spread <= 0.12) continue;
        const a = project(sky.positions.get(moon.parent)!),
          b = project(moon.position, second);
        if (!a.visible || !b.visible) continue;
        pen.globalAlpha = moon.tether.material.opacity;
        pen.beginPath();
        pen.moveTo(a.x, a.y);
        pen.lineTo(b.x, b.y);
        pen.stroke();
      }
      pen.setLineDash([]);
      function point(
        p: THREE.Vector3,
        size: number,
        alpha: number,
        primary: boolean,
      ) {
        const q = project(p);
        if (!q.visible || alpha < 0.025) return;
        const radius = Math.max(
          1,
          Math.min(16, (size * h) / (1.4 * camera.position.distanceTo(p))),
        );
        pen.globalAlpha = Math.min(1, alpha);
        const tone = primary ? "238,203,144" : "197,226,232";
        const halo = pen.createRadialGradient(
          q.x,
          q.y,
          0,
          q.x,
          q.y,
          radius * 4.5,
        );
        halo.addColorStop(0, "rgba(" + tone + ",1)");
        halo.addColorStop(0.22, "rgba(" + tone + ",.72)");
        halo.addColorStop(1, "rgba(" + tone + ",0)");
        pen.fillStyle = halo;
        pen.fillRect(
          q.x - radius * 4.5,
          q.y - radius * 4.5,
          radius * 9,
          radius * 9,
        );
        pen.beginPath();
        pen.arc(q.x, q.y, radius * 0.53, 0, Math.PI * 2);
        pen.fillStyle = "#fff3d7";
        pen.fill();
      }
      for (const star of sky.stars)
        point(
          star.position,
          star.size,
          star.core.material.opacity,
          star.importance === 1,
        );
      for (const p of sky.planets) {
        if (p.spread > 0.12)
          point(p.position, 2.5, p.dot.material.opacity, false);
      }
      pen.globalAlpha = 1;
    },
  };
}
