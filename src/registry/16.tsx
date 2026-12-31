"use client";
import { useState, useEffect, useRef } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { Pin, RotateCcw } from "lucide-react";

export const info = {
  hint: "Flick the note in any direction",
  description:
    "Release quickly to toss the note, or let go near its origin to spring back.",
  accent: "#ffcb4a",
  category: "Gestures",
  spring: [280, 26, 1],
  threshold: 70,
};
export default function FlickToDismiss({
  demo = false,
  accent = "#ffcb4a",
  speed = 1,
  active = true,
  stiffness = 280,
  damping = 26,
  mass = 1,
  threshold = 70,
}: {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
  threshold?: number;
} = {}) {
  const spring = {
    type: "spring",
    stiffness: stiffness * speed * speed,
    damping: damping * speed,
    mass,
  } as const;
  const panel = {
    background: "white",
    color: "#17181a",
    borderRadius: 23,
    boxShadow:
      "0 15px 26px -12px #14162226,0 4px 10px -6px #14162221,0 0 0 1px #10101909",
    fontSize: 13,
  };
  const center = { display: "grid", placeItems: "center" };
  const row = { display: "flex", alignItems: "center" };
  const action = {
    display: "grid",
    placeItems: "center",
    border: "none",
    background: "transparent",
    color: "inherit",
    padding: 0,
    font: "inherit",
    cursor: "pointer",
    WebkitTapHighlightColor: "transparent",
  } as const;

  const [exit, toss] = useState(false),
    [held, hold] = useState(false);
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const tilt = useTransform(x, [-230, 0, 230], [-31, -6, 24]);
  const reduced = useReducedMotion();
  const p = useRef<{
    id: number;
    left: number;
    top: number;
    scale: number;
    vx: number;
    vy: number;
    ts: number;
  } | null>(null);
  function settle(dx: number, dy: number) {
    p.current = null;
    hold(false);
    const length = Math.hypot(dx, dy);
    const dismiss = length > threshold;
    toss(dismiss);
    const k = dismiss ? 335 / length : 0;
    if (reduced) {
      x.jump(dx * k);
      y.jump(dy * k);
    } else {
      animate(x, dx * k, spring);
      animate(y, dy * k, spring);
    }
  }
  function move(e: React.PointerEvent<HTMLButtonElement>) {
    const t = p.current;
    if (!t || t.id !== e.pointerId) return;
    const left = e.clientX * t.scale - t.left,
      top = e.clientY * t.scale - t.top;
    const dt = e.timeStamp - t.ts;
    if (dt > 0 && (left !== x.get() || top !== y.get())) {
      const weight = Math.min(1, dt / 32);
      t.vx = t.vx * (1 - weight) + (weight * (left - x.get()) * 1000) / dt;
      t.vy = t.vy * (1 - weight) + (weight * (top - y.get()) * 1000) / dt;
      t.ts = e.timeStamp;
    }
    x.set(left);
    y.set(top);
  }
  useEffect(() => {
    if (!active || !demo || reduced) return;
    const path = (v: typeof x, track: number[]) =>
      animate(v, track, {
        times: [0, 0.11, 0.21, 0.32, 0.38, 0.52, 0.66, 0.79, 0.87, 0.92, 1],
        duration: 3.82 / speed,
        ease: "easeInOut",
        repeat: Infinity,
      });
    const a = path(x, [0, -27, -12, 13, 70, 315, 315, -11, 3, 0, 0]),
      b = path(y, [0, 14, 8, -8, -32, -127, -127, 5, -1, 0, 0]);
    const script = () => [
      window.setTimeout(() => hold(true), 65 / speed),
      window.setTimeout(() => {
        hold(false);
        toss(true);
      }, 1460 / speed),
      window.setTimeout(() => toss(false), 2520 / speed),
    ];
    let timers = script();
    const loop = window.setInterval(() => {
      timers = script();
    }, 3820 / speed);
    return () => {
      a.stop();
      b.stop();
      timers.forEach(clearTimeout);
      clearInterval(loop);
      if (!p.current) {
        hold(false);
        toss(false);
        animate(x, 0, { duration: 0.23 / speed });
        animate(y, 0, { duration: 0.23 / speed });
      }
    };
  }, [x, y, active, demo, speed, reduced]);
  return (
    <div
      style={{
        ...center,
        width: 290,
        height: 226,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <button
        style={{
          ...action,
          ...row,
          position: "absolute",
          opacity: exit ? 1 : 0,
          gap: 6,
          fontSize: 13,
          color: "#555",
        }}
        onClick={() => settle(0, 0)}
        disabled={!exit}
      >
        <RotateCcw size={15} />
        Restore
      </button>
      <motion.button
        aria-label="Dismiss note"
        aria-hidden={!!exit}
        tabIndex={exit ? -1 : 0}

        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          x.stop();
          y.stop();
          hold(true);
          const scale =
            290 / e.currentTarget.parentElement!.getBoundingClientRect().width;
          p.current = {
            id: e.pointerId,
            left: e.clientX * scale - x.get(),
            top: e.clientY * scale - y.get(),
            scale,
            vx: 0,
            vy: 0,
            ts: e.timeStamp,
          };
        }}
        onPointerMove={move}
        onPointerUp={(e) => {
          const t = p.current;
          if (!t || t.id !== e.pointerId) return;
          move(e);
          const coast =
            e.timeStamp - t.ts > 85 || Math.hypot(x.get(), y.get()) < 9
              ? 0
              : 0.135;
          settle(x.get() + coast * t.vx, y.get() + coast * t.vy);
        }}
        onPointerCancel={(e) => {
          if (p.current?.id === e.pointerId) settle(0, 0);
        }}
        onLostPointerCapture={(e) => {
          if (p.current?.id === e.pointerId) settle(0, 0);
        }}
        onClick={(e) => {
          if (!e.detail) settle(290, -133);
        }}
        initial={false}
        animate={{
          scale: held && !reduced ? 1.065 : 1,
          opacity: exit ? 0 : 1,
          boxShadow: held
            ? "0 21px 29px -10px #48380245"
            : "0 10px 21px -8px #48380230",
        }}
        transition={{ ...spring, opacity: { duration: 0.24 / speed } }}
        style={{
          x,
          y,
          rotate: tilt,
          ...action,
          ...panel,
          pointerEvents: exit ? "none" : "auto",
          padding: 17,
          alignContent: "space-between",
          justifyItems: "start",
          width: 160,
          height: 145,
          borderRadius: 6,
          touchAction: "none",
          background: "linear-gradient(160deg," + accent + "e4," + accent + ")",
          cursor: "grab",
          color: "#35211a",
          fontWeight: 620,
          textAlign: "left",
        }}
      >
        <Pin size={19} fill="currentColor" />
        <span
          style={{ fontSize: 18, lineHeight: 1.24, letterSpacing: "-.045em" }}
        >
          Call back
          <br />
          after lunch.
        </span>
      </motion.button>
    </div>
  );
}
