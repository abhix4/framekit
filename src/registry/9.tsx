"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Mic, AudioLines, SquarePen } from "lucide-react";

export const info = {
  hint: "Pull the composer up",
  description:
    "Pull past the circular threshold to start a fresh conversation. Release early to cancel.",
  accent: "#1594fa",
  category: "Gestures",
  spring: [325, 28, 1],
  threshold: 53,
};
export default function PullUpToCreate({
  demo = false,
  accent = "#1594fa",
  speed = 1,
  active = true,
  stiffness = 325,
  damping = 28,
  mass = 1,
  threshold = 53,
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

  const [y, move] = useState(0),
    [created, create] = useState(false);
  const start = useRef<number | null>(null);
  const [drag, setDrag] = useState(false);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [200, () => move(29)],
      [720, () => move(48)],
      [1210, () => move(70)],
      [
        1780,
        () => {
          move(0);
          create(true);
        },
      ],
      [
        2800,
        () => {
          create(false);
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

  const release = () => {
    move(0);
    start.current = null;
    setDrag(false);
  };
  const armed = y > threshold;
  return (
    <div
      style={{
        ...panel,
        position: "relative",
        width: 271,
        height: 185,
        overflow: "hidden",
        padding: 13,
        display: "flex",
        alignItems: "flex-end",
      }}
    >
      <motion.div
        animate={{
          opacity: y > 0 ? Math.min(y / 26, 1) : 0,
          y: -y * 0.82,
          scale: y ? 1 : 0.6,
        }}
        transition={drag ? { duration: 0 } : spring}
        style={{
          ...center,
          position: "absolute",
          width: "100%",
          bottom: 64,
          left: 0,
          color: "#929299",
          fontSize: 11,
          gap: 5,
        }}
      >
        <motion.div
          animate={{ scale: armed ? 1.12 : 1 }}
          transition={spring}
          style={{
            ...center,
            width: 28,
            height: 28,
            borderRadius: "50%",
            background: armed ? accent : "transparent",
          }}
        >
          {armed ? (
            <SquarePen size={15} color="white" />
          ) : (
            <svg width={28} height={28} style={{ transform: "rotate(-90deg)" }}>
              <circle
                cx={14}
                cy={14}
                r={12}
                stroke={accent + "33"}
                fill="none"
                strokeWidth={2}
              />
              <circle
                cx={14}
                cy={14}
                r={12}
                stroke={accent}
                strokeWidth={2}
                strokeLinecap="round"
                fill="none"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset={1 - y / (threshold + 1)}
              />
            </svg>
          )}
        </motion.div>
        New chat
      </motion.div>
      <AnimatePresence>
        {!y && (
          <motion.div
            key={String(created)}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              ...center,
              position: "absolute",
              left: 0,
              top: 35,
              width: "100%",
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: "-.04em",
              gap: 6,
            }}
          >
            <SquarePen color={accent} size={22} />
            {created ? "New chat" : "Ask anything"}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        aria-label="Start a new conversation"
        onPointerDown={(e) => {
          start.current = e.clientY;
          setDrag(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (start.current !== null)
            move(
              Math.max(
                0,
                80 *
                  Math.tanh(
                    ((start.current - e.clientY) * 245) /
                      e.currentTarget.getBoundingClientRect().width /
                      84,
                  ),
              ),
            );
        }}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onPointerUp={() => {
          if (armed) create((v) => !v);
          release();
        }}
        onClick={(e) => {
          if (e.detail === 0) create((v) => !v);
        }}
        animate={{ y: -0.13 * y }}
        transition={spring}
        style={{
          ...action,
          ...row,
          background: "#f5f5f6",
          touchAction: "none",
          width: "100%",
          padding: "9px 8px 9px 12px",
          gap: 8,
          borderRadius: 30,
          fontSize: 12,
          cursor: "grab",
        }}
      >
        <Plus size={17} />
        <span style={{ marginRight: "auto", color: "#888990" }}>
          Send a message
        </span>
        <Mic size={15} />
        <span
          style={{
            ...center,
            width: 27,
            height: 27,
            borderRadius: "50%",
            background: accent,
            color: "white",
          }}
        >
          <AudioLines size={15} />
        </span>
      </motion.button>
    </div>
  );
}
