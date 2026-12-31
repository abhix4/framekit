"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const info = {
  hint: "Pick a personality",
  description:
    "Swipe between characters with distinct expressions, lighting and colors.",
  accent: "#8f80ff",
  category: "Inputs",
  threshold: 33,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
  threshold?: number;
};

const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function PersonalityPicker({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
  threshold = info.threshold,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const transition = { duration, ease };

  const [mood, setMood] = useState(0);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setMood((v) => (v + 1) % 3);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const colors = [accent, "#ff745a", "#38d9bf"];
  const names = ["Dreamer", "Challenger", "Explorer"];
  const move = (by: number) => setMood((v) => (v + by + 3) % 3);
  return (
    <div
      style={{
        position: "relative",
        width: 225,
        height: 195,
        borderRadius: 29,
        overflow: "hidden",
        background: "#131318",
        color: "#fff",
        boxShadow: "0 12px 21px -10px #0c102733",
        display: "grid",
        placeItems: "center",
      }}
    >
      <div
        style={{ position: "absolute", top: 13, fontSize: 12, fontWeight: 540 }}
      >
        Personality
      </div>
      <motion.div
        style={{
          position: "absolute",
          inset: 0,
          top: 18,
          bottom: 12,
          touchAction: "pan-y",
          cursor: "grab",
          display: "grid",
          placeItems: "center",
        }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.31}
        onDragEnd={(_, p) => {
          if (Math.abs(p.offset.x) > threshold || Math.abs(p.velocity.x) > 390)
            move(p.offset.x < 0 ? 1 : -1);
        }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={mood}
            initial={{ scale: 0.63, opacity: 0, filter: "blur(7px)" }}
            animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
            exit={{ scale: 1.32, opacity: 0, filter: "blur(8px)" }}
            transition={transition}
            style={{
              position: "absolute",
              top: 25,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              width: 94,
              height: 94,
              borderRadius: "50%",
              background:
                "radial-gradient(circle at 50% 25%,color-mix(in srgb,white 27%," +
                colors[mood] +
                ")," +
                colors[mood] +
                " 28%,#131318 72%)",
              boxShadow:
                "0 -16px 42px -5px color-mix(in srgb,transparent 45%," +
                colors[mood] +
                ")",
            }}
          >
            {[-1, 1].map((x) => (
              <div
                key={x}
                style={{
                  width: mood === 1 ? 18 : 12,
                  height: mood === 1 ? 9 : 20,
                  borderRadius: mood === 1 ? "3px 3px 16px 16px" : "50%",
                  background: "white",
                  transform: "rotate(" + [0, x * -25, x * 12][mood] + "deg)",
                  boxShadow: "0 0 15px #ffffffe0",
                }}
              />
            ))}
            {mood === 2 && (
              <div
                style={{
                  position: "absolute",
                  top: 58,
                  width: 12,
                  height: 6,
                  borderBottom: "3px solid white",
                  borderRadius: 10,
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
      {[-1, 1].map((n) => (
        <button
          key={n}
          aria-label={n < 0 ? "Previous personality" : "Next personality"}
          onClick={() => move(n)}
          style={{
            ...button,
            display: "grid",
            placeItems: "center",
            position: "absolute",
            left: n < 0 ? 13 : 182,
            width: 30,
            height: 30,
            borderRadius: "50%",
            background: "#ffffff14",
          }}
        >
          {n < 0 ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      ))}
      <div
        style={{
          position: "absolute",
          bottom: 15,
          fontSize: 15,
          fontWeight: 580,
          pointerEvents: "none",
        }}
      >
        {names[mood]}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            marginTop: 8,
          }}
        >
          {names.map((label, i) => (
            <div
              key={label}
              style={{
                height: 4,
                width: mood === i ? 11 : 4,
                background: mood === i ? colors[mood] : "#ffffff42",
                borderRadius: 4,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
