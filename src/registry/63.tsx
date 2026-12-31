"use client";
import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useReducedMotion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";

export const info = {
  hint: "Tap to replay",
  description:
    "Three score segments fill from their inner edges as the sleep score counts up.",
  accent: "#304df9",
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

const segments = [
  { start: 1, end: 71, ratio: 0.7 },
  { start: 73, end: 251, ratio: 1 },
  { start: 253, end: 359, ratio: 1 },
];
const inner = 45.6;
const thickness = 30.4;
const rad = (a: number) => (Math.PI * a) / 180;

// An annular sector has four rounded corners. Inset their centers at
// different angles for the two radii, keeping straight radial dividers.
function sector(start: number, end: number, width: number) {
  const outer = inner + Math.max(0.02, width);
  const corner = Math.min(9.5, (outer - inner) * 0.45);
  const a = rad(start),
    b = rad(end);
  const insetOuter = Math.asin(corner / (outer - corner));
  const insetInner = Math.asin(corner / (inner + corner));
  const arc = (r: number, angle: number) =>
    [82 + r * Math.sin(angle), 82 - r * Math.cos(angle)].join(" ");
  const fillet = " A" + corner + " " + corner + " 0 0 1 ";
  const top = (outer - corner) * Math.cos(insetOuter);
  const base = (inner + corner) * Math.cos(insetInner);
  return (
    "M" +
    arc(outer, a + insetOuter) +
    " A" +
    outer +
    " " +
    outer +
    " 0 0 1 " +
    arc(outer, b - insetOuter) +
    fillet +
    arc(top, b) +
    " L" +
    arc(base, b) +
    fillet +
    arc(inner, b - insetInner) +
    " A" +
    inner +
    " " +
    inner +
    " 0 0 0 " +
    arc(inner, a + insetInner) +
    fillet +
    arc(base, a) +
    " L" +
    arc(top, a) +
    fillet +
    arc(outer, a + insetOuter) +
    " Z"
  );
}

function Segment({
  index,
  color,
  time,
}: {
  index: number;
  color: string;
  time: MotionValue<number>;
}) {
  const { start, end, ratio } = segments[index];
  const path = useTransform(time, (t) =>
    sector(start, end, thickness * ratio * t),
  );
  const opacity = useTransform(time, [0, 0.02], [0, 1]);
  return (
    <g fill={color}>
      <path d={sector(start, end, thickness)} fillOpacity={0.25} />
      <motion.path d={path} style={{ opacity }} />
    </g>
  );
}

export default function ScoreRing({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const time = useMotionValue(1);
  const count = useTransform(time, (t) =>
    String(Math.round(94 * Math.max(0, Math.min(1, t)))),
  );
  const labelOpacity = useTransform(time, [0, 0.11, 0.7], [0, 0.18, 1]);
  const ringScale = useTransform(
    time,
    [0, 0.05, 0.28, 0.62, 0.95, 1],
    [0.26, 0.88, 0.975, 1, 1.006, 1],
  );
  const ringOpacity = useTransform(time, [0, 0.055], [0.08, 1]);
  const actual = useTransform(time, (t) => Math.max(0, Math.min(t, 1)));
  const playback = useRef<ReturnType<typeof animate> | null>(null);
  const automatic = useRef(false);

  useEffect(() => {
    if (!active || reduced || (automatic.current && !demo)) {
      playback.current?.pause();
      if (reduced) time.jump(1);
      return;
    }
    if (demo && !automatic.current) {
      automatic.current = true;
      playback.current = animate(time, [time.get(), 0, 0, 1, 1], {
        times: [0, 0.072, 0.136, 0.823, 1],
        duration: 2.36,
        repeat: Infinity,
        ease: ["easeIn", "linear", ease, "linear"],
      });
    }
    if (playback.current) {
      playback.current.speed = speed;
      playback.current.play();
    }
  }, [time, active, demo, ease, speed, reduced]);
  useEffect(() => () => playback.current?.stop(), []);
  function replay() {
    if (reduced) return;
    playback.current?.stop();
    automatic.current = false;
    playback.current = animate(time, [time.get(), 0, 0, 1], {
      times: [0, 0.084, 0.13, 1],
      duration: 1.89 / speed,
      ease: ["easeIn", "linear", ease],
    });
  }
  return (
    <motion.button
      type="button"
      aria-label="Replay sleep score, 94 out of 100"
      whileTap={{ scale: reduced ? 1 : 0.965 }}
      onClick={replay}
      style={{
        position: "relative",
        width: 190,
        height: 200,
        cursor: "pointer",
        background: "linear-gradient(#fff,#fdfdff)",
        border: "1px solid #e9ebef",
        padding: 0,
        borderRadius: 34,
        boxShadow: "0 2px 4px #101c4508,0 15px 28px -12px #10183820",
        font: "inherit",
        display: "grid",
        placeItems: "center",
        color: "#15151c",
      }}
    >
      <motion.svg
        width={164}
        height={164}
        viewBox="0 0 164 164"
        aria-hidden="true"
        style={{ scale: ringScale, opacity: ringOpacity }}
      >
        {["#fc695a", accent, "#02b2a1"].map((color, i) => (
          <Segment key={i} index={i} color={color} time={actual} />
        ))}
      </motion.svg>
      <motion.span
        data-score=""
        style={{
          position: "absolute",
          fontSize: 42,
          letterSpacing: "-2px",
          fontWeight: 690,
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
          opacity: labelOpacity,
        }}
      >
        {count}
      </motion.span>
    </motion.button>
  );
}
