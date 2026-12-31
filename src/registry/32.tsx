"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Volume2, VolumeX } from "lucide-react";

export const info = {
  hint: "Drag beyond either end",
  description:
    "An audio level control stretches beyond its limits without exceeding the underlying volume range.",
  accent: "#2164ff",
  category: "Controls",
  spring: [440, 21, 1],
};
export default function ElasticSlider({
  demo = false,
  accent = "#2164ff",
  speed = 1,
  active = true,
  stiffness = 440,
  damping = 21,
  mass = 1,
}: {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
} = {}) {
  const spring = {
    type: "spring",
    stiffness: stiffness * speed * speed,
    damping: damping * speed,
    mass,
  } as const;
  const panel = {
    background: "white",
    color: "#17181a",
    borderRadius: 23,
    boxShadow:
      "0 15px 26px -12px #14162226,0 4px 10px -6px #14162221,0 0 0 1px #10101909",
    fontSize: 13,
  };
  const center = { display: "grid", placeItems: "center" };
  const row = { display: "flex", alignItems: "center" };

  const [value, set] = useState(62),
    [drag, hold] = useState(false);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const n = ((e.clientX - r.left) * 100) / r.width;
    set(Math.min(150, Math.max(-50, n)));
  };
  const level = Math.max(0, Math.min(100, Math.round(value)));
  const release = () => {
    set(level);
    hold(false);
  };
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [240, () => set(85)],
      [690, () => set(146)],
      [1120, () => set(100)],
      [1530, () => set(-22)],
      [1870, () => set(0)],
      [2240, () => set(39)],
      [
        2800,
        () => {
          set(62);
        },
      ],
    ] as [number, () => void][];
    const play = () =>
      sequence.map(([time, run]) => window.setTimeout(run, time / speed));
    let timers = play();
    const loop = window.setInterval(() => {
      timers = play();
    }, 3650 / speed);
    return () => {
      clearInterval(loop);
      timers.forEach(clearTimeout);
    };
  }, [active, demo, speed]);

  return (
    <div style={{ ...panel, width: 245, padding: 21, borderRadius: 24 }}>
      <div
        style={{
          ...row,
          justifyContent: "space-between",
          fontSize: 13,
          fontWeight: 610,
          marginBottom: 13,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <span style={{ ...row, gap: 7 }}>
          {level ? <Volume2 size={17} /> : <VolumeX size={17} />}Volume
        </span>
        {level}%
      </div>
      <div
        style={{
          ...center,
          height: 34,
          touchAction: "none",
          cursor: "ew-resize",
        }}
        role="slider"
        aria-label="Volume"
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={level}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            set(
              Math.max(
                0,
                Math.min(
                  100,
                  level + (["ArrowRight", "ArrowUp"].includes(e.key) ? 1 : -1),
                ),
              ),
            );
          }
          if (e.key === "Home") set(0);
          if (e.key === "End") set(100);
        }}
        onPointerDown={(e) => {
          hold(true);
          move(e);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag) move(e);
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <motion.div
          initial={false}
          animate={{
            scaleX: 1 + Math.abs(value - level) * 0.0025,
            scaleY: (drag ? 1.14 : 1) - Math.abs(value - level) * 0.006,
          }}
          transition={{ ...spring }}
          style={{
            width: "100%",
            height: 27,
            borderRadius: 22,
            overflow: "hidden",
            background: "#eeeef1",
            transformOrigin: value < 0 ? "right" : "left",
          }}
        >
          <motion.div
            initial={false}
            animate={{ width: level + "%" }}
            transition={drag ? { duration: 0 } : spring}
            style={{
              ...row,
              height: "100%",
              borderRadius: 25,
              background: accent,
              justifyContent: "end",
            }}
          >
            {level > 12 && (
              <span
                style={{
                  width: 19,
                  height: 19,
                  borderRadius: 19,
                  background: "white",
                  marginRight: 4,
                }}
              />
            )}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
