"use client";
import { useId, useState, useEffect, type PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Heart, ChevronLeft, ChevronRight } from "lucide-react";

export const info = {
  hint: "Drag across the chart",
  description:
    "Scrub a week of heart rate data while a guide follows each sample.",
  accent: "#367bff",
  category: "Data",
  ease: [0.26, 0.85, 0.32, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weeks = [
  [72, 67, 84, 77, 80, 68, 74],
  [64, 76, 69, 72, 88, 75, 81],
].map((rates) =>
  rates.map((rate, i) => ({ rate, x: i * 34 + 10, y: 72 - (rate - 64) * 2.4 })),
);
const curves = weeks.map((points) =>
  points
    .map(({ x, y }, i) =>
      i === 0
        ? "M" + x + " " + y
        : " C" +
          (x - 18) +
          " " +
          points[i - 1].y +
          " " +
          (x - 16) +
          " " +
          y +
          " " +
          x +
          " " +
          y,
    )
    .join(""),
);

export default function InteractiveScrubbableChart({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [week, setWeek] = useState(1);
  const [day, setDay] = useState(4);
  const points = weeks[week];
  const curve = curves[week];
  const [held, setHeld] = useState(false);
  const id = useId();
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setDay((index) => (index + 1) % 7);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 630 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const timer = window.setInterval(() => setWeek((v) => 1 - v), 4410 / speed);
    return () => window.clearInterval(timer);
  }, [demo, active, reduced, speed]);
  const { x, y, rate } = points[day];
  function scrub(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const position = ((event.clientX - box.left) * 224) / box.width;
    setDay(Math.max(0, Math.min(6, Math.round((position - 10) / 34))));
  }
  const travel = { duration: held ? duration * 0.23 : duration * 0.88, ease };
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 264,
        padding: "16px 19px 14px",
        color: "#1b1c1f",
        userSelect: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 12,
          fontWeight: 550,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <Heart size={14} fill={accent} stroke={accent} />
          Heart rate
        </div>
        <button
          type="button"
          aria-label={week ? "Previous week" : "Next week"}
          onClick={() => setWeek((v) => 1 - v)}
          style={{
            border: 0,
            padding: 0,
            cursor: "pointer",
            background: "none",
            color: "#76777e",
            fontSize: 11,
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >
          {week === 1 && <ChevronLeft size={12} />}
          {labels[day]}, Jun {3 + 7 * week + day}
          {week === 0 && <ChevronRight size={12} />}
        </button>
      </div>
      <div
        style={{
          display: "flex",
          gap: 5,
          alignItems: "baseline",
          marginTop: 5,
        }}
      >
        <strong
          style={{
            fontSize: 31,
            letterSpacing: "-1.8px",
            lineHeight: 1.15,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {rate}
        </strong>
        <span style={{ fontSize: 12, color: "#8a8a8e", fontWeight: 500 }}>
          bpm
        </span>
      </div>
      <div
        role="slider"
        aria-label="Heart rate by day"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={6}
        aria-valuenow={day}
        aria-valuetext={labels[day] + ", " + rate + " beats per minute"}
        onKeyDown={(event) => {
          if (event.key === "PageDown" || event.key === "PageUp") {
            event.preventDefault();
            setWeek(event.key === "PageUp" ? 0 : 1);
            return;
          }
          const keys: Record<string, number> = {
            Home: 0,
            End: 6,
            ArrowLeft: day - 1,
            ArrowRight: day + 1,
            ArrowUp: day + 1,
            ArrowDown: day - 1,
          };
          if (event.key in keys) {
            event.preventDefault();
            setDay(Math.min(6, Math.max(0, keys[event.key])));
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setHeld(true);
          scrub(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) scrub(e);
        }}
        onLostPointerCapture={() => setHeld(false)}
        style={{ cursor: "ew-resize", touchAction: "pan-y" }}
      >
        <svg
          viewBox="0 0 224 106"
          width="100%"
          style={{ display: "block", overflow: "visible" }}
        >
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={accent} stopOpacity={0.23} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </linearGradient>
          </defs>
          {[12, 46, 80].map((pos) => (
            <path
              key={pos}
              d={"M0 " + pos + "h224"}
              stroke="#ededf0"
              strokeDasharray="3 3"
            />
          ))}
          <motion.path
            initial={false}
            animate={{ d: curve + " L214 85H10Z" }}
            transition={travel}
            fill={"url(#" + id + ")"}
          />
          <motion.path
            initial={false}
            animate={{ d: curve }}
            transition={travel}
            fill="none"
            stroke={accent}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          {points.map(({ x }, i) => (
            <text
              key={x}
              x={x}
              y={102}
              textAnchor="middle"
              fontSize="10"
              fill={i === day ? accent : "#87888d"}
              fontWeight={i === day ? 700 : 500}
            >
              {labels[i][0]}
            </text>
          ))}
          <motion.g initial={false} animate={{ x }} transition={travel}>
            <path
              d="M0 3V84"
              stroke={accent}
              strokeOpacity=".48"
              strokeDasharray="3 2"
            />
            <motion.g initial={false} animate={{ y }} transition={travel}>
              <motion.circle
                initial={false}
                animate={{ r: held ? 14 : 10 }}
                transition={travel}
                fill={accent}
                fillOpacity={0.17}
              />
              <circle r="5" stroke={accent} fill="#fff" strokeWidth="3" />
            </motion.g>
          </motion.g>
        </svg>
      </div>
    </div>
  );
}
