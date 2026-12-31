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
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  BedDouble,
  Droplet,
} from "lucide-react";

export const info = {
  hint: "Drag across the chart",
  description:
    "Scrub the heart-rate curve and release to settle on a day. In phone view, drag across the vitals to reveal the week.",
  accent: "#227ef9",
  category: "Data",
  ease: [0.22, 0.86, 0.27, 1] as [number, number, number, number],
};

type Props = {
  showcase?: boolean;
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

// The 60 Hz reference holds the four dots at the midline before they
// disperse. Each reading overshoots by a different amount. Interpolate the
// measured vertical positions independently, in the source crop's units.
// Frame 54 lifts all four dots for one sample. Interpolate that gap
// instead of introducing an unrelated jolt during the separation.
const moments = [
  46, 48, 50, 52, 53, 55, 56, 57, 58, 59, 60, 62, 64, 74, 77,
].map((n) => n / 77);
const positions = [
  [166, 163, 160, 158, 156, 155, 155, 155, 155, 155, 155, 156, 156, 156, 156],
  [166, 167, 175, 179, 188, 193, 193, 196, 197, 197, 197, 196, 195, 194, 194],
  [166, 166, 166, 166, 168, 170, 170, 171, 171, 171, 171, 171, 171, 171, 171],
  [166, 166, 166, 166, 157, 143, 143, 129, 124, 124, 117, 113, 113, 117, 117],
];
function Vital({
  index,
  phase,
  accent,
}: {
  index: number;
  phase: MotionValue<number>;
  accent: string;
}) {
  const size = useTransform(
    phase,
    [
      0,
      22 + index,
      24 + index,
      26 + index,
      30 + index,
      34 + index,
      39 + index,
      41 + index,
      77,
    ].map((n) => n / 77),
    [0, 0, 2.7, 5.1, 7.1, 6.9, 5.9, 5.45, 5.45],
  );
  const y = useTransform(
    phase,
    moments,
    positions[index].map((y) => 44 + (y - 166) * 0.53),
  );
  const strokeWidth = useTransform(size, (r) => r * 0.45);
  return (
    <motion.circle
      data-vital={index}
      cx={33.25 + index * 52.5}
      cy={y}
      r={size}
      strokeWidth={strokeWidth}
      fill="#edf1fb"
      stroke={accent}
      style={{ filter: "drop-shadow(0 0 3px " + accent + "90)" }}
    />
  );
}

function Vitals({
  phase,
  accent,
  detail,
}: {
  phase: MotionValue<number>;
  accent: string;
  detail: MotionValue<number>;
}) {
  const opacity = useTransform(detail, [0, 0.6, 1], [1, 0, 0]);
  const x = useTransform(detail, [0, 1], [0, 52]);
  const tint = useTransform(
    phase,
    [0, 46 / 77, 56 / 77, 60 / 77, 1],
    [0, 0, 0.22, 0.315, 0.315],
  );
  const icons = useTransform(phase, [0, 0.26, 0.31, 1], [0, 0, 1, 1]);
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 224 106"
      width="100%"
      style={{
        pointerEvents: "none",
        position: "absolute",
        inset: 0,
        opacity,
        x,
        overflow: "visible",
      }}
    >
      <rect x="0" y="-5" width="224" height="10" rx="5" fill="#dcdce2" />
      <rect y="9" width="224" height="70" rx="9" fill="#dcdce2" />
      <motion.rect
        y="9"
        width="224"
        height="70"
        rx="9"
        fill={accent}
        style={{ opacity: tint }}
      />
      <rect x="0" y="83" width="224" height="10" rx="5" fill="#dcdce2" />
      {positions.map((_, i) => (
        <Vital key={i} index={i} phase={phase} accent={accent} />
      ))}
      <motion.g fill={accent} style={{ opacity: icons }}>
        {[Heart, null, Droplet, BedDouble].map((Icon, i) => (
          <g
            key={i}
            transform={"translate(" + (27.25 + 52.5 * i) + " 99)"}
            opacity=".63"
          >
            {Icon ? (
              <Icon
                width={12}
                height={12}
                stroke={accent}
                fill={i === 3 ? "none" : accent}
              />
            ) : (
              <path d="M5.4.4v6.3L2 9l.5.7 3-1.7v2L2 11.5C.9 12 0 11 0 10c.4-3.2 1.1-6 3-7.2.6-.3 1.2 0 1.4.5V.4h1ZM6.6.4v6.3L10 9l-.5.7-3-1.7v2l3.5 1.5c1.1.5 2-.5 2-1.5-.4-3.2-1.1-6-3-7.2-.6-.3-1.2 0-1.4.5V.4h-1Z" />
            )}
          </g>
        ))}
      </motion.g>
    </motion.svg>
  );
}

export default function InteractiveScrubbableChart({
  showcase = false,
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
  const detail = useMotionValue(showcase ? 0 : 1);
  const [heart, selectHeart] = useState(!showcase);
  const isHeart = useTransform(detail, (n) => (n >= 0.5 ? 1 : 0));
  useMotionValueEvent(isHeart, "change", (n) => selectHeart(n === 1));
  const chrome = useTransform(detail, [0, 0.38, 1], [0, 0, 1]);
  const panelX = useTransform(detail, [0, 1], [-40, 0]);
  const chipX = useTransform(detail, [0, 1], [0, 42]);
  const preview = useTransform(detail, [0, 0.62, 1], [1, 0, 0]);
  const bioY = useTransform(detail, [0, 1], [0, 6]);
  const heartY = useTransform(detail, [0, 1], [-6, 0]);
  const [held, setHeld] = useState(false);
  const [day, setDay] = useState(4);
  const pointer = useRef<{ id: number; origin: number } | null>(null);
  const cursor = useMotionValue(4),
    mix = useMotionValue(1),
    phase = useMotionValue(1);
  const dayTarget = useRef(4);
  const roundedWeek = useTransform(mix, (n) => Math.round(n));
  useMotionValueEvent(roundedWeek, "change", setWeek);
  const sequence = useRef<ReturnType<typeof animate>[]>([]);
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

  function stopDemo() {
    if (!sequence.current.length) return;
    for (const control of sequence.current) control.stop();
    sequence.current = [];
    dayTarget.current = Math.round(cursor.get());
  }
  function expand(open = true) {
    stopDemo();
    if (reduced) {
      detail.jump(open ? 1 : 0);
      phase.jump(1);
      mix.jump(week);
      return;
    }
    const span = duration * (showcase ? 0.285 : 0.2);
    animate(detail, open ? 1 : 0, { duration: span, ease });
    animate(mix, week, { duration: span, ease });
    if (!open) {
      animate(phase, [phase.get(), 0, 0, 1], {
        duration: 1.36 * duration,
        times: [0, 0.052, 0.064, 1],
        ease: "linear",
      });
    } else if (phase.get() < 1) {
      animate(phase, 1, { duration: span, ease });
    }
  }
  function pointTo(next: number) {
    dayTarget.current = clamp(next, 6);
    if (duration)
      animate(cursor, dayTarget.current, { duration: 0.29 * duration, ease });
    else cursor.jump(dayTarget.current);
  }
  function switchWeek(next: number) {
    stopDemo();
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
  // Keep one set of playback controls alive when the gallery pauses.
  // A direct grab stops the timeline without writing a final keyframe over
  // the new input. The next automatic sequence starts at that same pose.
  useEffect(() => {
    const controls = sequence.current;
    if (reduced) {
      for (const control of controls) control.stop();
      sequence.current = [];
      cursor.jump(dayTarget.current);
      mix.jump(Math.round(mix.get()));
      detail.jump(Math.round(detail.get()));
      phase.jump(1);
      return;
    }
    if (!demo || !active) {
      for (const control of controls) control.pause();
      return;
    }
    if (pointer.current) return;
    if (!controls.length) {
      const start = cursor.get(),
        initialWeek = mix.get(),
        mode = detail.get();
      const duration = 7.4;
      const track = (
        target: MotionValue<number>,
        values: number[],
        at: number[],
        linear = false,
      ) => {
        controls.push(
          animate(target, values, {
            duration,
            times: at.map((s) => s / duration),
            ease: linear ? "linear" : ease,
            repeat: Infinity,
          }),
        );
      };
      // One source second plus 17 frames for the measured vitals reveal.
      track(
        phase,
        [phase.get(), 0, 0, 1, 1],
        [0, 0.145, 0.16, 0.16 + 77 / 60, duration],
        true,
      );
      track(
        cursor,
        [start, start, 6, 6, 1, 1, 0, 0, 4, 4, start, start],
        [
          0,
          2.05,
          2.66,
          2.94,
          3.98,
          4.25,
          4.58,
          4.89,
          5.76,
          6.1,
          6.51,
          duration,
        ],
      );
      track(
        mix,
        [
          initialWeek,
          initialWeek,
          initialWeek > 0.5 ? 0 : 1,
          initialWeek > 0.5 ? 0 : 1,
          initialWeek,
          initialWeek,
        ],
        [0, 4.25, 4.77, 5.91, 6.42, duration],
      );
      if (showcase)
        track(
          detail,
          [mode, 0, 0, 1, 1, mode, mode],
          [0, 0.33, 1.65, 2.05, 6.47, 6.93, duration],
        );
    }
    for (const control of controls) {
      control.speed = speed;
      control.play();
    }
  }, [
    active,
    demo,
    speed,
    reduced,
    showcase,
    detail,
    phase,
    mix,
    cursor,
    ease,
  ]);
  useEffect(
    () => () => {
      for (const control of sequence.current) control.stop();
      sequence.current = [];
    },
    [],
  );
  const date = days[day] + ", Jun " + (3 + week * 7 + day);
  const chart = (
    <div
      style={{
        background: showcase ? "transparent" : "#fff",
        border: showcase ? 0 : "1px solid #0e1c370b",
        borderRadius: 26,
        width: showcase ? 272 : 264,
        padding: showcase ? 0 : "16px 19px 13px",
        boxShadow: showcase
          ? "none"
          : "inset 0 1px 0 #fff,0 2px 4px #15214308,0 8px 20px -5px #15214310,0 24px 36px -17px #1521431a",
        color: "#17181c",
        userSelect: "none",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {!showcase && (
        <>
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
        </>
      )}
      <div
        role="slider"
        aria-label="Heart rate by day"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={6}
        aria-valuenow={day}
        aria-valuetext={date + ", " + data[week][day] + " beats per minute"}
        onKeyDown={(e) => {
          if (e.key === "Escape" && showcase) {
            expand(false);
            return;
          }
          if (
            e.key.startsWith("Arrow") ||
            ["PageUp", "PageDown", "Home", "End"].includes(e.key)
          )
            expand();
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
          expand();
          e.currentTarget.setPointerCapture(e.pointerId);
          pointer.current = { id: e.pointerId, origin: day };
          cursor.stop();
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
        {showcase && <Vitals phase={phase} accent={accent} detail={detail} />}
        <motion.svg
          viewBox="0 0 224 106"
          width="100%"
          style={{
            display: "block",
            overflow: "visible",
            opacity: chrome,
            x: held ? 0 : panelX,
          }}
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
        </motion.svg>
      </div>
    </div>
  );
  if (!showcase) return chart;
  return (
    <div style={{ position: "relative", width: 320, height: 240 }}>
      <div
        style={{
          position: "absolute",
          height: 420,
          width: 320,
          top: -90,
          left: 0,
          overflow: "hidden",
          background: "#f0f0f6",
          boxShadow: "0 127px #f0f0f6,0 -127px #f0f0f6",
          color: "#0a0a0e",
          fontFamily:
            "-apple-system,BlinkMacSystemFont,'Inter Variable',sans-serif",
          letterSpacing: "-.3px",
        }}
      >
        <motion.div
          style={{
            position: "absolute",
            top: 53,
            left: -23,
            x: chipX,
            display: "flex",
            gap: 7,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              width: 106,
              color: "#7a7a80",
              fontSize: 11,
              background: "#ffffff66",
              paddingLeft: 25,
              border: "1px solid #0001",
              borderRadius: 14,
            }}
          >
            Fitness
            <span style={{ fontWeight: 620, color: "#111", fontSize: 12 }}>
              1,520 steps
            </span>
          </div>
          {["Heart", "Vitals"].map((label, i) => {
            const selected = i === 0 ? heart : !heart;
            return (
              <motion.button
                key={label}
                type="button"
                aria-pressed={selected}
                onClick={() => expand(i === 0)}
                whileTap={{ scale: reduced ? 1 : 0.96 }}
                animate={{
                  backgroundColor: selected ? "#ffffffff" : "#ffffff70",
                }}
                transition={{ duration: duration * 0.19 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "0 11px",
                  height: 44,
                  fontFamily: "inherit",
                  fontSize: 11,
                  letterSpacing: "-.24px",
                  textAlign: "left",
                  color: "#797980",
                  minWidth: 104,
                  borderRadius: 14,
                  boxShadow: "inset 0 1px #fff,0 3px 8px #10113008",
                  border: "1px solid #0001",
                  cursor: "pointer",
                }}
              >
                {i === 0 ? (
                  <Heart size={23} fill="#ff2145" stroke="#ff2145" />
                ) : (
                  <svg width={23} height={23} viewBox="0 0 24 24">
                    {[
                      [12, 5],
                      [5, 12],
                      [19, 12],
                      [12, 19],
                    ].map(([x, y], j) => (
                      <circle
                        key={j}
                        cx={x}
                        cy={y}
                        r="3"
                        fill="none"
                        stroke={j ? accent : "#fd46b3"}
                        strokeWidth="2.3"
                      />
                    ))}
                  </svg>
                )}
                <span style={{ display: "grid", whiteSpace: "nowrap" }}>
                  {label}
                  <span
                    style={{ color: "#101014", fontWeight: 620, fontSize: 12 }}
                  >
                    {i === 0 ? (
                      <>
                        <motion.span>{number}</motion.span> BPM
                      </>
                    ) : (
                      "Typical"
                    )}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </motion.div>
        <div style={{ position: "absolute", left: 24, top: 147 }}>{chart}</div>
        <motion.div
          aria-hidden={heart}
          style={{
            position: "absolute",
            left: 24,
            top: 305,
            opacity: preview,
            y: bioY,
          }}
        >
          <div
            style={{
              fontSize: 22,
              fontWeight: 670,
              lineHeight: 1.22,
              letterSpacing: "-.78px",
            }}
          >
            Vitals in range
          </div>
          <div style={{ marginTop: 3, fontSize: 13.5, color: "#67676f" }}>
            All four readings are in your usual range.
          </div>
        </motion.div>
        <motion.div
          aria-hidden={!heart}
          style={{
            position: "absolute",
            left: 24,
            top: 302,
            width: 272,
            opacity: chrome,
            y: heartY,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pointerEvents: heart ? "auto" : "none",
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 550, color: "#686873" }}>
              Resting heart rate
            </div>
            <motion.strong
              data-reading=""
              style={{
                fontSize: 27,
                letterSpacing: "-1px",
                fontWeight: 670,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {number}
            </motion.strong>{" "}
            <span style={{ fontSize: 14, fontWeight: 520, color: "#77777e" }}>
              bpm
            </span>
          </div>
          <button
            type="button"
            tabIndex={heart ? 0 : -1}
            aria-label={week ? "Previous week" : "Next week"}
            onClick={() => switchWeek(1 - week)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              fontFamily: "inherit",
              fontSize: 12,
              color: "#17171b",
              fontWeight: 570,
              background: "#ffffffde",
              border: "1px solid #0001",
              borderRadius: 23,
              padding: "0 10px",
              minWidth: 107,
              height: 32,
              cursor: "pointer",
            }}
          >
            {week === 1 && <ChevronLeft size={13} />}
            {date}
            {week === 0 && <ChevronRight size={13} />}
          </button>
        </motion.div>
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 379,
            left: 24,
            height: 39,
            width: 272,
            borderRadius: 8,
            background: "#c6d9f4",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-around",
          }}
        >
          {days.map((label, i) => (
            <div
              key={label}
              style={{
                height: 18 + (data[week][i] % 12),
                width: 18,
                borderRadius: 12,
                background: accent,
                opacity: i === day ? 1 : 0.5,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
