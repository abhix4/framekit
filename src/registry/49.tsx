"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";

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
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    const interval = window.setInterval(next, 1600 / speed);
    return () => window.clearInterval(interval);
  }, [active, demo, speed]);

  const [offset, setOffset] = useState<number | null>(null);
  const x = offset ?? [0, 1, -1][step % 3];
  const spring = {
    type: "spring" as const,
    stiffness: (offset === null ? 75 : 280) * speed ** 2,
    damping: 21 * speed,
  };
  return (
    <motion.button
      type="button"
      aria-label="Pan landscape"
      onClick={() => {
        next();
        setOffset(null);
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOffset(2 * ((e.clientX - r.left) / r.width) - 1);
      }}
      onPointerLeave={() => setOffset(null)}
      initial={false}
      animate={{ rotateY: x * 9, rotateZ: x * 2 }}
      transition={spring}
      style={{
        transformPerspective: 780,
        position: "relative",
        cursor: "pointer",
        width: 160,
        height: 193,
        borderRadius: 21,
        overflow: "hidden",
        boxShadow: "0 16px 28px -9px #2d24535c,0 3px 4px #17102c1a",
        border: 0,
        padding: 0,
        background: "linear-gradient(#505699,#ef8f8f 40%,#ffe0a1 58%,#fec194)",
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
          animate={{ x: -x * 6 }}
          transition={spring}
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
            animate={{ x: x * (i + 1) ** 1.8 * 2.15 }}
            transition={spring}
            d={path + "V213H-50Z"}
            fill={accent}
            opacity={0.3 + i * 0.23}
          />
        ))}
        <motion.g animate={{ x: 25 * x }} transition={spring} fill="#0f1c41">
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
          <path d="M-30 142H190V193H-30Z" />
        </motion.g>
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
  );
}
