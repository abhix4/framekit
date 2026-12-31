"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link2, Check } from "lucide-react";

export const info = {
  hint: "Tap the link button",
  description:
    "A compact confirmation drops in, bounces once and slides away on a timer.",
  accent: "#3cbd72",
  category: "Feedback",
  spring: [370, 18, 1],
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
export default function AnimatedToast({
  demo = false,
  accent = "#3cbd72",
  speed = 1,
  active = true,
  stiffness = 370,
  damping = 18,
  mass = 1,
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 2800 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const [hidden, setHidden] = useState(0);
  const show = step > hidden;
  useEffect(() => {
    if (!show || !active) return;
    const id = window.setTimeout(() => setHidden(step), 1800 / speed);
    return () => window.clearTimeout(id);
  }, [step, speed, active, show]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      next();
    } catch {
      setFailed(true);
      next();
    }
  }
  const [failed, setFailed] = useState(false);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: 120,
        position: "relative",
      }}
    >
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={() => {
          setFailed(false);
          void copy();
        }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "white",
          gap: 9,
          height: 47,
          padding: "0 23px",
          color: "#23232a",
          fontSize: 15,
          fontWeight: 570,
          border: "none",
          borderRadius: 25,
          cursor: "pointer",
          letterSpacing: -0.46,
          boxShadow:
            "0 1px 2px #1216280f,0 5px 12px -3px #12162813,0 16px 30px -8px #17172a1c,inset 0 1px 0 #ffffffbd",
        }}
      >
        <Link2 size={18} strokeWidth={2.4} /> Copy link
      </motion.button>
      <AnimatePresence>
        {show && (
          <motion.div
            key={step}
            role="status"
            initial={{ scale: 0.82, y: -46, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{
              y: -20,
              opacity: 0,
              transition: { duration: 0.14 / speed },
            }}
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
              top: -31,
              gap: 7,
              padding: "10px 16px 10px 10px",
              whiteSpace: "nowrap",
              fontWeight: 530,
              fontSize: 13,
              color: "white",
              background: "#19191b",
              borderRadius: 47,
              boxShadow: "0 10px 24px -7px #14142044",
              letterSpacing: -0.3,
            }}
          >
            {!failed && (
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: accent,
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                }}
              >
                <Check size={13} strokeWidth={3.1} />
              </span>
            )}
            {failed ? "Unable to copy" : "Link copied"}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
