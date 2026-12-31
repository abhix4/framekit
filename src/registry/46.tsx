"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Heart, ChevronDown, Plus } from "lucide-react";

export const info = {
  hint: "Tap for heart rate history",
  description: "The live heart rate expands to show its recent pulse history.",
  accent: "#e83948",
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
export default function ExpandingCard({
  demo = false,
  accent = "#e83948",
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
      interval = window.setInterval(next, 2300 / speed);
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
      initial={false}
      animate={{ width: open ? 232 : 160, height: open ? 211 : 145 }}
      transition={{
        type: "spring",
        stiffness: stiffness * speed ** 2,
        damping: damping * speed,
        mass,
      }}
      style={{
        position: "relative",
        cursor: "pointer",
        overflow: "hidden",
        border: 0,
        borderRadius: 24,
        backgroundColor: accent,
        backgroundImage: "linear-gradient(140deg,#fff2,transparent)",
        color: "white",
        boxShadow:
          "0 13px 25px -12px " + accent + "94,inset 0 1px 2px #ffffff69",
      }}
    >
      <style>{`@keyframes fk46pulse{0%,55%,100%{transform:scale(1)}15%{transform:scale(1.12)}36%{transform:scale(.95)}42%{transform:scale(1.03)}}`}</style>
      <span
        style={{
          display: "flex",
          position: "absolute",
          left: 16,
          top: 15,
          right: 16,
          alignItems: "center",
          fontWeight: 610,
          fontSize: 13,
          letterSpacing: -0.35,
          justifyContent: "space-between",
        }}
      >
        Heart rate{open ? <ChevronDown size={17} /> : <Plus size={16} />}
      </span>
      <span
        style={{
          position: "absolute",
          top: 45,
          left: "50%",
          marginLeft: -42,
          width: 84,
          height: 77,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Heart
          size={84}
          fill="currentColor"
          strokeWidth={1}
          style={{
            position: "absolute",
            animation:
              "fk46pulse " +
              1.2 / speed +
              "s ease-in-out infinite " +
              (active ? "running" : "paused"),
          }}
        />
        <span
          style={{
            position: "relative",
            fontWeight: 680,
            letterSpacing: -1.6,
            color: accent,
            fontSize: 28,
            marginTop: -5,
          }}
        >
          71
        </span>
      </span>
      <motion.div
        initial={false}
        animate={{ y: open ? 0 : 30, opacity: +open }}
        style={{
          position: "absolute",
          left: 12,
          top: 125,
          height: 74,
          width: 208,
          borderRadius: 15,
          background: "#fff",
          padding: 12,
          color: "#777",
          textAlign: "left",
        }}
      >
        <span
          style={{ display: "flex", gap: 2, alignItems: "end", height: 31 }}
        >
          {Array.from({ length: 37 }, (_, i) => (
            <motion.span
              key={i}
              animate={{
                height: open
                  ? 7 + Math.abs(Math.sin(i * 1.31) * Math.sin(i * 0.28)) * 24
                  : 3,
              }}
              transition={{
                duration: 0.28 / speed,
                delay: (i * 0.005) / speed,
              }}
              style={{
                borderRadius: 4,
                width: 3,
                background: accent,
                opacity: 0.84,
              }}
            />
          ))}
        </span>
        <span
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 6,
            fontSize: 10,
            letterSpacing: -0.2,
          }}
        >
          <span>30 min ago</span>
          <span>71 bpm now</span>
        </span>
      </motion.div>
    </motion.button>
  );
}
