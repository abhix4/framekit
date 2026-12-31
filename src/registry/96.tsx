"use client";
import { memo, useCallback, useId, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

export const info = {
  hint: "Move across the prints",
  description:
    "Deal a trail of prints. Speed and direction change their tilt, then the last three settle into a fan.",
  category: "Effects",
  accent: "#ff6b30",
  threshold: 39,
  spring: [275, 24, 1],
};
type Props = {
  demo?: boolean;
  active?: boolean;
  speed?: number;
  accent?: string;
  stiffness?: number;
  damping?: number;
  mass?: number;
  threshold?: number;
};
const palettes = [
  ["#111b45", "#ef97ad", "#574579", "#191935", "#fff7e2"],
  ["#5c92b4", "#f4fcf5", "#457775", "#0d332f", "#fffdea"],
  ["#ff772a", "#ffe098", "#b54819", "#4f150e", "#fff4cf"],
  ["#6556a8", "#ffdba4", "#71486a", "#2a1539", "#ffe5ba"],
  ["#065387", "#e2f9ff", "#21567b", "#122443", "#fff4dc"],
  ["#f27c81", "#ffdfc5", "#B45C62", "#4a1a35", "#fff4df"],
];

// Cache ridgelines once. Moving the prints never regenerates their artwork.
const ranges = palettes.map((_, scene) =>
  Array.from(
    { length: 5 },
    (_, i) =>
      "M0 128 " +
      Array.from({ length: 101 }, (_, x) => {
        const y =
          67 +
          i * 8 +
          10 * Math.sin(x * 0.057 + scene + i * 2) +
          6 * Math.cos(x * 0.124 + i) +
          2.1 * Math.sin(x * 0.31 + i) +
          Math.cos(x * 7);
        return "L" + x + " " + y.toFixed(1);
      }).join(" ") +
      "V128Z",
  ),
);
const Landscape = memo(function Landscape({
  index,
  accent,
}: {
  index: number;
  accent: string;
}) {
  const id = useId();
  const [sky, light, peak, land, sun] = palettes[index];
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 100 128"
      aria-hidden="true"
      style={{ borderRadius: 5 }}
    >
      <defs>
        <linearGradient id={id} x2="0%" y2="100%">
          <stop stopColor={index === 2 ? accent : sky} />
          <stop offset=".68" stopColor={light} />
          <stop offset="1" stopColor={peak} />
        </linearGradient>
      </defs>
      <rect width="100" height="128" fill={"url(#" + id + ")"} />
      {index === 0 &&
        Array.from({ length: 37 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 31) % 100}
            cy={(i * i * 47) % 53}
            r={0.24 + (i % 3) * 0.13}
            fill="white"
            opacity={0.55 + (i % 4) * 0.12}
          />
        ))}
      <circle
        cx={[34, 69, 62, 67, 30, 75][index]}
        cy={[36, 35, 47, 29, 33, 35][index]}
        r={[13, 16, 24, 12, 11, 15][index]}
        fill={sun}
      />
      {ranges[index].map((d, i) => (
        <path
          key={i}
          d={d}
          fill={i < 3 ? peak : land}
          opacity={[0.32, 0.54, 0.83, 0.58, 1][i]}
        />
      ))}
      {index === 1 || index === 4 ? (
        <>
          {Array.from({ length: 31 }, (_, i) => {
            const x = (i * 29) % 100;
            return (
              <path
                key={i}
                transform={
                  "translate(" +
                  x +
                  " " +
                  (108 + 7 * Math.sin(i)) +
                  ") scale(" +
                  (0.5 + (i % 9) * 0.11) +
                  ")"
                }
                fill={land}
                d="M0 -30L-4 -15H-2L-6 -5H-3L-7 2H7L3 -5H6L2 -15H4Z"
              />
            );
          })}
        </>
      ) : (
        <path
          d="M18 40q2 -1 4 1q1 -2 4 -2M31 36q2 0 3 1q1 -2 4 -2M16 32q1 0 2 1q1 -2 3 -2"
          stroke={land}
          fill="none"
          strokeWidth=".85"
        />
      )}
      {index === 3 && (
        <path fill={land} d="M24 40a9 9 0 1 1 15 7l-5 5h-4Zm6 14h4v3h-4Z" />
      )}
      {index === 2 && (
        <path
          fill={land}
          d="M0 119q24 -10 54 -11L61 84l5 -1 2 -9h5l4 9 9 7 6 3 8 3v32H0Z"
        />
      )}
      <path d="M0 0H100V10L0 76Z" fill="white" opacity=".045" />
    </svg>
  );
});
type Print = {
  x: number;
  y: number;
  r: number;
  n: number;
  dx: number;
  dy: number;
};
const fan = [
  [84, 118, -17],
  [217, 111, 14],
  [151, 108, -4],
];
const initial = fan.map(([x, y, r], n) => ({ x, y, r, n, dx: 0, dy: 0 }));
const limit = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
export default function ImageTrail({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
  threshold = 39,
  stiffness = 275,
  damping = 24,
  mass = 1,
}: Props = {}) {
  const reduced = useReducedMotion();
  const [stack, set] = useState(initial);
  const [resting, settle] = useState(true);
  const head = useRef(initial[2]);
  const timer = useRef(0);
  const sample = useCallback(
    (x: number, y: number, force = false) => {
      // Follow the finger in local design coordinates. Use a soft edge instead
      // of pinning several consecutive prints to the same boundary position.
      const last = head.current,
        dx = x - last.x,
        dy = y - last.y;
      const distance = Math.hypot(dx, dy);
      if (!force && distance < Math.max(14, threshold)) return;
      const n = last.n + 1;
      const fresh = {
        x,
        y,
        n,
        r: limit(dx * 0.19 + Math.sin(n * 3.81) * 9, -21, 21),
        dx: limit(dx, -42, 42),
        dy: limit(dy, -31, 31),
      };
      head.current = fresh;
      set((s) => [...s.slice(-4), fresh]);
      settle(false);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => settle(true), 690 / speed);
    },
    [speed, threshold],
  );
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!demo || !active) return;
    if (reduced) {
      const timer = setTimeout(() => sample(185, 104, true), 75);
      return () => clearTimeout(timer);
    }
    const start = performance.now();
    let frame = 0;
    function path(t: number) {
      const phase = ((t - start) * speed) % 3340;
      if (phase < 1730) {
        const u = phase / 1730;
        const a = (u + 0.05 * Math.sin(2 * Math.PI * u)) * 2 * Math.PI;
        sample(150 - 105 * Math.cos(a), 109 - 36 * Math.sin(a * 2 + 0.35));
      }
      frame = requestAnimationFrame(path);
    }
    frame = requestAnimationFrame(path);
    return () => cancelAnimationFrame(frame);
  }, [active, demo, reduced, sample, speed]);
  function place(e: React.PointerEvent<HTMLButtonElement>, force = false) {
    const r = e.currentTarget.getBoundingClientRect();
    sample(
      ((e.clientX - r.left) * 300) / r.width,
      ((e.clientY - r.top) * 220) / r.height,
      force,
    );
  }
  const physics = {
    type: "spring",
    stiffness: stiffness * speed ** 2,
    damping: damping * speed,
    mass,
  } as const;
  return (
    <button
      type="button"
      aria-label="Deal landscape prints"
      style={{
        position: "relative",
        width: 300,
        height: 220,
        touchAction: "pan-y",
        cursor: "crosshair",
        perspective: 680,
      }}
      onClick={(e) => {
        if (!e.detail) sample(70 + ((head.current.n * 71) % 156), 105, true);
      }}
      onPointerDown={(e) => {
        if (e.isPrimary && e.button === 0) place(e, true);
      }}
      onPointerMove={(e) => {
        if (e.isPrimary && !demo && (e.pointerType === "mouse" || e.buttons))
          place(e);
      }}
    >
      {stack.map(({ x, y, n, r, dx, dy }, i) => {
        const depth = stack.length - 1 - i;
        const target = fan[Math.max(0, 2 - depth)];
        const px = 150 + 100 * Math.tanh((x - 150) / 103),
          py = 110 + 42 * Math.tanh((y - 110) / 63);
        return (
          <motion.span
            key={n}
            initial={
              n < 3 || reduced
                ? false
                : {
                    opacity: 0,
                    scale: 0.69,
                    x: px - dx * 0.79,
                    y: py - dy * 0.65 + 11,
                    rotate: r - dx * 0.34,
                    rotateY: dx * 0.7,
                  }
            }
            animate={{
              x: resting ? target[0] : px,
              y: resting ? target[1] : py,
              rotate: resting ? target[2] : r,
              rotateY: 0,
              opacity: depth > (resting ? 2 : 3) ? 0 : 1,
              scale: resting ? 1 - depth * 0.03 : 1 - depth * 0.068,
            }}
            transition={
              reduced
                ? { duration: 0 }
                : {
                    ...physics,
                    opacity: { duration: (depth > 2 ? 0.18 : 0.09) / speed },
                  }
            }
            style={{
              position: "absolute",
              pointerEvents: "none",
              left: -55,
              top: -69,
              width: 110,
              height: 138,
              padding: 5,
              background: "white",
              borderRadius: 10,
              boxShadow:
                "0 2px 3px #1111,0 8px 17px -7px #0c14234d,0 20px 28px -15px #0004",
            }}
          >
            <Landscape index={n % 6} accent={accent} />
          </motion.span>
        );
      })}
    </button>
  );
}
