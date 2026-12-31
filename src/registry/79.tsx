"use client";
import { gestureAt, useGesturePlayback } from "../trajectory";
import {
  useState,
  useRef,
  useCallback,
  type PointerEvent,
  type CSSProperties,
} from "react";
import {
  motion,
  animate,
  useTransform,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import { Plane, X, ChevronRight } from "lucide-react";

export const info = {
  hint: "Tap or pull the pass up",
  description:
    "Drag the pass to unfold the gate, seat and barcode. Pull it back to reverse the same transition.",
  accent: "#2384ef",
  category: "Transitions",
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function MorphingModal({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const [open, show] = useState(false);
  const next = useRef(false);
  const phase = useMotionValue(0);
  const height = useTransform(phase, [0, 1], [131, 204]);
  const width = useTransform(phase, [0, 1], [209, 236]);
  const radius = useTransform(phase, [0, 1], [21, 29]);
  const header = useTransform(phase, [0, 1], [131, 101]);
  const flight = useTransform(phase, [0, 0.5, 1], [0, -6, 0]);
  const angle = useTransform(phase, [0, 0.34, 1], [45, 12, 45]);
  const date = useTransform(phase, [0, 0.42], [1, 0]);
  const details = useTransform(phase, [0.38, 0.91], [0, 1]);
  const raise = useTransform(phase, [0.32, 1], [18, 0]);
  const barcode = useTransform(phase, [0.63, 1], [0, 1]);
  const hand = useRef<{
    initial: number;
    id: number;
    y: number;
    scale: number;
    moved: boolean;
    lastY: number;
    lastTime: number;
    velocity: number;
  } | null>(null);
  const settle = useCallback(
    (value: boolean) => {
      show(value);
      next.current = value;
      if (!duration) phase.jump(Number(value));
      else
        animate(phase, Number(value), {
          duration:
            duration * (0.52 + 0.63 * Math.abs(Number(value) - phase.get())),
          ease,
        });
    },
    [duration, ease, phase],
  );

  const script = [
    [0, 0],
    [100, 0],
    [242, 0.24],
    [405, 0.82],
    [565, 1],
    [1730, 1],
    [1850, 0.91],
    [1990, 0.76],
    [2060, 0.78],
    [2210, 0.994],
    [2340, 1],
    [2850, 1],
    [3020, 0.71],
    [3180, 0.083],
    [3330, 0],
  ];
  const entry = useRef<number | null>(null);
  const rewind = useGesturePlayback(
    demo && active && !reduced,
    speed,
    4040,
    (t, dt) => {
      if (hand.current) return;
      if (entry.current === null) {
        phase.stop();
        entry.current = phase.get();
      } else if (t < dt) entry.current = 0;
      const value = gestureAt(script, t);
      const position =
        t < 625 ? value + entry.current * Math.max(0, 1 - value) : value;
      phase.set(position);
      if (next.current !== position >= 0.5) {
        next.current = position >= 0.5;
        show(next.current);
      }
    },
  );
  function set(value: boolean) {
    entry.current = null;
    rewind();
    settle(value);
  }
  function end(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    const p = hand.current;
    if (!p || p.id !== e.pointerId) return;
    hand.current = null;
    const projection =
      e.timeStamp - p.lastTime > 76
        ? 0
        : Math.max(-0.43, Math.min(0.43, p.velocity * 1.36));
    set(cancel ? open : !p.moved ? !open : phase.get() + projection > 0.5);
  }
  return (
    <motion.button
      type="button"
      aria-label={open ? "Close boarding pass" : "Open boarding pass"}
      aria-expanded={open}
      onClick={(e) => {
        if (!e.detail) set(!open);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          e.preventDefault();
          set(false);
        }
      }}
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        phase.stop();
        e.currentTarget.setPointerCapture(e.pointerId);
        hand.current = {
          id: e.pointerId,
          initial: phase.get(),
          scale:
            e.currentTarget.offsetWidth /
            e.currentTarget.getBoundingClientRect().width,
          y: e.clientY,
          lastY: e.clientY,
          lastTime: e.timeStamp,
          velocity: 0,
          moved: false,
        };
      }}
      onPointerMove={(e) => {
        const p = hand.current;
        if (!p || p.id !== e.pointerId) return;
        const distance = (p.y - e.clientY) * p.scale;
        if (!p.moved && Math.abs(distance) < 4) return;
        const dt = Math.max(4, e.timeStamp - p.lastTime);
        p.velocity +=
          (((p.lastY - e.clientY) * p.scale) / dt - p.velocity) *
          (1 - Math.exp(-dt / 30));
        p.lastY = e.clientY;
        p.lastTime = e.timeStamp;
        p.moved = true;
        phase.set(Math.max(0, Math.min(1, p.initial + distance / 70)));
      }}
      onPointerUp={(e) => end(e)}
      onPointerCancel={(e) => end(e, true)}
      onLostPointerCapture={(e) => end(e, true)}
      style={{
        ...button,
        width,
        height,
        borderRadius: radius,
        touchAction: "none",
        background: "white",
        overflow: "hidden",
        position: "relative",
        textAlign: "left",
        color: "white",
        boxShadow: "0 18px 33px -18px #0004,0 2px 6px #0001",
      }}
    >
      <motion.div
        style={{
          height: header,
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          padding: "16px 19px",
          background:
            "linear-gradient(145deg," +
            accent +
            ",color-mix(in srgb," +
            accent +
            " 70%,#123864))",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 11,
            fontWeight: 540,
          }}
        >
          Boarding pass {open ? <X size={15} /> : <ChevronRight size={15} />}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 13,
            fontSize: 26,
            fontWeight: 640,
            letterSpacing: "-1px",
          }}
        >
          SFO
          <motion.span style={{ y: flight, rotate: angle }}>
            <Plane size={21} />
          </motion.span>
          NYC
        </div>
        <motion.span
          style={{
            opacity: date,
            fontSize: 11,
            marginTop: 6,
            display: "block",
          }}
        >
          Thu, 25 Jun · 8:30 am
        </motion.span>
      </motion.div>
      <motion.div
        aria-hidden={!open}
        style={{
          opacity: details,
          y: raise,
          position: "absolute",
          top: 114,
          width: "100%",
          padding: "0 19px",
          color: "#12151a",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 10,
          }}
        >
          {["Flight", "Gate", "Seat"].map((title, i) => (
            <div key={title}>
              {title}
              <strong style={{ display: "block", marginTop: 3, fontSize: 13 }}>
                {["FK 602", "A11", "3B"][i]}
              </strong>
            </div>
          ))}
        </div>
        <motion.div
          style={{
            scaleY: barcode,
            transformOrigin: "top",
            height: 27,
            marginTop: 10,
            background:
              "repeating-linear-gradient(90deg,#161719 0 2px,transparent 2px 5px,#161719 5px 6px,transparent 6px 7px,#161719 7px 11px,transparent 11px 13px)",
          }}
        />
      </motion.div>
    </motion.button>
  );
}
