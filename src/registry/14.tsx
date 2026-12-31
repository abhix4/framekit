"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { Minus, Plus } from "lucide-react";

export const info = {
  hint: "Pinch or double-click the view",
  description:
    "Use two fingers to magnify an illustrated landscape, or use the zoom controls.",
  accent: "#fea642",
  category: "Gestures",
  spring: [435, 36, 1],
};
export default function PinchToZoom({
  demo = false,
  accent = "#fea642",
  speed = 1,
  active = true,
  stiffness = 435,
  damping = 36,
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
  const row = { display: "flex", alignItems: "center" };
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

  const [scale, set] = useState(1);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef({ scale: 1, d: 1 });
  const measure = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  };
  const zoom = (n: number) => set(Math.max(1, Math.min(4, n)));
  const remove = (e: React.PointerEvent) =>
    pointers.current.delete(e.pointerId);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [220, () => set(1.45)],
      [700, () => set(2.45)],
      [1300, () => set(2)],
      [1780, () => set(1)],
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
    <div
      style={{
        ...panel,
        position: "relative",
        width: 237,
        height: 172,
        overflow: "hidden",
        background: "linear-gradient(#ffcd93,#ffe8c6)",
        userSelect: "none",
      }}
    >
      <div
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const p = pointers.current;
          p.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (p.size === 2) start.current = { d: measure(), scale };
        }}
        onPointerMove={(e) => {
          const p = pointers.current;
          if (!p.has(e.pointerId)) return;
          p.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (p.size === 2)
            zoom((start.current.scale * measure()) / start.current.d);
        }}
        onLostPointerCapture={remove}
        onPointerUp={remove}
        onPointerCancel={remove}
        onDoubleClick={() => zoom(scale === 1 ? 2 : 1)}
        style={{
          position: "absolute",
          inset: 0,
          cursor: "zoom-in",
          touchAction: "none",
        }}
      >
        <motion.svg
          width="100%"
          height="100%"
          viewBox="0 0 237 172"
          animate={{ scale }}
          transition={spring}
        >
          <circle cx={125} cy={74} r={38} fill={accent} />
          <circle cx={125} cy={74} r={29} fill="#fff1bf" />
          <path
            fill="#e98e63"
            d="M0 75 L25 64 36 77 62 72 119 96 208 68 237 93 V172 H0Z"
          />
          <path fill="#c85b44" d="M0 71 Q100 127 171 88 T237 81 V172H0Z" />
          <path fill="#802933" d="M0 118 Q92 88 137 120 T237 99 V172H0Z" />
          <path fill="#381935" d="M0 109 Q68 165 136 136 T237 124 V172H0Z" />
          <path
            stroke="#371522"
            strokeWidth="1.3"
            fill="none"
            d="M107 59q4 -2 6 1q2 -3 6 -2 M132 63q3 -2 5 1q1 -3 5 -2"
          />
        </motion.svg>
      </div>
      <div
        style={{
          ...row,
          position: "absolute",
          bottom: 10,
          right: 10,
          padding: 3,
          background: "#19111eb3",
          borderRadius: 20,
          color: "#fff",
          gap: 5,
          fontVariantNumeric: "tabular-nums",
          fontSize: 11,
        }}
      >
        <button
          style={{ ...action, width: 26, height: 26 }}
          onClick={() => zoom(scale - 0.5)}
          aria-label="Zoom out"
        >
          <Minus size={14} />
        </button>
        {scale.toFixed(1)}×
        <button
          style={{ ...action, width: 26, height: 26 }}
          onClick={() => zoom(scale + 0.5)}
          aria-label="Zoom in"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
