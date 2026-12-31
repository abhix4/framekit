"use client";
import { useState, useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useVelocity,
  useTransform,
  useSpring,
  useReducedMotion,
  animate,
} from "motion/react";
import { Folder, FileText, Globe } from "lucide-react";

export const info = {
  hint: "Choose a workspace tab",
  description:
    "A spring-loaded underline follows the active label, including when navigating with arrow keys.",
  accent: "#1f63ff",
  category: "Navigation",
  spring: [440, 28, 1],
};
export default function SlidingTabs({
  demo = false,
  accent = "#1f63ff",
  speed = 1,
  active = true,
  stiffness = 440,
  damping = 28,
  mass = 1,
}: {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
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

  const [current, set] = useState(0);
  const names = ["Files", "Notes", "Links"];

  const pointer = useRef<{ id: number; origin: number; moved: boolean } | null>(
    null,
  );
  const reduced = useReducedMotion();
  const x = useMotionValue(0),
    velocity = useVelocity(x);
  const drag = useTransform(velocity, (v) =>
    Math.min(0.54, Math.abs(v) / 1180),
  );
  const tension = useSpring(drag, { stiffness: 540, damping: 27 });
  const stretch = useTransform(tension, (v) => 1 + v);
  function at(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const n = ((e.clientX - r.left) / r.width) * 261 - 49.5;
    return Math.max(0, Math.min(162, n));
  }
  function cancel(e: React.PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== e.pointerId) return;
    pointer.current = null;
    if (reduced) x.jump(current * 81);
    else animate(x, current * 81, spring);
  }
  useEffect(() => {
    if (pointer.current) return;
    if (reduced) {
      x.jump(81 * current);
      return;
    }
    const run = animate(x, 81 * current, {
      type: "spring",
      mass,
      stiffness: stiffness * speed * speed,
      damping: damping * speed,
    });
    return () => run.stop();
  }, [current, x, stiffness, damping, mass, speed, reduced]);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [310, () => set(1)],
      [870, () => set(2)],
      [1610, () => set(0)],
    ] as [number, () => void][];
    const play = () =>
      sequence.map(([time, run]) => window.setTimeout(run, time / speed));
    let timers = play();
    const loop = window.setInterval(() => {
      timers = play();
    }, 3650 / speed);
    return () => {
      clearInterval(loop);
      timers.forEach(clearTimeout);
    };
  }, [active, demo, speed]);

  return (
    <div
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        pointer.current = { id: e.pointerId, origin: at(e), moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const p = pointer.current;
        if (!p || p.id !== e.pointerId) return;
        const v = at(e);
        if (!p.moved && Math.abs(v - p.origin) < 4) return;
        p.moved = true;
        x.stop();
        x.set(v);
      }}
      onPointerUp={(e) => {
        if (pointer.current?.id !== e.pointerId) return;
        const next = Math.round(at(e) / 81);
        if (next === current) cancel(e);
        else {
          pointer.current = null;
          set(next);
        }
      }}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      role="tablist"
      aria-label="Workspace"
      style={{
        ...row,
        ...panel,
        touchAction: "pan-y",
        userSelect: "none",
        padding: "0 9px",
        borderRadius: 16,
      }}
    >
      {[Folder, FileText, Globe].map((Icon, i) => (
        <button
          key={i}
          role="tab"
          aria-selected={i === current}
          tabIndex={i === current ? 0 : -1}
          onClick={(e) => {
            if (!e.detail) set(i);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              const to = (current + (e.key === "ArrowLeft" ? 2 : 1)) % 3;
              set(to);
              (
                e.currentTarget.parentElement?.children[to] as HTMLButtonElement
              ).focus();
            }
          }}
          style={{
            ...action,
            ...row,
            color: i === current ? accent : "#7e7f86",
            position: "relative",
            justifyContent: "center",
            height: 52,
            gap: 6,
            width: 81,
            fontSize: 13,
            fontWeight: 560,
          }}
        >
          <motion.span
            initial={false}
            animate={{
              y: current === i && !reduced ? [0, -2, 0] : 0,
              scale: current === i ? 1.09 : 1,
            }}
            transition={{ duration: 0.25 / speed }}
            style={{ display: "flex" }}
          >
            <Icon size={16} />
          </motion.span>
          {names[i]}
          {i === 0 && (
            <motion.span
              style={{
                position: "absolute",
                bottom: 0,
                x,
                scaleX: reduced ? 1 : stretch,
                left: 10,
                width: 61,
                height: 3,
                background: accent,
                borderRadius: "3px 3px 0 0",
                pointerEvents: "none",
              }}
              initial={false}
            />
          )}
        </button>
      ))}
    </div>
  );
}
