"use client";
import { useEffect, useRef } from "react";
export const info = {
  hint: "Spin the globe",
  description:
    "Drag in two axes. Raised routes turn with the sphere and disappear over the horizon. Flick to coast, or use the arrow keys.",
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

type Vertex = { dx: number; y: number; dz: number };
function station(lon: number, lat: number): Vertex {
  const a = (lon * Math.PI) / 180,
    b = (lat * Math.PI) / 180;
  return {
    dx: Math.sin(a) * Math.cos(b),
    y: Math.sin(b),
    dz: Math.cos(a) * Math.cos(b),
  };
}
const stations = [
  station(-74, 40.7),
  station(-0.12, 51.5),
  station(55.2, 25.2),
  station(103.8, 1.35),
  station(139.7, 35.6),
  station(-122, 37.75),
  station(-46.6, -23.5),
];
const paths = [
  [0, 1],
  [1, 2],
  [2, 3],
  [4, 5],
  [5, 0],
  [6, 1],
  [3, 4],
].map(([a, b]) => {
  const start = stations[a],
    end = stations[b];
  return Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const x = start.dx * (1 - t) + end.dx * t;
    const y = start.y * (1 - t) + end.y * t;
    const z = start.dz * (1 - t) + end.dz * t;
    const scale = (1 + Math.sin(Math.PI * t) * 0.137) / Math.hypot(x, y, z);
    return { dx: x * scale, y: y * scale, dz: z * scale };
  });
});
const limit = (v: number, bound: number) =>
  Math.max(-bound, Math.min(v, bound));
type Contact = {
  id: number;
  x: number;
  y: number;
  time: number;
  scale: number;
};

export default function InteractiveGlobe({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: Props = {}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const motion = useRef({
    yaw: -0.17,
    tilt: 0.35,
    vx: 0,
    vy: 0,
    contact: null as Contact | null,
    phase: 0,
  });
  const schedule = useRef(() => {});
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d");
    if (!ctx) return;
    const pen = ctx;
    const state = motion.current;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = 0;
    function draw() {
      const cos = Math.cos(state.yaw),
        sin = Math.sin(state.yaw);
      const c = Math.cos(state.tilt),
        s = Math.sin(state.tilt);
      // Orthographic Y rotation, followed by tilt in camera space.
      const project = ({ dx, y, dz }: Vertex) => {
        const z = dz * cos - dx * sin;
        return [
          240 + (dx * cos + dz * sin) * 204,
          240 - (y * c - z * s) * 204,
          z * c + y * s,
        ];
      };
      pen.clearRect(0, 0, 480, 480);
      const layers = Array.from({ length: 16 }, () => new Path2D());
      // Cull the rear hemisphere before computing screen coordinates. This
      // hot path avoids allocating a result array per dot, per display frame.
      for (const point of points) {
        const depth = point.dz * cos - point.dx * sin;
        const z = depth * c + point.y * s;
        if (z < 0) continue;
        const x = 240 + (point.dx * cos + point.dz * sin) * 204;
        const y = 240 - (point.y * c - depth * s) * 204;
        const dot = (point.land ? 3.65 : 1.4) * (0.49 + 0.51 * z);
        const layer =
          layers[(point.land ? 8 : 0) + Math.min(7, Math.floor(z * 8))];
        layer.moveTo(x + dot, y);
        layer.arc(x, y, dot, 0, Math.PI * 2);
      }
      layers.forEach((layer, i) => {
        const depth = ((i % 8) + 0.5) / 8;
        pen.fillStyle = i >= 8 ? accent : "#93a4bf";
        pen.globalAlpha = (i >= 8 ? 0.48 : 0.22) * (1 + depth);
        pen.fill(layer);
      });
      pen.strokeStyle = accent;
      pen.lineWidth = 1.9;
      for (const path of paths) {
        pen.beginPath();
        let visible = false;
        for (const vertex of path) {
          const [x, y, z] = project(vertex);
          // Portions behind the sphere can still be visible beyond its limb.
          const next = z >= 0 || Math.hypot(x - 240, y - 240) > 204;
          if (next && visible) pen.lineTo(x, y);
          else if (next) pen.moveTo(x, y);
          visible = next;
        }
        pen.globalAlpha = 0.72;
        pen.stroke();
      }
      for (const station of stations) {
        const [x, y, z] = project(station);
        if (z < 0) continue;
        pen.globalAlpha = Math.min(1, z * 10);
        pen.beginPath();
        pen.arc(x, y, 8, 0, 2 * Math.PI);
        pen.fillStyle = accent;
        pen.fill();
        pen.strokeStyle = "white";
        pen.lineWidth = 3.4;
        pen.stroke();
      }
      pen.globalAlpha = 1;
    }
    function step(t: number) {
      frame = 0;
      const dt = Math.max(0, Math.min(42, t - last)) * speed;
      last = t;
      if (!state.contact && !media.matches) {
        if (demo) {
          state.phase += dt;
          state.yaw +=
            dt * (0.00052 + 0.0027 * Math.exp(-(state.phase % 3200) / 490));
          state.tilt +=
            (0.23 + 0.23 * Math.sin(state.phase / 930) - state.tilt) *
            (1 - Math.exp(-dt / 230));
        } else {
          // Analytical exponential coast keeps travel independent of refresh rate.
          const decay = Math.exp(-dt / 470);
          state.yaw += 470 * state.vx * (1 - decay);
          state.tilt = limit(state.tilt + 470 * state.vy * (1 - decay), 1.28);
          state.vx *= decay;
          state.vy *= decay;
        }
      }
      draw();
      if (
        active &&
        !state.contact &&
        !media.matches &&
        (demo || Math.hypot(state.vx, state.vy) > 0.000015)
      )
        frame = requestAnimationFrame(step);
    }
    function wake() {
      if (frame || !active) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
    schedule.current = wake;
    if (!active || demo) state.vx = state.vy = 0;
    if (active) {
      draw();
      wake();
    }
    media.addEventListener("change", wake);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", wake);
    };
  }, [active, demo, accent, speed]);
  function drop(id: number, time: number, cancel = false) {
    const state = motion.current,
      p = state.contact;
    if (!p || p.id !== id) return;
    if (cancel || time - p.time > 95) state.vx = state.vy = 0;
    state.contact = null;
    schedule.current();
  }
  return (
    <div style={{ position: "relative", width: 220, height: 220 }}>
      <div
        style={{
          position: "absolute",
          inset: 16,
          borderRadius: "50%",
          background:
            "radial-gradient(circle at 35% 29%,#fff,#f7faff 40%,#dbe6fc 66%,#b8cbec 81%,white 92%)",
          boxShadow:
            "inset 1px 2px 7px white,inset -4px -3px 12px #a6bfd552,0 25px 25px -18px #1f4eab59,0 0 1px #819cbd88",
        }}
      />
      <canvas
        ref={canvas}
        width={480}
        height={480}
        role="application"
        aria-label="Rotating globe. Use the arrow keys to spin or tilt"
        tabIndex={0}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          cursor: "grab",
          touchAction: "none",
          borderRadius: "50%",
        }}
        onKeyDown={(e) => {
          if (
            ![
              "ArrowRight",
              "ArrowLeft",
              "ArrowDown",
              "ArrowUp",
              "Home",
            ].includes(e.key)
          )
            return;
          e.preventDefault();
          const st = motion.current;
          st.vx = st.vy = 0;
          if (e.key === "Home") {
            st.yaw = -0.17;
            st.tilt = 0.35;
          } else if (e.key === "ArrowLeft" || e.key === "ArrowRight")
            st.yaw += e.key === "ArrowRight" ? 0.18 : -0.18;
          else
            st.tilt = limit(
              st.tilt + (e.key === "ArrowDown" ? 0.16 : -0.16),
              1.28,
            );
          schedule.current();
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          const st = motion.current;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.style.cursor = "grabbing";
          st.contact = {
            x: e.clientX,
            y: e.clientY,
            id: e.pointerId,
            scale: 2.96 / e.currentTarget.getBoundingClientRect().width,
            time: e.timeStamp,
          };
          st.vx = st.vy = 0;
        }}
        onPointerMove={(e) => {
          const st = motion.current,
            p = st.contact;
          if (!p || p.id !== e.pointerId) return;
          const dx = (e.clientX - p.x) * p.scale,
            dy = (e.clientY - p.y) * p.scale;
          const dt = Math.max(4, e.timeStamp - p.time),
            mix = 1 - Math.exp(-dt / 34);
          st.yaw += dx;
          st.tilt = limit(st.tilt + dy, 1.28);
          st.vx += (limit(dx / dt, 0.012) - st.vx) * mix;
          st.vy += (limit(dy / dt, 0.004) - st.vy) * mix;
          p.x = e.clientX;
          p.y = e.clientY;
          p.time = e.timeStamp;
          schedule.current();
        }}
        onPointerUp={(e) => drop(e.pointerId, e.timeStamp)}
        onPointerCancel={(e) => drop(e.pointerId, e.timeStamp, true)}
        onLostPointerCapture={(e) => {
          e.currentTarget.style.cursor = "grab";
          drop(e.pointerId, e.timeStamp, true);
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 16,
          borderRadius: "50%",
          pointerEvents: "none",
          boxShadow: "inset 1px 1px 2px #fff,inset 1px -2px 5px #ffffff99",
          background:
            "radial-gradient(ellipse 38% 21% at 28% 13%,#ffffff9e,transparent 91%)",
        }}
      />
    </div>
  );
}
