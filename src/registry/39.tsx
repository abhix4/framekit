"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";

export const info = {
  hint: "Tap to morph",
  description:
    "A sun folds into a star and a flower through matching radial points.",
  accent: "#f86923",
  category: "Loaders",
  ease: [0.48, 0, 0.17, 1],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};
export default function MorphingShapes({
  demo = false,
  accent = "#f86923",
  speed = 1,
  active = true,
  ease = [0.48, 0, 0.17, 1],
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 1040 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const shape = step % 4;
  const points = Array.from({ length: 96 }, (_, i) => {
    const a = (i * Math.PI) / 48;
    const radius = [
      57 + 10 * Math.cos(a * 12),
      47 + 23 * Math.cos(a * 4),
      64 - Math.abs(Math.sin(a * 6)) * 19,
      66 - Math.abs(Math.sin(a * 8)) * 6,
    ][shape];
    return [radius * Math.cos(a), radius * Math.sin(a)].join(",");
  }).join(" ");
  return (
    <button
      type="button"
      onClick={next}
      aria-label="Change shape"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: 0,
        background: "transparent",
        cursor: "pointer",
      }}
    >
      <svg width="160" height="160" viewBox="-80 -80 160 160" aria-hidden>
        <motion.polygon
          initial={false}
          animate={{
            points,
            rotate: step * 45,
            fill: [accent, "#7049fd", "#fd5b87", "#ffb626"][shape],
          }}
          transition={{ duration: 0.78 / speed, ease }}
        />
        <motion.g
          initial={false}
          animate={{ rotate: [-7, 14, -15, 8][shape] }}
          stroke="#1f1b1d"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M-10-10v8m20-8v8M-13 8q13 15 26 0" fill="none" />
        </motion.g>
      </svg>
    </button>
  );
}
