"use client";
import { useState, useEffect, useId } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";

export const info = {
  hint: "Tap to extend your streak",
  description:
    "A flame flares above a rolling day count and a week of progress.",
  accent: "#ff7021",
  category: "Feedback",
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
};
export default function StreakCelebration({
  demo = false,
  accent = "#ff7021",
  speed = 1,
  active = true,
  stiffness = 420,
  damping = 23,
  mass = 1,
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 1800 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const days = (step % 7) + 3;
  const grad = useId();
  return (
    <motion.button
      type="button"
      aria-label={days + " days in a row. Extend streak."}
      onClick={next}
      whileTap={{ scale: 0.95 }}
      style={{
        display: "grid",
        justifyItems: "center",
        fontWeight: 700,
        cursor: "pointer",
        background: "transparent",
        border: 0,
        color: "#18191b",
        padding: 8,
      }}
    >
      <motion.svg
        aria-hidden
        key={step}
        width="89"
        height="90"
        viewBox="0 0 92 100"
        initial={{ scaleX: 0.83, scaleY: 0.7, rotate: 7 }}
        animate={{ scaleX: 1, scaleY: 1, rotate: 0 }}
        transition={{
          type: "spring",
          stiffness: stiffness * speed ** 2,
          damping: damping * speed,
          mass,
        }}
        style={{
          transformOrigin: "center bottom",
          filter: "drop-shadow(0 5px 8px " + accent + "40)",
        }}
      >
        <defs>
          <linearGradient id={grad} x1="0" y1="0" x2=".6" y2="1">
            <stop stopColor="#ffc633" />
            <stop offset=".65" stopColor={accent} />
            <stop offset="1" stopColor="#f84909" />
          </linearGradient>
        </defs>
        <path
          d="M44 4C40 30 9 37 9 61a37 36 0 1 0 74 0c0-14-9-25-13-28-1 6-4 10-9 12C67 22 54 10 44 4"
          fill={"url(#" + grad + ")"}
        />
        <path
          d="M46 52C39 64 29 69 29 80a17 17 0 1 0 34 0c0-6-2-10-6-14-1 4-2 6-5 8 1-9-1-16-6-22"
          fill="#ffe35e"
        />
      </motion.svg>
      <span
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          height: 47,
          fontSize: 25,
          letterSpacing: -1.25,
          overflow: "hidden",
        }}
      >
        <motion.span
          key={step}
          initial={{ y: 28 }}
          animate={{ y: 0 }}
          transition={{
            type: "spring",
            stiffness: 340 * speed ** 2,
            damping: 30 * speed,
          }}
          style={{ color: accent }}
        >
          {days}
        </motion.span>{" "}
        day streak
      </span>
      <span
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 5,
          marginTop: 6,
        }}
      >
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => {
          const checked = i < ((days - 1) % 7) + 1;
          return (
            <motion.span
              key={i + "-" + checked}
              initial={{ scale: 0.77 }}
              animate={{ scale: 1 }}
              transition={{
                ...{
                  type: "spring",
                  stiffness: stiffness * speed ** 2,
                  damping: damping * speed,
                  mass,
                },
                delay: 0.18 / speed,
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 23,
                height: 23,
                borderRadius: 13,
                fontSize: 10.5,
                background: checked ? accent : "#e6e6e9",
                color: checked ? "white" : "#84848b",
              }}
            >
              {checked ? <Check size={14} strokeWidth={3.5} /> : d}
            </motion.span>
          );
        })}
      </span>
    </motion.button>
  );
}
