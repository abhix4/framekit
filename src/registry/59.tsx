"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart } from "lucide-react";

export const info = {
  hint: "Tap the heart",
  description:
    "A like pops into color with a ripple, a ring of sparks and an animated count.",
  accent: "#fa3454",
  category: "Feedback",
  ease: [0.23, 0.73, 0.22, 1],
  spring: [500, 17, 1],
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
export default function LikeInteraction({
  demo = false,
  accent = "#fa3454",
  speed = 1,
  active = true,
  stiffness = 500,
  damping = 17,
  mass = 1,
  ease = [0.23, 0.73, 0.22, 1],
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 1450 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const liked = step % 2 === 0;
  return (
    <motion.button
      type="button"
      onClick={next}
      aria-label="Like"
      aria-pressed={liked}
      whileTap={{ scale: 0.85 }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        color: liked ? accent : "#888891",
        border: 0,
        padding: 0,
        cursor: "pointer",
        width: 139,
        height: 72,
        borderRadius: 43,
        background: "white",
        gap: 10,
        boxShadow:
          "0 1px 2px #1216280f,0 5px 12px -3px #12162813,0 16px 30px -8px #17172a1c,inset 0 1px 0 #ffffffbd",
      }}
    >
      <motion.span
        key={step}
        initial={{ scale: liked ? 0.32 : 1.14, rotate: liked ? -15 : 0 }}
        animate={{ scale: 1, rotate: 0 }}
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
          position: "relative",
        }}
      >
        <Heart
          size={40}
          fill={liked ? accent : "none"}
          strokeWidth={liked ? 1.2 : 1.8}
          style={{
            filter: liked ? "drop-shadow(0 4px 5px " + accent + "45)" : "",
          }}
        />
        {liked &&
          Array.from({ length: 10 }, (_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0.5, opacity: 1 }}
              animate={{
                scale: [0.3, 1.3, 0],
                x: Math.cos(i * 0.628) * 60,
                y: Math.sin(i * 0.628) * 60,
                opacity: [1, 1, 0],
              }}
              transition={{ duration: 0.55 / speed, ease: "easeOut" }}
              style={{
                position: "absolute",
                width: 6,
                height: 6,
                borderRadius: 4,
                background: i % 2 ? accent : "#ff87a1",
                pointerEvents: "none",
              }}
            />
          ))}
        {liked && (
          <motion.span
            initial={{ opacity: 0.45, scale: 0.3 }}
            animate={{ opacity: 0, scale: 1.65 }}
            transition={{ duration: 0.4 / speed }}
            style={{
              position: "absolute",
              width: 51,
              height: 51,
              borderRadius: 50,
              border: "2px solid currentColor",
              pointerEvents: "none",
            }}
          />
        )}
      </motion.span>
      <span
        style={{
          fontSize: 26,
          letterSpacing: -1.1,
          fontWeight: 630,
          fontVariantNumeric: "tabular-nums",
          height: 34,
          position: "relative",
          overflow: "hidden",
          width: 36,
        }}
      >
        <AnimatePresence initial={false} custom={liked}>
          <motion.span
            key={step}
            initial={{ y: liked ? 32 : -32 }}
            animate={{ y: 0 }}
            variants={{ exit: (up: boolean) => ({ y: up ? -32 : 32 }) }}
            exit="exit"
            transition={{ duration: 0.28 / speed, ease }}
            style={{ position: "absolute", inset: 0, lineHeight: "34px" }}
          >
            {liked ? 84 : 83}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.button>
  );
}
