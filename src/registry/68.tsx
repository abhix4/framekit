"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";

export const info = {
  hint: "Pick a section",
  description: "The selected storage slice lifts away to reveal its size.",
  accent: "#4480fe",
  category: "Data",
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

const portions = [39, 27, 21, 13];
const parts = portions.map((size, i) => {
  const start = portions.slice(0, i).reduce((sum, v) => sum + v, 0);
  const position = (value: number, r = 51) => [
    Math.sin((value * Math.PI) / 50) * r,
    -Math.cos((value * Math.PI) / 50) * r,
  ];
  const point = (value: number) =>
    position(value)
      .map((x) => x + 71)
      .join(" ");
  const [dx, dy] = position(start + size / 2, 6);
  return {
    size,
    dx,
    dy,
    name: ["Photos", "Videos", "Files", "Other"][i],
    path:
      "M" + point(start + 0.4) + " A51 51 0 0 1 " + point(start + size - 0.4),
  };
});

const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function AnimatedDonut({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const transition = { duration, ease };

  const [part, setPart] = useState(0);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setPart((v) => (v + 1) % 4);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1260 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const colors = [accent, "#ff9b32", "#33bd89", "#ff5570"];
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 276,
        padding: "22px 15px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        color: "#24262a",
      }}
    >
      <div
        style={{
          position: "relative",
          width: 142,
          height: 142,
          display: "grid",
          placeItems: "center",
        }}
      >
        <svg width="142" height="142">
          {parts.map(({ path, name, dx, dy }, i) => (
            <motion.path
              key={name}
              d={path}
              fill="none"
              strokeWidth={24}
              stroke={colors[i]}
              initial={false}
              animate={{ x: part === i ? dx : 0, y: part === i ? dy : 0 }}
              transition={transition}
              onClick={() => setPart(i)}
              style={{ cursor: "pointer" }}
            />
          ))}
        </svg>
        <div
          style={{
            position: "absolute",
            fontSize: 10,
            color: "#8b8b8f",
            textAlign: "center",
          }}
        >
          <b
            style={{
              display: "block",
              fontSize: 22,
              color: "#202128",
              letterSpacing: "-1px",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {parts[part].size}
          </b>
          GB
        </div>
      </div>
      <div style={{ flex: 1, display: "grid", gap: 4 }}>
        {parts.map(({ name }, i) => (
          <button
            key={name}
            aria-pressed={i === part}
            onClick={() => setPart(i)}
            style={{
              ...button,
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "7px 8px",
              borderRadius: 9,
              fontSize: 11,
              fontWeight: 520,
              background: i === part ? "#f3f4f6" : "transparent",
              color: "#272932",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                background: colors[i],
                borderRadius: "50%",
              }}
            />
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
