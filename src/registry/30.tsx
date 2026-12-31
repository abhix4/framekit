"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bookmark, LoaderCircle, Check } from "lucide-react";

export const info = {
  hint: "Tap to save",
  description:
    "The save action expands into a confirmation sheet and folds back around a progress indicator.",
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
  const open = step === 3;
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [190, () => set(3)],
      [1280, () => set(1)],
      [3010, () => set(0)],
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
    const id = setTimeout(() => set(2), 780 / speed);
    return () => clearTimeout(id);
  }, [step, active, speed]);

  return (
    <motion.div
      initial={false}
      animate={{
        width: open ? 247 : [142, 51, 126][step],
        height: open ? 158 : 51,
        borderRadius: open ? 23 : 26,
        backgroundColor: open ? "#ffffff" : step === 2 ? "#17181a" : accent,
      }}
      transition={spring}
      onKeyDown={(e) => {
        if (e.key === "Escape" && (open || step === 1)) set(0);
      }}
      style={{
        ...panel,
        position: "relative",
        overflow: "hidden",
        display: "grid",
        placeItems: "center",
        isolation: "isolate",
      }}
    >
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="details"
            initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 12, filter: "blur(4px)" }}
            transition={{
              duration: 0.17 / speed,
              delay: open ? 0.05 / speed : 0,
            }}
            style={{
              position: "absolute",
              top: 17,
              left: 16,
              width: 215,
              textAlign: "left",
            }}
          >
            <Bookmark color={accent} size={20} fill={accent + "26"} />
            <strong
              style={{
                display: "block",
                fontSize: 16,
                letterSpacing: -0.53,
                marginTop: 7,
              }}
            >
              Save to collection?
            </strong>
            <span
              style={{
                fontSize: 12,
                color: "#797984",
                display: "block",
                marginTop: 4,
              }}
            >
              Find this item in your saved list.
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              style={{
                ...action,
                position: "absolute",
                top: 88.5,
                left: 0,
                height: 37,
                width: 99,
                borderRadius: 24,
                background: "#f1f1f3",
                fontWeight: 580,
              }}
              onClick={() => set(0)}
            >
              Cancel
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        aria-label={
          ["Save item", "Saving", "Remove bookmark", "Confirm save"][step]
        }
        aria-busy={step === 1}
        aria-pressed={step === 2}
        onClick={() => set([3, 0, 0, 1][step])}
        initial={false}
        whileTap={{ scale: 0.94 }}
        animate={{
          width: open ? 105 : [142, 51, 126][step],
          height: open ? 37 : 51,
          x: open ? 55 : 0,
          y: open ? 45 : 0,
          backgroundColor: step === 2 ? "#17181a" : accent,
        }}
        transition={spring}
        style={{
          ...action,
          position: "relative",
          fontWeight: 580,
          fontSize: open ? 13 : 15,
          color: "white",
          borderRadius: 35,
          overflow: "hidden",
          letterSpacing: "-.025em",
          whiteSpace: "nowrap",
        }}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={step}
            initial={{ scale: 0.83, y: 12, opacity: 0, filter: "blur(4px)" }}
            animate={{ scale: 1, y: 0, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: -12, scale: 0.84, opacity: 0, filter: "blur(4px)" }}
            transition={{ duration: 0.17 / speed }}
            style={{ ...row, position: "absolute", gap: 8 }}
          >
            {step === 0 ? (
              <>
                <Bookmark size={18} />
                Save item
              </>
            ) : step === 1 ? (
              <motion.span
                style={{ display: "flex" }}
                animate={{ rotate: active ? 360 : 0 }}
                transition={{
                  repeat: active ? Infinity : 0,
                  duration: 0.68 / speed,
                  ease: "linear",
                }}
              >
                <LoaderCircle size={21} />
              </motion.span>
            ) : step === 2 ? (
              <>
                <Check size={19} />
                Saved
              </>
            ) : (
              "Save"
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
}
