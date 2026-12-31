"use client";
import { useState, useRef, useEffect } from "react";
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

  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0.25);
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const dots: { x: number; y: number; d: number; falloff: number }[] = [];
    for (let y = -12; y <= 12; y++) {
      for (let x = -12; x <= 12; x++) {
        const d = Math.hypot(x, y);
        if (d > 12 || d < 2.9) continue;
        dots.push({
          x: x * 8,
          y: y * 8,
          d,
          falloff: Math.min(1, (12.6 - d) / 2),
        });
      }
    }
    let frame = 0;
    let prev = performance.now();
    const draw = (now: number) => {
      const direction = reverse ? -1 : 1;
      const dt = Math.max(0, Math.min(now - prev, 50));
      const phase = (clock.current += (direction * speed * dt) / 2100);
      prev = now;
      ctx.setTransform(2, 0, 0, 2, 196, 196);
      ctx.clearRect(-98, -98, 196, 196);
      for (const { x, y, d, falloff } of dots) {
        const p = phase - d * 0.046;
        const peak = Math.pow(0.5 + 0.5 * Math.cos(Math.PI * 2 * p), 7);
        ctx.globalAlpha = falloff * (0.105 + 0.68 * peak);
        ctx.fillStyle = d < 5 ? accent : "#45454d";
        ctx.beginPath();
        ctx.arc(x, y, 0.94 + peak * 1.13, 0, 2 * Math.PI);
        ctx.fill();
      }
      if (active && playing && !media.matches)
        frame = requestAnimationFrame(draw);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      prev = performance.now();
      draw(prev);
    };
    restart();
    media.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", restart);
    };
  }, [playing, active, reverse, accent, speed]);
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
      <canvas
        aria-hidden
        ref={canvas}
        width={392}
        height={392}
        style={{ position: "absolute", inset: 0, width: 196, height: 196 }}
      />
      <span
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff",
          boxShadow:
            "0 1px 2px #1216280f,0 5px 12px -3px #12162813,0 16px 30px -8px #17172a1c,inset 0 1px 0 #ffffffbd",
          position: "relative",
          width: 36,
          height: 36,
          borderRadius: 10,
          color: accent,
        }}
      >
        <FileText size={19} />
      </span>
    </button>
  );
}
