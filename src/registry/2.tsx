"use client";
import { useId, useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";

export const info = {
  hint: "Tap to replay",
  description:
    "Three rounded progress arcs unwind and refill with a shared beat.",
  accent: "#ff1762",
  category: "Data",
  ease: [0.304, 0.069, 0.043, 0.904] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
  progress?: [number, number, number];
};

const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function AnimatedActivityRings({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
  progress = [0.84, 0.68, 0.76],
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 1 / speed : 0;

  const [full, setFull] = useState(true);
  const id = useId();
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setFull(false);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 2150 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  useEffect(() => {
    if (full || !active) return;
    const id = window.setTimeout(
      () => setFull(true),
      reduced ? 280 : 430 / speed,
    );
    return () => window.clearTimeout(id);
  }, [full, active, speed, reduced]);
  // Source arcs are normalized to an outer diameter of 154 CSS pixels.
  const rings = [
    {
      r: 68.75,
      end: progress[0],
      color: accent,
      track: "#3f071a",
      mark: "M-6 0h12m-5-5 5 5-5 5",
    },
    {
      r: 50.25,
      end: progress[1],
      color: "#a5ff05",
      track: "#243900",
      mark: "M-7 0H6m-5-5 5 5-5 5M-5-5l5 5-5 5",
    },
    {
      r: 31.75,
      end: progress[2],
      color: "#04f4fb",
      track: "#00333c",
      mark: "M0 6V-6m-5 5 5-5 5 5",
    },
  ];
  return (
    <button
      type="button"
      aria-label="Replay activity rings"
      style={{
        ...button,
        width: 184,
        height: 184,
        borderRadius: 40,
        background: "#060607",
        boxShadow:
          "inset 0 1px 0 #ffffff29,0 16px 25px -9px #0003,0 2px 3px #0001",
      }}
      onClick={() => setFull((v) => !v)}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 184 184"
        style={{ display: "block" }}
      >
        {rings.map(({ r, end, color, track, mark }, i) => (
          <g key={r}>
            <defs>
              <linearGradient id={id + i} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor={color} />
                <stop
                  offset="1"
                  stopColor={
                    "color-mix(in srgb," +
                    color +
                    " 82%," +
                    ["#fa5000", "#00ff88", "#0080ca"][i] +
                    ")"
                  }
                />
              </linearGradient>
            </defs>
            <circle
              cx="92"
              cy="92"
              r={r}
              fill="none"
              strokeWidth="16.5"
              stroke={track}
            />
            <motion.circle
              cx="92"
              cy="92"
              r={r}
              fill="none"
              strokeLinecap="round"
              strokeWidth="16.5"
              stroke={"url(#" + id + i + ")"}
              style={{ rotate: -90, transformOrigin: "center" }}
              initial={false}
              animate={{
                pathLength: full
                  ? Math.max(0.00001, Math.min(1, end))
                  : 0.00001,
              }}
              transition={{
                duration: duration * (full ? 0.937 : 0.36),
                delay: full ? duration * 0.018 * i : 0,
                ease,
              }}
            />
            <path
              transform={"translate(92 " + (92 - r) + ")"}
              d={mark}
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              stroke="#040405"
              fill="none"
            />
          </g>
        ))}
      </svg>
    </button>
  );
}
