"use client";
import { useState } from "react";

export const info = {
  hint: "Tap to reverse",
  description:
    "Three tilted orbits carry bright electrons around a glassy nucleus.",
  accent: "#7465f4",
  category: "Loaders",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};
export default function OrbitalLoader({
  demo = true,
  accent = "#7465f4",
  speed = 1,
  active = true,
}: Props = {}) {
  const [previous, setPrevious] = useState(demo);
  const [playing, setManual] = useState(demo);
  if (previous !== demo) {
    setPrevious(demo);
    setManual(demo);
  }

  const [reverse, setReverse] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        setManual(true);
        setReverse(!reverse);
      }}
      aria-label="Reverse orbits"
      aria-pressed={reverse}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: 0,
        background: "none",
        position: "relative",
        width: 174,
        height: 174,
        cursor: "pointer",
      }}
    >
      <style>{`@keyframes fk38orbit{to{offset-distance:100%}}`}</style>
      <span
        style={{
          width: 35,
          height: 35,
          backgroundColor: accent,
          backgroundImage:
            "radial-gradient(circle at 30% 20%,#ffffffa0,transparent 35%,#00000040)",
          borderRadius: 40,
          boxShadow: "0 6px 11px -3px " + accent + "70",
        }}
      />
      {[0, 60, 120].map((angle, i) => (
        <span
          key={angle}
          style={{
            position: "absolute",
            width: 156,
            height: 64,
            borderRadius: "50%",
            border: "1.5px solid " + accent + "55",
            transform: "rotate(" + angle + "deg)",
          }}
        >
          <span
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              offsetPath: "ellipse(77px 31px at 50% 50%)",
              width: 14,
              height: 14,
              borderRadius: 14,
              background: accent,
              boxShadow: "0 0 6px " + accent + "55",
              animation:
                "fk38orbit " +
                2.6 / speed +
                "s linear " +
                (-0.46 * i) / speed +
                "s infinite " +
                (active && playing ? "running" : "paused") +
                " " +
                (reverse ? "reverse" : "normal"),
            }}
          />
        </span>
      ))}
    </button>
  );
}
