"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Moon, Sun } from "lucide-react";

export const info = {
  hint: "Tap to reveal",
  description:
    "A circular mask expands from the theme button to reveal the next palette.",
  accent: "#ffb932",
  category: "Transitions",
  ease: [0.55, 0, 0.18, 1] as [number, number, number, number],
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
export default function CircularReveal({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [dark, setDark] = useState(false);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setDark((v) => !v);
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
      type="button"
      onClick={() => setDark((v) => !v)}
      aria-pressed={dark}
      aria-label="Dark mode"
      style={{
        ...button,
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 224,
        height: 169,
        position: "relative",
        overflow: "hidden",
        textAlign: "left",
      }}
    >
      {[false, true].map((night, i) => (
        <motion.div
          key={i}
          aria-hidden={dark !== night}
          initial={false}
          animate={{
            clipPath:
              !night || dark
                ? "circle(264px at 183px 130px)"
                : "circle(0px at 183px 130px)",
          }}
          transition={{ duration: duration * 1.35, ease }}
          style={{
            position: "absolute",
            inset: 0,
            background: night ? "#18181e" : "white",
            color: night ? "#fff" : "#19191e",
            padding: 20,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 530, opacity: 0.65 }}>
            Appearance
          </span>
          <strong
            style={{
              display: "block",
              fontSize: 24,
              letterSpacing: "-1px",
              marginTop: 3,
            }}
          >
            {night ? "Dark" : "Light"} mode
          </strong>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              position: "absolute",
              bottom: 29,
            }}
          >
            {[accent, "#eb6047", "#6f64ef", "#83cbef"].map((t, i) => (
              <div
                key={i}
                style={{
                  width: 19,
                  height: 19,
                  borderRadius: "50%",
                  background: t,
                }}
              />
            ))}
          </div>
          <div
            style={{
              display: "grid",
              placeItems: "center",
              position: "absolute",
              right: 18,
              bottom: 16,
              width: 45,
              height: 45,
              borderRadius: "50%",
              background: night ? "#393946" : accent,
              color: night ? "#fff" : "#443107",
            }}
          >
            {night ? <Moon size={22} /> : <Sun size={22} />}
          </div>
        </motion.div>
      ))}
    </button>
  );
}
