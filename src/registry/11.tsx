"use client";
import { useState, useRef, useEffect } from "react";
import {
  motion,
  animate,
  useReducedMotion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "motion/react";
import { RefreshCw, ArrowUpRight } from "lucide-react";

export const info = {
  hint: "Drag the balance down",
  description:
    "Pull the balance past the indicator to refresh the account with a new simulated transaction.",
  accent: "#befd77",
  category: "Gestures",
  spring: [380, 30, 1],
  threshold: 40,
};
export default function PullToRefresh({
  demo = false,
  accent = "#befd77",
  speed = 1,
  active = true,
  stiffness = 380,
  damping = 30,
  mass = 1,
  threshold = 40,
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

  const reduced = useReducedMotion();
  const y = useMotionValue(0);
  const [ready, arm] = useState(false);
  useMotionValueEvent(y, "change", (v) => arm(v >= threshold));
  const angle = useTransform(y, (v) => v * 4.6);
  const progress = useTransform(y, [0, threshold], [0.45, 1]);
  const offset = useTransform(y, [0, 68], [0, -11]);
  const veil = useTransform(y, [0, threshold], [0.25, 0]);
  const [sync, load] = useState(false);
  const [count, set] = useState(0);
  const start = useRef<{
    id: number;
    offset: number;
    origin: number;
    scale: number;
  } | null>(null);
  useEffect(() => {
    if (!active || !demo || reduced) return;
    const play = () =>
      animate(y, [0, 18, 31, 27, 46, 61, 56, 41], {
        duration: 1.28 / speed,
        times: [0, 0.18, 0.3, 0.39, 0.56, 0.77, 0.86, 1],
        ease: "easeInOut",
        onComplete: () => load(true),
      });
    let action = play();
    const loop = window.setInterval(() => {
      action = play();
    }, 3320 / speed);
    return () => {
      clearInterval(loop);
      action.stop();
      if (!start.current) animate(y, 0, { duration: 0.17 / speed });
    };
  }, [active, demo, reduced, speed, y]);
  useEffect(() => {
    if (!sync || !active) return;
    const timer = window.setTimeout(() => {
      load(false);
      set((v) => v + 1);
      if (reduced) y.jump(0);
      else
        animate(y, 0, {
          type: "spring",
          stiffness: stiffness * speed * speed,
          damping: damping * speed,
          mass,
        });
    }, 870 / speed);
    return () => clearTimeout(timer);
  }, [active, sync, reduced, y, speed, stiffness, damping, mass]);
  function move(e: React.PointerEvent<HTMLButtonElement>) {
    const p = start.current;
    if (!p || p.id !== e.pointerId) return;
    const delta = (e.clientY - p.origin) * p.scale;
    y.set(Math.max(0, 68 * Math.tanh((p.offset + delta) / 78)));
  }
  function settle(ok: boolean) {
    start.current = null;
    load(ok);
    if (reduced) y.jump(ok ? 41 : 0);
    else
      animate(y, ok ? 41 : 0, {
        ...spring,
        velocity: Math.min(100, Math.max(-250, y.getVelocity())),
      });
  }
  return (
    <div
      style={{
        ...panel,
        position: "relative",
        width: 242,
        height: 140,
        overflow: "hidden",
        background:
          "radial-gradient(ellipse at 80% -4%,#ffe577,transparent 35%),radial-gradient(ellipse at 0% 50%,#e7372d,transparent 53%),repeating-radial-gradient(ellipse at 90% 50%,#ff6229 0,#ed5627 11px,#ff9e22 24px)",
      }}
    >
      <motion.span
        style={{
          position: "absolute",
          inset: 0,
          background: "#381e10",
          opacity: veil,
        }}
      />
      <motion.span
        style={{
          ...center,
          position: "absolute",
          left: 108,
          top: 8,
          width: 25,
          height: 25,
          background: "white",
          borderRadius: 24,
          scale: progress,
          rotate: angle,
          boxShadow: "0 3px 5px #78241135",
        }}
      >
        <motion.span
          style={{ display: "flex" }}
          animate={{ rotate: sync && !reduced ? 360 : 0 }}
          transition={
            sync
              ? { repeat: Infinity, duration: 0.7 / speed, ease: "linear" }
              : { duration: 0 }
          }
        >
          <RefreshCw size={14} />
        </motion.span>
      </motion.span>
      <motion.button
        type="button"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || sync) return;
          y.stop();
          start.current = {
            id: e.pointerId,
            origin: e.clientY,
            scale: 242 / e.currentTarget.getBoundingClientRect().width,
            offset: 78 * Math.atanh(Math.min(0.99, Math.max(0, y.get() / 68))),
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={move}
        onPointerCancel={(e) => {
          if (start.current?.id === e.pointerId) settle(false);
        }}
        onLostPointerCapture={(e) => {
          if (start.current?.id === e.pointerId) settle(false);
        }}
        onPointerUp={(e) => {
          if (start.current?.id !== e.pointerId) return;
          move(e);
          settle(y.get() >= threshold);
        }}
        onClick={(e) => {
          if (!e.detail && !sync) settle(true);
        }}
        aria-label="Refresh balance"
        aria-busy={sync}
        style={{
          ...action,
          y,
          display: "block",
          justifyItems: "stretch",
          position: "absolute",
          inset: 0,
          textAlign: "left",
          padding: 18,
          background: "#18191a",
          color: "#fff",
          borderRadius: 22,
          touchAction: "none",
          userSelect: "none",
          cursor: "grab",
        }}
      >
        <motion.span
          style={{
            ...row,
            y: offset,
            justifyContent: "space-between",
            color: "#cccccd",
          }}
        >
          {sync
            ? "Refreshing…"
            : ready
              ? "Release to refresh"
              : "Total balance"}{" "}
          <ArrowUpRight size={16} />
        </motion.span>
        <motion.span
          key={count}
          initial={count && !reduced ? { opacity: 0.35 } : false}
          animate={{ opacity: 1 }}
          style={{
            display: "block",
            y: offset,
            fontSize: 31,
            letterSpacing: "-.055em",
            fontWeight: 550,
            margin: "4px 0 10px",
          }}
        >
          ${(4242.81 + count * 8.25).toFixed(2)}
        </motion.span>
        <span
          style={{
            fontWeight: 600,
            padding: "3px 8px",
            color: "#161719",
            background: accent,
            borderRadius: 20,
            fontSize: 11,
          }}
        >
          {count ? "Up to date" : "↑ 2.42%"}
        </span>
      </motion.button>
    </div>
  );
}
