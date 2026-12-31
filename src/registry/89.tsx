"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

export const info = {
  hint: "Rotate to set minutes",
  description:
    "Choose a preset or turn the dial. The hand tracks fractional minutes and snaps to the closest minute on release.",
  accent: "#f57432",
  category: "Inputs",
  ease: [0.25, 1, 0.3, 1] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};
const wrap = (n: number) => ((n % 60) + 60) % 60;
const near = (now: number, minutes: number) =>
  minutes + Math.round((now - minutes) / 60) * 60;

export default function TimeDial({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 1 / speed : 0;
  const [value, setValue] = useState(22);
  const target = useRef(22);
  const pointer = useRef<{ id: number; initial: number } | null>(null);
  const position = useMotionValue(22);
  const angle = useTransform(position, (n) => 6 * n);
  const number = useTransform(position, (n) =>
    String(wrap(Math.round(n))).padStart(2, "0"),
  );
  const sweep = useTransform(position, (n) => wrap(n) / 60);
  const select = useCallback(
    (minute: number, time = 0.36) => {
      const n = wrap(minute);
      setValue(n);
      target.current = n;
      if (duration)
        animate(position, near(position.get(), n), {
          duration: duration * time,
          ease,
        });
      else position.jump(n);
    },
    [position, duration, ease],
  );
  useEffect(() => {
    if (!demo || !duration) return;
    const advance = () =>
      select(
        target.current === 15
          ? 30
          : target.current === 30
            ? 45
            : target.current === 45
              ? 5
              : 15,
        0.66,
      );
    const lead = setTimeout(advance, 110);
    const timer = setInterval(advance, 1600 * duration);
    return () => {
      clearTimeout(lead);
      clearInterval(timer);
    };
  }, [demo, select, duration]);

  function turn(e: PointerEvent<HTMLDivElement>) {
    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();
    const x = e.clientX - left - width / 2,
      y = e.clientY - top - height / 2;
    if (Math.hypot(x, y) < width * 0.19) return;
    const minute = (Math.atan2(x, -y) * 30) / Math.PI;
    position.set(near(position.get(), minute));
    setValue(wrap(Math.round(minute)));
  }
  function release(e: PointerEvent<HTMLDivElement>, cancel = false) {
    const hold = pointer.current;
    if (!hold || hold.id !== e.pointerId) return;
    pointer.current = null;
    select(cancel ? hold.initial : Math.round(position.get()), 0.22);
  }

  return (
    <div
      style={{
        width: 210,
        height: 210,
        padding: 8,
        color: "#1b1d24",
        display: "grid",
        justifyItems: "center",
        alignContent: "start",
        gap: 6,
        borderRadius: 29,
        background: "white",
        border: "1px solid #ebebed",
        boxShadow: "0 2px 4px #101c4508,0 15px 28px -12px #10183820",
      }}
    >
      <div
        role="slider"
        aria-label="Time in minutes"
        aria-valuemin={0}
        aria-valuemax={59}
        aria-valuenow={value}
        aria-valuetext={value + " minutes"}
        tabIndex={0}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          position.stop();
          pointer.current = { id: e.pointerId, initial: value };
          turn(e);
        }}
        onPointerMove={(e) => {
          if (e.pointerId === pointer.current?.id) turn(e);
        }}
        onPointerUp={(e) => release(e)}
        onPointerCancel={(e) => release(e, true)}
        onLostPointerCapture={(e) => release(e, true)}
        onKeyDown={(e) => {
          const keys: Record<string, number> = {
            Home: 0,
            End: 59,
            ArrowLeft: -1,
            ArrowRight: 1,
            ArrowUp: 1,
            ArrowDown: -1,
            PageUp: 5,
            PageDown: -5,
          };
          if (e.key in keys) {
            e.preventDefault();
            select(
              ["Home", "End"].includes(e.key)
                ? keys[e.key]
                : target.current + keys[e.key],
            );
          }
        }}
        style={{
          position: "relative",
          width: 156,
          height: 156,
          touchAction: "none",
          userSelect: "none",
          cursor: "grab",
          display: "grid",
          placeItems: "center",
          borderRadius: "50%",
        }}
      >
        <svg width={156} height={156} aria-hidden="true">
          <circle
            cx={78}
            cy={78}
            r={64}
            stroke="#f5f5f8"
            strokeWidth={19}
            fill="none"
          />
          <motion.circle
            cx={78}
            cy={78}
            r={64}
            stroke={accent}
            strokeOpacity={0.16}
            strokeWidth={19}
            fill="none"
            style={{
              rotate: -90,
              transformOrigin: "center",
              pathLength: sweep,
            }}
          />
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={"M78 9v" + (i % 5 ? 5 : 10)}
              stroke={i <= value ? accent : "#b2b3ba"}
              strokeLinecap="round"
              strokeWidth={i % 5 ? 1.5 : 2}
              strokeOpacity={i % 5 ? 0.64 : 1}
              transform={"rotate(" + i * 6 + " 78 78)"}
            />
          ))}
        </svg>
        <motion.div style={{ position: "absolute", inset: 0, rotate: angle }}>
          <div
            style={{
              position: "absolute",
              left: 76.5,
              top: 2,
              background: accent,
              width: 3,
              height: 24,
              borderRadius: 5,
              boxShadow: "0 0 0 1.5px white",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 74.5,
              top: 22,
              width: 7,
              height: 7,
              background: accent,
              borderRadius: "50%",
              boxShadow: "0 1px 2px #0001",
            }}
          />
        </motion.div>
        <div
          style={{
            position: "absolute",
            textAlign: "center",
            fontWeight: 580,
            fontSize: 11,
            color: accent,
          }}
        >
          <motion.strong
            style={{
              display: "block",
              fontVariantNumeric: "tabular-nums",
              fontWeight: 660,
              fontSize: 36,
              letterSpacing: "-1.8px",
              lineHeight: 1.06,
              color: "#16171c",
            }}
          >
            {number}
          </motion.strong>
          minutes
        </div>
      </div>
      <div
        style={{
          display: "flex",
          background: "#f4f4f7",
          padding: 2,
          borderRadius: 15,
        }}
      >
        {[5, 15, 30, 45].map((minute) => (
          <button
            key={minute}
            type="button"
            onClick={() => select(minute)}
            aria-pressed={value === minute}
            aria-label={minute + " minutes"}
            style={{
              width: 40,
              height: 24,
              border: 0,
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: 11.5,
              fontWeight: 600,
              borderRadius: 13,
              background: minute === value ? "#fff" : "transparent",
              color: minute === value ? accent : "#727380",
              boxShadow: minute === value ? "0 1px 4px #0001" : "none",
            }}
          >
            {minute}
          </button>
        ))}
      </div>
    </div>
  );
}
