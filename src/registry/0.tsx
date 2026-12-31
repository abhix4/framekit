"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import {
  Heart,
  Share,
  MessageCircle,
  Ellipsis,
  BadgeCheck,
} from "lucide-react";

export const info = {
  hint: "Swipe the post left or right",
  description:
    "Drag right to share or left to like. Each side reveals a different response as the post moves.",
  accent: "#1686eb",
  category: "Gestures",
  spring: [450, 36, 1],
  threshold: 48,
};
export default function SwipeReactionPicker({
  demo = false,
  accent = "#1686eb",
  speed = 1,
  active = true,
  stiffness = 450,
  damping = 36,
  mass = 1,
  threshold = 48,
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

  const [offset, move] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [liked, like] = useState(false),
    [shared, share] = useState(false);
  const toggle = (x: number) => (x > 0 ? share((v) => !v) : like((v) => !v));
  const start = useRef<number | null>(null);
  const release = (cancel = false) => {
    if (start.current === null) return;
    if (!cancel && Math.abs(offset) > threshold) toggle(offset);
    start.current = null;
    move(0);
    setDragging(false);
  };
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [190, () => move(25)],
      [320, () => move(57)],
      [
        1170,
        () => {
          move(0);
          share(true);
        },
      ],
      [1330, () => move(-31)],
      [1440, () => move(-61)],
      [
        1870,
        () => {
          move(0);
          like(true);
        },
      ],
      [
        2800,
        () => {
          like(false);
          share(false);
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
    <div
      style={{
        ...panel,
        position: "relative",
        width: 284,
        overflow: "hidden",
        background:
          "linear-gradient(90deg,#ebecef,#b4b6bb 34%,#b4b6bb 66%,#ebecef)",
        borderRadius: 22,
      }}
    >
      {[Share, Heart].map((Action, i) => {
        const travel = Math.max(0, i ? -offset : offset);
        const armed = travel > threshold;
        return (
          <motion.div
            key={i}
            aria-hidden
            initial={false}
            animate={{
              x: i ? -travel / 2 : travel / 2,
              scale: armed ? 1 : Math.min(0.94, travel / 47),
              opacity: Math.min(1, travel / 28),
            }}
            transition={{ ...spring, x: dragging ? { duration: 0 } : spring }}
            style={{
              ...center,
              position: "absolute",
              top: "calc(50% - 15px)",
              left: i ? "auto" : -15,
              right: i ? -15 : "auto",
              borderRadius: 24,
              width: 30,
              height: 30,
              background: "white",
              color: armed ? (i ? accent : "#f47718") : "#85868f",
            }}
          >
            <Action size={16} strokeWidth={2.35} />
          </motion.div>
        );
      })}
      <motion.div
        animate={{ x: offset }}
        transition={dragging ? { duration: 0 } : spring}
        onPointerDown={(e) => {
          if (e.button !== 0 || (e.target as Element).closest("button")) return;
          start.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
        }}
        onPointerMove={(e) => {
          if (start.current !== null) {
            const x =
              ((e.clientX - start.current) * 284) /
              e.currentTarget.getBoundingClientRect().width;
            move(Math.sign(x) * 82 * Math.tanh(Math.abs(x) / 78));
          }
        }}
        onPointerUp={() => release()}
        onLostPointerCapture={() => release(true)}
        onPointerCancel={() => release(true)}
        style={{
          padding: "18px 18px 15px",
          touchAction: "pan-y",
          userSelect: "none",
          cursor: dragging ? "grabbing" : "grab",
          background: "#fff",
          borderRadius: dragging || offset ? 0 : 22,
        }}
      >
        <div style={{ ...row, gap: 9 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 18,
              background:
                "radial-gradient(circle at 75% 10%,#ffecaa,transparent 40%),linear-gradient(145deg,#ffb856,#ff6253 40%,#613fa8 69%,#181629)",
            }}
          />
          <strong style={{ fontWeight: 650 }}>Kian Cole</strong>
          <BadgeCheck
            size={16}
            color="white"
            fill="#1a9af2"
            style={{ marginLeft: -7 }}
          />
          <span style={{ color: "#909197", fontSize: 12 }}>2h</span>
          <Ellipsis size={17} color="#888" style={{ marginLeft: "auto" }} />
        </div>
        <p
          style={{
            fontSize: 14,
            lineHeight: 1.45,
            letterSpacing: "-.015em",
            margin: "14px 0 15px",
            textAlign: "left",
          }}
        >
          It’s the little details that make an interface feel alive.
        </p>
        <div style={{ ...row, gap: 22, color: "#75777e", fontSize: 12 }}>
          <span style={{ ...row, gap: 5 }}>
            <MessageCircle size={16} /> 8
          </span>
          {([Share, Heart] as const).map((Icon, i) => {
            const on = i ? liked : shared;
            return (
              <motion.button
                key={i}
                aria-pressed={on}
                aria-label={i ? "Like" : "Share"}
                onClick={() => toggle(i ? -1 : 1)}
                whileTap={{ scale: 0.85 }}
                style={{
                  ...action,
                  ...row,
                  gap: 5,
                  color: on ? (i ? accent : "#f47718") : "#75777e",
                  minHeight: 24,
                }}
              >
                <motion.span
                  style={{ display: "flex" }}
                  animate={{
                    scale: on ? [0.72, 1.38, 1] : 1,
                    y: on && !i ? [0, -3, 0] : 0,
                  }}
                  transition={{ duration: 0.34 / speed }}
                >
                  <Icon size={17} fill={on && i ? accent : "none"} />
                </motion.span>
                {(i ? 91 : 15) + Number(on)}
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
