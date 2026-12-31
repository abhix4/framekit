"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Check, Fingerprint } from "lucide-react";

export const info = {
  hint: "Press and hold to confirm",
  description:
    "A glowing fill follows the press. Release early to cancel, or hold through the checkmark.",
  accent: "#72edbc",
  category: "Controls",
  spring: [440, 32, 1],
};
export default function HoldToConfirm({
  demo = false,
  accent = "#72edbc",
  speed = 1,
  active = true,
  stiffness = 440,
  damping = 32,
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

  const [held, hold] = useState(false),
    [done, set] = useState(false);
  const begin = () => {
    if (done) set(false);
    else hold(true);
  };
  const cancel = () => hold(false);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [250, () => hold(true)],
      [
        2800,
        () => {
          set(false);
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

  useEffect(() => {
    if (!active || !held) return;
    const timer = setTimeout(() => {
      set(true);
      hold(false);
    }, 1220 / speed);
    return () => clearTimeout(timer);
  }, [active, held, speed]);
  return (
    <motion.button
      aria-label={done ? "Reset confirmation" : "Hold to confirm"}
      initial={false}
      animate={{ scale: held ? 0.975 : 1 }}
      transition={spring}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        begin();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      onLostPointerCapture={cancel}
      onKeyDown={(e) => {
        if ([" ", "Enter"].includes(e.key)) {
          e.preventDefault();
          if (!e.repeat) begin();
        }
      }}
      onKeyUp={cancel}
      onBlur={cancel}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        ...action,
        ...panel,
        width: 218,
        height: 55,
        borderRadius: 33,
        position: "relative",
        userSelect: "none",
        touchAction: "none",
        isolation: "isolate",
        background:
          "radial-gradient(ellipse at 50% 120%," +
          accent +
          "62,transparent 75%),#161917",
        overflow: "hidden",
      }}
    >
      <motion.span
        initial={false}
        animate={{ width: held || done ? "100%" : "0%" }}
        transition={{ ease: "linear", duration: (held ? 1.18 : 0.23) / speed }}
        style={{
          position: "absolute",
          left: 0,
          height: "100%",
          background: "#fff",
          boxShadow: held ? "0 0 24px 9px " + accent : "none",
          borderRadius: held ? 0 : 30,
        }}
      />
      <span
        aria-live="polite"
        style={{
          ...row,
          mixBlendMode: "difference",
          color: "white",
          gap: 8,
          fontWeight: 600,
          fontSize: 14,
          letterSpacing: "-.025em",
        }}
      >
        {done ? (
          <motion.span
            initial={{ scale: 0.3 }}
            animate={{ scale: 1 }}
            transition={spring}
          >
            <Check size={19} />
          </motion.span>
        ) : (
          !held && <Fingerprint size={20} />
        )}
        {done ? "Confirmed" : held ? "Keep holding…" : "Hold to confirm"}
      </span>
    </motion.button>
  );
}
