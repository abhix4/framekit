"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from "react";
import {
  animate,
  cubicBezier,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";

export const info = {
  hint: "Tap to replay",
  description:
    "Three measured progress arcs fill in sequence. Drag left to scrub the replay and inspect a ring.",
  accent: "#ff1762",
  category: "Data",
  ease: [0.304, 0.069, 0.043, 0.904] as [number, number, number, number],
};

type Props = {
  showcase?: boolean;
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
  progress?: [number, number, number];
};

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
function watchMotion(notify: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
const prefersReducedMotion = () =>
  window.matchMedia(reducedMotionQuery).matches;

const rings = [
  { r: 68.75, mark: "M-4.5 0h9m-4-4 4 4-4 4" },
  { r: 50.25, mark: "M-5 0h6m-4-4 4 4-4 4 M2-4l4 4-4 4" },
  { r: 31.75, mark: "M0 4.5v-9m-4 4 4-4 4 4" },
];
const clamp = (n: number) => Math.min(1, Math.max(0, n));

// Fits to the visible outer, middle and inner cap positions in shot 2209.
// Give each one its own initial delay, acceleration and final tail.
const fitted = [
  [0.2732, 0.1097, 0.0232, 0.9534, 0.9562, 0.0245],
  [0.2995, 0.109, 0.0486, 0.8481, 0.845, 0.0374],
  [0.3053, 0.0875, 0.0612, 0.8949, 0.9784, 0.0196],
];
const activity: [number, number, number] = [
  70.5 / 360,
  21.4 / 360,
  166.1 / 360,
];
const measures = [
  { label: "Move", unit: "kcal", limit: 700, ink: "#da143e" },
  { label: "Exercise", unit: "min", limit: 60, ink: "#34810c" },
  { label: "Stand", unit: "hr", limit: 12, ink: "#00849f" },
];
const histograms = [
  [
    2, 0, 0, 1, 0, 0, 0, 0, 0, 2, 1, 0, 1, 0, 0, 1, 0, 1, 1, 6, 2, 0, 0, 0, 0,
    1, 0, 1, 0, 0, 2, 8, 5, 0, 0, 3, 1, 0, 2, 1, 0, 0, 0, 3, 0, 1, 0, 0,
  ],
  [
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 1, 6, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  ],
  [
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 0, 0, 0, 0, 0, 0, 0,
  ],
].map((values) =>
  values.map((n, i) => (n ? "M" + (2 + i * 5.6) + " -2v-" + n : "")).join(""),
);
function useBand(
  index: number,
  goal: number,
  clock: MotionValue<number>,
  duration: number,
  ease: NonNullable<Props["ease"]>,
) {
  const target = useMotionValue(clamp(goal));
  useEffect(() => {
    const tween = animate(target, clamp(goal), {
      duration: duration * 0.18,
      ease,
    });
    return () => tween.stop();
  }, [duration, target, goal, ease]);
  const profile = useMemo(() => {
    const [x1, y1, x2, y2, span, delay] = fitted[index];
    if (ease.every((v, i) => info.ease[i] === v)) {
      const curve = cubicBezier(x1, y1, x2, y2);
      return (t: number) => curve(clamp((t - delay) / span));
    }
    const custom = cubicBezier(...ease);
    return (t: number) => custom(clamp((t - index * 0.018) / 0.937));
  }, [index, ease]);
  const fraction = useTransform(() =>
    clamp(target.get() * profile(clock.get())),
  );
  const reading = useTransform(fraction, (f) =>
    Math.round(f * measures[index].limit),
  );
  return { fraction, reading, profile };
}
function Ring({
  index,
  fraction,
  color,
  inspect,
  duration,
  showcase,
}: {
  index: number;
  fraction: MotionValue<number>;
  color: string;
  inspect: number | null;
  duration: number;
  showcase: boolean;
}) {
  const { r, mark } = rings[index],
    id = useId();
  const length = useTransform(fraction, (n) => Math.max(n, 0.00001));
  const endX = useTransform(
    fraction,
    (n) => 92 + r * Math.sin(n * Math.PI * 2),
  );
  const endY = useTransform(
    fraction,
    (n) => 92 - r * Math.cos(n * Math.PI * 2),
  );
  const shine = useTransform(fraction, [0, 0.06, 0.12], [0, 0.6, 1]);
  const percentage = useTransform(fraction, (n) => Math.round(n * 100) + "%");
  const selected = inspect === index;
  return (
    <>
      <defs>
        <linearGradient
          id={id + "band"}
          x1="0"
          y1="0"
          x2={showcase ? "0" : "1"}
          y2={showcase ? "1" : ".5"}
        >
          <stop
            stopColor={
              showcase
                ? [color, "#41d700", "#029fd2"][index]
                : "color-mix(in srgb," +
                  color +
                  " 81%," +
                  ["#f50008", "#43dd27", "#0194fa"][index] +
                  ")"
            }
          />
          <stop
            offset=".54"
            stopColor={showcase ? [color, "#4bf300", "#00b8c0"][index] : color}
          />
          <stop
            offset="1"
            stopColor={
              showcase
                ? [color, "#5fe405", "#00c6a9"][index]
                : "color-mix(in srgb," +
                  color +
                  " 78%," +
                  ["#ff572c", "#e2ff11", "#1dffba"][index] +
                  ")"
            }
          />
        </linearGradient>
        <radialGradient id={id + "tip"} cx=".38" cy=".34" r=".67">
          <stop stopColor="#fff" stopOpacity=".19" />
          <stop offset=".72" stopColor={color} stopOpacity=".07" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <motion.g
        initial={false}
        animate={{ opacity: inspect === null || selected ? 1 : 0.36 }}
        transition={{ duration: duration * 0.16 }}
      >
        <circle
          cx={92}
          cy={92}
          r={r}
          stroke={color}
          strokeOpacity=".205"
          strokeWidth={16.5}
          fill="none"
        />
        <motion.circle
          cx={92}
          cy={92}
          r={r}
          strokeWidth={16.5}
          fill="none"
          strokeLinecap="round"
          stroke={"url(#" + id + "band)"}
          style={{ rotate: -90, transformOrigin: "center", pathLength: length }}
        />
        <motion.circle
          cx={endX}
          cy={endY}
          r={8.2}
          fill={"url(#" + id + "tip)"}
          style={{ opacity: showcase ? 0 : shine }}
        />
        <path
          d={mark}
          transform={"translate(92 " + (92 - r) + ")"}
          strokeWidth={1.75}
          stroke="#060607"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </motion.g>
      <motion.text
        aria-hidden="true"
        x={92}
        y={97}
        textAnchor="middle"
        fontSize={14}
        fontWeight={640}
        letterSpacing={-0.7}
        fill={showcase ? measures[index].ink : color}
        initial={false}
        animate={{ opacity: selected ? 1 : 0 }}
        transition={{ duration: duration * 0.12 }}
      >
        {selected ? percentage : null}
      </motion.text>
    </>
  );
}

export default function AnimatedActivityRings({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
  showcase = false,
  progress = showcase ? activity : [0.84, 0.68, 0.76],
}: Props = {}) {
  const reduced = useSyncExternalStore(
    watchMotion,
    prefersReducedMotion,
    () => true,
  );
  const duration = reduced ? 0 : 1 / speed;
  const clock = useMotionValue(1);
  const bands = [
    useBand(0, progress[0], clock, duration, ease),
    useBand(1, progress[1], clock, duration, ease),
    useBand(2, progress[2], clock, duration, ease),
  ];
  const [inspect, setInspect] = useState<number | null>(null);
  const pointer = useRef<{
    id: number;
    x: number;
    start: number;
    distance: number;
    ring: number;
  } | null>(null);
  const ignoreClick = useRef(false);
  const playing = useRef<ReturnType<typeof animate> | null>(null);
  const automatic = useRef(false);
  const rewind = 0.22;
  const start = rewind + 0.06;
  const end = start + 1;

  useEffect(() => {
    if (!active || reduced || (automatic.current && !demo)) {
      playing.current?.pause();
      if (reduced) {
        playing.current?.stop();
        playing.current = null;
        automatic.current = false;
        clock.jump(1);
      }
      return;
    }
    if (pointer.current) return;
    if (demo && !automatic.current) {
      playing.current?.stop();
      automatic.current = true;
      playing.current = animate(clock, [clock.get(), 0, 0, 1, 1, clock.get()], {
        duration: 2.65,
        times: [0, rewind / 2.65, start / 2.65, end / 2.65, 2.43 / 2.65, 1],
        ease: [[0.23, 0.1, 0.36, 1], "linear", "linear", "linear", "easeInOut"],
        repeat: Infinity,
      });
    }
    if (playing.current) {
      playing.current.speed = speed;
      playing.current.play();
    }
  }, [clock, speed, active, reduced, demo, start, end, rewind]);
  useEffect(
    () => () => {
      playing.current?.stop();
      playing.current = null;
      automatic.current = false;
    },
    [],
  );
  function replay() {
    if (reduced) return;
    automatic.current = false;
    playing.current?.stop();
    playing.current = animate(clock, [clock.get(), 0, 0, 1], {
      duration: end,
      times: [0, rewind / end, start / end, 1],
      ease: [[0.17, 0.69, 0.36, 1], "linear", "linear"],
    });
    playing.current.speed = speed;
  }
  function finish(event: PointerEvent<HTMLButtonElement>, cancel = false) {
    const p = pointer.current;
    if (!p || event.pointerId !== p.id) return;
    pointer.current = null;
    setInspect(null);
    if (ignoreClick.current || cancel) {
      automatic.current = false;
      playing.current = animate(clock, cancel ? p.start : 1, {
        duration: reduced ? 0 : cancel ? 0.18 : 1 - clock.get(),
        ease: "linear",
      });
      playing.current.speed = speed;
    }
  }
  const colors = showcase
    ? [accent === info.accent ? "#e3001e" : accent, "#44d900", "#00b3ca"]
    : [accent, "#a5ff05", "#04f4fb"];
  const control = (
    <motion.button
      type="button"
      aria-label="Replay activity rings"
      onClick={(e) => {
        if (!e.detail || !ignoreClick.current) replay();
        ignoreClick.current = false;
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || !e.isTrusted) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const r =
          (Math.hypot(
            e.clientX - rect.left - rect.width / 2,
            e.clientY - rect.top - rect.height / 2,
          ) *
            184) /
          rect.width;
        const ring = r > 59.5 ? 0 : r > 41 ? 1 : 2;
        ignoreClick.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
        // Paused Motion timelines still own their value. Relinquish the
        // clock before the first move, even when grabbed during playback.
        playing.current?.stop();
        playing.current = null;
        automatic.current = false;
        pointer.current = {
          id: e.pointerId,
          x: e.clientX,
          start: clock.get(),
          distance: rect.width * 0.75,
          ring,
        };
      }}
      onPointerMove={(e) => {
        const p = pointer.current;
        if (!p || p.id !== e.pointerId) return;
        const dx = e.clientX - p.x;
        if (Math.abs(dx) < 3 && !ignoreClick.current) return;
        ignoreClick.current = true;
        setInspect(p.ring);
        // Horizontal scrubbing owns the angle directly. Invert the clock
        // instead of running the finger through the playback easing again.
        const profile = bands[p.ring].profile;
        const desired = clamp(profile(p.start) + dx / p.distance);
        let low = 0,
          high = 1;
        for (let k = 0; k < 13; k++) {
          const middle = (high + low) / 2;
          if (profile(middle) < desired) low = middle;
          else high = middle;
        }
        clock.set(desired === 1 || desired === 0 ? desired : (low + high) / 2);
      }}
      onPointerUp={(e) => finish(e)}
      onPointerCancel={(e) => finish(e, true)}
      onLostPointerCapture={(e) => finish(e, true)}
      whileTap={{ scale: reduced ? 1 : 0.975 }}
      transition={{ duration: duration * 0.21, ease: [0.2, 0.94, 0.32, 1.18] }}
      style={{
        border: 0,
        padding: 0,
        cursor: "pointer",
        font: "inherit",
        touchAction: "pan-y",
        userSelect: "none",
        width: showcase ? 222 : 184,
        height: showcase ? 222 : 184,
        borderRadius: 41,
        background: showcase
          ? "transparent"
          : "radial-gradient(ellipse at top left,#101113 0%,#060607 46%,#030304 100%)",
        boxShadow: showcase
          ? "none"
          : "inset 0 1px 1px #ffffff26,0 17px 26px -10px #0003,0 2px 3px #0001",
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 184 184"
        style={{ display: "block" }}
      >
        {rings.map((ring, i) => (
          <Ring
            key={ring.r}
            index={i}
            fraction={bands[i].fraction}
            showcase={showcase}
            color={colors[i]}
            inspect={inspect}
            duration={duration}
          />
        ))}
      </svg>
    </motion.button>
  );
  if (!showcase) return control;
  const selected = inspect ?? 2;
  return (
    <div style={{ position: "relative", width: 320, height: 240 }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: -90,
          width: 320,
          height: 420,
          background: "#f0f0f6",
          boxShadow: "0 127px #f0f0f6,0 -127px #f0f0f6",
          overflow: "hidden",
          color: "#0b0b10",
          letterSpacing: "-.3px",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Inter Variable', sans-serif",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            display: "flex",
            gap: 7,
            position: "absolute",
            top: 52,
            left: -3,
          }}
        >
          {["Sleep", "Fitness", "Heart"].map((item, i) => (
            <div
              key={item}
              style={{
                display: "flex",
                alignItems: "center",
                background: i === 1 ? "#fff" : "#ffffff77",
                border: "1px solid #0001",
                boxShadow: "inset 0 1px #fff, 0 3px 7px #10113008",
                borderRadius: 14,
                height: 44,
                gap: 7,
                padding: "0 10px",
                minWidth: i === 1 ? 121 : 96,
              }}
            >
              {i === 0 ? (
                <span
                  style={{
                    display: "grid",
                    placeItems: "center",
                    width: 25,
                    height: 25,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(closest-side,#fff 66%,transparent 70%),conic-gradient(#fb785e 23%,#fff 23% 25%,#3359f8 25% 70%,#fff 70% 72%,#05a091 72%)",
                    fontSize: 9,
                    fontWeight: 720,
                  }}
                >
                  94
                </span>
              ) : i === 1 ? (
                <svg width="24" height="24" viewBox="0 0 24 24">
                  {colors.map((c, j) => (
                    <g key={j}>
                      <circle
                        cx="12"
                        cy="12"
                        r={10 - j * 3.5}
                        fill="none"
                        stroke={c}
                        strokeOpacity=".2"
                        strokeWidth="3"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r={10 - j * 3.5}
                        fill="none"
                        stroke={c}
                        strokeWidth="3"
                        pathLength="1"
                        strokeDasharray={progress[j] + " 1"}
                        strokeLinecap="round"
                        transform="rotate(-90 12 12)"
                      />
                    </g>
                  ))}
                </svg>
              ) : (
                <svg width="23" height="23" viewBox="0 0 24 24">
                  <path
                    d="M12 22S1 15 1 8c0-7 8-8 11-3 3-5 11-4 11 3 0 7-11 14-11 14Z"
                    fill="#ff1b43"
                  />
                </svg>
              )}
              <span
                style={{
                  display: "grid",
                  color: "#777780",
                  fontSize: 11,
                  whiteSpace: "nowrap",
                }}
              >
                {item}
                <span
                  style={{ color: "#101014", fontWeight: 620, fontSize: 12 }}
                >
                  {["High", "1,520 steps", "104 BPM"][i]}
                </span>
              </span>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", top: 92, left: 49 }}>{control}</div>
        <div style={{ position: "absolute", left: 25, top: 305, right: 22 }}>
          <div
            style={{
              fontWeight: 670,
              fontSize: 22,
              lineHeight: 1.22,
              letterSpacing: "-.78px",
            }}
          >
            {inspect === null
              ? "A good day to stand"
              : measures[selected].label + " progress"}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              marginTop: 6,
              gap: 6,
              justifyContent: "space-between",
            }}
          >
            {measures.map((m, i) => (
              <motion.div
                key={m.label}
                animate={{
                  opacity: inspect === null || inspect === i ? 1 : 0.35,
                }}
                transition={{ duration: duration * 0.12 }}
                style={{
                  color: m.ink,
                  fontSize: 11,
                  letterSpacing: "-.3px",
                  fontVariantNumeric: "tabular-nums",
                  fontWeight: 670,
                }}
              >
                <motion.span data-total={i}>{bands[i].reading}</motion.span>/
                {m.limit} {m.unit}
              </motion.div>
            ))}
          </div>
          <svg
            aria-hidden="true"
            width="270"
            height="37"
            viewBox="0 0 270 37"
            style={{ display: "block", marginTop: 11 }}
          >
            {colors.map((color, i) => (
              <g key={i} transform={"translate(0 " + (11 + i * 12) + ")"}>
                <path d="M0 0h270" stroke="#0002" />
                <path
                  d={histograms[i]}
                  stroke={color}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
