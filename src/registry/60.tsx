"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Bookmark, Check } from "lucide-react";

export const info = {
  hint: "Tap to save or remove",
  description:
    "A bookmark drops onto a page and springs back into place when saved.",
  accent: "#3568f8",
  category: "Feedback",
  spring: [265, 14, 1],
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
export default function BookmarkAnimation({
  demo = false,
  accent = "#3568f8",
  speed = 1,
  active = true,
  stiffness = 265,
  damping = 14,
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

  const saved = step % 2 === 0;
  return (
    <motion.button
      type="button"
      aria-label="Bookmark"
      aria-pressed={saved}
      onClick={next}
      whileTap={{ scale: 0.95 }}
      style={{
        display: "grid",
        gap: 6,
        cursor: "pointer",
        position: "relative",
        padding: "23px 16px 18px",
        overflow: "hidden",
        color: "#484b53",
        width: 127,
        border: "1px solid #16162809",
        background: "white",
        borderRadius: 17,
        boxShadow:
          "0 1px 2px #1216280f,0 5px 12px -3px #12162813,0 16px 30px -8px #17172a1c,inset 0 1px 0 #ffffffbd",
        textAlign: "left",
      }}
    >
      <span
        style={{
          fontSize: 26,
          lineHeight: 1,
          letterSpacing: -1.6,
          fontWeight: 600,
          marginBottom: 9,
        }}
      >
        Aa
      </span>
      {[94, 76, 89, 94, 57].map((w, i) => (
        <span
          key={i}
          style={{
            height: 5,
            borderRadius: 4,
            background: "#e1e2e6",
            width: w,
          }}
        />
      ))}
      <motion.span
        initial={false}
        animate={{
          y: saved ? -10 : 6,
          color: saved ? accent : "#acb0b8",
          scale: saved ? 1.22 : 0.72,
        }}
        transition={{
          type: "spring",
          stiffness: stiffness * speed ** 2,
          damping: damping * speed,
          mass,
        }}
        style={{ position: "absolute", top: 4, right: 11, display: "flex" }}
      >
        <Bookmark
          size={44}
          fill={saved ? accent : "white"}
          strokeWidth={saved ? 1 : 1.8}
          style={{ transform: "scaleY(1.24)" }}
        />
        {saved && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              ...{
                type: "spring",
                stiffness: 420 * speed ** 2,
                damping: 23 * speed,
              },
              delay: 0.19 / speed,
            }}
            style={{ position: "absolute", left: 14, top: 15, color: "white" }}
          >
            <Check size={16} strokeWidth={3} />
          </motion.span>
        )}
      </motion.span>
    </motion.button>
  );
}
