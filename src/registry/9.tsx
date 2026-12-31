"use client";
import { gestureAt, useGesturePlayback } from "../trajectory";
import { useState, useRef, type PointerEvent } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
  AnimatePresence,
} from "motion/react";
import { Plus, Mic, AudioLines, SquarePen } from "lucide-react";

export const info = {
  hint: "Pull the composer up",
  description:
    "A progress ring fills under tension, then swells into a pen. Reverse to cancel or release past the threshold to begin another conversation.",
  accent: "#1594fa",
  category: "Gestures",
  spring: [325, 28, 1],
  threshold: 53,
};
const center = { display: "grid", placeItems: "center" };
export default function PullUpToCreate({
  demo = false,
  accent = info.accent,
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
  const reduced = useReducedMotion();
  const [created, create] = useState(0);
  const [armed, arm] = useState(false);
  const start = useRef<{
    id: number;
    origin: number;
    scale: number;
    offset: number;
  } | null>(null);
  const pull = useMotionValue(0);
  const ringY = useTransform(pull, [0, 72], [8, -54]);
  const alpha = useTransform(pull, [1, 12], [0, 1]);
  const ringScale = useTransform(pull, [0, 53, 82], [0.68, 1, 1.1]);
  const sweep = useTransform(pull, [0, threshold], [1, 0]);
  const introAlpha = useTransform(pull, [0, 14], [1, 0]);
  const introY = useTransform(pull, [0, 20], [0, -14]);
  const lift = useTransform(pull, (v) => -v * 0.12);
  const spring = {
    type: "spring",
    stiffness: stiffness * speed * speed,
    damping: damping * speed,
    mass,
  } as const;
  useMotionValueEvent(pull, "change", (v) => arm(v >= threshold));
  function update(e: PointerEvent<HTMLButtonElement>) {
    const p = start.current;
    if (p?.id !== e.pointerId) return 0;
    const dy = (p.origin - e.clientY) * p.scale;
    pull.set(Math.max(0, 84 * Math.tanh((dy + p.offset) / 84)));
    return dy;
  }
  function finish(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    if (start.current?.id !== e.pointerId) return;
    const dy = cancel ? 0 : update(e);
    if (dy > 3 && pull.get() >= threshold) create((n) => n + 1);
    start.current = null;
    if (reduced) pull.jump(0);
    else
      animate(pull, 0, {
        ...spring,
        velocity: Math.min(0, Math.max(-430, pull.getVelocity())),
      });
  }

  // Ring center in source pixels at the given 60 Hz frames. Calibrate the
  // two threshold crossings to the change from the hollow ring to the nib.
  const centers = [
    [0, 440],
    [5, 433],
    [10, 383],
    [15, 336],
    [20, 312],
    [25, 299],
    [35, 284],
    [45, 275],
    [50, 269],
    [55, 257],
    [60, 247],
    [65, 243],
    [75, 233],
    [90, 230],
    [100, 244],
    [105, 264],
    [110, 281],
    [120, 310],
    [125, 318],
    [130, 332],
    [135, 369],
    [140, 388],
    [150, 407],
    [160, 418],
    [165, 440],
    [185, 440],
    [190, 417],
    [200, 388],
    [210, 351],
    [220, 323],
    [230, 295],
    [235, 278],
    [240, 255],
    [245, 238],
    [255, 217],
    [265, 209],
    [280, 203],
    [310, 202],
    [315, 229],
    [320, 305],
    [325, 360],
    [330, 404],
    [334, 440],
  ];
  const rewind = useGesturePlayback(
    active && demo && !reduced,
    speed,
    6300,
    (ms) => {
      if (start.current) return;
      const source = gestureAt(centers, ms * 0.06);
      if (pull.isAnimating()) pull.stop();
      pull.set(Math.min(83, ((440 - source) * threshold) / 195));
      const next = ms >= 5300 && ms < 6100 ? 1 : 0;
      if (next !== created) create(next);
    },
  );

  return (
    <div
      style={{
        width: 271,
        height: 185,
        position: "relative",
        overflow: "hidden",
        borderRadius: 23,
        background: "#fff",
        color: "#18181a",
        boxShadow:
          "0 15px 26px -12px #14162226,0 4px 10px -6px #14162221,0 0 0 1px #10101909",
      }}
    >
      <motion.div
        style={{
          ...center,
          pointerEvents: "none",
          position: "absolute",
          bottom: 66,
          left: 0,
          right: 0,
          gap: 5,
          opacity: alpha,
          y: ringY,
          color: "#75777e",
          fontSize: 10.5,
          letterSpacing: "-.01em",
        }}
      >
        <motion.div
          style={{
            ...center,
            position: "relative",
            width: 30,
            height: 30,
            scale: ringScale,
          }}
        >
          <svg
            width={30}
            height={30}
            style={{ position: "absolute", transform: "rotate(-90deg)" }}
          >
            <circle
              cx={15}
              cy={15}
              r={12.5}
              stroke={accent + "33"}
              strokeWidth={2.2}
              fill="none"
            />
            <motion.circle
              cx={15}
              cy={15}
              r={12.5}
              stroke={accent}
              strokeWidth={2.2}
              fill="none"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={sweep}
            />
          </svg>
          <motion.span
            initial={false}
            animate={{ scale: armed ? 1.12 : 0, opacity: armed ? 1 : 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : {
                    type: "spring",
                    stiffness: 805 * speed * speed,
                    damping: 36 * speed,
                    opacity: { duration: 0.07 / speed },
                  }
            }
            style={{
              ...center,
              position: "absolute",
              inset: 0,
              background: accent,
              color: "white",
              borderRadius: "50%",
            }}
          >
            <motion.span
              initial={false}
              animate={{ scale: armed ? 1 : 0.45, rotate: armed ? 0 : -25 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { ...spring, delay: armed ? 0.035 / speed : 0 }
              }
            >
              <SquarePen size={14} />
            </motion.span>
          </motion.span>
        </motion.div>
        New chat
      </motion.div>
      <motion.div
        style={{
          ...center,
          opacity: introAlpha,
          y: reduced ? 0 : introY,
          position: "absolute",
          left: 0,
          right: 0,
          top: 56,
        }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={created}
            initial={{ opacity: 0, y: reduced ? 0 : 11 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -8 }}
            transition={{ duration: reduced ? 0 : 0.22 / speed }}
            style={{
              ...center,
              position: "absolute",
              fontSize: 16,
              fontWeight: 590,
              letterSpacing: "-.035em",
              gap: 7,
            }}
          >
            <SquarePen size={21} color={accent} />
            {created ? "New chat" : "Ask anything"}
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <motion.button
        type="button"
        aria-label="Start a new conversation"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          rewind();
          pull.stop();
          start.current = {
            id: e.pointerId,
            origin: e.clientY,
            scale: 245 / e.currentTarget.getBoundingClientRect().width,
            offset:
              84 * Math.atanh(Math.max(0, Math.min(0.992, pull.get() / 84))),
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={update}
        onPointerUp={(e) => finish(e)}
        onPointerCancel={(e) => finish(e, true)}
        onLostPointerCapture={(e) => finish(e, true)}
        onClick={(e) => {
          if (e.detail === 0) create((n) => n + 1);
        }}
        style={{
          y: lift,
          position: "absolute",
          left: 13,
          bottom: 13,
          display: "flex",
          alignItems: "center",
          gap: 8,
          width: 245,
          height: 43,
          background: "linear-gradient(180deg,#fcfcfc,#fff)",
          color: "#161617",
          border: "1px solid #dedfe1",
          boxShadow: "0 2px 8px #13132306,inset 0 2px 3px #15152203",
          padding: "0 7px 0 11px",
          borderRadius: 28,
          touchAction: "none",
          userSelect: "none",
          cursor: "grab",
          fontSize: 12,
        }}
      >
        <Plus size={17} />
        <span style={{ marginRight: "auto", color: "#818188" }}>
          Send a message
        </span>
        <Mic size={15} />
        <span
          style={{
            ...center,
            width: 26,
            height: 26,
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
