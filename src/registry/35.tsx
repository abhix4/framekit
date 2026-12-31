"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Minus, Plus } from "lucide-react";

export const info = {
  hint: "Tap minus or plus",
  description:
    "Change a bounded quantity with a direction-aware reel and a tactile button press.",
  accent: "#252529",
  category: "Controls",
  spring: [520, 31, 1],
};
export default function Stepper({
  demo = false,
  accent = "#252529",
  speed = 1,
  active = true,
  stiffness = 520,
  damping = 31,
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

  const [value, set] = useState(3),
    [dir, turn] = useState(1);
  const change = (by: number) => {
    turn(by);
    set((n) => Math.min(99, Math.max(0, n + by)));
  };
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [270, () => set(4)],
      [540, () => set(5)],
      [920, () => set(6)],
      [
        1550,
        () => {
          turn(-1);
          set(5);
        },
      ],
      [1840, () => set(4)],
      [
        2800,
        () => {
          turn(1);
          set(3);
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
    <div style={{ ...row, ...panel, padding: 7, borderRadius: 35 }}>
      {[-1, 1].map((by, i) => (
        <div style={row} key={i}>
          {i === 1 && (
            <div
              aria-live="polite"
              style={{
                ...center,
                width: 65,
                height: 36,
                overflow: "hidden",
                position: "relative",
                fontSize: 22,
                fontWeight: 620,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <AnimatePresence custom={dir}>
                <motion.span
                  key={value}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({ y: d * 32, opacity: 0 }),
                    leave: (d: number) => ({ y: -d * 32, opacity: 0 }),
                  }}
                  initial="enter"
                  animate={{ y: 0, opacity: 1 }}
                  exit="leave"
                  transition={{
                    duration: 0.23 / speed,
                    ease: [0.2, 0.75, 0.26, 1],
                  }}
                  style={{ position: "absolute" }}
                >
                  {value}
                </motion.span>
              </AnimatePresence>
            </div>
          )}
          <motion.button
            disabled={i ? value >= 99 : value <= 0}
            aria-label={i ? "Increase" : "Decrease"}
            whileTap={{ scale: 0.82 }}
            whileHover={{ scale: 1.05 }}
            transition={spring}
            style={{
              ...action,
              width: 41,
              height: 41,
              background: i ? accent : "#f0f0f2",
              color: i ? "white" : "#17171a",
              borderRadius: "50%",
            }}
            onClick={() => change(by)}
          >
            {i ? <Plus size={20} /> : <Minus size={20} />}
          </motion.button>
        </div>
      ))}
    </div>
  );
}
