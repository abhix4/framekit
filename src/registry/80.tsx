"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Aperture, Nfc } from "lucide-react";

export const info = {
  hint: "Fan out the stack",
  description:
    "Four metallic cards tilt, separate and collapse back into a stack.",
  accent: "#c4ada0",
  category: "Transitions",
  ease: [0.27, 1, 0.4, 1.1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function StackTransition({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [spread, toggle] = useState(true);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      toggle((v) => !v);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  return (
    <button
      onClick={() => toggle((v) => !v)}
      type="button"
      aria-label="Fan out cards"
      aria-pressed={spread}
      style={{
        ...button,
        width: 258,
        height: 183,
        position: "relative",
        perspective: 850,
      }}
    >
      {["#77737d", "#a8b2b7", accent, "#34333b"].map((color, i) => (
        <motion.div
          key={i}
          initial={false}
          animate={{
            rotate: spread ? (i - 1.5) * 15 : 0,
            y: spread ? Math.abs(i - 1.5) * 6 : i * 3,
            x: spread ? (i - 1.5) * 25 : 0,
            rotateX: spread ? 14 : 0,
          }}
          transition={{
            duration: duration * 1.32,
            delay: duration * (spread ? 3 - i : i) * 0.095,
            ease,
          }}
          style={{
            position: "absolute",
            left: 49,
            top: 33,
            width: 160,
            height: 104,
            borderRadius: 15,
            transformOrigin: "50% 90%",
            padding: 14,
            color: "#fff",
            boxShadow: "inset 0 1px 1px #fff7,0 6px 16px -5px #0006",
            background:
              "linear-gradient(144deg,#ffffff57,#fff0 54%,#0004),linear-gradient(120deg," +
              color +
              ",color-mix(in srgb, #fff 15%," +
              color +
              ") 41%," +
              color +
              " 73%)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 11,
              fontWeight: 520,
            }}
          >
            <Aperture size={18} />
            Platinum
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 36,
              fontSize: 12,
              letterSpacing: 2,
              fontFamily: "monospace",
            }}
          >
            •• 034{i}
            <Nfc size={16} />
          </div>
        </motion.div>
      ))}
    </button>
  );
}
