"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
export const info = {
  hint: "Choose a day",
  description:
    "A grid maps contribution intensity and reveals the selected date.",
  accent: "#18b469",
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
const counts = Array.from({ length: 112 }, (_, i) =>
  Math.floor(20 * Math.pow(Math.abs(Math.sin(231 + i * i * 2.3)), 3.7)),
);
const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function Heatmap({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const [day, setDay] = useState(89);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setDay((v) => (v + 9) % 112);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 780 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const [tracking, track] = useState(false);
  const selected = new Date(2025, 3, 6 + day);
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 269,
        padding: 18,
        color: "#212325",
        fontSize: 11,
      }}
    >
      {" "}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 13,
        }}
      >
        {" "}
        <div>
          {" "}
          <motion.b
            key={day}
            initial={{ opacity: 0.4, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: duration * 0.28, ease }}
            style={{
              display: "inline-block",
              fontSize: 18,
              letterSpacing: "-.5px",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {" "}
            {counts[day]}{" "}
          </motion.b>{" "}
          commits{" "}
        </div>{" "}
        <span style={{ color: "#737378" }}>
          {" "}
          {selected.toLocaleDateString("en-US", {
            month: "short",
            weekday: "short",
            day: "numeric",
          })}{" "}
        </span>{" "}
      </div>{" "}
      <div
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          const box = e.currentTarget.getBoundingClientRect();
          const col = Math.floor((16 * (e.clientX - box.left)) / box.width),
            row = Math.floor((7 * (e.clientY - box.top)) / box.height);
          setDay(Math.min(111, Math.max(0, col * 7 + row)));
          e.currentTarget.setPointerCapture(e.pointerId);
          track(true);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const row = Math.max(
            0,
            Math.min(6, Math.floor((7 * (e.clientY - rect.top)) / rect.height)),
          );
          const col = Math.max(
            0,
            Math.min(
              15,
              Math.floor((16 * (e.clientX - rect.left)) / rect.width),
            ),
          );
          setDay(col * 7 + row);
        }}
        onLostPointerCapture={() => track(false)}
        style={{
          display: "grid",
          touchAction: "none",
          userSelect: "none",
          cursor: tracking ? "grabbing" : "crosshair",
          gridTemplateRows: "repeat(7,11px)",
          gridAutoFlow: "column",
          gap: 3,
        }}
      >
        {" "}
        {counts.map((v, i) => (
          <button
            key={i}
            style={{
              ...button,
              width: 11,
              height: 11,
              borderRadius: 2,
              transform:
                day === i
                  ? tracking
                    ? "scale(1.38)"
                    : "scale(1.12)"
                  : "scale(1)",
              zIndex: day === i ? 2 : 0,
              transition:
                "transform " +
                duration +
                "s cubic-bezier(" +
                ease.join(",") +
                ")",
              background:
                "color-mix(in srgb," + accent + " " + v * 5 + "%,#eef1f1)",
              outline: day === i ? "1.5px solid #253a2d" : undefined,
              outlineOffset: 1,
            }}
            aria-label={
              new Date(2025, 3, 6 + i).toDateString() + ", " + v + " commits"
            }
            aria-pressed={day === i}
            tabIndex={day === i ? 0 : -1}
            onClick={() => setDay(i)}
            onKeyDown={(e) => {
              const delta: Record<string, number> = {
                ArrowLeft: -7,
                ArrowRight: 7,
                ArrowUp: -1,
                ArrowDown: 1,
                Home: -i,
                End: 111 - i,
              };
              if (e.key in delta) {
                e.preventDefault();
                const next = Math.max(0, Math.min(111, i + delta[e.key]));
                setDay(next);
                (
                  e.currentTarget.parentElement?.children[next] as HTMLElement
                )?.focus();
              }
            }}
          />
        ))}{" "}
      </div>{" "}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          justifyContent: "end",
          color: "#777",
          fontSize: 10,
          marginTop: 12,
        }}
      >
        {" "}
        Less{" "}
        {[0, 25, 50, 75, 100].map((v) => (
          <div
            key={v}
            style={{
              width: 9,
              height: 9,
              borderRadius: 2,
              background:
                "color-mix(in srgb," + accent + " " + v + "%,#eef1f1)",
            }}
          />
        ))}{" "}
        More{" "}
      </div>{" "}
    </div>
  );
}
