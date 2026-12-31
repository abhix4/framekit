"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

export const info = {
  hint: "Change the billing interval",
  description:
    "Slide a raised segment between billing periods as the displayed price rolls into place.",
  accent: "#4345ea",
  category: "Controls",
  spring: [490, 37, 1],
};
export default function SegmentedControl({
  demo = false,
  accent = "#4345ea",
  speed = 1,
  active = true,
  stiffness = 490,
  damping = 37,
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

  const [current, set] = useState(1);
  const gesture = useRef<{
    id: number;
    start: number;
    left: number;
    width: number;
  } | null>(null);
  const [scrub, move] = useState<number | null>(null);
  const choice = scrub === null ? current : Math.round(scrub / 74);
  const cancel = () => {
    gesture.current = null;
    move(null);
  };
  const periods = ["Monthly", "Annual", "Lifetime"];
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [280, () => set(0)],
      [860, () => set(1)],
      [1570, () => set(2)],
      [
        2800,
        () => {
          set(1);
        },
      ],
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
    <div style={{ ...panel, padding: 13, width: 256, textAlign: "center" }}>
      <div
        role="group"
        aria-label="Billing interval"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          const r = e.currentTarget.getBoundingClientRect();
          gesture.current = {
            id: e.pointerId,
            start: e.clientX,
            left: r.left,
            width: r.width,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const g = gesture.current;
          if (
            !g ||
            e.pointerId !== g.id ||
            (Math.abs(e.clientX - g.start) < 3 && scrub === null)
          )
            return;
          move(
            Math.max(
              0,
              Math.min(148, ((e.clientX - g.left) * 230) / g.width - 41),
            ),
          );
        }}
        onPointerUp={(e) => {
          const g = gesture.current;
          if (!g || e.pointerId !== g.id) return;
          set(
            Math.max(
              0,
              Math.min(
                2,
                Math.round((((e.clientX - g.left) * 230) / g.width - 41) / 74),
              ),
            ),
          );
          cancel();
        }}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onKeyDown={(e) => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
            return;
          e.preventDefault();
          const i =
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? 2
                : (current + (e.key === "ArrowLeft" ? 2 : 1)) % 3;
          set(i);
          e.currentTarget
            .querySelectorAll("button")
            [i].focus({ preventScroll: true });
        }}
        style={{
          ...row,
          touchAction: "pan-y",
          userSelect: "none",
          position: "relative",
          height: 39,
          padding: 4,
          background: "#efeff2",
          borderRadius: 13,
        }}
      >
        <motion.div
          animate={{
            x: scrub ?? current * 74,
            scale: scrub !== null ? 1.065 : 1,
          }}
          initial={false}
          transition={
            scrub === null ? spring : { x: { duration: 0 }, scale: spring }
          }
          style={{
            ...panel,
            position: "absolute",
            width: 74,
            height: 31,
            borderRadius: 10,
            boxShadow: "0 1px 3px #16162926",
          }}
        />
        {periods.map((p, i) => (
          <button
            aria-pressed={i === current}
            key={p}
            style={{
              ...action,
              width: 74,
              height: 31,
              position: "relative",
              color: i === choice ? accent : "#71717a",
              transition: "color 90ms",
              fontSize: 12,
              fontWeight: 580,
            }}
            onClick={() => set(i)}
          >
            {p}
          </button>
        ))}
      </div>
      <div
        style={{
          ...row,
          justifyContent: "center",
          position: "relative",
          height: 39,
          gap: 5,
          margin: "18px 0 8px",
          overflow: "hidden",
        }}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={choice}
            initial={{ opacity: 0, y: 19, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -14, filter: "blur(4px)" }}
            transition={{
              ...spring,
              filter: {
                type: "tween",
                ease: "easeOut",
                duration: 0.19 / speed,
              },
              opacity: { duration: 0.13 / speed },
            }}
            style={{ position: "absolute", ...row, gap: 6 }}
          >
            <strong
              style={{
                fontWeight: 610,
                fontSize: 29,
                letterSpacing: "-.055em",
              }}
            >
              ${[8, 69, 159][choice]}
            </strong>
            <span style={{ fontSize: 12, color: "#85858e" }}>
              {["/ month", "/ year", "one time"][choice]}
            </span>
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
