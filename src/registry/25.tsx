"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";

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
  const [delta, move] = useState(0),
    [drag, pull] = useState(false);
  const start = useRef({ x: 0, time: 0 });
  const release = () => {
    pull(false);
    move(0);
  };
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [340, () => set(1)],
      [1180, () => set(2)],
      [2040, () => set(1)],
      [
        2800,
        () => {
          set(0);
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
        if (e.key === "ArrowLeft") set((page + 2) % 3);
        if (e.key === "ArrowRight") set((page + 1) % 3);
      }}
    >
      <div style={{ borderRadius: 13, overflow: "hidden" }}>
        <motion.div
          onPointerDown={(e) => {
            start.current = { x: e.clientX, time: e.timeStamp };
            pull(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drag) return;
            const distance =
              ((e.clientX - start.current.x) * 579) /
              e.currentTarget.getBoundingClientRect().width;
            const blocked =
              (page === 0 && distance > 0) || (page === 2 && distance < 0);
            move(Math.max(-193, Math.min(193, distance * (blocked ? 0.2 : 1))));
          }}
          onPointerUp={(e) => {
            if (!drag) return;
            const velocity =
              delta / Math.max(1, e.timeStamp - start.current.time);
            if (Math.abs(delta + 0.1 * velocity * 1000) > threshold)
              set(Math.max(0, Math.min(2, page - Math.sign(delta))));
            release();
          }}
          onPointerCancel={release}
          onLostPointerCapture={release}
          animate={{ x: page * -193 + delta }}
          transition={drag ? { duration: 0 } : spring}
          style={{ ...row, touchAction: "pan-y", cursor: "grab", width: 579 }}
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
        {titles[page]}
        <div style={row}>
          {titles.map((t, i) => (
            <button
              key={i}
              aria-label={t}
              aria-pressed={i === page}
              style={{ ...action, padding: 4, height: 24 }}
              onClick={() => set(i)}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 6,
                  background: i === page ? "#141418" : "#ccced4",
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
