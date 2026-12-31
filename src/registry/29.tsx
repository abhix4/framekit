"use client";
import { useState, useEffect } from "react";
import {
  motion,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";

export const info = {
  hint: "Move near the arrow",
  description:
    "A magnetic field draws the button toward the cursor while the arrow travels a little farther.",
  accent: "#19191c",
  category: "Controls",
  spring: [260, 18, 1],
};
export default function MagneticButton({
  demo = false,
  accent = "#19191c",
  speed = 1,
  active = true,
  stiffness = 260,
  damping = 18,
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
  const center = { display: "grid", placeItems: "center" };
  const action = {
    display: "grid",
    placeItems: "center",
    border: "none",
    background: "transparent",
    color: "inherit",
    padding: 0,
    font: "inherit",
    cursor: "pointer",
    WebkitTapHighlightColor: "transparent",
  } as const;

  const reduced = useReducedMotion();
  const x = useSpring(0, spring),
    y = useSpring(0, spring);
  const ax = useTransform(x, (v) => v * 0.24),
    ay = useTransform(y, (v) => v * 0.24);
  const tiltX = useTransform(y, (v) => -v * 0.39),
    tiltY = useTransform(x, (v) => v * 0.37);
  const [turn, spin] = useState(0);
  const set = (p: { x: number; y: number }) => {
    if (reduced) return;
    x.set(p.x);
    y.set(p.y);
  };
  const idle = () => set({ x: 0, y: 0 });
  useEffect(() => {
    if (!active || !demo) return;
    const set = (p: { x: number; y: number }) => {
      if (reduced) return;
      x.set(p.x);
      y.set(p.y);
    };
    const sequence = [
      [280, () => set({ x: 30, y: -15 })],
      [770, () => set({ x: -29, y: 18 })],
      [1280, () => set({ x: 0, y: 0 })],
      [1450, () => spin((t) => t + 1)],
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
  }, [active, demo, speed, x, y, reduced]);

  return (
    <div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        set({
          x: ((e.clientX - r.left) / r.width - 0.5) * 94,
          y: ((e.clientY - r.top) / r.height - 0.5) * 73,
        });
      }}
      onPointerLeave={idle}
      onPointerCancel={idle}
      onPointerUp={idle}
      style={{ ...center, width: 210, height: 164 }}
    >
      <motion.button
        aria-label="Spin arrow"
        onClick={() => spin((t) => t + 1)}
        onFocus={() => set({ x: 4, y: -4 })}
        onBlur={idle}
        whileTap={{ scale: 0.89 }}
        animate={{ rotate: turn * 360 }}
        transition={spring}
        style={{
          ...action,
          x,
          y,
          rotateX: tiltX,
          rotateY: tiltY,
          transformPerspective: 430,
          position: "relative",
          overflow: "hidden",
          width: 89,
          height: 89,
          borderRadius: "50%",
          background: accent,
          color: "white",
          boxShadow:
            "0 14px 27px -11px " +
            accent +
            "88,inset 0 2px 4px #ffffff33,inset 0 -2px 4px #0003",
        }}
      >
        <motion.span
          aria-hidden
          style={{
            position: "absolute",
            inset: -6,
            x: ax,
            y: ay,
            background:
              "radial-gradient(circle at 43% 20%,#ffffff26,transparent 65%)",
          }}
        />
        <motion.span
          style={{ display: "flex", x: ax, y: ay }}
          transition={spring}
        >
          <ArrowUpRight size={39} strokeWidth={1.65} />
        </motion.span>
      </motion.button>
    </div>
  );
}
