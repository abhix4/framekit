"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Mic } from "lucide-react";
export const info = {
  hint: "Hold to pulse",
  description:
    "A soft ripple and liquid core respond to a sustained press. This visual demo uses no microphone.",
  accent: "#6c54ff",
  category: "Effects",
};
export default function VoiceAssistantOrb({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: { demo?: boolean; active?: boolean; speed?: number; accent?: string } = {}) {
  const [pressed, press] = useState(false);
  const reduce = useReducedMotion();
  const open = active && (demo || pressed);
  const animate = open && !reduce;
  return (
    <button
      aria-label="Hold to pulse"
      aria-pressed={pressed}
      style={{
        position: "relative",
        width: 126,
        height: 126,
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
        touchAction: "none",
        userSelect: "none",
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        press(true);
      }}
      onLostPointerCapture={() => press(false)}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") press(true);
      }}
      onKeyUp={() => press(false)}
      onBlur={() => press(false)}
    >
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          style={{
            position: "absolute",
            inset: 0,
            border: "1.5px solid " + accent,
            borderRadius: "50%",
          }}
          initial={false}
          animate={
            animate
              ? { scale: [0.85, 1.67], opacity: [0.6, 0] }
              : { scale: 1, opacity: 0 }
          }
          transition={
            animate
              ? {
                  repeat: Infinity,
                  delay: (i * 0.72) / speed,
                  duration: 1.44 / speed,
                  ease: "easeOut",
                }
              : { duration: 0.3 }
          }
        />
      ))}
      <motion.span
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background:
            "radial-gradient(circle at 30% 20%, #fffbff,transparent 37%),radial-gradient(circle at 22% 60%,#68deff,transparent 52%),radial-gradient(circle at 70% 22%, #ff9ed6,transparent 55%)," +
            accent,
          boxShadow:
            "0 19px 38px -14px " +
            accent +
            "99,inset 0 -5px 13px #fff8,inset -8px 4px 16px #ffffffbc",
        }}
        animate={
          animate
            ? { rotate: [0, 360], scale: [1, 1.15, 1.03, 1.17, 1] }
            : { rotate: 0, scale: open ? 1.1 : 1 }
        }
        transition={
          animate
            ? { duration: 2.3 / speed, ease: "linear", repeat: Infinity }
            : { duration: 0.35 }
        }
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          gap: 4,
          color: "white",
          alignItems: "center",
        }}
      >
        {open ? (
          [0, 1, 2, 3, 4].map((i) => (
            <motion.div
              key={i}
              style={{ width: 4, borderRadius: 3, background: "#fff" }}
              animate={{
                height: animate ? [8, 36 - Math.abs(i - 2) * 9, 9] : 23,
              }}
              transition={{
                repeat: animate ? Infinity : 0,
                duration: 0.5 / speed,
                delay: (0.08 * i) / speed,
              }}
            />
          ))
        ) : (
          <Mic size={32} />
        )}
      </div>
    </button>
  );
}
