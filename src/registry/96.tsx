"use client";
import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";

export const info = {
  hint: "Move across the prints",
  description:
    "A trail of landscape prints follows your pointer, dealing a new print every 26 points of travel.",
  accent: "#ff6b30",
  category: "Effects",
};
type Props = {
  demo?: boolean;
  accent?: string;
  active?: boolean;
  speed?: number;
};
function Landscape({ index, accent }: { index: number; accent: string }) {
  const id = useId();
  const [sky, light, peak, land, sun] = [
    ["#1c2d55", "#ed86a2", "#5a527b", "#151a35", "#fff3d6"],
    ["#6685ab", "#f1ffff", "#377366", "#10312c", "#fcfffd"],
    ["#fc8740", "#ffdc90", "#c95422", "#441912", accent],
    ["#676590", "#ffd8b6", "#7c4f75", "#391b45", "#ffeccc"],
    ["#0358a2", "#a9e6ff", "#245da4", "#153772", "#fded98"],
  ][index % 5];
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 100 128"
      style={{ borderRadius: 5 }}
    >
      <defs>
        <linearGradient id={id} x2="0%" y2="100%">
          <stop stopColor={sky} />
          <stop offset=".7" stopColor={light} />
        </linearGradient>
        <filter id={id + "n"}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".6"
            numOctaves={3}
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <rect width="100" height="128" fill={"url(#" + id + ")"} />
      <circle
        cx={35 + (index % 3) * 13}
        cy={42}
        r={index % 5 === 2 ? 22 : 13}
        fill={sun}
      />
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          fill={i < 3 ? peak : land}
          opacity={i === 5 ? 1 : 0.3 + i * 0.12}
          d={
            "M0 128 " +
            Array.from(
              { length: 101 },
              (_, x) =>
                "L" +
                x +
                " " +
                (67 +
                  i * 7 +
                  9 * Math.sin(x * 0.056 + index + i * 2) +
                  4 * Math.cos(x * 0.1 + i) +
                  2 * Math.sin(x * 0.27 + i) +
                  Math.cos(x * 7) * 0.9),
            ).join(" ") +
            "V128Z"
          }
        />
      ))}
      <path
        d="M23 35q2 -1 4 1q1 -2 4 -2M33 29q2 0 3 1q1 -2 4 -2M18 27q1 0 2 1q1 -2 3 -2"
        stroke={land}
        fill="none"
        strokeWidth=".85"
      />
      <rect
        width="100"
        height="128"
        filter={"url(#" + id + "n)"}
        opacity=".26"
        style={{ mixBlendMode: "overlay" }}
      />
    </svg>
  );
}
type Print = { x: number; y: number; n: number; r: number };
const initial = [
  { x: 93, y: 126, n: 0, r: -18 },
  { x: 221, y: 117, n: 1, r: 14 },
  { x: 155, y: 115, n: 2, r: -4 },
];
export default function ImageTrail({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: Props = {}) {
  const [stack, set] = useState(initial);
  const last = useRef(initial[2]);
  function deal(x: number, y: number, force = false) {
    if (!force && Math.hypot(x - last.current.x, y - last.current.y) < 26)
      return;
    const n = last.current.n + 1;
    const fresh = { x, y, n, r: Math.sin(n * 44.8) * 17 };
    last.current = fresh;
    set((prev) => [...prev.slice(-3), fresh]);
  }
  useEffect(() => {
    if (!demo || !active) return;
    let k = 0;
    const id = setInterval(() => {
      k += 0.48;
      deal(160 + 85 * Math.sin(k), 120 + 32 * Math.sin(k * 2));
    }, 155 / speed);
    return () => clearInterval(id);
  }, [demo, active, speed]);
  return (
    <button
      type="button"
      aria-label="Deal landscape prints"
      style={{
        position: "relative",
        width: 300,
        height: 220,
        touchAction: "pan-y",
      }}
      onClick={(e) => {
        if (!e.detail) deal(90 + ((last.current.n * 71) % 140), 115, true);
      }}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        deal(
          ((e.clientX - r.left) * 300) / r.width,
          ((e.clientY - r.top) * 220) / r.height,
          true,
        );
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        deal(
          ((e.clientX - r.left) * 300) / r.width,
          ((e.clientY - r.top) * 220) / r.height,
        );
      }}
    >
      {stack.map(({ x, y, n, r }, i) => (
        <motion.span
          key={n}
          initial={
            n < 3
              ? false
              : {
                  opacity: 0,
                  scale: 0.65,
                  rotate: r - 16,
                  x: Math.max(66, Math.min(241, x)),
                  y: Math.max(84, Math.min(146, y)) + 14,
                }
          }
          animate={{
            opacity: i === 0 && stack.length === 4 ? 0 : 1,
            scale: i === 0 && stack.length === 4 ? 0.82 : 1,
            rotate: r,
            x: Math.max(66, Math.min(241, x)),
            y: Math.max(84, Math.min(146, y)),
          }}
          transition={{ duration: 0.34 / speed, ease: [0.22, 1.2, 0.34, 1] }}
          style={{
            position: "absolute",
            pointerEvents: "none",
            left: -55,
            top: -74,
            width: 110,
            height: 138,
            padding: 5,
            background: "white",
            borderRadius: 10,
            boxShadow: "0 6px 12px -6px #0c14234d,0 18px 28px -15px #0004",
          }}
        >
          <Landscape index={n} accent={accent} />
        </motion.span>
      ))}
    </button>
  );
}
