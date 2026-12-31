"use client";
import { useState, useEffect, type CSSProperties } from "react";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useTransform,
  animate,
} from "motion/react";

export const info = {
  hint: "Tap to replay",
  description:
    "Three score segments grow while the center counter settles on the same beat.",
  accent: "#3c52fd",
  category: "Data",
  ease: [0.2, 0.62, 0.26, 1] as [number, number, number, number],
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
export default function ScoreRing({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [replay, run] = useState(0);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      run((n) => n + 1);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 2360 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const count = useMotionValue(94);
  const score = useTransform(count, (x) => String(Math.round(x)));
  const progress = useTransform(count, (x) => x / 94);
  const scale = useTransform(progress, [0, 0.5, 1], [0.94, 1.02, 1]);
  const tracks = [
    { color: "#ff686c", span: 66, start: -86 },
    { color: accent, span: 159, start: -12 },
    { color: "#08be9d", span: 111, start: 155 },
  ];
  useEffect(() => {
    if (!active || replay === 0) return;
    count.set(0);
    const anim = animate(count, 94, { duration: duration * 3.2, ease });
    return () => anim.stop();
  }, [count, duration, active, replay, ease]);
  return (
    <button
      type="button"
      style={{
        ...button,
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 188,
        height: 196,
        color: "#1e2031",
        display: "grid",
        placeItems: "center",
        position: "relative",
      }}
      onClick={() => run((n) => n + 1)}
      aria-label="Replay sleep score, 94 out of 100"
    >
      <motion.svg
        style={{ scale }}
        width={162}
        height={162}
        viewBox="0 0 162 162"
      >
        {tracks.map(({ color, span, start }) => {
          const angle = (n: number) => (n * Math.PI) / 180;
          const p = (n: number) => [
            81 + 65 * Math.cos(angle(n)),
            81 + 65 * Math.sin(angle(n)),
          ];
          const d =
            "M" +
            p(start + 6.8).join(" ") +
            " A65 65 0 0 1 " +
            p(start + span - 6.8).join(" ");
          return (
            <g
              key={start}
              stroke={color}
              strokeLinecap="round"
              strokeWidth={19}
              fill="none"
            >
              <path strokeOpacity=".17" d={d} />
              <motion.path d={d} style={{ pathLength: progress }} />
            </g>
          );
        })}
      </motion.svg>
      <span
        style={{
          position: "absolute",
          fontSize: 11,
          color: "#757589",
          fontWeight: 550,
        }}
      >
        <motion.span
          style={{
            display: "block",
            fontSize: 43,
            fontWeight: 710,
            color: "#181827",
            lineHeight: 1.05,
            letterSpacing: "-2px",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {score}
        </motion.span>
        Sleep score
      </span>
    </button>
  );
}
