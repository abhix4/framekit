"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { Mic } from "lucide-react";

export const info = {
  hint: "Tap to record",
  description:
    "A synthesized voice pattern moves across the display as time advances.",
  accent: "#ff5b50",
  category: "Data",
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};

const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function LiveWaveform({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [recording, setRecording] = useState(false);
  const [frame, setFrame] = useState(0);
  const running = recording || demo;
  useEffect(() => {
    if (!running || !active || reduced) return;
    const timer = window.setInterval(
      () => setFrame((v) => (v + 1) % 36000),
      100 / speed,
    );
    return () => window.clearInterval(timer);
  }, [active, reduced, running, speed]);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <button
      onClick={() => setRecording(!running)}
      aria-pressed={running}
      type="button"
      style={{
        ...button,
        width: 247,
        padding: "22px 18px",
        borderRadius: 28,
        background: "#171719",
        color: "#fff",
        boxShadow: "0 15px 24px -10px #0003",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 18,
        }}
      >
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            fontSize: 13,
            fontWeight: 540,
          }}
        >
          <Mic size={15} color={accent} />
          {running ? "Recording" : "Voice memo"}
        </span>
        <span
          style={{
            fontSize: 12,
            fontWeight: 500,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {pad(Math.floor(frame / 600))}:{pad(Math.floor(frame / 10) % 60)}.
          {frame % 10}
        </span>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 68,
        }}
      >
        {Array.from({ length: 42 }, (_, i) => {
          const phase = i + frame;
          const amplitude = Math.abs(
            Math.cos(phase * 0.24) *
              Math.sin(phase * 0.65) *
              Math.cos(phase * 1.13),
          );
          return (
            <span
              key={i}
              style={{
                height: 5 + 60 * Math.pow(amplitude, 0.67),
                background: accent,
                width: 3,
                borderRadius: 9,
                transition: "height " + duration * 0.23 + "s linear",
              }}
            />
          );
        })}
      </div>
    </button>
  );
}
