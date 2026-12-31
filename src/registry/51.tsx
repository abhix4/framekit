"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Plane, ChevronDown } from "lucide-react";

export const info = {
  hint: "Tap to unfold",
  description: "A perforated boarding pass folds open along its ticket stub.",
  accent: "#2655e4",
  category: "Cards",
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
export default function FoldingCard({
  demo = false,
  accent = "#2655e4",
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
      interval = window.setInterval(next, 2250 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const open = step % 2 === 1;
  return (
    <motion.button
      type="button"
      aria-expanded={open}
      onClick={next}
      animate={{ y: open ? 0 : 33 }}
      initial={false}
      transition={{
        type: "spring",
        stiffness: stiffness * speed ** 2,
        damping: damping * speed,
        mass,
      }}
      style={{
        position: "relative",
        display: "block",
        cursor: "pointer",
        width: 212,
        height: 181,
        background: "transparent",
        border: 0,
        perspective: 830,
        color: "#17181b",
        textAlign: "left",
        padding: 0,
      }}
    >
      <motion.div
        initial={false}
        animate={{ rotateX: open ? 0 : 177 }}
        transition={{
          type: "spring",
          stiffness: 140 * speed ** 2,
          damping: 21 * speed,
        }}
        style={{
          position: "absolute",
          top: 115,
          left: 0,
          width: "100%",
          height: 66,
          borderRadius: "0 0 15px 15px",
          background: "#fff",
          transformOrigin: "50% 0%",
          borderTop: "2px dashed #d7d9dc",
          boxShadow: "0 10px 18px -9px #12142a33",
          padding: "11px 15px",
          backfaceVisibility: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 11,
            fontWeight: 530,
          }}
        >
          <span>Gate B5</span>
          <span>Seat 14A</span>
          <span>Group 2</span>
        </div>
        <div
          style={{
            height: 19,
            background:
              "repeating-linear-gradient(90deg,#1c202d 0 2px,transparent 2px 5px,#1c202d 5px 6px,transparent 6px 7px,#1c202d 7px 10px,transparent 10px 14px)",
            marginTop: 9,
          }}
        />
      </motion.div>
      <div
        style={{
          position: "absolute",
          inset: "0 0 auto 0",
          height: 115,
          borderRadius: open ? "15px 15px 0 0" : 15,
          overflow: "hidden",
          background: "#fff",
          boxShadow: open
            ? "0 -3px 14px -4px #1b254414"
            : "0 1px 2px #1216280f,0 5px 12px -3px #12162813,0 16px 30px -8px #17172a1c,inset 0 1px 0 #ffffffbd",
        }}
      >
        <div
          style={{
            padding: "11px 14px",
            display: "flex",
            gap: 7,
            alignItems: "center",
            fontSize: 12,
            fontWeight: 560,
            color: "#fff",
            background: accent,
          }}
        >
          <Plane size={15} fill="#fff" />
          Boarding pass
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            style={{ display: "flex", marginLeft: "auto" }}
          >
            <ChevronDown size={16} />
          </motion.span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "13px 15px 0",
            fontSize: 26,
            fontWeight: 650,
            letterSpacing: -1,
          }}
        >
          <span>SFO</span>
          <Plane
            size={20}
            color={accent}
            style={{ transform: "rotate(45deg)" }}
          />
          <span>JFK</span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "3px 16px",
            fontSize: 11,
            color: "#777984",
          }}
        >
          <span>08:45</span>
          <span>17:10</span>
        </div>
      </div>
    </motion.button>
  );
}
