"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Headphones, BatteryCharging, Smartphone, Watch } from "lucide-react";

export const info = {
  hint: "Tap to expand the island",
  description:
    "A pocket-sized battery indicator expands with an overshoot to reveal the connected devices.",
  accent: "#60e78f",
  category: "Navigation",
  spring: [440, 27, 1],
};
export default function DynamicIsland({
  demo = false,
  accent = "#60e78f",
  speed = 1,
  active = true,
  stiffness = 440,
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

  const start = useRef<{ y: number; id: number; scale: number } | null>(null);
  const [pull, track] = useState(0);
  const [open, show] = useState(false);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [270, () => show(true)],
      [2170, () => show(false)],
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
    <motion.button
      aria-label="Device battery levels"
      aria-expanded={open}
      onKeyDown={(e) => {
        if (
          e.key === "Escape" ||
          e.key === "ArrowUp" ||
          e.key === "ArrowDown"
        ) {
          e.preventDefault();
          show(e.key === "ArrowDown");
        }
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = {
          y: e.clientY,
          id: e.pointerId,
          scale:
            (open ? 260 : 151) / e.currentTarget.getBoundingClientRect().width,
        };
      }}
      onPointerMove={(e) => {
        const p = start.current;
        if (!p || p.id !== e.pointerId) return;
        track(55 * Math.tanh(((e.clientY - p.y) * p.scale) / 70));
      }}
      onPointerUp={(e) => {
        const p = start.current;
        if (!p || p.id !== e.pointerId) return;
        const dy = (e.clientY - p.y) * p.scale;
        if (Math.abs(dy) < 5) show(!open);
        else if (Math.abs(dy) > 28) show(dy > 0);
        start.current = null;
        track(0);
      }}
      onLostPointerCapture={(e) => {
        if (start.current?.id === e.pointerId) {
          start.current = null;
          track(0);
        }
      }}
      onClick={(e) => {
        if (!e.detail) show(!open);
      }}
      initial={false}
      whileTap={{ scale: 0.96 }}
      animate={{
        width:
          (open ? 260 : 151) +
          (open ? Math.min(pull, 0) : Math.max(pull, 0)) * 0.77,
        height:
          (open ? 126 : 43) +
          (open ? Math.min(pull, 0) : Math.max(pull, 0)) * 0.56,
        y: pull * 0.25,
        borderRadius: open ? 32 : 24,
      }}
      transition={pull ? { duration: 0.03 } : spring}
      style={{
        ...action,
        ...panel,
        position: "relative",
        touchAction: "none",
        overflow: "hidden",
        background: "#070709",
        color: "white",
      }}
    >
      <AnimatePresence mode="popLayout">
        {!open ? (
          <motion.span
            key="compact"
            style={{ ...row, gap: 11 }}
            initial={{ opacity: 0, filter: "blur(4px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.19 / speed }}
          >
            <Headphones size={19} />
            <span style={{ width: 17 }} />
            <span style={{ ...row, gap: 4, color: accent, fontWeight: 580 }}>
              86%
              <BatteryCharging size={20} />
            </span>
          </motion.span>
        ) : (
          <motion.span
            key="full"
            style={{ ...row, gap: 17, position: "absolute" }}
            initial={{ opacity: 0, filter: "blur(5px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(4px)" }}
            transition={{ duration: 0.17 / speed }}
          >
            {[Headphones, Smartphone, Watch].map((Icon, i) => (
              <motion.span
                key={i}
                style={{ ...center, gap: 8, fontSize: 12, fontWeight: 590 }}
                initial={{ scale: 0.8, y: 13 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ ...spring, delay: (i * 0.065) / speed }}
              >
                <span
                  style={{
                    ...center,
                    position: "relative",
                    width: 56,
                    height: 56,
                  }}
                >
                  <svg
                    style={{
                      position: "absolute",
                      transform: "rotate(-90deg)",
                    }}
                    width="56"
                    height="56"
                  >
                    <circle
                      cx="28"
                      cy="28"
                      r="25"
                      stroke="#343436"
                      strokeWidth="4"
                      fill="none"
                    />
                    <motion.circle
                      cx="28"
                      cy="28"
                      r="25"
                      stroke={accent}
                      strokeWidth="4"
                      strokeLinecap="round"
                      fill="none"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: [0.86, 0.71, 0.52][i] }}
                      transition={{
                        duration: 0.51 / speed,
                        delay: (i * 0.05) / speed,
                      }}
                    />
                  </svg>
                  <Icon size={23} />
                </span>
                {[86, 71, 52][i]}%
              </motion.span>
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
