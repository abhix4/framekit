"use client";
import { useState, useRef, useEffect } from "react";
import {
  motion,
  animate,
  useReducedMotion,
  useMotionValue,
  useMotionValueEvent,
} from "motion/react";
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

  const reduced = useReducedMotion();
  const [scale, set] = useState(1);
  const factor = useMotionValue(1),
    x = useMotionValue(0),
    y = useMotionValue(0);
  useMotionValueEvent(factor, "change", (v) =>
    set(Math.max(1, Math.min(4, Math.round(v * 10) / 10))),
  );
  type Point = { x: number; y: number };
  const pointers = useRef(new Map<number, Point>());
  const start = useRef({ scale: 1, d: 1, x: 0, y: 0, cx: 0, cy: 0 });
  const local = (event: React.PointerEvent<HTMLDivElement>) => {
    const r = event.currentTarget.getBoundingClientRect();
    return {
      x: 237 * ((event.clientX - r.left) / r.width - 0.5),
      y: 172 * ((event.clientY - r.top) / r.height - 0.5),
    };
  };
  function measure() {
    const [a, b = a] = [...pointers.current.values()];
    return {
      d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      cx: (a.x + b.x) / 2,
      cy: (a.y + b.y) / 2,
    };
  }
  function reset() {
    start.current = {
      ...measure(),
      scale: factor.get(),
      x: x.get(),
      y: y.get(),
    };
  }
  const limit = (v: number, max: number) => Math.max(-max, Math.min(max, v));
  function zoom(n: number, cx = 0, cy = 0) {
    const target = Math.max(1, Math.min(4, n)),
      ratio = target / factor.get();
    const left = limit(cx - (cx - x.get()) * ratio, (target - 1) * 118.5);
    const top = limit(cy - (cy - y.get()) * ratio, (target - 1) * 86);
    if (reduced) {
      factor.jump(target);
      x.jump(left);
      y.jump(top);
    } else {
      animate(factor, target, spring);
      animate(x, left, spring);
      animate(y, top, spring);
    }
  }
  function remove(e: React.PointerEvent<HTMLDivElement>) {
    if (!pointers.current.delete(e.pointerId)) return;
    // Keep the last finger registered when the pinch turns into a pan.
    if (pointers.current.size) reset();
    else zoom(factor.get());
  }
  useEffect(() => {
    if (!active || !demo || reduced) return;
    const opts = {
      duration: 4.7 / speed,
      times: [0, 0.05, 0.17, 0.24, 0.42, 0.54, 0.66, 0.78, 0.89, 1],
      ease: "easeInOut",
      repeat: Infinity,
    } as const;
    const run = (v: typeof factor, path: number[]) =>
      animate(v, path, { ...opts, times: [...opts.times] });
    const clips = [
      run(factor, [1, 1, 1.8, 2.55, 2.42, 2.42, 1.75, 1.2, 1, 1]),
      run(x, [0, 0, -6, -12, -20, 47, 24, 5, 0, 0]),
      run(y, [0, 0, 8, 18, 20, 11, 6, 3, 0, 0]),
    ];
    return () => clips.forEach((clip) => clip.stop());
  }, [active, demo, reduced, x, y, factor, speed]);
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
          if (e.button !== 0 || pointers.current.size >= 2) return;
          x.stop();
          y.stop();
          factor.stop();
          e.currentTarget.setPointerCapture(e.pointerId);
          pointers.current.set(e.pointerId, local(e));
          reset();
        }}
        onPointerMove={(e) => {
          if (!pointers.current.has(e.pointerId)) return;
          pointers.current.set(e.pointerId, local(e));
          const p = start.current,
            next = measure();
          const value = Math.max(1, Math.min(4, (p.scale * next.d) / p.d));
          factor.set(value);
          // Transform around the pinch centroid instead of the frame center.
          x.set(
            limit(
              next.cx - ((p.cx - p.x) * value) / p.scale,
              (value - 1) * 118.5,
            ),
          );
          y.set(
            limit(next.cy - ((p.cy - p.y) * value) / p.scale, (value - 1) * 86),
          );
        }}
        onPointerUp={remove}
        onPointerCancel={remove}
        onLostPointerCapture={remove}
        onDoubleClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          zoom(
            scale > 1 ? 1 : 2.45,
            237 * ((e.clientX - r.left) / r.width - 0.5),
            172 * ((e.clientY - r.top) / r.height - 0.5),
          );
        }}
        style={{
          position: "absolute",
          inset: 0,
          cursor: scale > 1 ? "grab" : "zoom-in",
          touchAction: "none",
        }}
      >
        <motion.div
          style={{
            position: "absolute",
            inset: 0,
            x,
            y,
            scale: factor,
            background: "linear-gradient(#ffcd93,#ffe8c6)",
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 237 172">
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
          </svg>
        </motion.div>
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
