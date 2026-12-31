"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Activity, Flower2, BookOpen, ChevronDown, Check } from "lucide-react";

export const info = {
  hint: "Tap to collapse",
  description:
    "Focus areas enter one after another and disappear in reverse order.",
  accent: "#ffbd69",
  category: "Transitions",
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function StaggeredReveal({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const transition = { duration, ease };

  const [expanded, toggle] = useState(true);
  const [chosen, choose] = useState([0, 2]);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      toggle((v) => !v);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const rows = ["Movement", "Meditation", "Reading"];
  return (
    <motion.div
      style={{
        overflow: "hidden",
        background: "#1c1b1e",
        color: "#fff",
        width: 223,
        borderRadius: 23,
        padding: 15,
        boxShadow: "0 15px 22px -15px #0004",
      }}
      initial={false}
      animate={{
        height: expanded ? 184 : 62,
        borderRadius: expanded ? 23 : 31,
      }}
      transition={{
        duration: duration * (expanded ? 1.12 : 0.84),
        ease,
        delay: expanded ? 0 : duration * 0.27,
      }}
    >
      <button
        aria-expanded={expanded}
        onClick={() => toggle((v) => !v)}
        style={{
          ...button,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontWeight: 550,
          fontSize: 14,
          padding: "0 3px 0 6px",
          height: 31,
          width: "100%",
        }}
      >
        Focus areas
        <motion.div
          initial={false}
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={transition}
        >
          <ChevronDown size={18} />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {expanded &&
          rows.map((name, i) => {
            const Icon = [Activity, Flower2, BookOpen][i];
            return (
              <motion.button
                key={name}
                initial={{ opacity: 0, x: -9, y: -12, filter: "blur(4px)" }}
                whileTap={{ scale: reduced ? 1 : 0.96 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  filter: "blur(0px)",
                  y: 0,
                  transition: { ...transition, delay: duration * 0.19 * i },
                }}
                exit={{
                  opacity: 0,
                  y: -13,
                  transition: {
                    duration: duration * 0.35,
                    delay: duration * 0.1 * (2 - i),
                  },
                }}
                aria-pressed={chosen.includes(i)}
                onClick={() =>
                  choose((v) =>
                    v.includes(i)
                      ? v.filter((index) => index !== i)
                      : [...v, i],
                  )
                }
                style={{
                  ...button,
                  display: "flex",
                  alignItems: "center",
                  width: "100%",
                  gap: 9,
                  fontSize: 12,
                  background: "#2d2c30",
                  borderRadius: 11,
                  height: 34,
                  padding: "0 11px",
                  marginTop: 6,
                }}
              >
                <Icon size={15} color={accent} />
                {name}
                <motion.span
                  initial={false}
                  animate={{
                    scale:
                      chosen.includes(i) && !reduced ? [1, 0.75, 1.12, 1] : 1,
                  }}
                  transition={{ duration: duration * 0.67, ease: "easeOut" }}
                  style={{
                    marginLeft: "auto",
                    width: 15,
                    height: 15,
                    borderRadius: 5,
                    background: chosen.includes(i) ? accent : "#47474b",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  {chosen.includes(i) && <Check size={12} color="#191a1d" />}
                </motion.span>
              </motion.button>
            );
          })}
      </AnimatePresence>
    </motion.div>
  );
}
