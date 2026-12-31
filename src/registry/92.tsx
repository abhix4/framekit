"use client";
import { gestureAt, useGesturePlayback } from "../trajectory";
import { useRef, useState, type PointerEvent } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
export const info = {
  hint: "Swipe or tap to rotate",
  description:
    "An icon carousel banks toward the center as you drag. Detail comes into focus on the selected finish.",
  accent: "#f44a24",
  category: "Effects",
  spring: [290, 28, 1],
};
const finishes = ["Ember", "Onyx", "Alloy", "Volt"];
const index = (v: number) => ((v % 4) + 4) % 4;
function Face({
  position,
  n,
  color,
  reduced,
}: {
  position: MotionValue<number>;
  n: number;
  color: string;
  reduced: boolean;
}) {
  const phase = useTransform(position, (p) => index(n - p + 2) - 2);
  const x = useTransform(phase, (p) => p * 97);
  const z = useTransform(phase, (p) => -Math.abs(p) * 108);
  const rotateY = useTransform(phase, (p) => (reduced ? 0 : -p * 25));
  const blur = useTransform(
    phase,
    (p) => "blur(" + Math.min(4, Math.abs(p) ** 1.75 * 2.1) + "px)",
  );
  const alpha = useTransform(
    phase,
    [-1.68, -1, 0, 1, 1.68],
    [0, 0.6, 1, 0.6, 0],
  );
  const specular = useTransform(phase, [-1.5, 1.5], [-110, 110]);
  const background = [
    "linear-gradient(150deg,#ffddaa88,transparent 32%,#3c0e0899 84%)," + color,
    "linear-gradient(155deg,#494a51,#19191b 42%,#050505)",
    "linear-gradient(135deg,#7d8189,#f7fafc 38%,#b1afb1 66%,#888991)",
    "linear-gradient(151deg,#effe6b,#ccff08 70%,#b4d214)",
  ][n];
  return (
    <motion.span
      aria-hidden
      style={{
        position: "absolute",
        left: 94,
        top: 27,
        width: 80,
        height: 80,
        x,
        z,
        rotateY,
        opacity: alpha,
        filter: blur,
        borderRadius: 19,
        background,
        overflow: "hidden",
        display: "grid",
        placeItems: "center",
        boxShadow:
          "inset 0 1px 1px #fff6,inset 0 -2px 1px #0004,0 14px 24px -10px #0009",
      }}
    >
      <svg
        width="49"
        height="49"
        viewBox="0 0 48 48"
        fill={n < 2 ? "white" : "#131318"}
      >
        <path
          d="M12 6H46L42 16H8ZM7 20H37L33 30H3ZM2 34H17L13 44H-2Z"
          transform="translate(2 0)"
        />
      </svg>
      <motion.span
        style={{
          position: "absolute",
          inset: -24,
          x: specular,
          background:
            "linear-gradient(135deg,transparent 32%,#fff3 47%,transparent 62%)",
        }}
      />
    </motion.span>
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
};
export default function IconSwitcher({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
  stiffness = 290,
  damping = 28,
  mass = 1,
}: Props = {}) {
  const reduced = !!useReducedMotion();
  const [turn, set] = useState(0);
  const position = useMotionValue(0);
  const press = useRef<{
    id: number;
    start: number;
    phase: number;
    last: number;
    t: number;
    v: number;
    width: number;
  } | null>(null);
  const spring = {
    type: "spring",
    stiffness: stiffness * speed ** 2,
    damping: damping * speed,
    mass,
  } as const;
  function go(n: number) {
    entry.current = null;
    rewind();
    set(n);
    if (reduced) position.jump(n);
    else animate(position, n, spring);
  }

  const path = [
    [0, 0],
    [109, 0],
    [269, 0.24],
    [535, 1.025],
    [690, 1],
    [1380, 1],
    [1550, 1.27],
    [1790, 2.023],
    [1910, 2],
    [2510, 2],
    [2700, 1.69],
    [2920, 0.984],
    [3110, 1],
    [3830, 1],
    [4010, 1.18],
    [4200, 2.03],
    [4380, 2],
    [5070, 2],
    [5230, 2.36],
    [5410, 3.02],
    [5580, 3],
    [6460, 3],
    [6610, 3.23],
    [6830, 4.02],
    [7090, 4],
  ];
  const entry = useRef<number | null>(null);
  const rewind = useGesturePlayback(
    active && demo && !reduced,
    speed,
    7830,
    (t, dt) => {
      if (press.current) return;
      if (entry.current === null) {
        position.stop();
        entry.current = position.get();
      } else if (t < dt) entry.current = entry.current + 4;
      const value = gestureAt(path, t) + entry.current * 1;
      position.set(value);
      const nearest = Math.round(value);
      if (turn !== nearest) {
        set(nearest);
      }
    },
  );
  function end(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    press.current = null;
    if (cancel) {
      go(turn);
      return;
    }
    const dx = ((p.start - e.clientX) * 268) / p.width;
    if (Math.abs(dx) < 4) {
      go(
        turn +
          (e.clientX - e.currentTarget.getBoundingClientRect().left <
          p.width * 0.33
            ? -1
            : 1),
      );
    } else {
      const v = e.timeStamp - p.t < 95 ? p.v : 0;
      go(Math.round(position.get() + Math.max(-0.65, Math.min(0.65, v * 115))));
    }
  }
  const current = index(turn);
  return (
    <div
      style={{
        width: 268,
        height: 203,
        borderRadius: 26,
        overflow: "hidden",
        background: "#111113",
        color: "white",
        position: "relative",
        boxShadow: "0 16px 29px -17px #0006",
      }}
    >
      <motion.div
        initial={false}
        animate={{
          backgroundColor: [accent, "#343746", "#bcbcc4", "#c5ff09"][current],
        }}
        transition={{ duration: 0.46 / speed }}
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.24,
          maskImage: "radial-gradient(ellipse at 50% -2%,#000,transparent 68%)",
        }}
      />
      <button
        type="button"
        aria-label={"Rotate from " + finishes[current]}
        style={{
          position: "relative",
          display: "block",
          width: 268,
          height: 133,
          perspective: 520,
          transformStyle: "preserve-3d",
          touchAction: "pan-y",
          cursor: "grab",
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            go(turn + (e.key === "ArrowLeft" ? -1 : 1));
          }
        }}
        onClick={(e) => {
          if (!e.detail) go(turn + 1);
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          position.stop();
          press.current = {
            start: e.clientX,
            last: e.clientX,
            id: e.pointerId,
            width: e.currentTarget.getBoundingClientRect().width,
            phase: position.get(),
            t: e.timeStamp,
            v: 0,
          };
        }}
        onPointerMove={(e) => {
          const p = press.current;
          if (!p || p.id !== e.pointerId) return;
          const scale = 268 / (97 * p.width);
          const dt = Math.max(4, e.timeStamp - p.t);
          p.v +=
            (((p.last - e.clientX) * scale) / dt - p.v) *
            (1 - Math.exp(-dt / 30));
          p.t = e.timeStamp;
          p.last = e.clientX;
          position.set(p.phase + (p.start - e.clientX) * scale);
        }}
        onPointerUp={(e) => end(e)}
        onPointerCancel={(e) => end(e, true)}
        onLostPointerCapture={(e) => end(e, true)}
      >
        {finishes.map((name, i) => (
          <Face
            key={name}
            n={i}
            position={position}
            color={accent}
            reduced={reduced}
          />
        ))}
      </button>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 4,
          height: 4,
          position: "relative",
        }}
      >
        {finishes.map((key, i) => (
          <motion.span
            key={key}
            initial={false}
            animate={{
              width: current === i ? 15 : 4,
              opacity: i === current ? 1 : 0.28,
            }}
            transition={reduced ? { duration: 0 } : spring}
            style={{ height: 4, borderRadius: 2, background: "white" }}
          />
        ))}
      </div>
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          margin: "9px 17px",
        }}
      >
        <button
          type="button"
          aria-label="Previous icon"
          style={{ padding: 10 }}
          onClick={() => go(turn - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        <span aria-live="polite">
          <motion.strong
            key={current}
            initial={reduced ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.23 / speed }}
            style={{ display: "block", fontSize: 19, letterSpacing: "-.05em" }}
          >
            {finishes[current]}
          </motion.strong>
        </span>
        <button
          type="button"
          aria-label="Next icon"
          style={{ padding: 10 }}
          onClick={() => go(turn + 1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
