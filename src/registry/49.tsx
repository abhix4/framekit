"use client";
import { useState, useEffect, useRef, type PointerEvent } from "react";
import {
  motion,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";

export const info = {
  hint: "Move over the scene or tap",
  description:
    "Layered ridgelines slide at different speeds beneath a setting sun.",
  accent: "#273474",
  category: "Cards",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};
export default function ParallaxCard({
  demo = false,
  accent = "#273474",
  speed = 1,
  active = true,
}: Props = {}) {
  const reduced = useReducedMotion();
  const [step, turn] = useState(0);
  const hovering = useRef(false);
  const oneShot = useRef(false);
  const phase = useRef(0);
  const spring = { stiffness: 470 * speed ** 2, damping: 35 * speed, mass: 1 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const point = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    hovering.current = true;
    x.set((2 * (e.clientX - r.left)) / r.width - 1);
    y.set((2 * (e.clientY - r.top)) / r.height - 1);
  };
  const clear = () => {
    hovering.current = false;
    x.set(0);
    y.set(0);
  };
  useEffect(() => {
    if (!active) return;
    if (reduced) {
      x.jump([0, 0.9, -0.9][step % 3]);
      y.jump([0, -0.6, 0.6][step % 3]);
      return;
    }
    if (demo) oneShot.current = false;
    if (!demo && !oneShot.current) return;
    let id = 0,
      prev = performance.now();
    if (!demo) phase.current = 0;
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(48, now - prev));
      prev = now;
      if (!hovering.current) {
        const t = (phase.current += (dt * speed) / (demo ? 820 : 250));
        if (!demo && t >= Math.PI * 2) {
          oneShot.current = false;
          x.set(0);
          y.set(0);
          return;
        }
        x.set(Math.sin(t));
        y.set(0.75 * Math.sin(2 * t));
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [x, y, active, demo, reduced, speed, step]);

  const yaw = useTransform(x, (p) => p * 12);
  const roll = useTransform(x, (p) => p * 2);
  const pitch = useTransform(y, (p) => p * -10);
  const sunX = useTransform(x, (p) => p * -9);
  const sunY = useTransform(y, (p) => p * -7);
  const ridge1 = useTransform(x, (p) => p * 3);
  const ridge2 = useTransform(x, (p) => p * 6);
  const ridge3 = useTransform(x, (p) => p * 14);
  const ridge4 = useTransform(x, (p) => p * 20);
  const forestX = useTransform(x, (p) => p * 26);
  const forestY = useTransform(y, (p) => p * 8);
  const birds = useTransform(x, (p) => p * -18);

  return (
    <div
      onPointerMove={point}
      onPointerLeave={clear}
      onPointerCancel={clear}
      onPointerDown={point}
      onPointerUp={(e) => {
        if (e.pointerType === "touch") clear();
      }}
      style={{ perspective: 760, touchAction: "pan-y" }}
    >
      <motion.button
        type="button"
        aria-label="Pan landscape"
        onClick={() => {
          hovering.current = false;
          oneShot.current = true;
          turn((k) => k + 1);
        }}
        whileTap={reduced ? undefined : { scale: 0.975 }}
        style={{
          rotateY: yaw,
          rotateZ: roll,
          rotateX: pitch,
          display: "block",
          position: "relative",
          cursor: "pointer",
          width: 160,
          height: 193,
          borderRadius: 21,
          overflow: "hidden",
          boxShadow: "0 16px 28px -9px #2d24535c,0 3px 4px #17102c1a",
          border: 0,
          padding: 0,
          background:
            "linear-gradient(#505699,#ef8f8f 40%,#ffe0a1 58%,#fec194)",
        }}
      >
        <svg width="160" height="193" viewBox="0 0 160 193" aria-hidden>
          {Array.from({ length: 26 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 47) % 160}
              cy={(i * i * 17) % 59}
              r=".8"
              fill="#fff9"
            />
          ))}
          <motion.circle
            style={{ x: sunX, y: sunY }}
            cx="103"
            cy="83"
            r="34"
            fill="#fff1c2"
          />
          {[
            "M-50 130L-4 65 19 82 40 48 95 99 125 75 154 86 205 51",
            "M-50 116L-4 99 16 103 49 86 80 111 143 82 169 99 205 65",
            "M-50 146L-4 108 43 135 91 111 117 124 148 93 205 85",
            "M-50 106Q66 141 119 134T205 110",
          ].map((path, i) => (
            <motion.path
              key={i}
              style={{ x: [ridge1, ridge2, ridge3, ridge4][i] }}
              d={path + "V213H-50Z"}
              fill={accent}
              opacity={0.3 + i * 0.23}
            />
          ))}
          <motion.g style={{ x: forestX, y: forestY }} fill="#0f1c41">
            {Array.from({ length: 37 }, (_, i) => (
              <path
                key={i}
                d="M0 0L-4 16H-2L-6 24H-2L-7 33H7L2 24H6L2 16H4Z"
                transform={
                  "translate(" +
                  (i * 6 - 26) +
                  " " +
                  (120 + Math.sin(i * 0.65) * 7 + Math.cos(i * 1.86) * 6) +
                  ")"
                }
              />
            ))}
            <path d="M-34 142H194V207H-34Z" />
          </motion.g>
          <motion.path
            style={{ x: birds, y: sunY }}
            stroke="#292341"
            strokeLinecap="round"
            strokeWidth={1.4}
            fill="none"
            d="M82 53q5 0 7 4 2-4 7-5m-29-9q3 0 5 2 1-4 5-4m23 23q3 0 5 2 1-4 5-4"
          />
        </svg>
        <span
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 16,
            fontSize: 16,
            fontWeight: 560,
            letterSpacing: 1.4,
            color: "#fff",
          }}
        >
          DOLOMITES
        </span>
      </motion.button>
    </div>
  );
}
