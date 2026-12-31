"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";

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
        style={{
          ...row,
          position: "relative",
          height: 39,
          padding: 4,
          background: "#efeff2",
          borderRadius: 13,
        }}
      >
        <motion.div
          animate={{ x: current * 74 }}
          initial={false}
          transition={spring}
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
              color: i === current ? accent : "#71717a",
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
          gap: 5,
          margin: "18px 0 8px",
          overflow: "hidden",
        }}
      >
        <motion.strong
          key={current}
          initial={{ opacity: 0, y: 13, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={spring}
          style={{ fontWeight: 610, fontSize: 29, letterSpacing: "-.055em" }}
        >
          ${[8, 69, 159][current]}
        </motion.strong>
        <span style={{ fontSize: 12, color: "#85858e" }}>
          {["/ month", "/ year", "one time"][current]}
        </span>
      </div>
    </div>
  );
}
