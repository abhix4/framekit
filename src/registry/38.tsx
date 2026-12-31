"use client";
import { useState, useRef, useEffect } from "react";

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

  const root = useRef<HTMLButtonElement>(null);
  const angle = useRef(0);
  const velocity = useRef(1);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const particles =
      root.current!.querySelectorAll<HTMLSpanElement>("[data-electron]");
    let frame = 0;
    let prev = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(50, Math.max(0, now - prev));
      velocity.current +=
        ((reverse ? -1 : 1) - velocity.current) * (1 - Math.exp(-dt / 62));
      const phase = (angle.current +=
        (velocity.current * dt * speed * Math.PI * 2) / 2600);
      prev = now;
      particles.forEach((el, j) => {
        const i = Math.floor(j / 5);
        const a = phase + i * 1.12 - velocity.current * (j % 5) * 0.091;
        const theta = (i * Math.PI) / 3;
        const u = 77 * Math.cos(a),
          v = 31 * Math.sin(a);
        const x = u * Math.cos(theta) - v * Math.sin(theta);
        const y = u * Math.sin(theta) + v * Math.cos(theta);
        const depth = (Math.sin(a) + 1) / 2;
        el.style.transform = `translate3d(${x}px,${y}px,0) scale(${(0.66 + 0.48 * depth) * (1 - (j % 5) * 0.156)})`;
        el.style.opacity = String(
          (0.48 + 0.52 * depth) * (1 - (j % 5) * 0.202),
        );
      });
      if (active && playing && !motion.matches)
        frame = requestAnimationFrame(draw);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      prev = performance.now();
      draw(prev);
    };
    restart();
    motion.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", restart);
    };
  }, [active, playing, reverse, speed]);
  return (
    <button
      ref={root}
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
      {[0, 60, 120].map((angle) => (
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
        ></span>
      ))}
      {Array.from({ length: 15 }, (_, j) => (
        <span
          key={"dot" + j}
          aria-hidden
          data-electron=""
          style={{
            position: "absolute",
            width: 14,
            height: 14,
            borderRadius: 14,
            backgroundColor: accent,
            backgroundImage:
              "radial-gradient(circle at 30% 25%,#fff9,transparent 40%,#0002)",
            boxShadow: j % 5 === 0 ? "0 3px 7px " + accent + "60" : undefined,
          }}
        />
      ))}
    </button>
  );
}
