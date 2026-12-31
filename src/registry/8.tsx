"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Moon,
  ChevronUp,
  ArrowUpRight,
  CloudMoon,
  Sunrise,
} from "lucide-react";

export const info = {
  hint: "Tap to expand",
  description:
    "The sleep score moves from a compact summary to its full nightly breakdown.",
  accent: "#5668e6",
  category: "Transitions",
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
export default function SharedElementCardExpansion({
  demo = false,
  accent = "#5668e6",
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
    const interval = window.setInterval(next, 2200 / speed);
    return () => window.clearInterval(interval);
  }, [active, demo, speed]);

  const open = step % 2 === 1;
  return (
    <motion.button
      type="button"
      initial={false}
      animate={{
        width: open ? 245 : 154,
        height: open ? 212 : 166,
        borderRadius: open ? 26 : 22,
      }}
      transition={{
        type: "spring",
        stiffness: stiffness * speed ** 2,
        damping: damping * speed,
        mass,
      }}
      aria-expanded={open}
      onClick={next}
      style={{
        position: "relative",
        overflow: "hidden",
        textAlign: "left",
        cursor: "pointer",
        border: 0,
        padding: 0,
        backgroundColor: accent,
        backgroundImage:
          "radial-gradient(ellipse at 25% 5%,#ffffff25,transparent 60%),linear-gradient(160deg,transparent,#080a2eac 95%)",
        boxShadow:
          "inset 0 1px 1px #ffffff50,0 12px 25px -10px #17164266,0 2px 3px #16104815",
        color: "white",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 15,
          top: 14,
          display: "flex",
          alignItems: "center",
          gap: 5,
          fontWeight: 560,
          fontSize: 13,
        }}
      >
        <Moon size={14} fill="currentColor" /> Sleep
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "absolute",
          right: 12,
          top: 12,
          borderRadius: 18,
          background: "#ffffff25",
          width: 22,
          height: 22,
        }}
      >
        {open ? <ChevronUp size={15} /> : <ArrowUpRight size={14} />}
      </div>
      <motion.div
        initial={false}
        animate={{
          y: open ? -4 : 5,
          scale: open ? 0.95 : 1,
          rotate: open ? 50 : 0,
        }}
        transition={{
          type: "spring",
          stiffness: stiffness * speed ** 2,
          damping: damping * speed,
          mass,
        }}
        style={{
          position: "absolute",
          top: 40,
          left: "50%",
          marginLeft: -52,
          width: 104,
          height: 104,
          borderRadius: "50%",
          border: "1px solid #ffffff55",
          background: "radial-gradient(#ffffff35,#ffffff0c 65%,transparent)",
          boxShadow: "0 0 24px #eef0ff23",
        }}
      >
        {[Moon, Sunrise, CloudMoon].map((Icon, i) => (
          <span
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 18,
              height: 18,
              position: "absolute",
              top: 42,
              left: 42,
              transform:
                "rotate(" +
                i * 120 +
                "deg) translateY(-52px) rotate(" +
                -i * 120 +
                "deg)",
              background: "#f0f0ff",
              color: i === 1 ? "#ed874f" : accent,
              borderRadius: 20,
            }}
          >
            <Icon size={12} strokeWidth={2.5} />
          </span>
        ))}
      </motion.div>
      <motion.div
        initial={false}
        animate={{ y: open ? -4 : 5, scale: open ? 0.95 : 1 }}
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
          top: 60,
          left: "50%",
          marginLeft: -32,
          width: 64,
          height: 64,
          borderRadius: 50,
          background: "#ffffff25",
          boxShadow: "inset 0 1px 2px #ffffff45",
          fontSize: 27,
          fontWeight: 590,
          letterSpacing: -1.5,
        }}
      >
        87
      </motion.div>
      <motion.div
        initial={false}
        animate={{ opacity: +open, y: open ? 0 : 16 }}
        transition={{ duration: 0.22 / speed, delay: open ? 0.12 / speed : 0 }}
        style={{
          position: "absolute",
          left: 18,
          top: 153,
          width: 209,
          borderTop: "1px solid #ffffff34",
          display: "flex",
          justifyContent: "space-between",
          paddingTop: 10,
        }}
      >
        {["Duration", "Deep sleep", "REM"].map((label, i) => (
          <span
            key={label}
            style={{ display: "grid", gap: 4, fontWeight: 550, fontSize: 13 }}
          >
            <span style={{ fontSize: 10, opacity: 0.69, fontWeight: 480 }}>
              {label}
            </span>
            {["7h 54m", "1h 23m", "1h 35m"][i]}
          </span>
        ))}
      </motion.div>
    </motion.button>
  );
}
