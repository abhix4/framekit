"use client";
import { useState, useRef, useEffect } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { Mail, Trash2, Undo2 } from "lucide-react";

export const info = {
  hint: "Swipe left to delete",
  description:
    "Slide partway to expose a delete action, or swipe through to remove the message.",
  accent: "#ff453a",
  category: "Gestures",
  spring: [420, 36, 1],
  threshold: 125,
};
export default function SwipeToDelete({
  demo = false,
  accent = "#ff453a",
  speed = 1,
  active = true,
  stiffness = 420,
  damping = 36,
  mass = 1,
  threshold = 125,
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

  const x = useMotionValue(0);
  const [deleted, remove] = useState(false);
  const [armed, arm] = useState(false);
  const reduced = useReducedMotion();
  const pointer = useRef<{
    id: number;
    scale: number;
    origin: number;
    offset: number;
    snap: number;
  } | null>(null);
  const retreat = useTransform(x, [-threshold, -45, 0], [0, 9, 29]);
  const centerTrash = useTransform(x, [-254, -threshold], [-97, 0]);
  useMotionValueEvent(x, "change", (v) => arm(v <= -threshold));
  function settle(target: number) {
    pointer.current = null;
    remove(target === -270);
    if (reduced) x.jump(target);
    else
      animate(x, target, {
        ...spring,
        velocity: Math.max(-840, Math.min(360, x.getVelocity())),
      });
  }
  function track(e: React.PointerEvent<HTMLDivElement>) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    const raw = (e.clientX - p.origin) * p.scale + p.offset;
    x.set(
      Math.min(
        0,
        raw < -threshold
          ? -threshold - 88 * Math.tanh((-raw - threshold) / 88)
          : raw,
      ),
    );
  }
  function cancel(e: React.PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id === e.pointerId) settle(pointer.current.snap);
  }
  useEffect(() => {
    if (!active || !demo || reduced) return;
    const play = animate(
      x,
      [0, -42, -72, -68, -68, 0, 0, -57, -149, -270, -270, 3, 0, 0],
      {
        duration: 3.58 / speed,
        times: [
          0, 0.082, 0.129, 0.16, 0.25, 0.326, 0.38, 0.473, 0.55, 0.62, 0.81,
          0.91, 0.96, 1,
        ],
        ease: "easeInOut",
        repeat: Infinity,
        onUpdate: (v) => remove(v < -257),
      },
    );
    return () => {
      play.stop();
      if (!pointer.current)
        animate(x, x.get() < -257 ? -270 : x.get() < -32 ? -68 : 0, {
          duration: 0.16 / speed,
        });
    };
  }, [x, active, demo, speed, reduced]);
  return (
    <div
      style={{
        ...panel,
        position: "relative",
        width: 268,
        height: 76,
        overflow: "hidden",
        borderRadius: 18,
      }}
    >
      <motion.button
        style={{
          ...action,
          position: "absolute",
          inset: 0,
          justifyContent: deleted ? "center" : "end",
          paddingRight: deleted ? 0 : 24,
          background: deleted ? "white" : accent,
          color: deleted ? "#222" : "white",
          fontWeight: 600,
        }}
        aria-label={deleted ? "Undo" : "Delete"}
        onClick={() => settle(deleted ? 0 : -270)}
      >
        {deleted ? (
          <span style={{ ...row, gap: 6 }}>
            <Undo2 size={16} />
            Undo delete
          </span>
        ) : (
          <motion.span style={{ x: retreat }}>
            <motion.span
              style={{ display: "flex", x: centerTrash }}
              transition={spring}
              animate={{
                scale: armed ? 1.25 : 1,
                rotate: armed ? -12 : 0,
              }}
            >
              <Trash2 size={20} />
            </motion.span>
          </motion.span>
        )}
      </motion.button>
      <motion.div
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          x.stop();
          pointer.current = {
            id: e.pointerId,
            origin: e.clientX,
            scale: 268 / e.currentTarget.getBoundingClientRect().width,
            offset: x.get(),
            snap: x.get() < -32 ? -68 : 0,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={track}
        onPointerUp={(e) => {
          const p = pointer.current;
          if (!p || p.id !== e.pointerId) return;
          track(e);
          const v = x.get();
          const tap = Math.abs(e.clientX - p.origin) * p.scale < 4;
          settle(v <= -threshold ? -270 : tap ? 0 : v < -32 ? -68 : 0);
        }}
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
        style={{
          ...row,
          x,
          padding: "0 14px",
          gap: 12,
          touchAction: "pan-y",
          position: "relative",
          height: "100%",
          cursor: "grab",
          background: "white",
          userSelect: "none",
          textAlign: "left",
        }}
      >
        <span
          style={{
            ...center,
            width: 40,
            height: 40,
            borderRadius: "50%",
            color: "white",
            background: "linear-gradient(140deg,#70adff,#2852ff)",
          }}
        >
          <Mail size={22} />
        </span>
        <div>
          <strong style={{ fontWeight: 640 }}>Design review</strong>
          <div style={{ fontSize: 12, color: "#7e8086", marginTop: 4 }}>
            The new files are ready.
          </div>
        </div>
        <span style={{ marginLeft: "auto", color: "#999", fontSize: 11 }}>
          3m
        </span>
      </motion.div>
    </div>
  );
}
