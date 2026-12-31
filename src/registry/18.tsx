"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Mail, MessagesSquare, Music2, Camera, Cloud } from "lucide-react";

export const info = {
  hint: "Glide over the dock",
  description:
    "Point at or focus an app to magnify its neighbors, then tap to keep it selected.",
  accent: "#247cff",
  category: "Navigation",
  spring: [490, 29, 1],
};
export default function FloatingDock({
  demo = false,
  accent = "#247cff",
  speed = 1,
  active = true,
  stiffness = 490,
  damping = 29,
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

  const [focus, point] = useState<number | null>(null),
    [opened, set] = useState(0);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [150, () => point(0)],
      [490, () => point(1)],
      [830, () => point(2)],
      [1170, () => point(3)],
      [1510, () => point(4)],
      [
        1870,
        () => {
          point(null);
          set(4);
        },
      ],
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
        ...row,
        ...panel,
        alignItems: "end",
        height: 65,
        gap: 8,
        padding: "10px 11px 13px",
        borderRadius: 23,
        background: "linear-gradient(160deg,#fff,#ffffff85)",
        border: "1px solid white",
      }}
      onPointerLeave={() => point(null)}
    >
      {[Mail, MessagesSquare, Music2, Camera, Cloud].map((Icon, i) => {
        const dist = focus === null ? 4 : Math.abs(i - focus);
        const size = 41 + Math.max(0, 1 - dist * 0.67) * 21;
        const title = ["Mail", "Chat", "Music", "Camera", "Cloud"][i];
        return (
          <motion.button
            aria-label={title}
            aria-pressed={i === opened}
            key={i}
            initial={false}
            animate={{
              width: size,
              height: size,
              y: dist === 0 ? -4 : 0,
              borderRadius: size * 0.29,
            }}
            transition={spring}
            whileTap={{ y: 4 }}
            onPointerEnter={() => point(i)}
            onFocus={() => point(i)}
            onBlur={() => point(null)}
            onClick={() => set(i)}
            style={{
              ...action,
              color: i === 3 ? "#292932" : "white",
              position: "relative",
              background:
                "linear-gradient(190deg," +
                ["#55ceff", "#7aec73", "#ff827c", "#f3f5f7", "#a886ff"][i] +
                "," +
                [accent, "#0aae42", "#fa174e", "#aaabb5", "#7345ff"][i] +
                ")",
              boxShadow:
                "inset 0 1px 1px #fff7,inset 0 -1px 2px #0001,0 3px 4px #0001",
            }}
          >
            <Icon size="55%" fill={i === 2 || i === 4 ? "white" : "none"} />
            {i === opened && (
              <span
                style={{
                  position: "absolute",
                  top: "calc(100% + 5px)",
                  height: 4,
                  width: 4,
                  borderRadius: 2,
                  background: "#393a3e",
                }}
              />
            )}
            {dist === 0 && (
              <span
                style={{
                  position: "absolute",
                  bottom: "calc(100% + 10px)",
                  fontSize: 10,
                  padding: "4px 7px",
                  background: "#27282b",
                  color: "white",
                  borderRadius: 6,
                }}
              >
                {title}
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
