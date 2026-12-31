"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, RotateCcw } from "lucide-react";
export const info = {
  hint: "Swipe through steps",
  description:
    "Swipe a three-step savings introduction. The chart and text enter in sequence as the page indicator stretches.",
  accent: "#11895c",
  category: "Transitions",
};
export default function FluidOnboarding({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: { demo?: boolean; active?: boolean; speed?: number; accent?: string } = {}) {
  const [page, set] = useState(0);
  useEffect(() => {
    if (demo && active) {
      const first = setTimeout(() => set(1), 220 / speed);
      const t = setInterval(() => set((n) => (n + 1) % 3), 2600 / speed);
      return () => {
        clearInterval(t);
        clearTimeout(first);
      };
    }
  }, [demo, active, speed]);
  const text = [
    ["Start saving", "Set a goal and contribute weekly."],
    ["Earn interest", "See your balance grow daily."],
    ["Stay flexible", "Withdraw whenever you like."],
  ];
  return (
    <motion.div
      onPanEnd={(_, p) => {
        if (Math.abs(p.offset.x) > 35)
          set((n) => (n + 3 - Math.sign(p.offset.x)) % 3);
      }}
      style={{
        width: 236,
        padding: "20px",
        background: "#fff",
        boxShadow: "0 10px 24px -8px #18281a1c",
        overflow: "hidden",
        borderRadius: 24,
        touchAction: "pan-y",
      }}
    >
      <div style={{ display: "flex", gap: 4, height: 49, alignItems: "end" }}>
        {Array.from({ length: 16 }, (_, i) => (
          <motion.div
            key={i}
            style={{
              flex: 1,
              background: accent,
              borderRadius: 3,
              opacity: 0.25 + 0.05 * i,
            }}
            transition={{ delay: (i * 0.017) / speed, duration: 0.32 / speed }}
            animate={{
              height: [10 + i * 2.5, 8 + i * i * 0.18, 46 - i * 2][page],
            }}
          />
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={page}
          initial={{ x: 24, opacity: 0, filter: "blur(5px)" }}
          animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ x: -20, opacity: 0 }}
          transition={{ duration: 0.2 / speed }}
          style={{ margin: "14px 0 16px" }}
        >
          <strong style={{ fontSize: 18, letterSpacing: "-.04em" }}>
            {text[page][0]}
          </strong>
          <p style={{ fontSize: 11, color: "#555", marginTop: 4 }}>
            {text[page][1]}
          </p>
        </motion.div>
      </AnimatePresence>
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        {text.map(([title], i) => (
          <button
            aria-label={title}
            key={title}
            onClick={() => set(i)}
            style={{ padding: "12px 0" }}
          >
            <motion.div
              animate={{ width: i === page ? 18 : 6 }}
              style={{
                height: 6,
                borderRadius: 6,
                background: i === page ? accent : "#ddd",
              }}
            />
          </button>
        ))}
        <button
          aria-label={page === 2 ? "Restart" : "Next"}
          onClick={() => set((page + 1) % 3)}
          style={{
            background: "#171717",
            marginLeft: "auto",
            padding: "8px 14px",
            borderRadius: 20,
            color: "white",
          }}
        >
          {page === 2 ? <RotateCcw size={16} /> : <ArrowRight size={16} />}
        </button>
      </div>
    </motion.div>
  );
}
