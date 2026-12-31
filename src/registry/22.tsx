"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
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
      role="tablist"
      aria-label="Workspace"
      style={{ ...row, ...panel, padding: "0 9px", borderRadius: 16 }}
    >
      {[Folder, FileText, Globe].map((Icon, i) => (
        <button
          key={i}
          role="tab"
          aria-selected={i === current}
          tabIndex={i === current ? 0 : -1}
          onClick={() => set(i)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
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
          <Icon size={16} />
          {names[i]}
          {i === 0 && (
            <motion.span
              style={{
                position: "absolute",
                bottom: 0,
                left: 10,
                width: 61,
                height: 3,
                background: accent,
                borderRadius: "3px 3px 0 0",
                pointerEvents: "none",
              }}
              initial={false}
              animate={{ x: 81 * current }}
              transition={{ ...spring }}
            />
          )}
        </button>
      ))}
    </div>
  );
}
