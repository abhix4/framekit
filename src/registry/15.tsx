"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { ChevronRight, Check, ArrowRight } from "lucide-react";

export const info = {
  hint: "Slide the arrow to confirm",
  description:
    "Complete a simulated transfer by pulling the handle to the end. Tap the checkmark to reset.",
  accent: "#2961ff",
  category: "Gestures",
  spring: [400, 32, 1],
  threshold: 137,
};
export default function SwipeToConfirm({
  demo = false,
  accent = "#2961ff",
  speed = 1,
  active = true,
  stiffness = 400,
  damping = 32,
  mass = 1,
  threshold = 137,
}: {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
  threshold?: number;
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
  const center = { display: "grid", placeItems: "center" };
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

  const [done, finish] = useState(false),
    [x, move] = useState(0);
  const start = useRef<number | null>(null);
  const [pressed, press] = useState(false);
  const release = (success: boolean) => {
    start.current = null;
    press(false);
    finish(success);
    move(success ? 170 : 0);
  };
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [200, () => move(76)],
      [820, () => move(126)],
      [
        1150,
        () => {
          move(170);
          finish(true);
        },
      ],
      [
        2800,
        () => {
          move(0);
          finish(false);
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
    <div style={{ ...panel, width: 256, padding: 16, textAlign: "left" }}>
      <span style={{ color: "#86868b", fontSize: 12 }}>
        {done ? "Transfer sent" : "Transfer amount"}
      </span>
      <div
        style={{
          margin: "4px 0 18px",
          fontSize: 28,
          fontWeight: 600,
          letterSpacing: "-.05em",
        }}
      >
        $128.00
      </div>
      <div
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary || done) return;
          const bounds = e.currentTarget.getBoundingClientRect();
          // Accept a re-grab as the handle springs back to the leading edge.
          if (
            ((e.clientX - bounds.left) * 224) / bounds.width > 84 &&
            !(e.target as Element).closest("button")
          )
            return;
          start.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
          press(true);
        }}
        onPointerMove={(e) => {
          if (start.current === null || !e.isPrimary) return;
          const offset =
            ((e.clientX - start.current) * 224) /
            e.currentTarget.getBoundingClientRect().width;
          move(Math.max(0, Math.min(170, offset)));
        }}
        onPointerUp={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          if (start.current !== null) {
            const offset =
              ((e.clientX - start.current) * 224) /
              e.currentTarget.getBoundingClientRect().width;
            release(offset >= threshold);
          } else if (done && (e.target as Element).closest("button"))
            release(false);
        }}
        onLostPointerCapture={() => {
          if (start.current !== null) release(false);
        }}
        onPointerCancel={() => release(false)}
        style={{
          ...center,
          touchAction: "pan-y",
          height: 54,
          position: "relative",
          borderRadius: 27,
          background: accent,
          color: "#fff",
          fontWeight: 550,
        }}
      >
        <span style={{ opacity: done ? 1 : 1 - x / 64 }}>
          {done ? "Confirmed" : "Confirm"}
        </span>
        {!done && (
          <ChevronRight
            size={17}
            style={{ position: "absolute", right: 16, opacity: 0.65 }}
          />
        )}
        <motion.button
          aria-label={done ? "Reset transfer" : "Slide to confirm"}
          onClick={(e) => {
            if (!e.detail) release(!done);
          }}
          animate={{ x }}
          transition={pressed ? { duration: 0 } : spring}
          style={{
            ...action,
            ...panel,
            width: 44,
            height: 44,
            position: "absolute",
            left: 5,
            color: accent,
            touchAction: "pan-y",
          }}
        >
          {done ? <Check /> : <ArrowRight size={21} />}
        </motion.button>
      </div>
    </div>
  );
}
