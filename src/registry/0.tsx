"use client";
import { useState, useRef, useEffect, type PointerEvent } from "react";
import {
  motion,
  animate,
  useReducedMotion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "motion/react";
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
    "Friction builds as a swipe reveals an action. Drag past the color change and release to like or share, or reverse before letting go.",
  accent: "#1686eb",
  category: "Gestures",
  spring: [450, 36, 1],
  threshold: 48,
};
const row = { display: "flex", alignItems: "center" };
const center = { display: "grid", placeItems: "center" };
const shareColor = "#f47718";
function Bubble({
  left,
  x,
  threshold,
  color,
  speed,
}: {
  left: boolean;
  x: MotionValue<number>;
  threshold: number;
  color: string;
  speed: number;
}) {
  const reduced = useReducedMotion();
  const [armed, arm] = useState(false);
  const travel = useTransform(x, (v) => Math.max(0, left ? v : -v));
  const shift = useTransform(travel, (v) => ((left ? 1 : -1) * v) / 2);
  const scale = useTransform(travel, [0, 15, 29, 40], [0, 0.46, 0.86, 1]);
  const opacity = useTransform(travel, [2, 21], [0, 1]);
  const Action = left ? Share : Heart;
  useMotionValueEvent(travel, "change", (v) => arm(v >= threshold));
  return (
    <motion.span
      aria-hidden
      style={{
        ...center,
        position: "absolute",
        top: "calc(50% - 15px)",
        left: left ? -15 : "auto",
        right: left ? "auto" : -15,
        x: shift,
        opacity,
        scale,
        width: 30,
        height: 30,
        borderRadius: 20,
        background: "white",
        boxShadow: "0 2px 5px #14141b08",
      }}
    >
      {!reduced && armed && !left && (
        <motion.span
          initial={{ scale: 0.5, opacity: 0.82 }}
          animate={{ scale: 1.28, opacity: 0 }}
          transition={{ duration: 0.265 / speed }}
          style={{
            position: "absolute",
            inset: 1,
            borderRadius: "50%",
            border: "2px solid #e960b4",
          }}
        >
          {Array.from({ length: 8 }, (_, i) => (
            <i
              key={i}
              style={{
                position: "absolute",
                left: 11,
                top: 11,
                height: 2,
                width: 2,
                borderRadius: 2,
                background: ["#a77eff", "#ffb61f", "#f558ad"][i % 3],
                transform: "rotate(" + i * 45 + "deg) translateY(-15px)",
              }}
            />
          ))}
        </motion.span>
      )}
      <motion.span
        initial={false}
        animate={{
          color: armed
            ? left || reduced
              ? color
              : ["#fa1574", "#fa1574", color]
            : "#17181b",
          scale: armed && !reduced ? [0.82, 1.28, 1] : 1,
          y: left && armed && !reduced ? [0, -2, 0] : 0,
        }}
        transition={{ duration: reduced ? 0 : (armed ? 0.26 : 0.08) / speed }}
        style={{ display: "flex", position: "relative" }}
      >
        <Action size={16} strokeWidth={2.2} />
        {!left && (
          <motion.span
            initial={false}
            animate={{ opacity: armed && !reduced ? [1, 1, 0] : 0 }}
            transition={{ duration: 0.24 / speed }}
            style={{ position: "absolute", inset: 0 }}
          >
            <Heart size={16} fill="currentColor" />
          </motion.span>
        )}
      </motion.span>
    </motion.span>
  );
}

export default function SwipeReactionPicker({
  demo = false,
  accent = info.accent,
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
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const [liked, like] = useState(false),
    [shared, share] = useState(false);
  const start = useRef<{
    id: number;
    origin: number;
    offset: number;
    scale: number;
  } | null>(null);
  const toggle = (value: number) =>
    value > 0 ? share((v) => !v) : like((v) => !v);
  function position(e: PointerEvent<HTMLDivElement>) {
    const p = start.current;
    if (!p || p.id !== e.pointerId) return;
    const delta = (e.clientX - p.origin) * p.scale;
    // Re-grab the moving paper without resetting its displacement.
    // A reverse swipe consumes the previous release within its first 52px.
    const inherited =
      delta * p.offset < 0 ? Math.max(0, 1 - Math.abs(delta) / 52) : 1;
    const raw = delta + p.offset * inherited;
    x.set(82 * Math.tanh(raw / 82));
    return delta;
  }
  function finish(e: PointerEvent<HTMLDivElement>, canceled = false) {
    if (!start.current || start.current.id !== e.pointerId) return;
    const delta = canceled ? 0 : (position(e) ?? 0);
    const value = x.get();
    start.current = null;
    if (Math.abs(delta) > 3 && Math.abs(value) >= threshold) toggle(value);
    if (reduced) x.jump(0);
    else
      animate(x, 0, {
        type: "spring",
        stiffness: stiffness * speed * speed,
        damping: damping * speed,
        mass,
        velocity: Math.max(-390, Math.min(390, x.getVelocity())),
      });
  }
  useEffect(() => {
    if (!active || !demo || reduced) return;
    const opening = Math.max(56, threshold + 7);
    const path = [
      [0, 0],
      [0.11, 0],
      [0.185, 0.33],
      [0.27, 0.56],
      [0.35, 0.78],
      [0.43, 0.87],
      [0.59, 0.94],
      [0.76, 1],
      [1.1, 1],
      [1.18, 0.91],
      [1.27, 0.74],
      [1.35, 0.41],
      [1.42, 0],
      [1.46, 0],
      [1.55, -0.45],
      [1.6, -0.65],
      [1.68, -0.91],
      [1.78, -1.02],
      [1.93, -1.1],
      [2.18, -1.07],
      [2.27, -1],
      [2.35, -0.85],
      [2.46, -0.29],
      [2.53, 0],
      [3.6, 0],
    ];
    const play = animate(
      x,
      path.map(([, v]) => v * opening),
      {
        duration: 3.6 / speed,
        times: path.map(([t]) => t / 3.6),
        ease: "linear",
        repeat: Infinity,
      },
    );
    const script = () => [
      window.setTimeout(() => share(true), 1420 / speed),
      window.setTimeout(() => like(true), 2530 / speed),
      window.setTimeout(() => {
        share(false);
        like(false);
      }, 3310 / speed),
    ];
    let timers = script();
    const loop = window.setInterval(() => {
      timers = script();
    }, 3600 / speed);
    return () => {
      play.stop();
      timers.forEach(clearTimeout);
      clearInterval(loop);
      if (!start.current) animate(x, 0, { duration: 0.18 / speed });
    };
  }, [active, demo, reduced, speed, x, threshold]);
  return (
    <div
      style={{
        position: "relative",
        width: 284,
        overflow: "hidden",
        background:
          "linear-gradient(90deg,#ededee,#bbbcc0 30%,#bbbcc0 70%,#ededee)",
        borderRadius: 22,
        color: "#15171a",
        boxShadow:
          "0 15px 26px -12px #14162226,0 4px 10px -6px #14162221,0 0 0 1px #10101909",
        fontSize: 13,
      }}
    >
      <Bubble
        left
        x={x}
        threshold={threshold}
        color={shareColor}
        speed={speed}
      />
      <Bubble
        left={false}
        x={x}
        threshold={threshold}
        color={accent}
        speed={speed}
      />
      <motion.div
        onPointerDown={(e) => {
          if (
            !e.isPrimary ||
            e.button !== 0 ||
            (e.target as Element).closest("button")
          )
            return;
          x.stop();
          start.current = {
            id: e.pointerId,
            origin: e.clientX,
            offset:
              82 * Math.atanh(Math.max(-0.992, Math.min(0.992, x.get() / 82))),
            scale: 284 / e.currentTarget.getBoundingClientRect().width,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={position}
        onPointerUp={(e) => finish(e)}
        onPointerCancel={(e) => finish(e, true)}
        onLostPointerCapture={(e) => finish(e, true)}
        style={{
          x,
          position: "relative",
          padding: "14px 15px 8px",
          touchAction: "pan-y",
          userSelect: "none",
          cursor: "grab",
          background: "white",
          boxShadow: "0 0 18px #15161b1c",
        }}
      >
        <div style={{ ...row, gap: 7 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 18,
              background:
                "radial-gradient(circle at 75% 10%,#ffecaa,transparent 40%),linear-gradient(145deg,#ffb856,#ff6253 40%,#613fa8 69%,#181629)",
            }}
          />
          <strong style={{ fontWeight: 650 }}>Kian Cole</strong>
          <BadgeCheck
            size={15}
            color="white"
            fill="#1a9af2"
            style={{ marginLeft: -5 }}
          />
          <span style={{ color: "#888a92", fontSize: 11 }}>@kian · 2h</span>
          <Ellipsis size={16} color="#888" style={{ marginLeft: "auto" }} />
        </div>
        <p
          style={{
            fontSize: 13,
            lineHeight: 1.38,
            letterSpacing: "-.015em",
            margin: "9px 0",
            textAlign: "left",
          }}
        >
          First light over the ridge. Shot on 35mm just before sunrise.
        </p>
        <svg
          viewBox="0 0 254 69"
          aria-hidden
          style={{
            display: "block",
            width: "100%",
            borderRadius: 10,
            background:
              "linear-gradient(170deg,#ab8aa1,#ffc391 55%,#ff8656 78%)",
          }}
        >
          <circle cx={148} cy={35} r={17} fill="#ffefd1" />
          <path
            fill="#d78068"
            d="M0 41l25 -15 16 4 16 -7 21 11 8 -3 25 6 28 4 27 -9 10 2 33 -10 45 17V69H0"
          />
          <path
            fill="#96586a"
            d="M0 43l35 -8 18 -6 24 9 6 -2 30 6 12 1 24 5 22 -7 9 -5 9 1 28 -9 21 -1 16 -6V69H0"
          />
          <path
            fill="#523853"
            d="M0 32l32 8 14 -1 30 9 19 2 13 6 12 -2 25 -1 21 -7 8 2 27 -8 12 -5 9 1 32 -11V69H0"
          />
          <path
            fill="#262039"
            d="M0 44l31 5 9 4 27 3 29 8 35 -1 27 -6 23 -1 48 -13 25 -9V69H0"
          />
        </svg>
        <div
          style={{
            ...row,
            gap: 23,
            color: "#737780",
            fontSize: 11.5,
            marginTop: 4,
          }}
        >
          <span style={{ ...row, gap: 5 }}>
            <MessageCircle size={15} />8
          </span>
          {[Share, Heart].map((Icon, i) => {
            const on = i ? liked : shared;
            return (
              <motion.button
                type="button"
                key={i}
                aria-pressed={on}
                aria-label={i ? "Like" : "Share"}
                onClick={() => toggle(i ? -1 : 1)}
                whileTap={{ scale: 0.88 }}
                style={{
                  ...row,
                  padding: 0,
                  border: 0,
                  background: "transparent",
                  gap: 5,
                  font: "inherit",
                  color: on ? (i ? accent : shareColor) : "#737780",
                  minHeight: 28,
                  cursor: "pointer",
                }}
              >
                <motion.span
                  style={{ display: "flex" }}
                  animate={{
                    scale: on && !reduced ? [0.78, 1.31, 1] : 1,
                    y: on && !i && !reduced ? [0, -3, 0] : 0,
                  }}
                  transition={{ duration: 0.33 / speed }}
                >
                  <Icon size={16} fill={on && i ? accent : "none"} />
                </motion.span>
                <motion.span
                  key={String(on)}
                  initial={reduced ? false : { y: on ? 5 : -5, opacity: 0.15 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.16 / speed }}
                >
                  {(i ? 91 : 15) + Number(on)}
                </motion.span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
