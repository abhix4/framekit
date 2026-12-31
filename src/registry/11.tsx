"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { RefreshCw, ArrowUpRight } from "lucide-react";

export const info = {
  hint: "Drag the balance down",
  description:
    "Pull the balance past the indicator to refresh the account with a new simulated transaction.",
  accent: "#befd77",
  category: "Gestures",
  spring: [380, 30, 1],
  threshold: 40,
};
export default function PullToRefresh({
  demo = false,
  accent = "#befd77",
  speed = 1,
  active = true,
  stiffness = 380,
  damping = 30,
  mass = 1,
  threshold = 40,
}: {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
  threshold?: number;
} = {}) {
  const spring = {
    type: "spring",
    stiffness: stiffness * speed * speed,
    damping: damping * speed,
    mass,
  } as const;
  const panel = {
    background: "white",
    color: "#17181a",
    borderRadius: 23,
    boxShadow:
      "0 15px 26px -12px #14162226,0 4px 10px -6px #14162221,0 0 0 1px #10101909",
    fontSize: 13,
  };
  const center = { display: "grid", placeItems: "center" };
  const row = { display: "flex", alignItems: "center" };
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

  const [y, pull] = useState(0),
    [sync, load] = useState(false),
    [count, set] = useState(0);
  const start = useRef<number | null>(null);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [240, () => pull(27)],
      [690, () => pull(56)],
      [
        1060,
        () => {
          pull(41);
          load(true);
        },
      ],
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

  useEffect(() => {
    if (!sync || !active) return;
    const id = setTimeout(() => {
      load(false);
      set((v) => v + 1);
      pull(0);
    }, 870 / speed);
    return () => clearTimeout(id);
  }, [sync, speed, active]);
  const update = () => {
    pull(41);
    load(true);
  };
  return (
    <div
      style={{
        ...panel,
        position: "relative",
        width: 242,
        height: 140,
        overflow: "hidden",
        background:
          "repeating-radial-gradient(ellipse at 90% 50%,#ff6229 0,#ee511e 7px,#ff9e22 15px)",
      }}
    >
      <motion.span
        style={{
          ...center,
          position: "absolute",
          top: 8,
          left: 108,
          width: 25,
          height: 25,
          background: "white",
          borderRadius: 20,
        }}
        animate={{ rotate: sync ? 360 : y * 4 }}
        transition={
          sync
            ? { repeat: Infinity, duration: 0.72 / speed, ease: "linear" }
            : spring
        }
      >
        <RefreshCw size={14} />
      </motion.span>
      <motion.button
        onPointerDown={(e) => {
          if (sync) return;
          start.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (start.current !== null)
            pull(
              Math.max(
                0,
                65 *
                  Math.tanh(
                    ((e.clientY - start.current) * 242) /
                      e.currentTarget.getBoundingClientRect().width /
                      80,
                  ),
              ),
            );
        }}
        onPointerCancel={() => {
          start.current = null;
          pull(0);
        }}
        onPointerUp={() => {
          start.current = null;
          if (y >= threshold) update();
          else pull(0);
        }}
        onClick={(e) => {
          if (e.detail === 0) update();
        }}
        aria-label="Refresh balance"
        animate={{ y }}
        transition={spring}
        style={{
          ...action,
          display: "block",
          justifyItems: "stretch",
          position: "absolute",
          inset: 0,
          textAlign: "left",
          padding: 18,
          background: "#18191a",
          color: "#fff",
          borderRadius: 22,
          touchAction: "none",
          userSelect: "none",
          cursor: "grab",
        }}
      >
        <span
          style={{ ...row, justifyContent: "space-between", color: "#cccccd" }}
        >
          Total balance <ArrowUpRight size={16} />
        </span>
        <motion.span
          key={count}
          initial={{ opacity: 0.6, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            display: "block",
            fontSize: 31,
            letterSpacing: "-.055em",
            fontWeight: 550,
            margin: "4px 0 10px",
          }}
        >
          ${(4242.81 + count * 8.25).toFixed(2)}
        </motion.span>
        <span
          style={{
            fontWeight: 600,
            padding: "3px 8px",
            color: "#161719",
            background: accent,
            borderRadius: 20,
            fontSize: 11,
          }}
        >
          {sync
            ? "Refreshing…"
            : y >= threshold
              ? "Release to refresh"
              : count
                ? "Up to date"
                : "↑ 2.42%"}
        </span>
      </motion.button>
    </div>
  );
}
