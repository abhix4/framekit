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
  const held = useRef<{
    id: number;
    moved: boolean;
    x: number;
    y: number;
  } | null>(null);
  const locate = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    return x < 0 || x > 1 || y < -0.15 || y > 1.03
      ? -1
      : Math.min(2, Math.max(0, Math.round((x * 231 - 60.5) / 55)));
  };
  const timer = useRef<number | undefined>(undefined);
  const actions = ["Liked", "Saved", "Starred"];
  const done = (value: number) => {
    held.current = null;
    if (value >= 0) set(value);
    show(false);
    select(-1);
    clearTimeout(timer.current);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [290, () => show(true)],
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
      <motion.button
        initial={false}
        animate={{
          scale: open ? 1.065 : 1,
          filter: open ? "brightness(.76)" : "brightness(1)",
        }}
        transition={spring}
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
          if (!e.isPrimary || e.button !== 0) return;
          held.current = {
            id: e.pointerId,
            moved: false,
            x: e.clientX,
            y: e.clientY,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
          if (!open)
            timer.current = window.setTimeout(() => show(true), 330 / speed);
        }}
        onPointerMove={(e) => {
          const p = held.current;
          if (!p || p.id !== e.pointerId || !open) return;
          if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 4) p.moved = true;
          if (p.moved) select(locate(e));
        }}
        onPointerUp={(e) => {
          if (held.current?.id !== e.pointerId) return;
          clearTimeout(timer.current);
          if (held.current.moved) done(locate(e));
          held.current = null;
        }}
        onPointerCancel={() => done(-1)}
        onLostPointerCapture={(e) => {
          if (held.current?.id === e.pointerId) done(-1);
        }}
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
      </motion.button>
      <AnimatePresence>
        {open &&
          [Heart, Bookmark, Star].map((Icon, i) => (
            <motion.button
              key={i}
              onClick={() => done(i)}
              aria-label={actions[i]}
              initial={{
                x: (1 - i) * 55,
                opacity: 0,
                y: i === 1 ? 54 : 27,
                scale: 0.15,
                rotate: (1 - i) * 14,
              }}
              animate={{
                x: 0,
                opacity: 1,
                y: target === i ? -6 : 0,
                rotate: 0,
                scale: target === i ? 1.28 : 1,
              }}
              exit={{
                opacity: 0,
                scale: 0.18,
                y: i === 1 ? 54 : 27,
                x: (1 - i) * 55,
                transition: { duration: 0.16 / speed },
              }}
              whileHover={{ scale: 1.16 }}
              transition={{
                ...spring,
                opacity: {
                  duration: 0.135 / speed,
                  delay: (Math.abs(i - 1) * 0.022) / speed,
                },
              }}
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
