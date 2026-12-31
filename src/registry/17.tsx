"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";

export const info = {
  hint: "Drag across the grid",
  description:
    "Paint a selection by dragging across cells. Start on an active cell to erase.",
  accent: "#2064ff",
  category: "Gestures",
};
export default function DragToSelect({
  demo = false,
  accent = "#2064ff",
  speed = 1,
  active = true,
}: { demo?: boolean; accent?: string; speed?: number; active?: boolean } = {}) {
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

  const [cells, set] = useState([6, 7, 8, 11]);
  const mode = useRef(true),
    prev = useRef(-1);
  const paint = (i: number) =>
    set((old) =>
      mode.current
        ? old.includes(i)
          ? old
          : [...old, i]
        : old.filter((x) => x !== i),
    );
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [240, () => set([0, 1, 2])],
      [480, () => set([0, 1, 2, 3, 4, 9])],
      [700, () => set([0, 1, 2, 3, 4, 9, 14, 13, 12])],
      [990, () => set([0, 1, 2, 3, 4, 9, 14, 13, 12, 11, 10, 5])],
      [
        2800,
        () => {
          set([6, 7, 8, 11]);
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
    <div style={{ ...panel, padding: 13 }}>
      <div
        style={{
          ...row,
          justifyContent: "space-between",
          fontSize: 12,
          fontWeight: 580,
          padding: "2px 4px 11px",
        }}
      >
        {cells.length} selected
        <button style={{ ...action, color: accent }} onClick={() => set([])}>
          Clear
        </button>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5,36px)",
          gap: 4,
          touchAction: "none",
          userSelect: "none",
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            const n = document.elementFromPoint(e.clientX, e.clientY);
            const el = n?.closest("button");
            if (el && e.currentTarget.contains(el)) {
              const a = prev.current,
                b = Number(el.value);
              const dx = (b % 5) - (a % 5),
                dy = Math.floor(b / 5) - Math.floor(a / 5),
                steps = Math.max(Math.abs(dx), Math.abs(dy));
              for (let j = 1; j <= steps; j++)
                paint(
                  a +
                    Math.round((dx * j) / steps) +
                    5 * Math.round((dy * j) / steps),
                );
              prev.current = b;
            }
          }
        }}
        onPointerDown={(e) => {
          const el = (e.target as HTMLElement).closest("button");
          if (!el) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const i = Number(el.value);
          prev.current = i;
          mode.current = !cells.includes(i);
          paint(i);
        }}
      >
        {Array.from({ length: 15 }, (_, i) => (
          <motion.button
            key={i}
            value={i}
            aria-label={"Cell " + (i + 1)}
            aria-pressed={cells.includes(i)}
            onClick={(e) => {
              if (!e.detail) {
                mode.current = !cells.includes(i);
                paint(i);
              }
            }}
            animate={{ scale: cells.includes(i) ? [1, 0.87, 1] : 1 }}
            transition={{ duration: 0.24 / speed }}
            style={{
              ...action,
              color: "white",
              height: 36,
              borderRadius: 9,
              background: cells.includes(i) ? accent : "#eff0f3",
            }}
          >
            {cells.includes(i) && <Check size={15} strokeWidth={3} />}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
