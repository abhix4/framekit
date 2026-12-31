"use client";
import { useEffect, useRef, useState } from "react";
export const info = {
  hint: "Spin the globe",
  description:
    "Drag a constellation of geographic dots. Release to coast to a stop or use arrow keys to rotate.",
  accent: "#2968ff",
  category: "Effects",
};
type Props = {
  demo?: boolean;
  active?: boolean;
  speed?: number;
  accent?: string;
};
// Simplified silhouettes in longitude, latitude.
const regions = [
  [
    -168, 65, -142, 71, -120, 67, -84, 74, -63, 61, -56, 48, -78, 36, -86, 16,
    -78, 8, -94, 16, -110, 23, -125, 48, -150, 60,
  ],
  [
    -81, 9, -60, 11, -46, -2, -34, -7, -48, -24, -68, -55, -74, -44, -70, -18,
    -81, -6,
  ],
  [-74, 79, -32, 84, -19, 74, -44, 58, -55, 65],
  [
    -17, 35, 9, 37, 32, 31, 44, 11, 52, 12, 41, -8, 33, -30, 19, -35, 11, -15,
    9, 4, -7, 4, -17, 18,
  ],
  [
    -10, 36, -6, 47, 7, 53, 20, 70, 44, 69, 48, 59, 83, 73, 119, 72, 131, 68,
    170, 68, 179, 56, 140, 46, 119, 26, 104, 6, 95, 24, 78, 7, 68, 22, 48, 15,
    33, 38, 19, 41, 13, 45, 4, 39,
  ],
  [
    113, -21, 130, -12, 136, -16, 144, -10, 154, -27, 147, -39, 128, -32, 114,
    -35,
  ],
  [95, 4, 119, -2, 132, -4, 140, -8, 108, -8],
  [132, 32, 145, 45, 143, 36],
  [-10, 51, -4, 59, 2, 51],
  [48, -12, 50, -21, 44, -25],
  [166, -46, 177, -35, 174, -43],
];
function inside(x: number, y: number, p: number[]) {
  let yes = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    if (
      p[i + 1] > y !== p[j + 1] > y &&
      x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]
    )
      yes = !yes;
  }
  return yes;
}
const points = Array.from({ length: 4400 }, (_, i) => {
  const lat = Math.asin(1 - (2 * (i + 0.5)) / 4400),
    lon = ((i * 2.399963) % (2 * Math.PI)) - Math.PI;
  return {
    y: Math.sin(lat),
    dx: Math.sin(lon) * Math.cos(lat),
    dz: Math.cos(lon) * Math.cos(lat),
    land: regions.some((p) =>
      inside((lon * 180) / Math.PI, (lat * 180) / Math.PI, p),
    ),
  };
});
export default function InteractiveGlobe({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: Props = {}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    drag = useRef<number | null>(null),
    angle = useRef(-0.35),
    v = useRef(0);
  const [tick, bump] = useState(0);
  useEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    let frame = 0,
      last = performance.now();
    function step(t: number) {
      const dt = Math.min(40, t - last) * speed;
      last = t;
      if (drag.current === null) {
        angle.current += dt * (demo ? 0.001 : v.current);
        v.current *= Math.exp(-dt / 480);
      }
      ctx.clearRect(0, 0, 420, 420);
      // Project the unit sphere once per sample. Group dots by depth so
      // the painter only switches alpha and ink 16 times per frame.
      const sin = Math.sin(angle.current),
        cos = Math.cos(angle.current);
      const layers = Array.from({ length: 16 }, () => new Path2D());
      for (const { dx, y, dz, land } of points) {
        const z = dz * cos - dx * sin;
        if (z < 0) continue;
        const cx = 210 + (dx * cos + dz * sin) * 205,
          cy = 210 - y * 205;
        const dot = (land ? 3.5 : 1.5) * (0.5 + 0.5 * z);
        const layer = layers[(land ? 8 : 0) + Math.min(7, Math.floor(z * 8))];
        layer.moveTo(cx + dot, cy);
        layer.arc(cx, cy, dot, 0, Math.PI * 2);
      }
      for (let i = 0; i < layers.length; i++) {
        const depth = ((i % 8) + 0.5) / 8;
        ctx.fillStyle = i >= 8 ? accent : "#b4bdcf";
        ctx.globalAlpha = (i >= 8 ? 0.5 : 0.22) * (1 + depth);
        ctx.fill(layers[i]);
      }
      if (active && (demo || Math.abs(v.current) > 0.00002))
        frame = requestAnimationFrame(step);
    }
    step(last);
    return () => cancelAnimationFrame(frame);
  }, [active, demo, speed, tick, accent]);
  return (
    <canvas
      tabIndex={0}
      role="application"
      aria-label="Rotating globe. Use left and right arrows"
      ref={canvas}
      width={420}
      height={420}
      onKeyDown={(e) => {
        if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
          e.preventDefault();
          angle.current += e.key === "ArrowRight" ? 0.18 : -0.18;
          bump((t) => t + 1);
        }
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = e.clientX;
        v.current = 0;
      }}
      onPointerMove={(e) => {
        if (drag.current === null) return;
        const d =
          (e.clientX - drag.current) /
          e.currentTarget.getBoundingClientRect().width;
        angle.current += d * 3;
        v.current = Math.min(0.011, Math.max(-0.011, d * 0.12));
        drag.current = e.clientX;
        bump((t) => t + 1);
      }}
      onLostPointerCapture={() => {
        drag.current = null;
        bump((t) => t + 1);
      }}
      style={{
        background:
          "radial-gradient(circle at 36% 30%,white,#f4f7ff 48%,#d4dff7 74%,white)",
        width: 188,
        borderRadius: "100%",
        touchAction: "pan-y",
        cursor: "grab",
        boxShadow:
          "inset 0 0 6px white,0 24px 28px -14px #1f4eab45,0 0 1px #314b8133",
      }}
    />
  );
}
