"use client";
import { useRef, useState, useEffect } from "react";
import { motion } from "motion/react";
import { Pin } from "lucide-react";

export const info = {
  hint: "Drag and release",
  description:
    "A pinned note stretches away from its resting place and springs back.",
  accent: "#ffe47c",
  category: "Gestures",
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
export default function DraggableCard({
  demo = false,
  accent = "#ffe47c",
  speed = 1,
  active = true,
  stiffness = 420,
  damping = 23,
  mass = 1,
}: Props = {}) {
  const dragged = useRef(false);
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 1640 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const [dragging, toggle] = useState(false);
  const offset = step % 2 === 0 || dragging ? 0 : 1;
  return (
    <motion.button
      type="button"
      onPointerDown={() => {
        dragged.current = false;
      }}
      drag
      dragConstraints={{ top: -38, left: -60, right: 60, bottom: 38 }}
      dragElastic={0.2}
      dragSnapToOrigin
      onDragStart={() => {
        dragged.current = true;
        toggle(true);
      }}
      onDragEnd={() => toggle(false)}
      onClick={(e) => {
        if (!dragged.current || !e.detail) next();
      }}
      aria-label="Move note"
      initial={false}
      animate={{
        rotate: offset ? 11 : -6,
        x: offset ? 43 : 0,
        y: offset ? -22 : 0,
      }}
      transition={{
        type: "spring",
        stiffness: stiffness * speed ** 2,
        damping: damping * speed,
        mass,
      }}
      whileDrag={{ rotate: 7, scale: 1.05, cursor: "grabbing" }}
      style={{
        width: 151,
        height: 147,
        padding: "25px 16px 12px",
        position: "relative",
        cursor: "grab",
        border: "none",
        borderRadius: "1px 2px 6px 2px",
        touchAction: "none",
        backgroundColor: accent,
        backgroundImage:
          "linear-gradient(#0000000b 0 22px,transparent 23px,#ffffff42 92%,#ffffff80)",
        boxShadow: "0 12px 18px -8px #3931183f,0 2px 3px #392e211a",
        color: "#452e11",
        fontSize: 20,
        fontFamily: "Georgia,serif",
        fontStyle: "italic",
        lineHeight: 1.26,
        fontWeight: 500,
      }}
    >
      <Pin
        size={28}
        style={{
          position: "absolute",
          top: -12,
          left: 61,
          color: "#b62527",
          transform: "rotate(9deg)",
          filter: "drop-shadow(0 3px 2px #44152936)",
        }}
        fill="#e74344"
      />
      Pick up fresh flowers
      <svg
        width="53"
        height="31"
        viewBox="0 0 53 31"
        stroke="currentColor"
        style={{ display: "block", margin: "5px auto" }}
        fill="none"
        strokeLinecap="round"
        strokeWidth="1.9"
        aria-hidden
      >
        <path d="M22 11C4 6 24-6 26 8 26-7 41 6 30 11 45 8 39 23 28 15Q31 21 26 28M28 25Q41 18 39 23T28 25M22 11C9 10 15 24 26 15" />
        <circle cx="26" cy="12" r="3" />
      </svg>
    </motion.button>
  );
}
