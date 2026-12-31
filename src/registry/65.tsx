"use client";
import { useState, useEffect, type CSSProperties } from "react";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useTransform,
  animate,
} from "motion/react";
import { UsersRound, Minus, Plus } from "lucide-react";

export const info = {
  hint: "Change the count",
  description: "Each digit rolls independently through carries and reversals.",
  accent: "#c4f83e",
  category: "Data",
  ease: [0.25, 0.96, 0.35, 1.08] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function RollingNumbers({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [count, setCount] = useState(1298);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setCount((v) => (v >= 1302 ? 1298 : v + 1));
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 785 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const control = {
    ...button,
    display: "grid",
    placeItems: "center",
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "#ffffff1f",
    color: "#fff",
  };
  return (
    <div
      style={{
        borderRadius: 29,
        padding: "20px",
        background: "#191a1c",
        color: "white",
        boxShadow: "0 16px 25px -15px #0004",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 5,
          fontWeight: 540,
          fontSize: 11,
          color: accent,
        }}
      >
        <UsersRound size={14} /> Followers
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          marginTop: 12,
        }}
      >
        <button
          aria-label="Decrease"
          onClick={() => setCount((v) => Math.max(0, v - 1))}
          disabled={count === 0}
          style={control}
        >
          <Minus size={16} />
        </button>
        <output
          aria-label={String(count)}
          style={{
            display: "flex",
            overflow: "hidden",
            gap: 2,
            height: 49,
            fontVariantNumeric: "tabular-nums",
            fontWeight: 600,
            fontSize: 34,
            letterSpacing: "-1px",
          }}
        >
          {String(count)
            .padStart(4, "0")
            .split("")
            .map((n, i) => (
              <span
                key={i}
                style={{
                  width: 28,
                  borderRadius: 6,
                  overflow: "hidden",
                  background: "#303133",
                }}
              >
                <Reel
                  digit={Number(n)}
                  duration={duration * (1 + 0.04 * i)}
                  ease={ease}
                />
              </span>
            ))}
        </output>
        <button
          aria-label="Increase"
          onClick={() => setCount((v) => Math.min(9999, v + 1))}
          disabled={count === 9999}
          style={{ ...control, background: accent, color: "#1c200d" }}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}

function Reel({
  digit,
  duration,
  ease,
}: {
  digit: number;
  duration: number;
  ease: NonNullable<Props["ease"]>;
}) {
  const value = useMotionValue(digit);
  // Route a carry from 9 to 0 through the next slot. A repeated 0 hides the seam.
  const y = useTransform(value, (n) => -49 * (((n % 10) + 10) % 10));
  useEffect(() => {
    const cycle = Math.round((value.get() - digit) / 10);
    const animation = animate(value, cycle * 10 + digit, { duration, ease });
    return () => animation.stop();
  }, [digit, duration, ease, value]);
  return (
    <motion.span style={{ display: "block", y }}>
      {Array.from({ length: 11 }, (_, i) => (
        <span
          aria-hidden="true"
          key={i}
          style={{ display: "grid", placeItems: "center", height: 49 }}
        >
          {i % 10}
        </span>
      ))}
    </motion.span>
  );
}
