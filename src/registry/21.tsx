"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  Image as Picture,
  Camera,
  Mic,
  Paperclip,
  Type,
} from "lucide-react";

export const info = {
  hint: "Tap the center to open",
  description:
    "Fan out shortcuts in an arc, then pull the selected tool into the center.",
  accent: "#675afa",
  category: "Navigation",
  spring: [440, 22, 1],
};
export default function RadialMenu({
  demo = false,
  accent = "#675afa",
  speed = 1,
  active = true,
  stiffness = 440,
  damping = 22,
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
  const center = { display: "grid", placeItems: "center" };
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

  const [open, expand] = useState(false),
    [current, set] = useState(-1);
  const icons = [Type, Paperclip, Camera, Mic, Picture];
  const labels = ["Text", "Attach", "Camera", "Voice", "Photo"];
  const Tool = icons[current] ?? Plus;
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [260, () => expand(true)],
      [
        1640,
        () => {
          expand(false);
          set(2);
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
      style={{ ...center, width: 273, height: 218, position: "relative" }}
      onKeyDown={(e) => {
        if (e.key === "Escape") expand(false);
      }}
    >
      <motion.button
        aria-label={labels[current] || "Add"}
        aria-expanded={open}
        onClick={() => expand(!open)}
        animate={{
          y: open ? 53 : 0,
          rotate: open ? 135 : 0,
          backgroundColor: open ? "#18191a" : accent,
        }}
        transition={spring}
        whileTap={{ scale: 0.9 }}
        style={{
          ...action,
          ...panel,
          width: 58,
          height: 58,
          borderRadius: 40,
          color: "white",
          position: "absolute",
          zIndex: 2,
        }}
      >
        {open ? <Plus size={27} /> : <Tool size={27} />}
      </motion.button>
      <AnimatePresence>
        {open &&
          icons.map((Icon, i) => {
            const angle = (i / 4) * Math.PI;
            return (
              <motion.button
                key={i}
                aria-label={labels[i]}
                onClick={() => {
                  set(i);
                  expand(false);
                }}
                initial={{ x: 0, y: 53, scale: 0 }}
                animate={{
                  x: -Math.cos(angle) * 91,
                  y: 53 - Math.sin(angle) * 91,
                  scale: 1,
                }}
                exit={{ x: 0, y: 40, scale: 0 }}
                transition={{ ...spring, delay: (i * 0.034) / speed }}
                whileHover={{ scale: 1.13 }}
                whileTap={{ scale: 0.9 }}
                style={{
                  ...action,
                  ...panel,
                  position: "absolute",
                  width: 46,
                  height: 46,
                }}
              >
                <Icon size={20} />
              </motion.button>
            );
          })}
      </AnimatePresence>
    </div>
  );
}
