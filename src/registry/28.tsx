"use client";
import { useState, useRef, useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  useMotionValueEvent,
  AnimatePresence,
} from "motion/react";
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
  const max = 184;
  const [done, finish] = useState(false);
  const [armed, arm] = useState(false);
  const [pressed, press] = useState(false);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const pointer = useRef<{
    id: number;
    origin: number;
    offset: number;
    scale: number;
  } | null>(null);
  const progress = useTransform(x, [0, max], [0, 1]);
  const hint = useTransform(x, [0, max * 0.41], [1, 0]);
  const shift = useTransform(x, [0, max], [0, 20]);
  const chevron = useTransform(x, [max * 0.48, max * 0.73], [0.7, 0]);
  useMotionValueEvent(x, "change", (v) => arm(v >= threshold));
  function settle(ok: boolean) {
    pointer.current = null;
    press(false);
    finish(ok);
    const target = ok ? max : 0;
    if (reduced) x.jump(target);
    else
      animate(x, target, {
        ...spring,
        velocity: Math.max(-350, Math.min(350, x.getVelocity())),
      });
  }
  function slide(e: React.PointerEvent<HTMLDivElement>) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return 0;
    const delta = (e.clientX - p.origin) * p.scale;
    x.set(Math.min(max, Math.max(0, p.offset + delta)));
    return delta;
  }
  useEffect(() => {
    if (!active || !demo || reduced) return;
    const path = animate(
      x,
      [
        0,
        0,
        max * 0.16,
        max * 0.4,
        max * 0.46,
        max * 0.38,
        max * 0.52,
        max * 0.96,
        max,
        max,
        max,
        0,
        0,
      ],
      {
        duration: 3.75 / speed,
        times: [
          0, 0.032, 0.099, 0.188, 0.226, 0.294, 0.342, 0.444, 0.495, 0.72,
          0.747, 0.884, 1,
        ],
        repeat: Infinity,
        ease: "easeInOut",
      },
    );
    const script = () => [
      window.setTimeout(() => press(true), 60 / speed),
      window.setTimeout(() => {
        finish(true);
        press(false);
      }, 1750 / speed),
      window.setTimeout(() => finish(false), 2800 / speed),
    ];
    let timers = script();
    const loop = window.setInterval(() => {
      timers = script();
    }, 3750 / speed);
    return () => {
      path.stop();
      timers.forEach(clearTimeout);
      clearInterval(loop);
      if (!pointer.current) {
        press(false);
        finish(false);
        animate(x, 0, { duration: 0.23 / speed });
      }
    };
  }, [active, demo, reduced, speed, x]);
  return (
    <div
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary || done) return;
        const r = e.currentTarget.getBoundingClientRect();
        const scale = 242 / r.width;
        if (
          (e.clientX - r.left) * scale > 84 &&
          !(e.target as Element).closest("button")
        )
          return;
        x.stop();
        pointer.current = {
          id: e.pointerId,
          origin: e.clientX,
          offset: x.get(),
          scale,
        };
        press(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={slide}
      onPointerUp={(e) => {
        if (pointer.current?.id === e.pointerId) {
          const travel = slide(e);
          settle(travel > 4 && x.get() >= threshold);
        } else if (
          done &&
          e.isPrimary &&
          e.button === 0 &&
          (e.target as Element).closest("button")
        )
          settle(false);
      }}
      onLostPointerCapture={(e) => {
        if (pointer.current?.id === e.pointerId) settle(false);
      }}
      onPointerCancel={(e) => {
        if (pointer.current?.id === e.pointerId) settle(false);
      }}
      style={{
        position: "relative",
        display: "grid",
        placeItems: "center",
        overflow: "hidden",
        height: 58,
        width: 242,
        borderRadius: 32,
        background: "#dde1e6",
        touchAction: "pan-y",
        userSelect: "none",
        boxShadow: "inset 0 2px 4px #18192512,0 1px 1px #fff",
      }}
    >
      <motion.span
        style={{
          position: "absolute",
          inset: 0,
          opacity: progress,
          background: "linear-gradient(105deg," + accent + "cc," + accent + ")",
        }}
      />
      <motion.span
        style={{
          opacity: hint,
          x: shift,
          paddingLeft: 28,
          color: "#535760",
          fontSize: 14,
          fontWeight: 560,
          letterSpacing: "-.02em",
        }}
      >
        Slide to unlock
      </motion.span>
      <motion.span
        style={{
          opacity: chevron,
          position: "absolute",
          right: 16,
          color: "#535760",
        }}
      >
        <ChevronsRight size={16} />
      </motion.span>
      <AnimatePresence>
        {done && (
          <motion.span
            initial={{ opacity: 0, x: reduced ? 0 : -29 }}
            animate={{ opacity: 1, x: -13 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.17 / speed }}
            style={{
              position: "absolute",
              color: "white",
              fontSize: 14,
              fontWeight: 580,
            }}
          >
            Unlocked
          </motion.span>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        aria-label={done ? "Lock" : "Slide to unlock"}
        onClick={(e) => {
          if (!e.detail) settle(!done);
        }}
        initial={false}
        animate={{ scale: pressed && !reduced ? 1.085 : 1 }}
        transition={spring}
        style={{
          x,
          position: "absolute",
          left: 5,
          border: 0,
          padding: 0,
          width: 48,
          height: 48,
          background: "white",
          color: armed || done ? accent : "#15161a",
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          cursor: done ? "pointer" : "grab",
          touchAction: "pan-y",
          boxShadow: "0 2px 5px #11122120,0 4px 10px #14142e15",
        }}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={String(done || armed)}
            initial={{ scale: 0.35, opacity: 0, rotate: reduced ? 0 : -22 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.55 }}
            transition={{ duration: reduced ? 0 : 0.15 / speed }}
            style={{ position: "absolute", display: "flex" }}
          >
            {done || armed ? (
              <LockKeyholeOpen size={21} />
            ) : (
              <LockKeyhole size={20} />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
