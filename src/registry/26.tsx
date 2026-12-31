"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Folder, ChevronRight, House } from "lucide-react";

export const info = {
  hint: "Choose a folder",
  description:
    "Move through a folder path with breadcrumbs that expand and contract around the active level.",
  accent: "#e19027",
  category: "Navigation",
  spring: [380, 34, 1],
};
export default function AnimatedBreadcrumbs({
  demo = false,
  accent = "#e19027",
  speed = 1,
  active = true,
  stiffness = 380,
  damping = 34,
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

  const [[level, direction], navigate] = useState([2, 1]);
  const set = (next: number) =>
    navigate(([value]) => [next, next > value ? 1 : -1]);
  const files = ["Home", "Work", "Type", "Drafts"];
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [300, () => set(1)],
      [870, () => set(2)],
      [1320, () => set(3)],
      [2170, () => set(0)],
      [
        2800,
        () => {
          set(2);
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
      onKeyDown={(e) => {
        if (e.key === "Backspace" || e.key === "ArrowLeft") {
          e.preventDefault();
          set(Math.max(0, level - 1));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          set(Math.min(3, level + 1));
        }
      }}
      style={{ ...panel, padding: "11px 13px", width: 267, borderRadius: 18 }}
    >
      <nav
        aria-label="Folder path"
        style={{ ...row, height: 31, overflow: "hidden" }}
      >
        <button
          type="button"
          aria-current={level === 0 ? "page" : undefined}
          aria-label="Home"
          style={{ ...action, padding: 5 }}
          onClick={() => set(0)}
        >
          <House size={15} />
        </button>
        <AnimatePresence initial={false}>
          {files.slice(1, level + 1).map((s, i) => (
            <motion.button
              key={s}
              type="button"
              whileTap={{ scale: 0.91 }}
              aria-current={i + 1 === level ? "page" : undefined}
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={spring}
              onClick={() => set(i + 1)}
              style={{
                ...action,
                ...row,
                overflow: "hidden",
                color: i + 1 === level ? "#19191b" : "#76777c",
                fontSize: 12,
                fontWeight: 550,
              }}
            >
              <ChevronRight
                size={14}
                style={{ flexShrink: 0, margin: "0 4px" }}
              />
              {s}
            </motion.button>
          ))}
        </AnimatePresence>
      </nav>

      <motion.button
        type="button"
        whileTap={{ scale: 0.965 }}
        transition={spring}
        style={{
          ...action,
          ...row,
          width: "100%",
          height: 44,
          overflow: "hidden",
          position: "relative",
          background: "#f5f5f6",
          padding: 12,
          gap: 10,
          fontWeight: 530,
          borderRadius: 11,
          marginTop: 9,
        }}
        aria-label={level === 3 ? "Return to Home" : "Open " + files[level + 1]}
        onClick={() => set((level + 1) % 4)}
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.span
            key={level}
            custom={direction}
            variants={{
              enter: (d: number) => ({
                x: d * 56,
                opacity: 0,
                filter: "blur(3px)",
              }),
              leave: (d: number) => ({
                x: -d * 56,
                opacity: 0,
                filter: "blur(3px)",
              }),
            }}
            initial="enter"
            exit="leave"
            animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
            transition={{
              ...spring,
              filter: {
                type: "tween",
                ease: "easeOut",
                duration: 0.19 / speed,
              },
              opacity: { duration: 0.15 / speed },
            }}
            style={{ ...row, position: "absolute", left: 12, gap: 10 }}
          >
            {level === 3 ? (
              <House size={19} color={accent} />
            ) : (
              <Folder size={19} color={accent} fill={accent + "66"} />
            )}
            {files[(level + 1) % 4]}
          </motion.span>
        </AnimatePresence>
        <motion.span
          initial={false}
          animate={{ rotate: level === 3 ? 180 : 0 }}
          transition={spring}
          style={{ marginLeft: "auto", display: "grid" }}
        >
          <ChevronRight size={15} color="#97979f" />
        </motion.span>
      </motion.button>
    </div>
  );
}
