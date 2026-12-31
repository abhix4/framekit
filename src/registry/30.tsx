"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bookmark, LoaderCircle, Check } from "lucide-react";

export const info = {
  hint: "Tap to save",
  description:
    "The button contracts into a busy indicator before reopening around a success state.",
  accent: "#684bff",
  category: "Controls",
  spring: [453, 34, 1],
};
export default function MorphingButton({
  demo = false,
  accent = "#684bff",
  speed = 1,
  active = true,
  stiffness = 453,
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

  const [step, set] = useState(0);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [260, () => set(1)],
      [2260, () => set(0)],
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
    if (!active || step !== 1) return;
    const id = setTimeout(() => set(2), 1080 / speed);
    return () => clearTimeout(id);
  }, [step, active, speed]);
  return (
    <motion.button
      aria-label={["Save item", "Saving", "Remove bookmark"][step]}
      aria-busy={step === 1}
      aria-pressed={step === 2}
      onClick={() => set(step === 2 ? 0 : 1)}
      initial={false}
      whileTap={{ scale: 0.94 }}
      animate={{
        width: [142, 51, 126][step],
        backgroundColor: step === 2 ? "#17181a" : accent,
      }}
      transition={spring}
      style={{
        ...action,
        ...panel,
        position: "relative",
        height: 51,
        color: "white",
        borderRadius: 35,
        fontSize: 15,
        fontWeight: 580,
        overflow: "hidden",
        letterSpacing: "-.025em",
        whiteSpace: "nowrap",
      }}
    >
      <AnimatePresence mode="popLayout">
        <motion.span
          key={step}
          initial={{ scale: 0.8, y: 13, opacity: 0, filter: "blur(5px)" }}
          animate={{ scale: 1, y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: -12, scale: 0.8, opacity: 0, filter: "blur(4px)" }}
          transition={{ duration: 0.2 / speed }}
          style={{ ...row, gap: 8 }}
        >
          {step === 0 ? (
            <>
              <Bookmark size={18} />
              Save item
            </>
          ) : step === 1 ? (
            <motion.span
              animate={{ rotate: active ? 360 : 0 }}
              transition={{
                duration: 0.72 / speed,
                repeat: active ? Infinity : 0,
                ease: "linear",
              }}
              style={{ display: "flex" }}
            >
              <LoaderCircle size={21} />
            </motion.span>
          ) : (
            <>
              <Check size={19} />
              Saved
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
