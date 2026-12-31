"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ArrowRight, CircleAlert, RotateCcw } from "lucide-react";

export const info = {
  hint: "Try a payment",
  description:
    "A failed payment shakes the button, shows an error, and resets for another attempt.",
  accent: "#f34444",
  category: "Feedback",
  spring: [340, 30, 1],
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
export default function ErrorShake({
  demo = false,
  accent = "#f34444",
  speed = 1,
  active = true,
  stiffness = 340,
  damping = 30,
  mass = 1,
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 2850 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const [dismissed, setDismissed] = useState(0);
  const error = step > dismissed;
  useEffect(() => {
    if (!active || !error) return;
    const id = window.setTimeout(() => setDismissed(step), 1600 / speed);
    return () => window.clearTimeout(id);
  }, [active, error, speed, step]);
  const Icon = error ? CircleAlert : step ? RotateCcw : ArrowRight;
  return (
    <motion.button
      type="button"
      onClick={next}
      initial={false}
      animate={{
        backgroundColor: error ? accent : "#181818",
        x: error ? [0, -8, 9, -6, 4, -3, 0] : 0,
      }}
      transition={{
        duration: 0.35 / speed,
        backgroundColor: { duration: 0.17 / speed },
      }}
      whileTap={{ scale: 0.94 }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 198,
        height: 54,
        fontSize: 15,
        letterSpacing: -0.44,
        fontWeight: 570,
        borderRadius: 17,
        padding: 0,
        color: "white",
        border: "none",
        cursor: "pointer",
        boxShadow:
          "inset 0 2px 2px #ffffff22, inset 0 -1px 2px #0002, 0 7px 13px -6px #1112",
      }}
    >
      <motion.span
        key={step + "-" + error}
        role="status"
        initial={step ? { opacity: 0, y: 5 } : false}
        animate={{ opacity: 1, y: 0 }}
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
          gap: 11,
        }}
      >
        {error ? "Card declined" : step ? "Try again" : "Pay $24.00"}{" "}
        <Icon aria-hidden size={18} />
      </motion.span>
    </motion.button>
  );
}
