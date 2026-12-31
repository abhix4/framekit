"use client";
import { useState } from "react";
import { FileText } from "lucide-react";

export const info = {
  hint: "Tap to reverse",
  description:
    "A wave of dots reveals the document icon from the center outward.",
  accent: "#ea764f",
  category: "Loaders",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};
export default function PatternReveal({
  demo = true,
  accent = "#ea764f",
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
      className="fk36"
      aria-label="Reverse loading wave"
      aria-pressed={reverse}
      onClick={() => {
        setManual(true);
        setReverse((b) => !b);
      }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        width: 196,
        height: 196,
        cursor: "pointer",
        background: "transparent",
        border: 0,
      }}
    >
      <style>{`@keyframes fk36wave{0%,65%,100%{opacity:.09;transform:scale(.55)}22%{opacity:.8;transform:scale(1.15)}42%{opacity:.26;transform:scale(.7)}}`}</style>
      <svg
        width="196"
        height="196"
        viewBox="-98 -98 196 196"
        style={{ position: "absolute", inset: 0 }}
        aria-hidden
      >
        {Array.from({ length: 289 }, (_, i) => {
          const x = ((i % 17) - 8) * 11,
            y = (Math.floor(i / 17) - 8) * 11;
          const d = Math.hypot(x, y);
          if (d > 95 || d < 27) return null;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={2.6 - d / 81}
              fill={d < 51 ? accent : "#45454d"}
              style={{
                transformOrigin: x + "px " + y + "px",
                animation:
                  "fk36wave " +
                  2.6 / speed +
                  "s ease-in-out " +
                  ((reverse ? -1 : 1) * d * 0.012 - 1.35) / speed +
                  "s infinite " +
                  (active && playing ? "running" : "paused"),
              }}
            />
          );
        })}
      </svg>
      <span
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff",
          boxShadow:
            "0 1px 2px #1216280f,0 5px 12px -3px #12162813,0 16px 30px -8px #17172a1c,inset 0 1px 0 #ffffffbd",
          width: 45,
          height: 45,
          borderRadius: 14,
          color: accent,
        }}
      >
        <FileText size={23} />
      </span>
    </button>
  );
}
