"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { PartyPopper } from "lucide-react";

export const info = {
  hint: "Tap to celebrate",
  description:
    "Confetti arcs upward from a springy button and tumbles back down in two waves.",
  accent: "#694cff",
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
export default function ConfettiButton({
  demo = false,
  accent = "#694cff",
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
      interval = window.setInterval(next, 2200 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  return (
    <motion.button
      type="button"
      onClick={next}
      whileTap={{ scale: 0.91, y: 2 }}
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
        gap: 10,
        background: accent,
        color: "white",
        border: 0,
        borderRadius: 18,
        fontSize: 16,
        fontWeight: 610,
        letterSpacing: -0.45,
        height: 53,
        padding: "0 28px",
        position: "relative",
        cursor: "pointer",
        boxShadow:
          "inset 0 2px 2px #fff4,inset 0 -3px 5px #14093e22,0 3px 0 0 color-mix(in srgb," +
          accent +
          ",black 22%),0 8px 22px -6px " +
          accent +
          "80",
      }}
    >
      <motion.span
        key={step}
        initial={{ rotate: -25, scale: 0.74 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{
          type: "spring",
          stiffness: stiffness * speed ** 2,
          damping: damping * speed,
          mass,
        }}
        style={{ display: "flex" }}
      >
        <PartyPopper aria-hidden size={20} />
      </motion.span>
      Celebrate
      {step > 0 &&
        Array.from({ length: 46 }, (_, i) => {
          const direction = i % 2 ? -1 : 1;
          const height = 53 + ((i * 43) % 60);
          return (
            <motion.span
              key={step + "-" + i}
              initial={{ y: -15, x: direction * 40, opacity: 0 }}
              animate={{
                x: direction * (9 + ((i * 31) % 139)),
                y: [-15, -height, 100],
                rotateX: i * 97,
                rotate: i * 61,
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: (0.97 + (i % 5) * 0.06) / speed,
                delay: ((i % 6) * 0.035) / speed,
                ease: "easeOut",
                y: {
                  duration: (0.97 + (i % 5) * 0.06) / speed,
                  delay: ((i % 6) * 0.035) / speed,
                  ease: ["easeOut", "easeIn"],
                  times: [0, 0.35, 1],
                },
              }}
              style={{
                position: "absolute",
                width: i % 2 ? 6 : 8,
                height: i % 3 ? 9 : 6,
                borderRadius: i % 3 ? 1.5 : 8,
                background: [
                  accent,
                  "#ffcd24",
                  "#ff5638",
                  "#158cff",
                  "#ff74bc",
                  "#1cd590",
                  "#edfe41",
                ][i % 7],
                pointerEvents: "none",
              }}
            />
          );
        })}
    </motion.button>
  );
}
