"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Minus, Plus } from "lucide-react";

export const info = {
  hint: "Tap or hold minus or plus",
  description:
    "Change a bounded quantity with a direction-aware reel and a tactile button press.",
  accent: "#252529",
  category: "Controls",
  spring: [520, 31, 1],
};
export default function Stepper({
  demo = false,
  accent = "#252529",
  speed = 1,
  active = true,
  stiffness = 520,
  damping = 31,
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

  const [value, set] = useState(3),
    [dir, turn] = useState(1);
  const change = (by: number) => {
    turn(by);
    set((n) => Math.min(99, Math.max(0, n + by)));
  };
  const tick = useRef<number>(0);
  const held = useRef(false);
  const stop = () => window.clearTimeout(tick.current);
  useEffect(() => {
    if (!active) stop();
    window.addEventListener("blur", stop);
    return () => {
      stop();
      window.removeEventListener("blur", stop);
    };
  }, [active]);
  useEffect(() => {
    if (value === 0 || value === 99) stop();
  }, [value]);
  const start = (by: number) => {
    stop();
    held.current = false;
    let delay = 170;
    const repeat = () => {
      held.current = true;
      change(by);
      delay = Math.max(72, delay * 0.85);
      tick.current = window.setTimeout(repeat, delay);
    };
    tick.current = window.setTimeout(repeat, 385);
  };
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [270, () => set(4)],
      [540, () => set(5)],
      [920, () => set(6)],
      [
        1550,
        () => {
          turn(-1);
          set(5);
        },
      ],
      [1840, () => set(4)],
      [
        2800,
        () => {
          turn(1);
          set(3);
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
    <div style={{ ...row, ...panel, padding: 7, borderRadius: 35 }}>
      {[-1, 1].map((by, i) => (
        <div style={row} key={i}>
          {i === 1 && (
            <div
              aria-live="polite"
              style={{
                ...center,
                width: 65,
                height: 36,
                overflow: "hidden",
                position: "relative",
                fontSize: 22,
                fontWeight: 620,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <AnimatePresence custom={dir}>
                <motion.span
                  key={value}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({
                      y: d * 30,
                      opacity: 0,
                      filter: "blur(4px)",
                      scale: 0.8,
                    }),
                    leave: (d: number) => ({
                      y: -d * 29,
                      opacity: 0,
                      filter: "blur(4px)",
                      scale: 0.85,
                    }),
                  }}
                  initial="enter"
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)", scale: 1 }}
                  exit="leave"
                  transition={{
                    duration: 0.23 / speed,
                    ease: [0.2, 0.75, 0.26, 1],
                  }}
                  style={{ position: "absolute" }}
                >
                  {value}
                </motion.span>
              </AnimatePresence>
            </div>
          )}
          <motion.button
            disabled={i ? value >= 99 : value <= 0}
            aria-label={i ? "Increase" : "Decrease"}
            whileTap={{ scale: 0.82 }}
            whileHover={{ scale: 1.05 }}
            transition={spring}
            style={{
              ...action,
              touchAction: "manipulation",
              width: 41,
              height: 41,
              opacity: i ? (value >= 99 ? 0.36 : 1) : value <= 0 ? 0.36 : 1,
              background: i ? accent : "#f0f0f2",
              color: i ? "white" : "#17171a",
              borderRadius: "50%",
            }}
            type="button"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              start(by);
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onLostPointerCapture={stop}
            onBlur={stop}
            onPointerMove={(e) => {
              if (!e.buttons) return;
              const r = e.currentTarget.getBoundingClientRect();
              if (
                e.clientX < r.left ||
                e.clientX > r.right ||
                e.clientY < r.top ||
                e.clientY > r.bottom
              ) {
                held.current = true;
                stop();
              }
            }}
            onClick={(e) => {
              if (!e.detail || !held.current) change(by);
            }}
          >
            {i ? <Plus size={20} /> : <Minus size={20} />}
          </motion.button>
        </div>
      ))}
    </div>
  );
}
