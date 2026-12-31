"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";

export const info = {
  hint: "Tap or drag the switch",
  description:
    "A soft thumb stretches under pressure, then snaps into the chosen state.",
  accent: "#2cd465",
  category: "Controls",
  spring: [440, 23, 1],
};
export default function LiquidToggle({
  demo = false,
  accent = "#2cd465",
  speed = 1,
  active = true,
  stiffness = 440,
  damping = 23,
  mass = 1,
}: {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
} = {}) {
  const spring = {
    type: "spring",
    stiffness: stiffness * speed * speed,
    damping: damping * speed,
    mass,
  } as const;
  const action = {
    display: "grid",
    placeItems: "center",
    border: "none",
    background: "transparent",
    color: "inherit",
    padding: 0,
    font: "inherit",
    cursor: "pointer",
    WebkitTapHighlightColor: "transparent",
  } as const;

  const [on, set] = useState(true),
    [drag, track] = useState<number | null>(null);
  const origin = useRef(0);
  const x = drag ?? (on ? 50 : 0);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [250, () => track(36)],
      [640, () => track(19)],
      [
        1120,
        () => {
          track(null);
          set(false);
        },
      ],
      [1800, () => set(true)],
    ] as [number, () => void][];
    const play = () =>
      sequence.map(([time, run]) => window.setTimeout(run, time / speed));
    let timers = play();
    const loop = window.setInterval(() => {
      timers = play();
    }, 3650 / speed);
    return () => {
      clearInterval(loop);
      timers.forEach(clearTimeout);
    };
  }, [active, demo, speed]);

  return (
    <motion.button
      role="switch"
      aria-checked={on}
      aria-label="Enable"
      initial={false}
      onPointerDown={(e) => {
        origin.current = e.clientX;
        track(on ? 50 : 0);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (drag !== null)
          track(
            Math.min(
              50,
              Math.max(
                0,
                (on ? 50 : 0) +
                  (112 * (e.clientX - origin.current)) /
                    e.currentTarget.getBoundingClientRect().width,
              ),
            ),
          );
      }}
      onPointerUp={(e) => {
        if (drag === null) return;
        set(Math.abs(e.clientX - origin.current) < 4 ? !on : x > 25);
        track(null);
      }}
      onPointerCancel={() => track(null)}
      onClick={(e) => {
        if (e.detail === 0) set(!on);
      }}
      animate={{ backgroundColor: x >= 25 ? accent : "#d9dbe2" }}
      transition={{ duration: 0.16 / speed }}
      style={{
        ...action,
        width: 112,
        height: 62,
        touchAction: "pan-y",
        borderRadius: 60,
        boxShadow: "inset 0 2px 6px #00000010,0 1px 1px white",
        position: "relative",
      }}
    >
      <motion.span
        initial={false}
        animate={{
          x: x + (drag !== null ? 5 - x * 0.2 : 0),
          scaleY: drag === null ? 1 : 1.05,
          scaleX: drag === null ? 1 : 1.24,
        }}
        transition={{
          ...spring,
          x: drag === null ? spring : { duration: 0.035 },
        }}
        style={{
          position: "absolute",
          left: 5,
          borderRadius: 50,
          width: 52,
          height: 52,
          background: "linear-gradient(#fff,#fdfdfd)",
          boxShadow: "0 1px 4px #0002,0 6px 12px #0002,inset 0 -1px 3px #0001",
        }}
      />
    </motion.button>
  );
}
