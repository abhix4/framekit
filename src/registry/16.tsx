"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Pin, RotateCcw } from "lucide-react";

export const info = {
  hint: "Flick the note in any direction",
  description:
    "Release quickly to toss the note, or let go near its origin to spring back.",
  accent: "#ffcb4a",
  category: "Gestures",
  spring: [280, 26, 1],
  threshold: 70,
};
export default function FlickToDismiss({
  demo = false,
  accent = "#ffcb4a",
  speed = 1,
  active = true,
  stiffness = 280,
  damping = 26,
  mass = 1,
  threshold = 70,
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

  const [exit, toss] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [410, () => toss({ x: 290, y: -123 })],
      [1480, () => toss(null)],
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
        ...center,
        width: 290,
        height: 226,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <button
        style={{
          ...action,
          ...row,
          position: "absolute",
          opacity: exit ? 1 : 0,
          gap: 6,
          fontSize: 13,
          color: "#555",
        }}
        onClick={() => toss(null)}
        disabled={!exit}
      >
        <RotateCcw size={15} />
        Restore
      </button>
      <motion.button
        aria-label="Dismiss note"
        aria-hidden={!!exit}
        tabIndex={exit ? -1 : 0}
        drag
        dragMomentum={false}
        onDragEnd={(e, { offset, velocity }) => {
          if (e.type === "pointercancel") return;
          const x = offset.x + 0.18 * velocity.x,
            y = offset.y + 0.18 * velocity.y;
          const d = Math.hypot(x, y);
          if (d > threshold) toss({ x: (350 * x) / d, y: (350 * y) / d });
        }}
        onClick={(e) => {
          if (!e.detail) toss({ x: 290, y: 133 });
        }}
        dragSnapToOrigin
        animate={{
          x: exit?.x ?? 0,
          y: exit?.y ?? 0,
          rotate: exit ? 27 : -6,
          opacity: exit ? 0 : 1,
        }}
        whileDrag={{ scale: 1.07, rotate: 2 }}
        transition={spring}
        style={{
          ...action,
          ...panel,
          pointerEvents: exit ? "none" : "auto",
          padding: 17,
          alignContent: "space-between",
          justifyItems: "start",
          width: 160,
          height: 145,
          borderRadius: 6,
          touchAction: "none",
          background: "linear-gradient(160deg," + accent + "e4," + accent + ")",
          cursor: "grab",
          color: "#35211a",
          fontWeight: 620,
          textAlign: "left",
        }}
      >
        <Pin size={19} fill="currentColor" />
        <span
          style={{ fontSize: 18, lineHeight: 1.24, letterSpacing: "-.045em" }}
        >
          Call back
          <br />
          after lunch.
        </span>
      </motion.button>
    </div>
  );
}
