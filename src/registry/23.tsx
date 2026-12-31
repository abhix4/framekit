"use client";
import { useRef, useState, type PointerEvent } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { Headphones, BatteryCharging, Smartphone, Watch } from "lucide-react";
import { gestureAt, useGesturePlayback } from "../trajectory";

export const info = {
  hint: "Pull the island down",
  description:
    "The battery indicator unfolds under your finger. Reverse mid-pull, or flick to settle the three gauges.",
  accent: "#60e78f",
  category: "Navigation",
  spring: [440, 34, 1],
};
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const levels = [86, 71, 52];
const path = [
  [0, 0],
  [92, 0],
  [283, 0.16],
  [388, 0.27],
  [480, 0.15],
  [618, -0.015],
  [752, 0],
  [1000, 0],
  [1100, 0.16],
  [1270, 0.71],
  [1395, 1.026],
  [1570, 1],
  [2730, 1],
  [2890, 0.73],
  [3060, 0.21],
  [3180, -0.024],
  [3340, 0],
];
function Device({
  index,
  phase,
  accent,
}: {
  index: number;
  phase: MotionValue<number>;
  accent: string;
}) {
  const level = levels[index],
    Icon = [Headphones, Smartphone, Watch][index];
  const appear = useTransform(phase, [0.24 + 0.073 * index, 0.9], [0, 1]);
  const scale = useTransform(appear, [0, 1], [0.56, 1]);
  const y = useTransform(appear, [0, 1], [14, 0]);
  const x = useTransform(appear, [0, 1], [(1 - index) * 36, 0]);
  const length = useTransform(
    appear,
    (v) => (level / 100) * v * v * (3 - 2 * v),
  );
  return (
    <motion.span
      style={{
        display: "grid",
        placeItems: "center",
        gap: 7,
        fontSize: 12,
        fontWeight: 590,
        scale,
        y,
        x,
        opacity: appear,
      }}
    >
      <span
        style={{
          display: "grid",
          placeItems: "center",
          position: "relative",
          width: 58,
          height: 58,
        }}
      >
        <svg
          style={{ position: "absolute", transform: "rotate(-90deg)" }}
          width="58"
          height="58"
        >
          <circle
            cx="29"
            cy="29"
            r="26"
            stroke="#303034"
            strokeWidth="4"
            fill="none"
          />
          <motion.circle
            cx="29"
            cy="29"
            r="26"
            stroke={accent}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            style={{ pathLength: length }}
          />
        </svg>
        <Icon size={23} />
      </span>
      {level}%
    </motion.span>
  );
}
export default function DynamicIsland({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  stiffness = 440,
  damping = 34,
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
  const phase = useMotionValue(0);
  const reduced = useReducedMotion();
  const [open, show] = useState(false);
  const entry = useRef<number | null>(null);
  const grip = useRef<{
    id: number;
    initial: number;
    start: number;
    unit: number;
    last: number;
    time: number;
    v: number;
    moved: boolean;
  } | null>(null);
  const width = useTransform(phase, (p) => 151 + 109 * p);
  const height = useTransform(phase, (p) => 43 + 83 * p);
  const radius = useTransform(phase, (p) => 22 + 12 * clamp(p * 1.5));
  const opacity = useTransform(phase, [0.05, 0.37], [1, 0]);
  const scale = useTransform(opacity, [0, 1], [0.74, 1]);
  const rewind = useGesturePlayback(
    active && demo && !reduced,
    speed,
    4070,
    (ms, dt) => {
      if (grip.current) return;
      if (entry.current === null) {
        phase.stop();
        entry.current = phase.get();
      } else if (ms < dt) entry.current = 0;
      const p =
        gestureAt(path, ms) + entry.current * Math.max(0, 1 - ms / 600) ** 2;
      phase.set(p);
      if (open !== p > 0.5) show(p > 0.5);
    },
  );
  function settle(value: boolean, v = 0) {
    entry.current = null;
    rewind();
    show(value);
    if (reduced) phase.jump(Number(value));
    else
      animate(phase, Number(value), {
        type: "spring",
        stiffness: stiffness * speed ** 2,
        damping: damping * speed,
        mass,
        velocity: Math.max(-5, Math.min(5, v)),
      });
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const p = grip.current;
    if (!p || p.id !== e.pointerId) return;
    const dy = (e.clientY - p.start) * p.unit;
    if (!p.moved && Math.abs(dy) < 3) return;
    p.moved = true;
    const dt = Math.max(4, e.timeStamp - p.time);
    p.v +=
      (((e.clientY - p.last) * p.unit * 1000) / (dt * 78) - p.v) *
      (1 - Math.exp(-dt / 32));
    p.last = e.clientY;
    p.time = e.timeStamp;
    const raw = p.initial + dy / 78,
      bounded = clamp(raw);
    phase.set(bounded + 0.082 * Math.tanh((raw - bounded) / 0.19));
  }
  function release(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    const p = grip.current;
    if (!p || p.id !== e.pointerId) return;
    if (!cancel && p.last !== e.clientY) move(e);
    grip.current = null;
    const velocity = e.timeStamp - p.time > 76 || cancel ? 0 : p.v;
    const next =
      phase.get() + Math.max(-0.4, Math.min(0.4, velocity * 0.103)) > 0.5;
    settle(cancel ? open : p.moved ? next : !open, velocity);
  }
  return (
    <motion.button
      type="button"
      aria-expanded={open}
      aria-label={
        open
          ? "Device battery levels, headphones 86%, phone 71%, watch 52%"
          : "Device battery levels"
      }
      onKeyDown={(e) => {
        if (["ArrowDown", "ArrowUp", "Escape"].includes(e.key)) {
          e.preventDefault();
          settle(e.key === "ArrowDown");
        }
      }}
      onClick={(e) => {
        if (!e.detail) settle(!open);
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        const el = e.currentTarget;
        el.setPointerCapture(e.pointerId);
        phase.stop();
        grip.current = {
          id: e.pointerId,
          initial: phase.get(),
          unit: el.offsetWidth / el.getBoundingClientRect().width,
          start: e.clientY,
          last: e.clientY,
          time: e.timeStamp,
          v: 0,
          moved: false,
        };
      }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={(e) => release(e, true)}
      onLostPointerCapture={(e) => release(e, true)}
      whileTap={reduced ? undefined : { scale: 0.976 }}
      transition={{ type: "spring", stiffness: 610, damping: 34 }}
      style={{
        position: "relative",
        overflow: "hidden",
        width,
        height,
        borderRadius: radius,
        display: "grid",
        placeItems: "center",
        color: "white",
        background: "#080809",
        boxShadow: "0 15px 26px -12px #14162249,0 3px 6px -3px #14162230",
        touchAction: "none",
        cursor: "grab",
        border: 0,
        padding: 0,
      }}
    >
      <motion.span
        style={{
          opacity,
          scale,
          position: "absolute",
          display: "flex",
          alignItems: "center",
          width: 116,
        }}
      >
        <Headphones size={19} />
        <span
          style={{
            display: "flex",
            alignItems: "center",
            marginLeft: "auto",
            gap: 4,
            color: accent,
            fontWeight: 580,
            fontSize: 13,
          }}
        >
          86% <BatteryCharging size={20} />
        </span>
      </motion.span>
      <span style={{ position: "absolute", display: "flex", gap: 18 }}>
        {levels.map((_, index) => (
          <Device key={index} index={index} phase={phase} accent={accent} />
        ))}
      </span>
    </motion.button>
  );
}
