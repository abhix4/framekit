"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { Mail, Trash2, Undo2 } from "lucide-react";

export const info = {
  hint: "Swipe left to delete",
  description:
    "Slide partway to expose a delete action, or swipe through to remove the message.",
  accent: "#ff453a",
  category: "Gestures",
  spring: [420, 36, 1],
  threshold: 125,
};
export default function SwipeToDelete({
  demo = false,
  accent = "#ff453a",
  speed = 1,
  active = true,
  stiffness = 420,
  damping = 36,
  mass = 1,
  threshold = 125,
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

  const [x, set] = useState(0),
    [drag, pull] = useState(false);
  const start = useRef(0);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [250, () => set(-68)],
      [940, () => set(0)],
      [1450, () => set(-270)],
      [2450, () => set(0)],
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

  const deleted = x <= -260;
  return (
    <div
      style={{
        ...panel,
        position: "relative",
        width: 268,
        height: 76,
        overflow: "hidden",
        borderRadius: 18,
      }}
    >
      <motion.button
        style={{
          ...action,
          position: "absolute",
          inset: 0,
          justifyContent: deleted ? "center" : "end",
          paddingRight: deleted ? 0 : 24,
          background: deleted ? "white" : accent,
          color: deleted ? "#222" : "white",
          fontWeight: 600,
        }}
        aria-label={deleted ? "Undo" : "Delete"}
        onClick={() => set(deleted ? 0 : -270)}
      >
        {deleted ? (
          <span style={{ ...row, gap: 6 }}>
            <Undo2 size={16} />
            Undo delete
          </span>
        ) : (
          <motion.span
            animate={{
              scale: x < -threshold ? 1.25 : 1,
              rotate: x < -threshold ? -12 : 0,
            }}
          >
            <Trash2 size={20} />
          </motion.span>
        )}
      </motion.button>
      <motion.div
        onPointerDown={(e) => {
          pull(true);
          start.current =
            e.clientX -
            (x * e.currentTarget.getBoundingClientRect().width) / 268;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag)
            set(
              Math.max(
                -235,
                Math.min(
                  0,
                  ((e.clientX - start.current) * 268) /
                    e.currentTarget.getBoundingClientRect().width,
                ),
              ),
            );
        }}
        onPointerUp={() => {
          pull(false);
          set(x < -threshold ? -270 : x < -32 ? -68 : 0);
        }}
        onPointerCancel={() => {
          set(0);
          pull(false);
        }}
        animate={{ x }}
        transition={drag ? { duration: 0 } : spring}
        style={{
          ...row,
          padding: "0 14px",
          gap: 12,
          touchAction: "pan-y",
          position: "relative",
          height: "100%",
          cursor: "grab",
          background: "white",
          userSelect: "none",
          textAlign: "left",
        }}
      >
        <span
          style={{
            ...center,
            width: 40,
            height: 40,
            borderRadius: "50%",
            color: "white",
            background: "linear-gradient(140deg,#70adff,#2852ff)",
          }}
        >
          <Mail size={22} />
        </span>
        <div>
          <strong style={{ fontWeight: 640 }}>Design review</strong>
          <div style={{ fontSize: 12, color: "#7e8086", marginTop: 4 }}>
            The new files are ready.
          </div>
        </div>
        <span style={{ marginLeft: "auto", color: "#999", fontSize: 11 }}>
          3m
        </span>
      </motion.div>
    </div>
  );
}
