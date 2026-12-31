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
import { ChevronRight, Check, ArrowRight } from "lucide-react";

export const info = {
  hint: "Slide the arrow to confirm",
  description:
    "Complete a simulated transfer by pulling the handle to the end. Tap the checkmark to reset.",
  accent: "#2961ff",
  category: "Gestures",
  spring: [400, 32, 1],
  threshold: 137,
};
export default function SwipeToConfirm({
  demo = false,
  accent = "#2961ff",
  speed = 1,
  active = true,
  stiffness = 400,
  damping = 32,
  mass = 1,
  threshold = 137,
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
  const max = 170;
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
      style={{
        width: 256,
        padding: 16,
        textAlign: "left",
        background: "#fff",
        color: "#17181a",
        borderRadius: 23,
        boxShadow:
          "0 15px 26px -12px #14162226,0 4px 10px -6px #14162221,0 0 0 1px #10101909",
      }}
    >
      <motion.span
        key={String(done)}
        initial={false}
        animate={{ color: done ? accent : "#86868b" }}
        style={{ fontSize: 12 }}
      >
        {done ? "Transfer sent" : "Transfer amount"}
      </motion.span>
      <motion.div
        initial={false}
        animate={{ scale: done && !reduced ? [1, 1.045, 1] : 1 }}
        transition={{ duration: 0.32 / speed }}
        style={{
          transformOrigin: "left",
          margin: "4px 0 18px",
          fontSize: 28,
          fontWeight: 600,
          letterSpacing: "-.05em",
        }}
      >
        $128.00
      </motion.div>
      <div
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary || done) return;
          const r = e.currentTarget.getBoundingClientRect();
          const scale = 224 / r.width;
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
          height: 54,
          width: 224,
          borderRadius: 32,
          background: accent,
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
            background: "linear-gradient(100deg,#10164238,#ffffff24)",
          }}
        />
        <motion.span
          style={{
            opacity: hint,
            x: shift,
            paddingLeft: 28,
            color: "#fff",
            fontSize: 14,
            fontWeight: 560,
            letterSpacing: "-.02em",
          }}
        >
          Confirm
        </motion.span>
        <motion.span
          style={{
            opacity: chevron,
            position: "absolute",
            right: 16,
            color: "#fff",
          }}
        >
          <ChevronRight size={16} />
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
              Confirmed
            </motion.span>
          )}
        </AnimatePresence>
        <motion.button
          type="button"
          aria-label={done ? "Reset transfer" : "Slide to confirm"}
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
            width: 44,
            height: 44,
            background: "white",
            color: accent,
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
              {done || armed ? <Check size={21} /> : <ArrowRight size={20} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}
