"use client";
import { useState, useRef, useEffect } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from "motion/react";

export const info = {
  hint: "Swipe through the prints",
  description:
    "Flick between three art prints. The distance and release velocity decide the destination.",
  accent: "#ff672e",
  category: "Navigation",
  spring: [355, 33, 1],
  threshold: 65,
};
export default function GestureNavigation({
  demo = false,
  accent = "#ff672e",
  speed = 1,
  active = true,
  stiffness = 355,
  damping = 33,
  mass = 1,
  threshold = 65,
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

  const [page, set] = useState(0);
  const titles = ["Parallel", "Orbit", "Signal"];

  const x = useMotionValue(0);
  const reduced = useReducedMotion();
  const marker = useTransform(x, [-386, 0], [36, 0]);
  const label = useTransform(x, (v) => (v * 24) / 193);
  const grab = useRef<null | {
    id: number;
    origin: number;
    start: number;
    scale: number;
    dx: number;
    time: number;
    v: number;
  }>(null);
  const snap = (index: number, v = 0) => {
    if (reduced) x.jump(-193 * index);
    else
      animate(x, -193 * index, {
        ...spring,
        velocity: Math.max(-1300, Math.min(1300, v)),
      });
    set(index);
  };
  const release = () => {
    if (!grab.current) return;
    grab.current = null;
    snap(page);
  };
  useEffect(() => () => x.stop(), [x]);
  useEffect(() => {
    if (!active || !demo) return;
    const go = (n: number) => {
      if (grab.current) return;
      set(n);
      if (reduced) x.jump(-193 * n);
      else
        animate(x, -193 * n, {
          type: "spring",
          mass,
          stiffness: stiffness * speed * speed,
          damping: damping * speed,
        });
    };
    const sequence = [
      [340, () => go(1)],
      [1180, () => go(2)],
      [2040, () => go(1)],
      [
        2800,
        () => {
          go(0);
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
  }, [active, demo, speed, stiffness, damping, mass, x, reduced]);

  return (
    <div
      style={{
        ...panel,
        position: "relative",
        padding: 10,
        borderRadius: 21,
        overflow: "hidden",
        width: 213,
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          snap((page + 2) % 3);
        }
        if (e.key === "ArrowRight") {
          e.preventDefault();
          snap((page + 1) % 3);
        }
      }}
    >
      <div style={{ borderRadius: 13, overflow: "hidden" }}>
        <motion.div
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            x.stop();
            grab.current = {
              id: e.pointerId,
              origin: x.get(),
              start: e.clientX,
              time: e.timeStamp,
              scale: e.currentTarget.getBoundingClientRect().width / 579,
              v: 0,
              dx: 0,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const g = grab.current;
            if (!g || g.id !== e.pointerId) return;
            const dx = (e.clientX - g.start) / g.scale;
            const dt = e.timeStamp - g.time;
            if (dt > 0)
              g.v = (0.66 * (dx - g.dx) * 1000) / Math.max(8, dt) + 0.34 * g.v;
            g.dx = dx;
            g.time = e.timeStamp;
            const raw = g.origin + dx;
            const bound = Math.max(-386, Math.min(0, raw));
            x.set(bound + 28 * Math.tanh((raw - bound) / 95));
          }}
          onPointerUp={(e) => {
            const g = grab.current;
            if (!g || g.id !== e.pointerId) return;
            grab.current = null;
            const v = e.timeStamp - g.time < 64 ? g.v : 0;
            const projected = g.dx + v * 0.095;
            const start = Math.round(-g.origin / 193);
            const next =
              Math.abs(projected) > threshold && Math.abs(g.dx) > 5
                ? start - Math.sign(projected)
                : Math.round(-x.get() / 193);
            snap(Math.max(0, Math.min(2, next)), v);
          }}
          onPointerCancel={release}
          onLostPointerCapture={release}
          style={{
            ...row,
            x,
            touchAction: "pan-y",
            cursor: "grab",
            width: 579,
            userSelect: "none",
          }}
        >
          {titles.map((name, i) => (
            <div
              key={i}
              aria-label={name}
              style={{
                width: 193,
                height: 128,
                position: "relative",
                overflow: "hidden",
                background: [accent, "#2e45f2", "#c4f745"][i],
              }}
            >
              {Array.from({ length: 11 }, (_, j) => (
                <span
                  key={j}
                  style={{
                    position: "absolute",
                    border: "3px solid #15151b",
                    width: i === 1 ? 93 : 58,
                    height: 93,
                    borderRadius: i === 2 ? 2 : 60,
                    left: [-4 + j * 14, 8 + 8 * j, 30 + j * 7][i],
                    top: i === 2 ? j * 7 - 19 : 18,
                    transform: "rotate(" + [45, j * 8, j * 9][i] + "deg)",
                  }}
                />
              ))}
            </div>
          ))}
        </motion.div>
      </div>
      <div
        style={{
          ...row,
          justifyContent: "space-between",
          padding: "7px 4px 0",
          fontWeight: 570,
        }}
      >
        <span style={{ display: "block", height: 24, overflow: "hidden" }}>
          <motion.span
            aria-live="polite"
            style={{ display: "block", y: label }}
          >
            {titles.map((name, i) => (
              <span
                key={name}
                aria-hidden={page !== i}
                style={{ display: "block", height: 24, lineHeight: "24px" }}
              >
                {name}
              </span>
            ))}
          </motion.span>
        </span>
        <div style={{ ...row, position: "relative" }}>
          <motion.span
            aria-hidden
            style={{
              pointerEvents: "none",
              position: "absolute",
              left: 5,
              width: 8,
              height: 8,
              borderRadius: 9,
              background: "#151518",
              x: marker,
            }}
          />
          {titles.map((t, i) => (
            <button
              key={i}
              aria-label={t}
              aria-pressed={i === page}
              style={{ ...action, padding: 6, height: 24 }}
              onClick={() => snap(i)}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 6,
                  background: "#ccced4",
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
