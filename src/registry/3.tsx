"use client";
import { useState, useRef, useEffect, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  animate,
  type MotionValue,
} from "motion/react";

export const info = {
  hint: "Drag around the dial",
  description:
    "A knurled dial indexes in 100 steps. The handle catches light as it turns and the counter rolls through each detent.",
  accent: "#fa611b",
  category: "Controls",
  ease: [0.25, 0.8, 0.35, 1] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};
const clamp = (v: number) => Math.max(0, Math.min(100, v));

// Move the tens wheel only as the units wheel passes from nine to zero.
function Wheel({
  value,
  place,
}: {
  value: MotionValue<number>;
  place: number;
}) {
  const turn = useTransform(value, (n) => {
    const digit = Math.floor(n / place);
    const carry = Math.max(0, (n % place) - place + 1);
    return -((digit % 10) + carry) * 38;
  });
  return (
    <span style={{ height: 38, display: "block", overflow: "hidden" }}>
      <motion.span style={{ display: "block", y: turn }}>
        {"01234567890".split("").map((n, i) => (
          <span key={i} style={{ display: "block", height: 38 }}>
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}
const disc = {
  position: "absolute",
  borderRadius: "50%",
  pointerEvents: "none",
} as const;
const tickMarks = Array.from({ length: 50 }, (_, i) => (
  <circle
    key={i}
    cx={77}
    cy={36.5}
    r={i % 5 ? 0.82 : 1.14}
    fill={i % 5 ? "#a6a7ab" : "#494b50"}
    transform={"rotate(" + 7.2 * i + " 77 77)"}
  />
));
export default function InteractiveRotaryDial({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const [level, setLevel] = useState(66);
  const [down, press] = useState(false);
  const held = useRef<{ id: number; before: number } | null>(null);
  const current = useMotionValue(66);
  const angle = useTransform(current, (v) => (v - 50) * 2.7);
  const glint = useTransform(
    angle,
    (a) => 0.25 + 0.7 * Math.abs(Math.sin((a * Math.PI) / 180)),
  );
  const hundreds = useTransform(current, [99, 100], [0, 1]);
  const hundredsWidth = useTransform(current, [99, 100], [0, 22]);
  const tens = useTransform(current, [9, 10], [0, 1]);
  const tensWidth = useTransform(current, [9, 10], [0, 22]);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const path = animate(
      current,
      [current.get(), 66, 60, 55, 22, 18, 18, 29, 86, 94, 94, 80, 65, 66, 66],
      {
        duration: 6.45 / speed,
        times: [
          0, 0.012, 0.087, 0.16, 0.228, 0.27, 0.36, 0.41, 0.52, 0.585, 0.69,
          0.77, 0.839, 0.878, 1,
        ],
        ease,
        repeat: Infinity,
        onUpdate: (v) => setLevel(Math.round(v)),
      },
    );
    return () => path.stop();
  }, [active, demo, reduced, current, speed, ease]);
  function settle(v: number) {
    const next = Math.round(clamp(v));
    setLevel(next);
    if (reduced) current.jump(next);
    else animate(current, next, { duration: 0.17 / speed, ease });
  }
  function turn(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    if (Math.hypot(x, y) < r.width * 0.08) return;
    const a = (Math.atan2(x, Math.abs(y) < 1 ? 0 : -y) * 180) / Math.PI;
    const now = current.get();
    // The blank wedge has hard stops, never teleport between zero and 100.
    if ((now < 8 && a > 135) || (now > 92 && a < -135)) return;
    const raw = clamp(50 + a / 2.7);
    const next = Math.round(raw);
    setLevel(next);
    // Slight magnetic pull into each notch without losing finger registration.
    current.set(reduced ? next : raw - 0.081 * Math.sin(raw * Math.PI * 2));
  }
  function cancel(e: PointerEvent<HTMLDivElement>) {
    if (held.current?.id !== e.pointerId) return;
    settle(held.current.before);
    held.current = null;
    press(false);
  }
  return (
    <div
      style={{
        display: "grid",
        justifyItems: "center",
        gap: 10,
        color: "#101014",
      }}
    >
      <output
        aria-hidden
        style={{
          display: "grid",
          justifyItems: "center",
          gap: 1,
          fontSize: 36,
          fontWeight: 690,
          lineHeight: "38px",
          fontVariantNumeric: "tabular-nums",
          letterSpacing: "-.055em",
        }}
      >
        <span
          style={{
            display: "flex",
            height: 38,
            maskImage:
              "linear-gradient(transparent,#000 10%,#000 90%,transparent)",
          }}
        >
          <motion.span style={{ opacity: hundreds, width: hundredsWidth }}>
            <Wheel value={current} place={100} />
          </motion.span>
          <motion.span style={{ opacity: tens, width: tensWidth }}>
            <Wheel value={current} place={10} />
          </motion.span>
          <Wheel value={current} place={1} />
        </span>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 520,
            lineHeight: 1.25,
            letterSpacing: "-.02em",
            color: "#6c6d73",
          }}
        >
          clicks
        </span>
      </output>
      <div
        role="slider"
        aria-label="Level"
        aria-valuetext={level + " clicks"}
        aria-valuenow={level}
        aria-valuemin={0}
        aria-valuemax={100}
        tabIndex={0}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          current.stop();
          held.current = { id: e.pointerId, before: Math.round(current.get()) };
          e.currentTarget.setPointerCapture(e.pointerId);
          press(true);
          turn(e);
        }}
        onPointerMove={(e) => {
          if (held.current?.id === e.pointerId) turn(e);
        }}
        onPointerUp={(e) => {
          if (held.current?.id !== e.pointerId) return;
          turn(e);
          held.current = null;
          press(false);
          settle(current.get());
        }}
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
        onKeyDown={(e) => {
          const keys: Record<string, number> = {
            ArrowLeft: level - 1,
            ArrowRight: level + 1,
            ArrowUp: level + 1,
            ArrowDown: level - 1,
            Home: 0,
            End: 100,
            PageUp: level + 10,
            PageDown: level - 10,
          };
          if (e.key in keys) {
            e.preventDefault();
            settle(keys[e.key]);
          }
        }}
        style={{
          width: 154,
          height: 154,
          borderRadius: "50%",
          position: "relative",
          cursor: down ? "grabbing" : "grab",
          touchAction: "none",
          userSelect: "none",
          background:
            "linear-gradient(135deg,#fff,#999ba2 32%,#e6e6e9 61%,#62626a)",
          boxShadow:
            "0 13px 23px -7px #18182446,0 4px 9px -3px #0002,inset 0 1px 1px #fff",
        }}
      >
        <div
          style={{
            ...disc,
            inset: 2,
            background:
              "linear-gradient(135deg,#18181c,#2b2b2f 24%,#101014 54%,#141417)",
            boxShadow: "inset 0 1px 3px #0009",
          }}
        />
        <svg
          viewBox="0 0 154 154"
          width={154}
          height={154}
          style={{ position: "absolute", inset: 0 }}
        >
          <path d="M74 6h6l-3 4Z" fill={accent} />
          <path
            d="M49 136Q77 147 105 136m-4 -1 4 1-2 3"
            stroke="#98989e"
            strokeWidth=".6"
            fill="none"
          />
          {[-1, 1].map((s) => (
            <g key={s} transform={"translate(" + (77 + s * 41) + " 128)"}>
              {Array.from({ length: s < 0 ? 9 : 3 }, (_, i) => (
                <circle
                  key={i}
                  cx={s < 0 ? ((i % 3) - 1) * 1.65 : (i - 1) * 2}
                  cy={
                    s < 0
                      ? Math.floor(i / 3) * 1.65 - 1.65
                      : i === 1
                        ? -1.8
                        : 1.2
                  }
                  r={s < 0 ? 0.62 : 1.4}
                  fill="#dedee1"
                />
              ))}
            </g>
          ))}
        </svg>
        {[-1, 1].map((s) => (
          <span
            key={s}
            style={{
              ...disc,
              top: 40,
              left: 74 + s * 56,
              width: 6,
              height: 6,
              transform: "rotate(" + 45 * s + "deg)",
              background:
                "linear-gradient(#424248,#232328 37%,#08080b 38% 60%,#3d3d42 62%,#19191b)",
              boxShadow: "0 1px 1px #fff3,0 -1px 1px #000",
            }}
          />
        ))}
        <span
          style={{
            ...disc,
            inset: 18,
            background: "linear-gradient(#eeeef2,#c3c4ca)",
            boxShadow: "inset 0 4px 8px #13131d80",
          }}
        />
        <motion.div
          style={{ ...disc, inset: 0, rotate: angle }}
          animate={{ scale: down && !reduced ? 0.977 : 1 }}
          transition={{ type: "spring", stiffness: 740, damping: 31 }}
        >
          <span
            style={{
              ...disc,
              inset: 24,
              background:
                "repeating-conic-gradient(#414248 0deg,#22232a 2deg,#15161a 5deg)",
              boxShadow: "0 0 5px 1px #0004",
            }}
          />
          <span
            style={{
              ...disc,
              inset: 28,
              background:
                "repeating-conic-gradient(#f0f0f3 0deg,#d2d3d8 5.8deg,#9a9ba1 7.2deg)",
            }}
          />
          <span
            style={{
              ...disc,
              inset: 31,
              background: "linear-gradient(155deg,#f7f7f9,#ccced3 65%,#e0e0e3)",
              boxShadow: "inset 0 0 1px 1px white,0 0 2px #23233380",
            }}
          />
          <svg
            width={154}
            height={154}
            style={{ position: "absolute", inset: 0 }}
          >
            {tickMarks}
          </svg>
          <span
            style={{
              position: "absolute",
              left: 72,
              top: 42,
              width: 10,
              height: 70,
              borderRadius: 7,
              background: "linear-gradient(90deg,#bfc0c6,#f8f8fa 72%,#dbdce0)",
              boxShadow:
                "-3px 3px 6px #16162652,0 0 2px #17172166,inset -1px 0 2px white",
            }}
          >
            <motion.span
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "inherit",
                opacity: glint,
                background: "linear-gradient(white,transparent 70%)",
              }}
            />
          </span>
        </motion.div>
        <span
          style={{
            ...disc,
            inset: 70,
            background: "conic-gradient(#9a9ba0,#fff,#9a9ba0,#fff,#9a9ba0)",
            boxShadow: "0 2px 4px #17172355",
          }}
        >
          <span
            style={{
              ...disc,
              inset: 4,
              background: "linear-gradient(#fff,#a5a6ab)",
              boxShadow: "0 1px 2px #0005",
            }}
          />
        </span>
      </div>
    </div>
  );
}
