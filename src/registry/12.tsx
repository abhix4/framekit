"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Bookmark, Star } from "lucide-react";

export const info = {
  hint: "Hold the artwork",
  description:
    "Press and hold to fan out quick actions, then slide onto one to select it.",
  accent: "#ff6026",
  category: "Gestures",
  spring: [480, 27, 1],
};
export default function LongPressMenu({
  demo = false,
  accent = "#ff6026",
  speed = 1,
  active = true,
  stiffness = 480,
  damping = 27,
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
  const panel = {
    background: "white",
    color: "#17181a",
    borderRadius: 23,
    boxShadow:
      "0 15px 26px -12px #14162226,0 4px 10px -6px #14162221,0 0 0 1px #10101909",
    fontSize: 13,
  };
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

  const [open, show] = useState(false),
    [target, select] = useState(-1),
    [saved, set] = useState(-1);
  const timer = useRef<number | undefined>(undefined);
  const actions = ["Liked", "Saved", "Starred"];
  const done = (value: number) => {
    if (value >= 0) set(value);
    show(false);
    select(-1);
    clearTimeout(timer.current);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [460, () => show(true)],
      [820, () => select(0)],
      [1240, () => select(1)],
      [1570, () => select(2)],
      [
        2060,
        () => {
          show(false);
          set(2);
          select(-1);
        },
      ],
      [
        2800,
        () => {
          set(-1);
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

  return (
    <div
      style={{
        ...panel,
        position: "relative",
        width: 231,
        height: 159,
        overflow: "hidden",
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") done(-1);
      }}
    >
      <button
        aria-label="Artwork options"
        aria-expanded={open}
        style={{
          ...action,
          position: "absolute",
          inset: 0,
          touchAction: "none",
          userSelect: "none",
          background:
            "repeating-linear-gradient(90deg,#1206175a,#fffbca08 5px,#55000044 9px),radial-gradient(at 75% 0%,#ffbb36," +
            accent +
            " 34%,#791607 68%,#210916)",
        }}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          timer.current = window.setTimeout(() => show(true), 330 / speed);
        }}
        onPointerMove={(e) => {
          if (open && e.currentTarget.hasPointerCapture(e.pointerId)) {
            const r = e.currentTarget.getBoundingClientRect();
            select(
              Math.min(
                2,
                Math.max(0, Math.floor((3 * (e.clientX - r.left)) / r.width)),
              ),
            );
          }
        }}
        onPointerUp={() => {
          clearTimeout(timer.current);
          if (target >= 0) done(target);
        }}
        onPointerCancel={() => done(-1)}
        onClick={(e) => {
          if (e.detail === 0) show(!open);
        }}
      >
        <span
          style={{
            position: "absolute",
            left: 15,
            bottom: 14,
            fontWeight: 550,
            color: "white",
            fontSize: 12,
          }}
        >
          {actions[saved] ?? "Sunrise, 06.34"}
        </span>
      </button>
      <AnimatePresence>
        {open &&
          [Heart, Bookmark, Star].map((Icon, i) => (
            <motion.button
              key={i}
              onClick={() => done(i)}
              aria-label={actions[i]}
              initial={{ x: (1 - i) * 55, opacity: 0, y: 24, scale: 0.2 }}
              animate={{
                x: 0,
                opacity: 1,
                y: 0,
                scale: target === i ? 1.28 : 1,
              }}
              exit={{ opacity: 0, scale: 0.1 }}
              whileHover={{ scale: 1.16 }}
              transition={spring}
              style={{
                ...action,
                ...panel,
                position: "absolute",
                left: 40 + 55 * i,
                top: i === 1 ? 40 : 67,
                width: 41,
                height: 41,
              }}
            >
              <Icon size={18} fill={target === i ? "currentColor" : "none"} />
            </motion.button>
          ))}
      </AnimatePresence>
    </div>
  );
}
