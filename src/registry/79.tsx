"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Plane, X, ChevronRight } from "lucide-react";

export const info = {
  hint: "Open the pass",
  description: "A compact pass morphs into a modal with the ticket details.",
  accent: "#2384ef",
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
export default function MorphingModal({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const transition = { duration, ease };

  const [open, show] = useState(false);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      show((v) => !v);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  return (
    <motion.button
      aria-label={open ? "Close boarding pass" : "Open boarding pass"}
      aria-expanded={open}
      onClick={() => show((v) => !v)}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
      }}
      initial={false}
      animate={{
        height: open ? 204 : 131,
        width: open ? 236 : 209,
        borderRadius: open ? 29 : 21,
      }}
      transition={{ duration: duration * 1.15, ease }}
      style={{
        ...button,
        background: "white",
        overflow: "hidden",
        position: "relative",
        textAlign: "left",
        color: "white",
        boxShadow: "0 18px 33px -18px #0004,0 2px 6px #0001",
      }}
    >
      <motion.div
        initial={false}
        animate={{ height: open ? 101 : 131 }}
        transition={transition}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          padding: "16px 19px",
          background:
            "linear-gradient(145deg," +
            accent +
            ",color-mix(in srgb," +
            accent +
            " 70%,#123864))",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 11,
            fontWeight: 540,
          }}
        >
          Boarding pass {open ? <X size={15} /> : <ChevronRight size={15} />}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 13,
            fontSize: 26,
            fontWeight: 640,
            letterSpacing: "-1px",
          }}
        >
          SFO
          <Plane size={21} style={{ transform: "rotate(45deg)" }} />
          NYC
        </div>
        <motion.span
          initial={false}
          animate={{ opacity: open ? 0 : 1 }}
          transition={transition}
          style={{ fontSize: 11, marginTop: 6, display: "block" }}
        >
          Thu, 25 Jun · 8:30 am
        </motion.span>
      </motion.div>
      <motion.div
        initial={false}
        animate={{ opacity: open ? 1 : 0, y: open ? 0 : 16 }}
        transition={{ ...transition, delay: open ? duration * 0.3 : 0 }}
        style={{
          position: "absolute",
          top: 114,
          width: "100%",
          padding: "0 19px",
          color: "#12151a",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 10,
          }}
        >
          {["Flight", "Gate", "Seat"].map((title, i) => (
            <div key={title}>
              {title}
              <strong style={{ display: "block", marginTop: 3, fontSize: 13 }}>
                {["FK 602", "A11", "3B"][i]}
              </strong>
            </div>
          ))}
        </div>
        <div
          style={{
            height: 27,
            marginTop: 10,
            background:
              "repeating-linear-gradient(90deg,#161719 0 2px,transparent 2px 5px,#161719 5px 6px,transparent 6px 7px,#161719 7px 11px,transparent 11px 13px)",
          }}
        />
      </motion.div>
    </motion.button>
  );
}
