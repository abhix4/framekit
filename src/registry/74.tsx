"use client";
import { gestureAt, useGesturePlayback } from "../trajectory";
import { useState, useRef, useCallback, type PointerEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Timer, Footprints, Goal, Play, RotateCcw } from "lucide-react";

export const info = {
  hint: "Swipe between pages",
  description:
    "Drag a row of widgets. Release gently or flick to snap to the next page.",
  accent: "#fb753c",
  category: "Transitions",
  threshold: 44,
  ease: [0.15, 0.85, 0.22, 1] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  threshold?: number;
  ease?: [number, number, number, number];
};
const pages = ["Focus timer", "Weekly goal", "Daily steps"];
const stride = 195;
const bound = (n: number) => Math.max(0, Math.min(2, n));

function Widget({
  index,
  position,
  color,
}: {
  index: number;
  position: MotionValue<number>;
  color: string;
}) {
  const relative = useTransform(position, (p) => index - p);
  const x = useTransform(relative, (d) => d * stride);
  const scale = useTransform(relative, [-1, 0, 1], [0.875, 1, 0.875]);
  const opacity = useTransform(
    relative,
    [-1, -0.58, 0, 0.58, 1],
    [0.65, 0.88, 1, 0.88, 0.65],
  );
  const displacement = useTransform(relative, (d) => -d * 14);
  const ContentIcon = [Timer, Goal, Footprints][index];
  return (
    <motion.div
      style={{
        position: "absolute",
        left: 42,
        top: 0,
        width: 166,
        height: 105,
        borderRadius: 23,
        overflow: "hidden",
        padding: "13px 17px",
        color: "white",
        x,
        scale,
        opacity,
        background:
          "linear-gradient(145deg,color-mix(in srgb, white 23%," +
          color +
          ")," +
          color +
          " 61%,color-mix(in srgb,black 8%," +
          color +
          "))",
        boxShadow: "inset 0 1px 2px #fff5,0 9px 16px -9px " + color + "87",
      }}
    >
      <motion.div style={{ x: displacement }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 590,
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <ContentIcon size={14} />
          {["Focus", "On track", "Steps"][index]}
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 30,
            letterSpacing: "-1.4px",
            fontWeight: 630,
            lineHeight: 1.1,
          }}
        >
          {["25:00", "68%", "8,230"][index]}
        </div>
        {index === 0 ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginTop: 9,
            }}
          >
            <div
              style={{
                height: 4,
                width: 84,
                borderRadius: 5,
                background: "#fff6",
              }}
            >
              <div
                style={{
                  height: 4,
                  width: 54,
                  borderRadius: 5,
                  background: "white",
                }}
              />
            </div>
            <RotateCcw size={13} />
            <Play size={13} fill="white" />
          </div>
        ) : index === 1 ? (
          <svg
            width={55}
            height={55}
            style={{ position: "absolute", right: -4, top: 8 }}
          >
            <circle
              cx={27}
              cy={27}
              r={22}
              fill="none"
              stroke="#fff4"
              strokeWidth={7}
            />
            <circle
              cx={27}
              cy={27}
              r={22}
              fill="none"
              stroke="#fff"
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray="94 140"
              transform="rotate(-90 27 27)"
            />
          </svg>
        ) : (
          <div
            style={{ display: "flex", alignItems: "end", height: 26, gap: 3 }}
          >
            {[8, 11, 6, 16, 24, 14, 18, 7, 15, 20, 23, 10, 18, 4, 13, 22].map(
              (v, i) => (
                <span
                  key={i}
                  style={{
                    height: v,
                    background: i === 15 ? "#fff" : "#ffffff86",
                    borderRadius: 2,
                    flex: 1,
                  }}
                />
              ),
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function SwipePage({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
  threshold = info.threshold,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 1 / speed : 0;
  const [page, setPage] = useState(0);
  const position = useMotionValue(0);
  const anchor = useRef<{
    id: number;
    start: number;
    unit: number;
    origin: number;
    time: number;
    last: number;
    velocity: number;
  } | null>(null);
  const next = useRef(0);
  const settle = useCallback(
    (n: number) => {
      next.current = bound(n);
      setPage(next.current);
      if (duration)
        animate(position, next.current, { duration: 0.49 * duration, ease });
      else position.jump(next.current);
    },
    [position, duration, ease],
  );

  const path = [
    [0, 0],
    [115, 0],
    [250, 0.12],
    [390, 0.26],
    [453, 0.24],
    [620, 0.01],
    [722, 0],
    [1010, 0],
    [1190, 0.32],
    [1390, 0.94],
    [1570, 1],
    [2210, 1],
    [2380, 1.3],
    [2580, 1.97],
    [2680, 2],
    [3660, 2],
    [3920, 1.33],
    [4100, 1],
    [4720, 1],
    [4890, 0.56],
    [5010, 0.06],
    [5160, 0],
  ];
  const entry = useRef<number | null>(null);
  const rewind = useGesturePlayback(
    active && demo && !reduced,
    speed,
    5880,
    (t, dt) => {
      if (anchor.current) return;
      if (entry.current === null) {
        position.stop();
        entry.current = position.get();
      } else if (t < dt) entry.current = 0;
      const value =
        gestureAt(path, t) + entry.current * Math.max(0, 1 - t / 610) ** 2;
      position.set(value);
      const nearest = Math.round(value);
      if (page !== nearest) {
        next.current = nearest;
        setPage(nearest);
      }
    },
  );
  function snap(n: number) {
    entry.current = null;
    rewind();
    settle(n);
  }
  function release(e: PointerEvent<HTMLDivElement>, cancel = false) {
    const a = anchor.current;
    if (!a || a.id !== e.pointerId) return;
    const dx = (e.clientX - a.start) * a.unit;
    const flick =
      Math.abs(dx) > 8 &&
      e.timeStamp - a.time < 70 &&
      Math.abs(a.velocity) > 0.48;
    const n = cancel
      ? Math.round(a.origin)
      : flick
        ? Math.round(a.origin) - Math.sign(a.velocity)
        : Math.abs(dx) > threshold
          ? Math.round(a.origin) - Math.sign(dx)
          : Math.round(a.origin);
    anchor.current = null;
    snap(n);
  }
  return (
    <div
      style={{
        width: 252,
        padding: "16px 0 11px",
        background: "#fff",
        color: "#202126",
        border: "1px solid #eaebef",
        borderRadius: 26,
        boxShadow: "0 2px 4px #101c4508,0 15px 28px -12px #10183820",
        overflow: "hidden",
        userSelect: "none",
      }}
    >
      <div
        tabIndex={0}
        role="group"
        aria-label="Widgets"
        style={{ touchAction: "pan-y", cursor: "grab", outlineOffset: -2 }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            snap(page + (e.key === "ArrowLeft" ? -1 : 1));
          }
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          position.stop();
          e.currentTarget.setPointerCapture(e.pointerId);
          anchor.current = {
            id: e.pointerId,
            start: e.clientX,
            origin: position.get(),
            unit: 250 / e.currentTarget.getBoundingClientRect().width,
            time: e.timeStamp,
            last: e.clientX,
            velocity: 0,
          };
        }}
        onPointerMove={(e) => {
          const a = anchor.current;
          if (!a || a.id !== e.pointerId) return;
          const px = (e.clientX - a.start) * a.unit;
          const target = a.origin - px / stride;
          const local = Math.max(
            Math.round(a.origin) - 1,
            Math.min(Math.round(a.origin) + 1, target),
          );
          const clamped = bound(local);
          position.set(clamped + 0.21 * Math.tanh((target - clamped) * 1.5));
          a.velocity =
            ((e.clientX - a.last) * a.unit) / Math.max(1, e.timeStamp - a.time);
          a.last = e.clientX;
          a.time = e.timeStamp;
        }}
        onPointerUp={(e) => release(e)}
        onPointerCancel={(e) => release(e, true)}
        onLostPointerCapture={(e) => release(e, true)}
      >
        <motion.div
          key={page}
          initial={{ opacity: 0.45, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 * duration, ease }}
          style={{
            textAlign: "center",
            fontSize: 14,
            fontWeight: 630,
            letterSpacing: "-.3px",
            marginBottom: 14,
          }}
        >
          {pages[page]}
        </motion.div>
        <div style={{ height: 105, position: "relative" }}>
          {[accent, "#8763e8", "#1eb389"].map((color, i) => (
            <Widget index={i} key={i} position={position} color={color} />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 10 }}>
        {pages.map((name, i) => (
          <button
            key={name}
            aria-label={name}
            aria-pressed={i === page}
            type="button"
            onClick={() => snap(i)}
            style={{
              padding: 5,
              border: 0,
              background: "none",
              cursor: "pointer",
            }}
          >
            <motion.div
              initial={false}
              animate={{
                width: i === page ? 12 : 6,
                backgroundColor: i === page ? "#242427" : "#d7d7dd",
              }}
              transition={{ duration: 0.22 * duration, ease }}
              style={{ height: 6, borderRadius: 8 }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
