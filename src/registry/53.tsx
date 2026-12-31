"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";

export const info = {
  hint: "Tap to replay",
  description:
    "A tick draws across a soft green seal as two confirmation rings expand.",
  accent: "#0bb677",
  category: "Feedback",
  ease: [0.6, 0, 0.19, 1],
  spring: [420, 23, 1],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
  ease?: [number, number, number, number];
};
export default function SuccessCheckmark({
  demo = false,
  accent = "#0bb677",
  speed = 1,
  active = true,
  stiffness = 420,
  damping = 23,
  mass = 1,
  ease = [0.6, 0, 0.19, 1],
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 2400 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  return (
    <motion.button
      type="button"
      aria-label="Replay success"
      onClick={next}
      whileTap={{ scale: 0.9 }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        background: "transparent",
        width: 136,
        height: 136,
        border: "none",
        cursor: "pointer",
        padding: 0,
        color: accent,
      }}
    >
      {[0, 1].map((i) => (
        <motion.span
          key={step + "echo" + i}
          initial={{ opacity: 0.5, scale: 0.75 }}
          animate={{ scale: 1.42 + i * 0.18, opacity: 0 }}
          transition={{
            duration: 0.88 / speed,
            delay: (0.14 + i * 0.13) / speed,
            ease: "easeOut",
          }}
          style={{
            position: "absolute",
            width: 108,
            height: 108,
            borderRadius: 90,
            border: "1.5px solid currentColor",
          }}
        />
      ))}
      <motion.span
        key={step}
        initial={{ scale: 0.68, opacity: 0.45 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          type: "spring",
          stiffness: stiffness * speed ** 2,
          damping: damping * speed,
          mass,
        }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "absolute",
          width: 91,
          height: 91,
          borderRadius: 90,
          background: "linear-gradient(150deg,#ffffff33,#0001)," + accent,
          boxShadow:
            "inset 0 2px 3px #ffffff69,inset 0 -2px 5px #0002,0 12px 27px -10px " +
            accent +
            "77,0 0 0 10px " +
            accent +
            "16",
        }}
      >
        <svg aria-hidden width="66" height="66" viewBox="0 0 66 66">
          <motion.path
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.38 / speed, delay: 0.14 / speed, ease }}
            d="M15 34l12 12 25-27"
            fill="none"
            stroke="white"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.span>
    </motion.button>
  );
}
