"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";

export const info = {
  hint: "Tap to see the forecast",
  description: "A soft focus crossfade changes both the weather and the time.",
  accent: "#ff9556",
  category: "Transitions",
  ease: [0, 0, 0.58, 1] as [number, number, number, number],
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
export default function BlurTransition({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [night, toggle] = useState(false);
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
      aria-label="Toggle night forecast"
      aria-pressed={night}
      style={{
        ...button,
        width: 231,
        height: 173,
        borderRadius: 27,
        position: "relative",
        overflow: "hidden",
        color: "#fff",
        boxShadow: "0 14px 26px -14px #0004",
        textAlign: "left",
        background: "#18284b",
      }}
      onClick={() => toggle((v) => !v)}
    >
      {[false, true].map((dark, i) => (
        <motion.div
          key={i}
          aria-hidden={dark !== night}
          initial={false}
          animate={{
            opacity: dark === night ? 1 : 0,
            filter: night === dark ? "blur(0px)" : "blur(10px)",
            scale: night === dark ? 1 : 1.14,
          }}
          transition={{ duration: duration * 1.5, ease }}
          style={{
            position: "absolute",
            inset: 0,
            background: dark
              ? "linear-gradient(#131733,#496293 65%,#9fbfd1)"
              : "linear-gradient(#977188," + accent + " 64%,#ffd09e)",
          }}
        >
          <svg viewBox="0 0 231 173" width="100%">
            {dark &&
              Array.from({ length: 36 }, (_, i) => (
                <circle
                  key={i}
                  cx={(i * 127) % 229}
                  cy={(i * i * 7) % 82}
                  r={(i % 3) * 0.4 + 0.2}
                  fill="#ffffffce"
                />
              ))}
            <motion.circle
              initial={false}
              animate={{
                cy: dark ? (night ? 44 : 98) : night ? 135 : 87,
                cx: dark ? (night ? 174 : 152) : night ? 197 : 174,
              }}
              transition={{ duration: duration * 2, ease }}
              cx={174}
              r={dark ? 19 : 29}
              fill={dark ? "#ecf0fd" : "#fff0bc"}
              style={{ filter: "drop-shadow(0 0 14px #fff9)" }}
            />
            <path
              d="M0 123L55 113L94 80L124 105L138 97L176 126L231 91V173H0Z"
              fill={dark ? "#445c89" : "#ce7869"}
            />
            <path
              d="M0 138L32 101L45 107L70 92L119 132L176 105L197 110L231 90V173H0Z"
              fill={dark ? "#2f3c67" : "#9f5859"}
            />
            <path
              d="M0 114L46 121L128 157L195 126L231 122V173H0Z"
              fill={dark ? "#141e40" : "#613e54"}
            />
            <path
              d="M0 130L78 145L159 163L231 146V173H0Z"
              fill={dark ? "#0e1326" : "#432d41"}
            />
          </svg>
          <motion.div
            initial={false}
            animate={{
              opacity: dark === night ? 1 : 0,
              y: dark === night ? 0 : dark ? 12 : -12,
            }}
            transition={{
              duration: duration * 0.86,
              delay: dark === night ? duration * 0.42 : 0,
              ease,
            }}
            style={{
              position: "absolute",
              inset: 0,
              padding: 19,
              fontWeight: 530,
              fontSize: 13,
            }}
          >
            Yosemite{" "}
            <b
              style={{
                display: "block",
                fontSize: 39,
                letterSpacing: "-2px",
                fontWeight: 500,
              }}
            >
              {dark ? "12°" : "21°"}
            </b>
            <span
              style={{
                position: "absolute",
                bottom: 15,
                left: 19,
                fontSize: 11,
              }}
            >
              {dark ? "Clear night" : "Sunset"} ·{" "}
              {dark ? "10:00 pm" : "7:45 pm"}
            </span>
          </motion.div>
        </motion.div>
      ))}
    </button>
  );
}
