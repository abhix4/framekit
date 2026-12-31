"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";

export const info = {
  hint: "Choose a reaction",
  description:
    "Emoji float up from the selected reaction in a staggered burst.",
  accent: "#ffc744",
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
export default function ReactionBurst({
  demo = false,
  accent = "#ffc744",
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
      interval = window.setInterval(next, 1900 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const reactions = ["👏", "🔥", "😂", "🤯", "🫶"];
  const [chosen, choose] = useState(0);
  const selected = (chosen + step) % 5;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        background: "#fff",
        padding: "8px 10px",
        gap: 1,
        borderRadius: 58,
        boxShadow:
          "0 1px 2px #1216280f,0 5px 12px -3px #12162813,0 16px 30px -8px #17172a1c,inset 0 1px 0 #ffffffbd",
      }}
    >
      {reactions.map((emoji, i) => (
        <motion.button
          type="button"
          key={i}
          aria-label={"React with " + emoji}
          aria-pressed={i === selected}
          onClick={() => {
            choose(i - step - 1);
            next();
          }}
          animate={{
            backgroundColor: selected === i ? accent + "40" : accent + "00",
          }}
          whileHover={{ scale: 1.26, y: -7 }}
          whileTap={{ scale: 0.8 }}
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
            width: 45,
            height: 45,
            padding: 0,
            border: 0,
            borderRadius: "50%",
            position: "relative",
            cursor: "pointer",
            fontSize: 26,
          }}
        >
          {emoji}
          {i === selected &&
            step > 0 &&
            Array.from({ length: 5 }, (_, j) => (
              <motion.span
                aria-hidden
                key={step + "-" + j}
                initial={{ opacity: 0, y: -17, scale: 0.35 }}
                animate={{
                  x: (j - 2) * 18,
                  y: -94 + 14 * (j % 2),
                  scale: [0.5, 1, 0.67],
                  opacity: [0, 1, 1, 0],
                  rotate: (j - 2) * 22,
                }}
                transition={{
                  duration: 0.82 / speed,
                  delay: (j * 0.07) / speed,
                  ease: "easeOut",
                }}
                style={{
                  position: "absolute",
                  fontSize: 21 + (j % 2) * 7,
                  pointerEvents: "none",
                }}
              >
                {emoji}
              </motion.span>
            ))}
        </motion.button>
      ))}
    </div>
  );
}
