"use client";
import { useState, useEffect, type PointerEvent } from "react";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useTransform,
  animate,
} from "motion/react";

export const info = {
  hint: "Drag around the dial",
  description:
    "A machined knob rotates in discrete steps over a 270 degree arc.",
  accent: "#fa611b",
  category: "Controls",
  ease: [0.25, 0.8, 0.35, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

const limit = (n: number) => Math.max(0, Math.min(100, n));
export default function InteractiveRotaryDial({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [level, setLevel] = useState(66);
  const [dragging, setDragging] = useState(false);
  const current = useMotionValue(66);
  const angle = useTransform(current, (v) => (v - 50) * 2.7);
  const number = useTransform(current, (v) => String(Math.round(v)));
  useEffect(() => {
    if (dragging || !duration) {
      current.set(level);
      return;
    }
    const animation = animate(current, level, {
      duration: duration * (demo ? 1.35 : 0.52),
      ease,
    });
    return () => animation.stop();
  }, [level, demo, dragging, duration, ease, current]);
  function turn(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < box.width * 0.07) return;
    const degree = (Math.atan2(x, -y) * 180) / Math.PI;
    setLevel((prev) => {
      if ((prev === 0 && degree > 135) || (prev === 100 && degree < -135))
        return prev;
      return limit(Math.round(50 + degree / 2.7));
    });
  }
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setLevel((v) => (v === 66 ? 26 : v === 26 ? 81 : 66));
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1160 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Level"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={level}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
        turn(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) turn(event);
      }}
      onLostPointerCapture={() => setDragging(false)}
      onKeyDown={(event) => {
        const keys: Record<string, number> = {
          ArrowLeft: level - 1,
          ArrowDown: level - 1,
          ArrowUp: level + 1,
          ArrowRight: level + 1,
          Home: 0,
          End: 100,
        };
        if (event.key in keys) {
          event.preventDefault();
          setLevel(limit(keys[event.key]));
        }
      }}
      style={{
        position: "relative",
        width: 194,
        height: 194,
        touchAction: "none",
        userSelect: "none",
        borderRadius: "50%",
        cursor: dragging ? "grabbing" : "grab",
      }}
    >
      <svg width={194} height={194} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 51 }, (_, i) => (
          <line
            key={i}
            x1={97}
            x2={97}
            y1={i % 5 ? 8 : 4}
            y2={15}
            transform={"rotate(" + (i - 25) * 5.4 + " 97 97)"}
            strokeLinecap="round"
            stroke={i % 5 ? "#a6a6aa" : "#4b4c4f"}
            strokeWidth={i % 5 ? 1.5 : 2.3}
          />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 24,
          borderRadius: "50%",
          background: "linear-gradient(#a7a8ab,#e4e4e4 56%,#fff)",
          boxShadow: "inset 0 1px 4px #0005,0 1px 1px #fff",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 29,
          borderRadius: "50%",
          background:
            "conic-gradient(from -20deg,#d9d9db,#fff 19deg,#d0d1d4 64deg,#bfc0c2 87deg,#fff 124deg,#c6c7ca 168deg,#e5e5e6 200deg,#fff 226deg,#c8c9cb 277deg,#f6f6f7 319deg,#d9d9db)",
          boxShadow:
            "inset 0 1px 1px 1px white,inset 0 -2px 2px 1px #7778,0 1px 2px #0005,0 6px 9px #0003,0 14px 20px -4px #0002",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 5,
            borderRadius: "50%",
            background:
              "repeating-radial-gradient(circle,#aaa1 0px,#fff3 0.5px,#00000006 1px,#ffffff12 1.5px)",
            boxShadow: "inset 0 0 0 1px #ffffffb0,0 0 1px 1px #0001",
          }}
        />
        <motion.div style={{ position: "absolute", inset: 0, rotate: angle }}>
          <div
            style={{
              position: "absolute",
              top: 8,
              left: 65.5,
              width: 5,
              height: 27,
              background: accent,
              borderRadius: 5,
              boxShadow: "inset 0 1px 2px #92370099,0 1px 1px #fff",
            }}
          />
        </motion.div>
      </div>
      <output
        style={{
          position: "absolute",
          bottom: -6,
          left: "50%",
          transform: "translateX(-50%)",
          color: "#343434",
          fontWeight: 610,
          fontSize: 18,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: "-.8px",
        }}
      >
        <motion.span>{number}</motion.span>
      </output>
    </div>
  );
}
