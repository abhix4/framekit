"use client";
import { useState, useEffect } from "react";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useTransform,
  animate,
} from "motion/react";
import { MoveHorizontal } from "lucide-react";

export const info = {
  hint: "Slide to adjust",
  description:
    "A rotating indicator sweeps through a graduated investment gauge.",
  accent: "#58bc48",
  category: "Data",
  ease: [0.3, 0.7, 0.4, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

export default function CircularGauge({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [value, setValue] = useState(71);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setValue((v) => (v === 71 ? 24 : v === 24 ? 92 : 71));
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const count = useMotionValue(71);
  const display = useTransform(count, (x) => String(Math.round(x * 10)));
  const indicator = useTransform(count, (x) => {
    const angle = ((x * 2.7 - 135) * Math.PI) / 180;
    return (
      "M" +
      (86 + 76 * Math.sin(angle)) +
      " " +
      (86 - 76 * Math.cos(angle)) +
      " l" +
      -26 * Math.sin(angle) +
      " " +
      26 * Math.cos(angle)
    );
  });
  const progress = useTransform(count, (x) => x / 100);
  useEffect(() => {
    const anim = animate(count, value, {
      duration: demo ? duration * 2.5 : duration * 0.4,
      ease,
    });
    return () => anim.stop();
  }, [value, count, duration, demo, ease]);
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 209,
        height: 187,
        position: "relative",
        display: "grid",
        placeItems: "center",
        color: "#161913",
      }}
    >
      <svg width={172} height={172}>
        <g fill="none" strokeWidth={24}>
          <path d="M42.16 129.84 A62 62 0 1 1 129.84 129.84" stroke="#eef0ea" />
          <motion.path
            d="M42.16 129.84 A62 62 0 1 1 129.84 129.84"
            stroke={accent}
            style={{ pathLength: progress }}
          />
        </g>
        {Array.from({ length: 51 }, (_, i) => (
          <path
            key={i}
            d={"M86 6v" + (i % 5 ? 2 : 5)}
            stroke="#98a08d"
            transform={"rotate(" + (i * 5.4 - 135) + " 86 86)"}
          />
        ))}
        <motion.path
          d={indicator}
          stroke="white"
          strokeWidth={7}
          strokeLinecap="round"
        />
        <motion.path
          d={indicator}
          stroke="#263220"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          textAlign: "center",
          fontSize: 11,
          color: "#788076",
          fontWeight: 530,
        }}
      >
        <motion.strong
          style={{
            display: "block",
            fontSize: 34,
            color: "#21281f",
            letterSpacing: "-1.5px",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {display}
        </motion.strong>
        Portfolio
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 17,
          left: 35,
          right: 35,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 11,
          color: "#788076",
        }}
      >
        <span>0</span>
        <MoveHorizontal size={15} />
        <span>1000</span>
      </div>
      <input
        type="range"
        value={value}
        onChange={(e) => setValue(+e.target.value)}
        aria-label="Portfolio score"
        aria-valuetext={String(value * 10)}
        style={{
          opacity: 0,
          width: "100%",
          height: "100%",
          cursor: "grab",
          margin: 0,
          position: "absolute",
          inset: 0,
        }}
      />
    </div>
  );
}
