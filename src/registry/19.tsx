"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { LayoutGrid, Folder, Settings, ChevronDown, Check } from "lucide-react";

export const info = {
  hint: "Open a section",
  description:
    "A compact navigation pill opens into a sheet of destinations and contracts around the selected page.",
  accent: "#3f51ff",
  category: "Navigation",
  spring: [450, 34, 1],
};
export default function MorphingNavbar({
  demo = false,
  accent = "#3f51ff",
  speed = 1,
  active = true,
  stiffness = 450,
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

  const [current, set] = useState(0),
    [open, show] = useState(false);
  const labels = ["Overview", "Projects", "Settings"];
  const icons = [LayoutGrid, Folder, Settings];
  const Current = icons[current];
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [360, () => show(true)],
      [
        1670,
        () => {
          show(false);
          set(1);
        },
      ],
      [
        2800,
        () => {
          set(0);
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
    <motion.div
      initial={false}
      animate={{
        width: open ? 227 : 179,
        height: open ? 183 : 54,
        borderRadius: open ? 24 : 29,
      }}
      transition={spring}
      style={{ ...panel, overflow: "hidden", padding: 6 }}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
      }}
    >
      <button
        style={{
          ...action,
          ...row,
          width: "100%",
          gap: 10,
          padding: "0 12px",
          height: 42,
          fontWeight: 610,
        }}
        aria-expanded={open}
        onClick={() => show(!open)}
      >
        <Current size={18} color={accent} />
        {labels[current]}
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={spring}
          style={{ marginLeft: "auto", display: "flex" }}
        >
          <ChevronDown size={16} />
        </motion.span>
      </button>
      <AnimatePresence>
        {open &&
          labels.map((name, i) => {
            const Icon = icons[i];
            return (
              <motion.button
                key={i}
                initial={{ y: -10, opacity: 0 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.19 / speed,
                  delay: (i * 0.04) / speed,
                }}
                onClick={() => {
                  set(i);
                  show(false);
                }}
                style={{
                  ...action,
                  ...row,
                  width: "100%",
                  background: i === current ? "#f4f4f6" : "transparent",
                  gap: 10,
                  padding: "0 12px",
                  height: 41,
                  borderRadius: 14,
                }}
                whileHover={{ backgroundColor: "#f4f4f6" }}
              >
                <Icon size={17} />
                {name}
                {i === current && (
                  <Check
                    size={16}
                    color={accent}
                    style={{ marginLeft: "auto" }}
                  />
                )}
              </motion.button>
            );
          })}
      </AnimatePresence>
    </motion.div>
  );
}
