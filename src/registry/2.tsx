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

// A single clock drives the stroke, its moving cap, and the readout. These
// parameters are in seconds at 1×, derived from shot 2209's 60 source frames.
function Ring({
  index,
  goal,
  clock,
  color,
  inspect,
  duration,
  ease,
}: {
  index: number;
  goal: number;
  clock: MotionValue<number>;
  color: string;
  inspect: number | null;
  duration: number;
  ease: NonNullable<Props["ease"]>;
}) {
  const { r, mark } = rings[index],
    id = useId();
  const target = useMotionValue(clamp(goal));
  useEffect(() => {
    const tween = animate(target, clamp(goal), {
      duration: duration * 0.18,
      ease,
    });
    return () => tween.stop();
  }, [duration, target, goal, ease]);
  const profile = useMemo(() => cubicBezier(...ease), [ease]);
  const fraction = useTransform(() =>
    clamp(target.get() * profile(clamp((clock.get() - index * 0.018) / 0.937))),
  );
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
        <linearGradient id={id + "band"} x1="0" y1="0" x2="1" y2=".5">
          <stop
            stopColor={
              "color-mix(in srgb," +
              color +
              " 81%," +
              ["#f50008", "#43dd27", "#0194fa"][index] +
              ")"
            }
          />
          <stop offset=".54" stopColor={color} />
          <stop
            offset="1"
            stopColor={
              "color-mix(in srgb," +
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
          style={{ opacity: shine }}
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
        fill={color}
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
  progress = [0.84, 0.68, 0.76],
}: Props = {}) {
  const reduced = useSyncExternalStore(
    watchMotion,
    prefersReducedMotion,
    () => true,
  );
  const duration = reduced ? 0 : 1 / speed;
  const clock = useMotionValue(1);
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
    if (demo && !automatic.current) {
      playing.current?.stop();
      automatic.current = true;
      playing.current = animate(clock, [clock.get(), 0, 0, 1, 1], {
        duration: 2.15,
        times: [0, 0.36 / 2.15, 0.43 / 2.15, 1.43 / 2.15, 1],
        ease: [[0.17, 0.69, 0.36, 1], "linear", "linear", "linear"],
        repeat: Infinity,
      });
    }
    if (playing.current) {
      playing.current.speed = speed;
      playing.current.play();
    }
  }, [clock, speed, active, reduced, demo]);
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
      duration: 1.43,
      times: [0, 0.36 / 1.43, 0.43 / 1.43, 1],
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
  const colors = [accent, "#a5ff05", "#04f4fb"];
  return (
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
        playing.current?.pause();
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
        clock.set(clamp(p.start + dx / p.distance));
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
        width: 184,
        height: 184,
        borderRadius: 41,
        background:
          "radial-gradient(ellipse at top left,#101113 0%,#060607 46%,#030304 100%)",
        boxShadow:
          "inset 0 1px 1px #ffffff26,0 17px 26px -10px #0003,0 2px 3px #0001",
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
            clock={clock}
            color={colors[i]}
            inspect={inspect}
            goal={progress[i]}
            duration={duration}
            ease={ease}
          />
        ))}
      </svg>
    </motion.button>
  );
}
