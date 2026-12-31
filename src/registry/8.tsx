"use client";
import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  BedDouble,
  Moon,
  Clock3,
  HeartPulse,
  Zap,
  X,
  ArrowUpRight,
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

  const open = step % 2 === 1;
  const reduced = useReducedMotion();
  const spring = reduced
    ? { duration: 0 }
    : {
        type: "spring" as const,
        stiffness: stiffness * speed ** 2,
        damping: damping * speed,
        mass,
        ...(reduced ? { duration: 0, type: "tween" as const } : {}),
      };
  const details = (delay: number) => ({
    duration: reduced ? 0 : (open ? 0.32 : 0.14) / speed,
    delay: open && !reduced ? delay / speed : 0,
    ease: [0.16, 1, 0.3, 1] as const,
  });
  const nodes = [
    { x: 61, y: 8, Icon: BedDouble, color: "#1a62e3" },
    { x: 114, y: 50, Icon: Clock3, color: "#e36418" },
    { x: 96, y: 114, Icon: HeartPulse, color: "#1867de" },
    { x: 30, y: 99, Icon: Zap, color: "#eca100" },
    { x: 9, y: 49, Icon: Moon, color: "#6754df" },
  ];
  return (
    <motion.button
      type="button"
      initial={false}
      aria-expanded={open}
      aria-label={open ? "Collapse sleep details" : "Expand sleep details"}
      onClick={next}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") next();
      }}
      animate={{
        width: open ? 246 : 132,
        height: open ? 218 : 167,
        borderRadius: open ? 26 : 21,
      }}
      whileTap={reduced ? undefined : { scale: 0.965 }}
      transition={spring}
      style={{
        position: "relative",
        overflow: "hidden",
        border: 0,
        padding: 0,
        textAlign: "left",
        cursor: "pointer",
        color: "white",
        background: "#070722",
        boxShadow: "0 1px 2px #04002f24,0 15px 26px -12px #18134780",
        isolation: "isolate",
      }}
    >
      <motion.span
        aria-hidden
        initial={false}
        animate={{
          scale: open ? 1.5 : 1,
          opacity: open ? 0.84 : 1,
          y: open ? 3 : 36,
        }}
        transition={details(0.13)}
        style={{
          position: "absolute",
          inset: -10,
          background: `radial-gradient(ellipse at 48% 50%,${accent},${accent}99 33%,transparent 68%)`,
        }}
      />
      <motion.span
        initial={false}
        animate={{
          x: open ? 101 : 14,
          y: open ? 10 : 11,
          opacity: open ? 1 : 0.76,
          scale: open ? 1 : 0.8,
        }}
        transition={spring}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          fontSize: 13,
          letterSpacing: -0.45,
          fontWeight: 580,
          width: 44,
          textAlign: "center",
          transformOrigin: "left center",
        }}
      >
        Sleep
      </motion.span>
      <motion.span
        initial={false}
        animate={{ rotate: open ? 0 : -45 }}
        transition={spring}
        style={{
          display: "grid",
          placeItems: "center",
          position: "absolute",
          right: 10,
          top: 9,
          borderRadius: 18,
          background: "#ffffff14",
          border: "1px solid #ffffff2b",
          width: 22,
          height: 22,
        }}
      >
        <motion.span
          initial={false}
          animate={{ opacity: open ? 1 : 0, rotate: open ? 0 : -90 }}
          transition={details(0.025)}
          style={{ position: "absolute" }}
        >
          <X size={14} />
        </motion.span>
        <motion.span
          initial={false}
          animate={{ opacity: open ? 0 : 1, rotate: open ? 0 : 45 }}
          transition={details(0)}
          style={{ position: "absolute" }}
        >
          <ArrowUpRight size={14} />
        </motion.span>
      </motion.span>
      <motion.span
        initial={false}
        animate={{
          x: open ? 37 : -32,
          y: open ? -14 : -49,
          scale: open ? 1.125 : 1,
        }}
        transition={spring}
        style={{
          position: "absolute",
          left: "50%",
          top: 73,
          marginLeft: -20,
          fontWeight: 620,
          fontSize: 16,
          letterSpacing: -0.56,
        }}
      >
        Good
      </motion.span>
      <motion.span
        initial={false}
        animate={{
          x: open ? -54 : 0,
          y: open ? -4 : 13,
          scale: open ? 0.88 : 0.78,
        }}
        transition={spring}
        style={{
          position: "absolute",
          left: "50%",
          top: 27,
          marginLeft: -61,
          width: 122,
          height: 122,
        }}
      >
        <svg width="122" height="122" viewBox="0 0 122 122" aria-hidden>
          <polygon
            points={nodes.map((n) => n.x + "," + n.y).join(" ")}
            fill="#ffffff06"
            stroke="#d1d7ffaf"
            strokeWidth="1.55"
          />
        </svg>
        {nodes.map(({ x, y, Icon, color }, i) => (
          <motion.span
            key={i}
            initial={false}
            animate={{ scale: open ? 1.08 : 0.9 }}
            transition={{
              ...spring,
              delay: open && !reduced ? (0.09 + 0.018 * i) / speed : 0,
            }}
            style={{
              display: "grid",
              placeItems: "center",
              width: 17,
              height: 17,
              borderRadius: 12,
              position: "absolute",
              top: y - 8.5,
              left: x - 8.5,
              background: "#d5dafe",
              color,
            }}
          >
            <Icon
              size={10.5}
              strokeWidth={2.4}
              fill={i === 1 || !i ? "none" : "currentColor"}
            />
          </motion.span>
        ))}
        <motion.span
          initial={false}
          animate={{ scale: open ? 1 : 0.125 }}
          transition={{ ...spring, delay: open && !reduced ? 0.09 / speed : 0 }}
          style={{
            display: "grid",
            placeItems: "center",
            position: "absolute",
            inset: 35,
            borderRadius: 100,
            background: "#d2d7ff",
            color: "#10102a",
            fontWeight: 680,
            fontSize: 21,
            letterSpacing: -1.2,
          }}
        >
          <motion.span
            initial={false}
            animate={{ opacity: +open }}
            transition={details(0.17)}
          >
            87
          </motion.span>
        </motion.span>
      </motion.span>
      <motion.span
        initial={false}
        animate={{ opacity: +open, x: open ? 0 : 11 }}
        transition={details(0.1)}
        style={{
          position: "absolute",
          width: 84,
          right: 22,
          top: 86,
          fontSize: 10,
          lineHeight: 1.37,
          color: "#d3d8ff",
          letterSpacing: -0.12,
        }}
      >
        A restful night with steady recovery.
      </motion.span>
      <motion.span
        initial={false}
        animate={{ opacity: +open, y: open ? 0 : 26 }}
        transition={details(0.08)}
        style={{
          display: "flex",
          justifyContent: "space-between",
          position: "absolute",
          bottom: 9,
          left: 9,
          width: 228,
          padding: "11px 12px 12px",
          background: "#ffffff10",
          borderRadius: 17,
          boxShadow: "inset 0 1px #ffffff17",
        }}
      >
        {["Duration", "Deep sleep", "REM"].map((label, i) => (
          <motion.span
            key={label}
            initial={false}
            animate={{ opacity: +open, y: open ? 0 : 8 }}
            transition={details(0.14 + i * 0.038)}
            style={{
              display: "grid",
              gap: 3,
              fontSize: 12,
              letterSpacing: -0.25,
              fontWeight: 580,
              width: 59,
            }}
          >
            <span style={{ opacity: 0.72, fontSize: 10, fontWeight: 450 }}>
              {label}
            </span>
            {["7h 54m", "1h 23m", "1h 35m"][i]}
            <span
              style={{
                marginTop: 3,
                borderRadius: 5,
                height: 3,
                background: "#ffffff26",
              }}
            >
              <motion.span
                initial={false}
                animate={{ scaleX: open ? [0.89, 0.72, 0.8][i] : 0 }}
                transition={details(0.19 + i * 0.035)}
                style={{
                  display: "block",
                  width: "100%",
                  height: 3,
                  borderRadius: 4,
                  background: "#83bfff",
                  transformOrigin: "left",
                }}
              />
            </span>
          </motion.span>
        ))}
      </motion.span>
    </motion.button>
  );
}
