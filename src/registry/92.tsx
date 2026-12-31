"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Command, ArrowRight, ArrowLeft } from "lucide-react";
export const info = {
  hint: "Swipe or tap to rotate",
  description:
    "An app icon turns on its vertical axis as you cycle through four finishes.",
  accent: "#f44a24",
  category: "Effects",
};
export default function IconSwitcher({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: { demo?: boolean; active?: boolean; speed?: number; accent?: string } = {}) {
  const panned = useRef(false);
  const [turn, set] = useState(0);
  useEffect(() => {
    if (demo && active) {
      const t = setInterval(() => set((n) => n + 1), 1700 / speed);
      return () => clearInterval(t);
    }
  }, [demo, active, speed]);
  const colors = [accent, "#151519", "#7060ee", "#168065"],
    titles = ["Ember", "Graphite", "Iris", "Pine"];
  return (
    <div
      style={{
        display: "grid",
        justifyItems: "center",
        gap: 18,
        width: 250,
        perspective: 780,
      }}
    >
      <motion.div
        style={{
          width: 98,
          height: 98,
          transformStyle: "preserve-3d",
          touchAction: "pan-y",
          cursor: "grab",
        }}
        animate={{ rotateY: -90 * turn, rotateX: [0, -12, 0] }}
        transition={{ duration: 0.65 / speed, ease: [0.22, 1, 0.4, 1] }}
        onPointerDownCapture={() => {
          panned.current = false;
        }}
        onPanStart={() => {
          panned.current = true;
        }}
        onPanEnd={(_, p) => {
          if (Math.abs(p.offset.x) > 20) set((n) => n - Math.sign(p.offset.x));
        }}
      >
        {colors.map((color, i) => (
          <button
            aria-label={"Rotate from " + titles[i]}
            key={i}
            tabIndex={i === ((turn % 4) + 4) % 4 ? 0 : -1}
            onClick={(e) => {
              if (!e.detail || !panned.current) set((n) => n + 1);
            }}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 25,
              background: "linear-gradient(#fff4,transparent 60%)," + color,
              backfaceVisibility: "hidden",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              transform: "rotateY(" + 90 * i + "deg) translateZ(49px)",
              boxShadow: "inset 0 2px 3px #fff6,inset 0 -4px 10px #0002",
            }}
          >
            <Command size={54} strokeWidth={2.6} />
          </button>
        ))}
      </motion.div>
      <div
        style={{
          width: 202,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontWeight: 590,
        }}
      >
        <button aria-label="Previous icon" onClick={() => set((n) => n - 1)}>
          <ArrowLeft size={16} />
        </button>
        <span aria-live="polite">{titles[((turn % 4) + 4) % 4]}</span>
        <button aria-label="Next icon" onClick={() => set((n) => n + 1)}>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
