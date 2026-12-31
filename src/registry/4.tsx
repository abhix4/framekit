"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquareText, Search, FolderClosed, Layers } from "lucide-react";

export const info = {
  hint: "Hold a destination, then slide",
  description:
    "Long press to reveal the destination label and glide between icons before releasing to navigate.",
  accent: "#161617",
  category: "Navigation",
  spring: [640, 42, 1],
};
export default function LongPressNavigation({
  demo = false,
  accent = "#161617",
  speed = 1,
  active = true,
  stiffness = 640,
  damping = 42,
  mass = 1,
}: {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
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

  const [selected, set] = useState(0),
    [hover, point] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const labels = ["Chats", "Search", "Projects", "Library"];
  const position = hover ?? selected;
  const index = Math.round(position);
  function location(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const target = ((event.clientX - rect.left) * 4) / rect.width - 0.5;
    return Math.min(3, Math.max(0, target));
  }
  const stop = () => {
    clearTimeout(timer.current);
    point(null);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [310, () => point(0)],
      [740, () => point(1)],
      [1020, () => point(2)],
      [1420, () => point(3)],
      [
        1890,
        () => {
          point(null);
          set(3);
        },
      ],
      [
        2800,
        () => {
          set(0);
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
        width: 266,
        padding: "12px 8px",
        position: "relative",
        borderRadius: 33,
      }}
    >
      <AnimatePresence>
        {hover !== null && (
          <motion.span
            initial={{ x: position * 62.5, scale: 0.8, opacity: 0, y: 6 }}
            animate={{ x: position * 62.5, y: 0, opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, y: 5 }}
            transition={spring}
            style={{
              position: "absolute",
              left: 4,
              bottom: 76,
              width: 70,
              color: "white",
              fontWeight: 550,
              fontSize: 12,
              textAlign: "center",
              pointerEvents: "none",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                padding: "6px 11px",
                background: accent,
                borderRadius: 30,
              }}
            >
              {labels[index]}
            </span>
          </motion.span>
        )}
      </AnimatePresence>
      <div
        style={{
          ...row,
          position: "relative",
          touchAction: "none",
          userSelect: "none",
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          const origin = location(e);
          e.currentTarget.setPointerCapture(e.pointerId);
          timer.current = window.setTimeout(() => point(origin), 360 / speed);
        }}
        onPointerMove={(e) => {
          if (hover !== null && e.currentTarget.hasPointerCapture(e.pointerId))
            point(location(e));
        }}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            set(Math.round(location(e)));
          stop();
        }}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
      >
        <motion.div
          initial={false}
          animate={{ x: position * 62.5, scale: hover === null ? 1 : 1.16 }}
          transition={spring}
          style={{
            position: "absolute",
            background: "#f1f1f2",
            width: 50,
            height: 40,
            left: 6,
            borderRadius: 30,
          }}
        />
        {[MessageSquareText, Search, FolderClosed, Layers].map((Icon, i) => (
          <motion.button
            aria-label={labels[i]}
            aria-pressed={selected === i}
            key={i}
            onClick={(e) => {
              if (e.detail === 0) set(i);
            }}
            animate={{ scale: index === i && hover !== null ? 1.18 : 1 }}
            transition={spring}
            style={{
              ...action,
              width: "25%",
              height: 40,
              position: "relative",
              color: index === i ? accent : "#939498",
            }}
          >
            <Icon
              size={20}
              strokeWidth={index === i ? 2.5 : 1.85}
              fill={index === i ? accent + "23" : "none"}
            />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
