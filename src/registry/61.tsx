"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";

export const info = {
  hint: "Tap the gem to reveal a new level",
  description:
    "Facets catch the light as a gemstone turns to reveal the next achievement.",
  accent: "#7c44ff",
  category: "Feedback",
  spring: [420, 23, 1],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
};
export default function AchievementUnlock({
  demo = false,
  accent = "#7c44ff",
  speed = 1,
  active = true,
  stiffness = 420,
  damping = 23,
  mass = 1,
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 2500 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const tier = step % 4;
  const gem = [accent, "#ed4c74", "#1698f7", "#13c395"][tier];
  return (
    <motion.button
      type="button"
      aria-label="Reveal achievement"
      onClick={next}
      whileTap={{ scale: 0.92 }}
      style={{
        display: "grid",
        justifyItems: "center",
        border: 0,
        padding: 12,
        gap: 11,
        cursor: "pointer",
        background: "transparent",
        perspective: 480,
      }}
    >
      <motion.svg
        aria-hidden
        key={step}
        initial={{ scale: 0.48, rotateY: -115, y: 16 }}
        animate={{ scale: 1, rotateY: 0, y: 0 }}
        transition={{
          type: "spring",
          stiffness: stiffness * speed ** 2,
          damping: damping * speed,
          mass,
        }}
        viewBox="0 0 136 116"
        width="140"
        height="116"
        style={{ filter: "drop-shadow(0 12px 15px " + gem + "50)" }}
      >
        <path d="M8 43 39 11H97L128 43 68 108Z" fill={gem} />
        <path
          d="M8 43 39 11 44 43ZM44 43 68 11 92 43ZM92 43 97 11 128 43Z"
          fill="#fff"
          opacity=".34"
        />
        <path
          d="M39 11 68 11 44 43ZM92 43 97 11 68 11Z"
          fill="#fff"
          opacity=".58"
        />
        <path
          d="M8 43H44L68 108ZM92 43H128L68 108Z"
          fill="#121142"
          opacity=".32"
        />
        <path
          d="M8 43 35 43 68 108ZM44 43H67L68 108Z"
          fill="#fff"
          opacity=".18"
        />
        <path
          d="M128 43 104 43 68 108ZM68 43H92L68 108Z"
          fill="#170431"
          opacity=".16"
        />
        <path
          d="M8 43H128M44 43 39 11M92 43 97 11"
          stroke="#fff6"
          strokeWidth="1"
        />
        {[
          [39, 25, 1.15],
          [109, 57, 0.57],
          [115, 14, 0.52],
        ].map(([x, y, size], i) => (
          <g
            key={i}
            transform={"translate(" + x + " " + y + ") scale(" + size + ")"}
          >
            <motion.path
              initial={{ scale: 0, rotate: -80 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                ...{
                  type: "spring",
                  stiffness: stiffness * speed ** 2,
                  damping: damping * speed,
                  mass,
                },
                delay: (0.2 + i * 0.11) / speed,
              }}
              fill="white"
              d="M0-16 Q2-1 13 0 Q2 1 0 16 Q-2 1 -13 0 Q-2-1 0-16"
            />
          </g>
        ))}
      </motion.svg>
      <motion.span
        key={"tier" + step}
        role="status"
        initial={{ opacity: 0, y: 9 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          ...{
            type: "spring",
            stiffness: stiffness * speed ** 2,
            damping: damping * speed,
            mass,
          },
          delay: 0.16 / speed,
        }}
        style={{
          fontSize: 17,
          fontWeight: 660,
          letterSpacing: -0.6,
          color: "#151520",
        }}
      >
        {["Amethyst", "Ruby", "Sapphire", "Emerald"][tier]} unlocked
      </motion.span>
    </motion.button>
  );
}
