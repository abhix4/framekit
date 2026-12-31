"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";

export const info = {
  hint: "Drag across the chart",
  description:
    "Follow a heart-rate curve between samples, then release to settle on a day. Switch weeks with the date.",
  accent: "#227ef9",
  category: "Data",
  ease: [0.22, 0.86, 0.27, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const data = [
  [72, 67, 84, 77, 80, 68, 74],
  [64, 76, 69, 72, 88, 75, 81],
];
const clamp = (n: number, max = 1) => Math.max(0, Math.min(max, n));
const xAt = (index: number) => 10 + 34 * index;
const yAt = (rate: number) => 43 - 2.36 * (rate - 76);

// Shape-preserving cubic Hermite interpolation. The x control points are
// equally spaced so fractional days are also the exact curve parameter.
function trace(week: number, spread: number) {
  const rates = data[0].map(
    (v, i) => 76 + (v + (data[1][i] - v) * week - 76) * spread,
  );
  const slopes = rates.map((v, i) => {
    const left = v - rates[i - 1],
      right = rates[i + 1] - v;
    if (i === 0) return right;
    if (i === 6) return left;
    return left * right <= 0 ? 0 : (2 * left * right) / (left + right);
  });
  const nodes = rates.map((v, i) => [
    v,
    v + slopes[i] / 3,
    rates[i + 1] - slopes[i + 1] / 3,
    rates[i + 1],
  ]);
  const d =
    "M10 " +
    yAt(rates[0]) +
    nodes
      .slice(0, 6)
      .map(
        ([, b, c, d], i) =>
          " C" +
          xAt(i + 1 / 3) +
          " " +
          yAt(b) +
          " " +
          xAt(i + 2 / 3) +
          " " +
          yAt(c) +
          " " +
          xAt(i + 1) +
          " " +
          yAt(d),
      )
      .join("");
  return {
    d,
    rates,
    sample: (day: number) => {
      const segment = Math.min(5, Math.floor(day)),
        t = day - segment,
        u = 1 - t;
      const [a, b, c, d] = nodes[segment];
      return (
        a * u * u * u + 3 * b * t * u * u + 3 * c * t * t * u + d * t * t * t
      );
    },
  };
}

function Reading({
  index,
  accent,
  line,
  phase,
  cursor,
}: {
  index: number;
  accent: string;
  line: MotionValue<ReturnType<typeof trace>>;
  phase: MotionValue<number>;
  cursor: MotionValue<number>;
}) {
  const y = useTransform(line, (curve) => yAt(curve.rates[index]));
  // The reference dots overshoot in sequence while still on the midline.
  const delay = index * 0.009;
  const size = useTransform(
    phase,
    [0, delay + 0.08, delay + 0.23, delay + 0.43, 0.88],
    [0, 0, 7.8, 6, 3],
  );
  const fade = useTransform(
    () =>
      1 -
      clamp(phase.get() * 4 - 2.2) *
        clamp(1 - Math.abs(cursor.get() - index) * 3),
  );
  return (
    <motion.g style={{ opacity: fade }}>
      <motion.circle
        cx={xAt(index)}
        cy={y}
        r={size}
        fill="white"
        stroke={accent}
        strokeWidth="1.9"
      />
    </motion.g>
  );
}

export default function InteractiveScrubbableChart({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 1 / speed : 0;
  const id = useId();
  const [week, setWeek] = useState(1);
  const [held, setHeld] = useState(false);
  const [day, setDay] = useState(4);
  const pointer = useRef<{ id: number; origin: number } | null>(null);
  const cursor = useMotionValue(4),
    mix = useMotionValue(1),
    phase = useMotionValue(1);
  const dayTarget = useRef(4);
  const spread = useTransform(
    phase,
    [0, 0.49, 0.62, 0.78, 1],
    [0, 0, 0.56, 0.94, 1],
  );
  const line = useTransform(() => trace(clamp(mix.get()), spread.get()));
  const curve = useTransform(line, (l) => l.d);
  const fill = useTransform(curve, (d) => d + " V84H10Z");
  const x = useTransform(cursor, (c) => xAt(clamp(c, 6)));
  const rate = useTransform(() => line.get().sample(clamp(cursor.get(), 6)));
  const y = useTransform(rate, yAt);
  const number = useTransform(rate, (n) => String(Math.round(n)));
  const opacity = useTransform(phase, [0.45, 0.84], [0, 1]);
  const tint = useTransform(
    phase,
    [0, 0.48, 0.72, 1],
    [0.06, 0.09, 0.23, 0.06],
  );
  const readout = useTransform(
    phase,
    [0, 0.15, 0.56, 0.82],
    [0.45, 0.45, 0.8, 1],
  );
  const [focused, setFocus] = useState(false);
  const nearest = useTransform(cursor, (n) => Math.round(clamp(n, 6)));
  useMotionValueEvent(nearest, "change", setDay);

  function pointTo(next: number) {
    dayTarget.current = clamp(next, 6);
    if (duration)
      animate(cursor, dayTarget.current, { duration: 0.29 * duration, ease });
    else cursor.jump(dayTarget.current);
  }
  function switchWeek(next: number) {
    setWeek(next);
    if (duration) animate(mix, next, { duration: 0.55 * duration, ease });
    else mix.jump(next);
  }
  function release(cancel: boolean) {
    const pressed = pointer.current;
    if (!pressed) return;
    pointer.current = null;
    setHeld(false);
    pointTo(cancel ? pressed.origin : Math.round(cursor.get()));
  }
  function scrub(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const chartX = ((event.clientX - box.left) * 224) / box.width;
    cursor.set(clamp((chartX - 10) / 34, 6));
  }
  // Leave the pointer in charge until the capture is released. Both the line
  // and its moving marker are derived from the same trace, even mid-transition.
  useEffect(() => {
    if (!active) {
      cursor.stop();
      mix.stop();
      phase.stop();
      return;
    }
    if (!demo || !duration) return;
    const start = cursor.get();
    const unfold = animate(phase, [1, 0, 0, 1], {
      times: [0, 0.14, 0.16, 1],
      duration: 1.23 * duration,
      ease: "linear",
    });
    const sweep = animate(
      cursor,
      [start, start, 6, 6, 1, 1, 0, 0, 4, 4, start],
      {
        times: [0, 0.18, 0.29, 0.32, 0.49, 0.52, 0.56, 0.64, 0.83, 0.91, 1],
        duration: 7.2 * duration,
        ease,
        repeat: Infinity,
      },
    );
    let timer = 0;
    const flip = () => {
      setWeek((w) => 1 - w);
      animate(mix, mix.get() >= 0.5 ? 0 : 1, {
        duration: 0.52 * duration,
        ease,
      });
      timer = window.setTimeout(flip, 3600 * duration);
    };
    timer = window.setTimeout(flip, 3970 * duration);
    return () => {
      clearTimeout(timer);
      unfold.stop();
      sweep.stop();
      if (phase.get() < 1) phase.jump(1);
      dayTarget.current = Math.round(cursor.get());
    };
  }, [active, demo, duration, ease, cursor, mix, phase]);

  const date = days[day] + ", Jun " + (3 + week * 7 + day);
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #0e1c370b",
        borderRadius: 26,
        width: 264,
        padding: "16px 19px 13px",
        boxShadow:
          "inset 0 1px 0 #fff,0 2px 4px #15214308,0 8px 20px -5px #15214310,0 24px 36px -17px #1521431a",
        color: "#17181c",
        userSelect: "none",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontSize: 12,
            fontWeight: 610,
            letterSpacing: "-.24px",
            color: accent,
          }}
        >
          <Heart size={15} fill={accent} stroke={accent} />
          Heart rate
        </div>
        <button
          type="button"
          aria-label={week ? "Previous week" : "Next week"}
          onClick={() => switchWeek(1 - week)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 3,
            minWidth: 87,
            borderRadius: 18,
            background: "#f3f4f8",
            fontSize: 10.5,
            fontWeight: 530,
            fontFamily: "inherit",
            letterSpacing: "-.1px",
            height: 24,
            border: 0,
            color: "#535568",
            padding: "0 8px",
            cursor: "pointer",
          }}
        >
          {week === 1 && <ChevronLeft size={12} />}
          <motion.span
            key={date}
            initial={{ opacity: 0.5, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.115 * duration }}
          >
            {date}
          </motion.span>
          {week === 0 && <ChevronRight size={12} />}
        </button>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 5,
          marginTop: 2,
        }}
      >
        <motion.strong
          data-reading=""
          style={{
            opacity: readout,
            fontSize: 34,
            fontWeight: 660,
            letterSpacing: "-1.9px",
            lineHeight: 1.1,
          }}
        >
          {number}
        </motion.strong>
        <span style={{ color: "#828491", fontSize: 13, fontWeight: 520 }}>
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
        aria-valuetext={date + ", " + data[week][day] + " beats per minute"}
        onKeyDown={(e) => {
          if (e.key === "PageUp" || e.key === "PageDown") {
            e.preventDefault();
            switchWeek(e.key === "PageUp" ? 0 : 1);
            return;
          }
          const keys: Record<string, number> = {
            Home: 0,
            End: 6,
            ArrowLeft: -1,
            ArrowRight: 1,
            ArrowDown: -1,
            ArrowUp: 1,
          };
          if (e.key in keys) {
            e.preventDefault();
            pointTo(
              (e.key.startsWith("Arrow") ? dayTarget.current : 0) + keys[e.key],
            );
          }
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pointer.current = { id: e.pointerId, origin: day };
          cursor.stop();
          phase.jump(1);
          setHeld(true);
          scrub(e);
        }}
        onPointerMove={(e) => {
          if (pointer.current?.id === e.pointerId) scrub(e);
        }}
        onPointerUp={(e) => {
          if (pointer.current?.id === e.pointerId) {
            scrub(e);
            release(false);
          }
        }}
        onPointerCancel={(e) => {
          if (pointer.current?.id === e.pointerId) release(true);
        }}
        onLostPointerCapture={(e) => {
          if (pointer.current?.id === e.pointerId) release(true);
        }}
        onFocus={(e) => setFocus(e.currentTarget.matches(":focus-visible"))}
        onBlur={() => setFocus(false)}
        style={{
          cursor: "ew-resize",
          touchAction: "pan-y",
          position: "relative",
          marginTop: 2,
          borderRadius: 7,
        }}
      >
        <svg
          viewBox="0 0 224 106"
          width="100%"
          style={{ display: "block", overflow: "visible" }}
        >
          <defs>
            <linearGradient id={id + "area"} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={accent} stopOpacity=".25" />
              <stop offset=".99" stopColor={accent} stopOpacity=".018" />
            </linearGradient>
            <linearGradient id={id + "pointer"} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={accent} stopOpacity="0" />
              <stop offset=".35" stopColor={accent} stopOpacity=".52" />
              <stop offset=".99" stopColor={accent} stopOpacity=".9" />
            </linearGradient>
          </defs>
          <motion.rect
            x={-4}
            y={3}
            width={232}
            height={81}
            rx={11}
            fill={accent}
            style={{ opacity: tint }}
          />
          {[22, 43, 64].map((pos) => (
            <path
              key={pos}
              d={"M0 " + pos + "H224"}
              stroke={accent}
              opacity=".16"
              strokeDasharray="2 3"
            />
          ))}
          <motion.g style={{ opacity }}>
            <motion.path d={fill} fill={"url(#" + id + "area)"} />
            <motion.path
              data-trace=""
              d={curve}
              stroke={accent}
              strokeWidth={2.25}
              fill="none"
              strokeLinecap="round"
            />
            <motion.rect
              x={x}
              y={3}
              width="1.3"
              height={81}
              fill={"url(#" + id + "pointer)"}
            />
          </motion.g>
          {days.map((label, i) => (
            <Reading
              key={label}
              index={i}
              line={line}
              accent={accent}
              phase={phase}
              cursor={cursor}
            />
          ))}
          <motion.g style={{ opacity }}>
            <motion.circle
              cx={x}
              cy={y}
              initial={false}
              animate={{ r: held || focused ? 15 : 10 }}
              transition={{ duration: 0.21 * duration, ease }}
              fill={accent}
              fillOpacity={0.16}
            />
            <motion.circle
              data-marker=""
              cx={x}
              cy={y}
              initial={false}
              animate={{ r: held ? 6.6 : 5.5 }}
              transition={{ duration: 0.22 * duration, ease }}
              fill="white"
              strokeWidth={3}
              stroke={accent}
              style={{ filter: "drop-shadow(0 1px 2px " + accent + "55)" }}
            />
          </motion.g>
          {days.map((label, i) => (
            <text
              key={label}
              x={xAt(i)}
              y={102}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight={day === i ? 690 : 500}
              fill={day === i ? accent : "#828592"}
            >
              {label[0]}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}
