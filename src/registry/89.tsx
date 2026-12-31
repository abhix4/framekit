"use client";
import { useId, useState, useEffect, type PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";

export const info = {
  hint: "Rotate to set minutes",
  description: "A circular time picker snaps to one-minute intervals.",
  accent: "#ef7844",
  category: "Inputs",
  ease: [0.25, 1, 0.3, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

export default function TimeDial({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [minutes, setMinutes] = useState(22);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setMinutes((v) => (v === 22 ? 45 : v === 45 ? 9 : 22));
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const id = useId();
  function turn(e: PointerEvent<HTMLDivElement>) {
    const { width, height, left, top } =
      e.currentTarget.getBoundingClientRect();
    const x = e.clientX - left - width / 2,
      y = e.clientY - top - height / 2;
    if (Math.hypot(x, y) < width * 0.2) return;
    setMinutes(Math.round((Math.atan2(x, -y) * 30) / Math.PI + 60) % 60);
  }
  const motionStyle = { duration: demo ? duration * 1.45 : 0, ease };
  return (
    <div
      role="slider"
      aria-label="Time in minutes"
      aria-valuemin={0}
      aria-valuemax={59}
      aria-valuenow={minutes}
      tabIndex={0}
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 196,
        height: 196,
        position: "relative",
        display: "grid",
        placeItems: "center",
        touchAction: "none",
        userSelect: "none",
        cursor: "grab",
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        turn(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) turn(e);
      }}
      onKeyDown={(e) => {
        const keys: Record<string, number> = {
          Home: 0,
          End: 59,
          ArrowRight: minutes + 1,
          ArrowUp: minutes + 1,
          ArrowLeft: minutes - 1,
          ArrowDown: minutes - 1,
        };
        if (e.key in keys) {
          e.preventDefault();
          setMinutes((keys[e.key] + 60) % 60);
        }
      }}
    >
      <svg width={184} height={184}>
        <defs>
          <linearGradient id={id}>
            <stop stopColor={accent} stopOpacity=".25" />
            <stop offset="1" stopColor={accent} />
          </linearGradient>
        </defs>
        <circle
          cx={92}
          cy={92}
          r={75}
          fill="none"
          stroke="#f3f3f5"
          strokeWidth={18}
        />
        <motion.circle
          cx={92}
          cy={92}
          r={75}
          fill="none"
          stroke={"url(#" + id + ")"}
          strokeWidth={18}
          initial={false}
          animate={{ pathLength: minutes / 60 }}
          transition={motionStyle}
          style={{ rotate: -90, transformOrigin: "center" }}
        />
        {Array.from({ length: 60 }, (_, i) => (
          <path
            key={i}
            d={"M92 12v" + (i % 5 ? 5 : 10)}
            transform={"rotate(" + i * 6 + " 92 92)"}
            stroke="#282a30"
            strokeOpacity={i % 5 ? 0.25 : 0.6}
            strokeWidth={i % 5 ? 1 : 1.5}
            strokeLinecap="round"
          />
        ))}
      </svg>
      <motion.div
        initial={false}
        animate={{ rotate: minutes * 6 }}
        transition={motionStyle}
        style={{ position: "absolute", inset: 0 }}
      >
        <div
          style={{
            position: "absolute",
            left: 86,
            top: 11,
            width: 22,
            height: 22,
            border: "4px solid white",
            borderRadius: "50%",
            background: accent,
            boxShadow: "0 1px 5px #0003",
          }}
        />
      </motion.div>
      <div
        style={{
          position: "absolute",
          textAlign: "center",
          color: "#86868e",
          fontSize: 12,
          fontWeight: 550,
        }}
      >
        <strong
          style={{
            display: "block",
            fontSize: 42,
            letterSpacing: "-2px",
            color: "#1e1f23",
            lineHeight: 1.05,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {String(minutes).padStart(2, "0")}
        </strong>
        minutes
      </div>
    </div>
  );
}
