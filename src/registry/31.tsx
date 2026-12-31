"use client";
import { useState, useRef, useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  useMotionValueEvent,
} from "motion/react";

export const info = {
  hint: "Tap or drag the switch",
  description:
    "A soft thumb stretches under pressure, then snaps into the chosen state.",
  accent: "#2cd465",
  category: "Controls",
  spring: [440, 23, 1],
};
export default function LiquidToggle({
  demo = false,
  accent = "#2cd465",
  speed = 1,
  active = true,
  stiffness = 440,
  damping = 23,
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
  const reduced = useReducedMotion();
  const [on, set] = useState(true);
  const [pressed, press] = useState(false);
  const pointer = useRef<{
    id: number;
    at: number;
    scale: number;
    offset: number;
    last: number;
    ts: number;
    velocity: number;
  } | null>(null);
  const x = useMotionValue(50);
  const color = useTransform(x, [7, 43], ["#d6d7dd", accent]);
  const originX = useTransform(x, [0, 50], [0, 1]);
  const glare = useTransform(x, [0, 50], [-9, 9]);
  useMotionValueEvent(x, "change", (v) => {
    if (demo) set(v >= 25);
  });
  const settle = (next: boolean, velocity = 0) => {
    pointer.current = null;
    set(next);
    press(false);
    if (reduced) x.jump(next ? 50 : 0);
    else
      animate(x, next ? 50 : 0, {
        ...spring,
        velocity: Math.min(200, Math.max(-200, velocity)),
      });
  };
  useEffect(() => {
    if (!active || !demo || reduced) return;
    const run = animate(x, [50, 50, 40, 23, 26, 10, -1, 0, 0, 53, 49, 50, 50], {
      times: [
        0, 0.075, 0.184, 0.252, 0.328, 0.394, 0.445, 0.53, 0.68, 0.785, 0.855,
        0.92, 1,
      ],
      duration: 3.24 / speed,
      ease: "easeInOut",
      repeat: Infinity,
    });
    const script = () =>
      [50, 1260, 2090, 2200].map((t, i) =>
        window.setTimeout(() => press(i % 2 === 0), t / speed),
      );
    let timers = script();
    const loop = window.setInterval(() => {
      timers = script();
    }, 3240 / speed);
    return () => {
      run.stop();
      timers.forEach(clearTimeout);
      clearInterval(loop);
      if (!pointer.current) {
        press(false);
        animate(x, x.get() > 25 ? 50 : 0, { duration: 0.18 / speed });
      }
    };
  }, [active, demo, speed, reduced, x]);
  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Enable"
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        x.stop();
        pointer.current = {
          id: e.pointerId,
          at: e.clientX,
          scale: 112 / e.currentTarget.getBoundingClientRect().width,
          offset: x.get(),
          last: e.clientX,
          ts: e.timeStamp,
          velocity: 0,
        };
        press(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const p = pointer.current;
        if (!p || p.id !== e.pointerId) return;
        const dt = e.timeStamp - p.ts;
        if (dt > 0) p.velocity = ((e.clientX - p.last) * p.scale * 1000) / dt;
        p.ts = e.timeStamp;
        p.last = e.clientX;
        const raw = p.offset + (e.clientX - p.at) * p.scale;
        const value = Math.max(0, Math.min(50, raw));
        x.set(value + 2 * Math.tanh((raw - value) / 12));
      }}
      onPointerUp={(e) => {
        const p = pointer.current;
        if (!p || p.id !== e.pointerId) return;
        const delta = (e.clientX - p.at) * p.scale;
        const v = e.timeStamp - p.ts > 70 ? 0 : p.velocity;
        const flick =
          Math.abs(delta) > 10 &&
          Math.abs(v) > 530 &&
          Math.sign(v) === Math.sign(delta);
        settle(
          Math.abs(delta) < 3 ? !on : flick ? v > 0 : p.offset + delta > 25,
          v,
        );
      }}
      onLostPointerCapture={(e) => {
        if (pointer.current?.id === e.pointerId) settle(on);
      }}
      onPointerCancel={(e) => {
        if (pointer.current?.id === e.pointerId) settle(on);
      }}
      onClick={(e) => {
        if (!e.detail) settle(!on);
      }}
      style={{
        width: 112,
        height: 62,
        border: 0,
        padding: 0,
        borderRadius: 60,
        backgroundColor: color,
        position: "relative",
        touchAction: "pan-y",
        cursor: "pointer",
        boxShadow: "inset 0 2px 6px #00000013,0 1px 1px #fff",
        WebkitTapHighlightColor: "transparent",
      }}
    >
      <motion.span
        initial={false}
        animate={{
          scaleY: pressed && !reduced ? 1.045 : 1,
          scaleX: pressed && !reduced ? 1.23 : 1,
        }}
        transition={spring}
        style={{
          x,
          originX,
          left: 5,
          top: 5,
          height: 52,
          width: 52,
          position: "absolute",
          overflow: "hidden",
          borderRadius: 32,
          boxShadow:
            "0 1px 4px #0002,0 6px 12px #0002,inset 0 -2px 4px #aab4c220,inset 0 0 0 1px #ffffffcd",
          background: "linear-gradient(165deg,#ffffff,#fffffff2)",
        }}
      >
        <motion.span
          style={{
            x: glare,
            position: "absolute",
            left: 12,
            top: -12,
            width: 35,
            height: 35,
            borderRadius: "50%",
            background: "radial-gradient(#fff,#ffffff00 72%)",
          }}
        />
      </motion.span>
    </motion.button>
  );
}
