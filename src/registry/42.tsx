"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";

export const info = {
  hint: "Tap to regroup",
  description:
    "A field of particles flows between a spiral and concentric rings.",
  accent: "#4948e7",
  category: "Loaders",
  ease: [0.52, 0, 0.16, 1],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};
export default function ParticleLoader({
  demo = false,
  accent = "#4948e7",
  speed = 1,
  active = true,
  ease = [0.52, 0, 0.16, 1],
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 3000 / speed);
    }, 470 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const ring = step % 2 === 1;
  return (
    <button
      type="button"
      aria-pressed={ring}
      onClick={next}
      aria-label="Toggle particle pattern"
      style={{ background: "none", border: 0, cursor: "pointer" }}
    >
      <style>{`@keyframes fk42turn{to{transform:rotate(360deg)}}`}</style>
      <svg
        width="170"
        height="170"
        viewBox="-85 -85 170 170"
        style={{
          animation:
            "fk42turn " +
            10 / speed +
            "s linear infinite " +
            (active && demo ? "running" : "paused"),
        }}
        aria-hidden
      >
        {Array.from({ length: 108 }, (_, i) => {
          const a = ring ? (Math.PI * (i % 36)) / 18 : i * 2.39996;
          const r = ring ? 34 + 19 * Math.floor(i / 36) : Math.sqrt(i) * 7.3;
          return (
            <motion.circle
              key={i}
              initial={false}
              animate={{
                cx: r * Math.cos(a),
                cy: r * Math.sin(a),
                r: ring ? 1.8 + i / 90 : 1.3 + 2.45 * Math.sin(i * 0.026),
              }}
              transition={{
                duration: 0.89 / speed,
                delay: (i * 0.004) / speed,
                ease,
              }}
              fill={accent}
              opacity={0.45 + 0.5 * Math.sin(i * 0.025)}
            />
          );
        })}
      </svg>
    </button>
  );
}
