"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { LockKeyhole, LockKeyholeOpen, ChevronsRight } from "lucide-react";

export const info = {
  hint: "Drag the lock to the right",
  description:
    "A tactile lock travels along a track that lights up as the thumb approaches its destination.",
  accent: "#1bc186",
  category: "Controls",
  spring: [365, 28, 1],
  threshold: 150,
};
export default function SlideToUnlock({
  demo = false,
  accent = "#1bc186",
  speed = 1,
  active = true,
  stiffness = 365,
  damping = 28,
  mass = 1,
  threshold = 150,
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

  const [x, move] = useState(0),
    [done, set] = useState(false);
  const start = useRef<number | null>(null);
  const [drag, pull] = useState(false);
  const release = (ok: boolean) => {
    start.current = null;
    pull(false);
    move(ok ? 184 : 0);
    set(ok);
  };
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [220, () => move(64)],
      [740, () => move(121)],
      [1230, () => move(161)],
      [
        1620,
        () => {
          move(184);
          set(true);
        },
      ],
      [
        2800,
        () => {
          move(0);
          set(false);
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
        ...row,
        ...panel,
        width: 242,
        height: 58,
        position: "relative",
        padding: 5,
        borderRadius: 36,
        background: "#dde1e6",
        boxShadow:
          "inset 0 2px 5px #1c2b4320,inset 0 1px 1px #1c2b430a,0 1px 2px white",
        overflow: "hidden",
      }}
    >
      <motion.span
        animate={{ opacity: done ? 1 : Math.min(1, x / 165) }}
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(105deg," + accent + "88," + accent + ")",
        }}
      />
      <span
        style={{
          ...row,
          width: "100%",
          justifyContent: "center",
          gap: 10,
          position: "relative",
          fontWeight: 560,
          fontSize: 14,
          letterSpacing: "-.025em",
          color: done ? "white" : "#545760",
          opacity: done ? 1 : 1 - x / 63,
          transform: done ? "translateX(-13px)" : "translateX(15px)",
        }}
      >
        {done ? "Unlocked" : "Slide to unlock"}
        {!done && <ChevronsRight size={14} />}
      </span>
      <motion.button
        aria-label={done ? "Lock" : "Slide to unlock"}
        onPointerDown={(e) => {
          if (done) return;
          start.current = e.clientX;
          pull(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (start.current !== null)
            move(
              Math.min(
                184,
                Math.max(
                  0,
                  ((e.clientX - start.current) * 48) /
                    e.currentTarget.getBoundingClientRect().width,
                ),
              ),
            );
        }}
        onPointerUp={() => {
          if (drag) release(x > threshold);
          else if (done) release(false);
        }}
        onPointerCancel={() => release(false)}
        onClick={(e) => {
          if (!e.detail) release(!done);
        }}
        animate={{ x, rotate: drag ? x / 10 : 0 }}
        transition={drag ? { duration: 0 } : spring}
        style={{
          ...action,
          ...panel,
          position: "absolute",
          borderRadius: "50%",
          width: 48,
          height: 48,
          cursor: "grab",
          touchAction: "pan-y",
          boxShadow:
            "0 2px 5px #14142d24,0 6px 13px #14142d1a,inset 0 1px 3px #fff",
        }}
      >
        {done || x > threshold ? (
          <LockKeyholeOpen size={18} color={accent} />
        ) : (
          <LockKeyhole size={18} />
        )}
      </motion.button>
    </div>
  );
}
