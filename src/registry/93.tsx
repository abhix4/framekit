"use client";
import { gestureAt, useGesturePlayback } from "../trajectory";
import { useCallback, useRef, useState, type PointerEvent } from "react";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  animate,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowRight, RotateCcw } from "lucide-react";
export const info = {
  hint: "Swipe through steps",
  description:
    "Swipe a savings introduction. The chart, text and page marker follow your finger and snap together on release.",
  accent: "#11895c",
  category: "Transitions",
  spring: [235, 26, 1],
  threshold: 46,
};
const pages = [
  ["Start saving", "Set a goal and contribute weekly."],
  ["Earn interest", "See your balance grow daily."],
  ["Stay flexible", "Withdraw whenever you like."],
];
const clamp = (n: number, max = 1) => Math.max(0, Math.min(max, n));
function Bar({
  i,
  p,
  accent,
}: {
  i: number;
  p: MotionValue<number>;
  accent: string;
}) {
  const scaleY = useTransform(p, (v) => {
    const a = 10 + 2.5 * i,
      b = 6 + i * i * 0.19,
      c = 46 - i * 2.2;
    const phase = clamp(v, 2);
    // Let the change travel from left to right while keeping the endpoints exact.
    const t = phase % 1,
      lag = (i / 15 - 0.5) * 0.85 * t * (1 - t);
    return (
      (phase === 2
        ? c
        : phase < 1
          ? a + (b - a) * (t - lag)
          : b + (c - b) * (t + lag)) / 50
    );
  });
  return (
    <motion.span
      style={{
        height: 50,
        flex: 1,
        display: "block",
        background: accent,
        borderRadius: 2,
        opacity: 0.25 + i * 0.05,
        scaleY,
        transformOrigin: "50% 100%",
      }}
    />
  );
}
function Copy({ i, p }: { i: number; p: MotionValue<number> }) {
  const x = useTransform(p, (v) => (i - v) * 172);
  const opacity = useTransform(p, (v) => clamp(1 - Math.abs(i - v) * 1.65));
  const y = useTransform(p, (v) => Math.min(10, Math.abs(i - v) * 14));
  return (
    <motion.div style={{ position: "absolute", inset: 0, x, y, opacity }}>
      <strong
        style={{ fontSize: 19, letterSpacing: "-.045em", fontWeight: 620 }}
      >
        {pages[i][0]}
      </strong>
      <p
        style={{
          fontSize: 11,
          letterSpacing: "-.02em",
          color: "#5f6460",
          marginTop: 3,
        }}
      >
        {pages[i][1]}
      </p>
    </motion.div>
  );
}
type Props = {
  demo?: boolean;
  active?: boolean;
  speed?: number;
  accent?: string;
  stiffness?: number;
  damping?: number;
  mass?: number;
  threshold?: number;
};
export default function FluidOnboarding({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
  stiffness = 235,
  damping = 26,
  mass = 1,
  threshold = 46,
}: Props = {}) {
  const reduced = useReducedMotion();
  const [page, set] = useState(0);
  const phase = useMotionValue(0),
    x = useTransform(phase, (v) => v * 22);
  const scaleX = useTransform(
    phase,
    (v) => 1 + Math.sin(Math.PI * v) ** 2 * 0.65,
  );
  const touch = useRef<{
    id: number;
    origin: number;
    start: number;
    scale: number;
    t: number;
    x: number;
    v: number;
  } | null>(null);
  const settle = useCallback(
    (n: number) => {
      set(n);
      if (reduced) phase.jump(n);
      else
        animate(phase, n, {
          type: "spring",
          stiffness: stiffness * speed ** 2,
          damping: damping * speed,
          mass,
        });
    },
    [stiffness, damping, speed, mass, reduced, phase],
  );

  const path = [
    [0, 0],
    [165, 0],
    [356, 0.17],
    [643, 0.8],
    [786, 1.011],
    [890, 1],
    [2020, 1],
    [2250, 1.63],
    [2450, 1.995],
    [2530, 2],
    [3890, 2],
    [4070, 1.83],
    [4290, 1.11],
    [4430, 1],
    [5270, 1],
    [5590, 0.13],
    [5740, 0],
  ];
  const entry = useRef<number | null>(null);
  const rewind = useGesturePlayback(
    active && demo && !reduced,
    speed,
    6640,
    (t, dt) => {
      if (touch.current) return;
      if (entry.current === null) {
        phase.stop();
        entry.current = phase.get();
      } else if (t < dt) entry.current = 0;
      const value =
        gestureAt(path, t) + entry.current * Math.max(0, 1 - t / 610) ** 2;
      phase.set(value);
      const nearest = Math.round(value);
      if (page !== nearest) {
        set(nearest);
      }
    },
  );
  function move(n: number) {
    entry.current = null;
    rewind();
    settle(n);
  }
  function end(e: PointerEvent<HTMLDivElement>, cancelled = false) {
    const t = touch.current;
    if (!t || t.id !== e.pointerId) return;
    touch.current = null;
    const travel = (t.start - e.clientX) * t.scale;
    const v = e.timeStamp - t.t > 80 ? 0 : t.v;
    const proposed =
      Math.abs(travel) >= threshold || Math.abs(v) > 0.55
        ? Math.round(t.origin) + Math.sign(travel + v * 90)
        : Math.round(t.origin);
    move(cancelled ? page : clamp(proposed, 2));
  }
  return (
    <div
      style={{
        width: 245,
        padding: "22px 21px 14px",
        background: "white",
        borderRadius: 25,
        overflow: "hidden",
        boxShadow: "0 12px 25px -10px #18281a28,0 1px 3px #12281414",
        touchAction: "pan-y",
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          move(clamp(page + (e.key === "ArrowLeft" ? -1 : 1), 2));
        }
      }}
    >
      <div
        style={{ touchAction: "pan-y", cursor: "grab" }}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          phase.stop();
          touch.current = {
            id: e.pointerId,
            origin: phase.get(),
            start: e.clientX,
            x: e.clientX,
            t: e.timeStamp,
            v: 0,
            scale: 203 / e.currentTarget.getBoundingClientRect().width,
          };
        }}
        onPointerMove={(e) => {
          const t = touch.current;
          if (!t || t.id !== e.pointerId) return;
          const dt = Math.max(4, e.timeStamp - t.t);
          t.v +=
            (((t.x - e.clientX) * t.scale) / dt - t.v) *
            (1 - Math.exp(-dt / 32));
          t.t = e.timeStamp;
          t.x = e.clientX;
          const p =
            t.origin +
            Math.min(1, Math.max(-1, ((t.start - e.clientX) * t.scale) / 171));
          const edge = clamp(p, 2);
          phase.set(edge + 0.14 * Math.tanh((p - edge) * 2.5));
        }}
        onPointerUp={(e) => end(e)}
        onLostPointerCapture={(e) => end(e, true)}
        onPointerCancel={(e) => end(e, true)}
      >
        <div style={{ display: "flex", gap: 4, height: 50 }}>
          {Array.from({ length: 16 }, (_, i) => (
            <Bar i={i} p={phase} accent={accent} key={i} />
          ))}
        </div>
        <div style={{ position: "relative", height: 57, marginTop: 15 }}>
          {pages.map(([key], i) => (
            <Copy key={key} i={i} p={phase} />
          ))}
        </div>
      </div>
      <div
        style={{ display: "flex", alignItems: "center", position: "relative" }}
      >
        {pages.map(([name], i) => (
          <button
            key={name}
            aria-current={page === i ? "step" : undefined}
            type="button"
            aria-label={name}
            onClick={() => move(i)}
            style={{
              width: 22,
              height: 34,
              display: "grid",
              placeItems: "center",
            }}
          >
            <span
              style={{
                height: 6,
                width: 6,
                background: "#dadbdc",
                borderRadius: 4,
              }}
            />
          </button>
        ))}
        <motion.span
          style={{
            position: "absolute",
            width: 17,
            height: 6,
            borderRadius: 6,
            background: accent,
            left: 2.5,
            x,
            scaleX,
            pointerEvents: "none",
          }}
        />
        <motion.button
          type="button"
          aria-label={page === 2 ? "Restart" : "Next"}
          onClick={() => move((page + 1) % 3)}
          whileTap={{ scale: 0.92 }}
          style={{
            marginLeft: "auto",
            padding: "9px 15px",
            background: "#171717",
            color: "white",
            borderRadius: 20,
          }}
        >
          {page === 2 ? <RotateCcw size={16} /> : <ArrowRight size={16} />}
        </motion.button>
      </div>
    </div>
  );
}
