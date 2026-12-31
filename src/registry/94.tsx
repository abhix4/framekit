"use client";
import { useState, useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Mic } from "lucide-react";
export const info = {
  hint: "Hold and move to pulse",
  description:
    "Soft layers pull toward your touch and recover on release. The waveform is simulated and never accesses a microphone.",
  accent: "#6c54ff",
  category: "Effects",
};
function Bar({ index, phase }: { index: number; phase: MotionValue<number> }) {
  const height = useTransform(
    phase,
    (t) =>
      0.15 +
      (0.8 - Math.abs(index - 3) * 0.16) *
        (0.54 +
          0.27 * Math.cos(t * 7 - index * 0.9) +
          0.16 * Math.sin(t * 13 + index * 0.8)),
  );
  return (
    <motion.span
      style={{
        height: 40,
        width: 3.6,
        borderRadius: 4,
        background: "white",
        scaleY: height,
      }}
    />
  );
}
export default function VoiceAssistantOrb({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: {
  demo?: boolean;
  active?: boolean;
  speed?: number;
  accent?: string;
} = {}) {
  const [pressed, press] = useState(false);
  const reduced = useReducedMotion(),
    open = active && (demo || pressed);
  const phase = useMotionValue(0);
  const x = useSpring(0, { stiffness: 290, damping: 21 }),
    y = useSpring(0, { stiffness: 290, damping: 21 });
  const innerX = useTransform(x, (v) => v * 0.44),
    innerY = useTransform(y, (v) => v * 0.44);
  const pulse = useSpring(0, { stiffness: 475, damping: 28 });
  const size = useTransform(
    () => 1 + pulse.get() * (0.085 + 0.038 * Math.sin(phase.get() * 3)),
  );
  const turn = useTransform(phase, (p) => (p * 180) / Math.PI);
  const counter = useTransform(phase, (p) => (-p * 360) / Math.PI);
  const spread = useTransform(
    () => 1 + pulse.get() * (0.16 + 0.09 * Math.sin(phase.get() * 3)),
  );
  const contract = useTransform(
    () => 1 - pulse.get() * (0.08 + 0.05 * Math.sin(phase.get() * 3)),
  );
  useEffect(() => {
    if (reduced) pulse.jump(open ? 1 : 0);
    else pulse.set(open ? 1 : 0);
    if (!open || reduced) return;
    const runner = animate(phase, phase.get() + Math.PI * 2, {
      ease: "linear",
      duration: 3.6 / speed,
      repeat: Infinity,
    });
    return () => runner.stop();
  }, [phase, pulse, open, reduced, speed]);
  function reset() {
    press(false);
    x.set(0);
    y.set(0);
  }
  function attract(e: React.PointerEvent<HTMLButtonElement>) {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set(23 * Math.tanh(((e.clientX - r.left) / r.width) * 2 - 1));
    y.set(23 * Math.tanh(((e.clientY - r.top) / r.height) * 2 - 1));
  }
  return (
    <button
      type="button"
      aria-label="Hold to pulse"
      aria-pressed={pressed}
      style={{
        position: "relative",
        width: 126,
        height: 126,
        borderRadius: "50%",
        touchAction: "none",
        display: "grid",
        placeItems: "center",
        userSelect: "none",
        cursor: "pointer",
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        press(true);
        attract(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) attract(e);
      }}
      onPointerUp={reset}
      onLostPointerCapture={reset}
      onPointerCancel={reset}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") press(true);
      }}
      onKeyUp={reset}
      onBlur={reset}
      onContextMenu={(e) => e.preventDefault()}
    >
      {[turn, counter].map((rotate, i) => (
        <motion.span
          key={i}
          aria-hidden
          style={{
            position: "absolute",
            inset: -4,
            borderRadius: "44% 56% 62% 38% / 56% 38% 62% 44%",
            rotate,
            background:
              "linear-gradient(145deg,#79cfff," + accent + "77 57%,#ffa4ec)",
            opacity: pulse,
            scaleX: spread,
            scaleY: contract,
            filter: "blur(8px)",
          }}
        />
      ))}
      <motion.span
        style={{
          position: "absolute",
          inset: 0,
          x,
          y,
          scale: size,
          borderRadius: "50%",
          overflow: "hidden",
          background: accent,
          boxShadow: "0 19px 38px -14px " + accent + "a0",
        }}
      >
        <motion.span
          style={{
            position: "absolute",
            inset: -10,
            rotate: turn,
            background:
              "radial-gradient(ellipse at 24% 63%,#64eafa,transparent 47%),radial-gradient(ellipse at 76% 32%,#ff99ce,transparent 57%)",
          }}
        />
        <motion.span
          style={{
            position: "absolute",
            inset: 0,
            rotate: counter,
            background:
              "radial-gradient(ellipse at 47% 85%," +
              accent +
              ",transparent 50%),radial-gradient(ellipse at 19% 26%,#ffaafa88,transparent 64%)",
          }}
        />
        <span
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at 33% 17%,#ffffffba,transparent 33%)",
            boxShadow:
              "inset 0 1px 2px white,inset 0 -6px 14px #fff8,inset -9px 7px 18px #ffffff90",
          }}
        />
      </motion.span>
      <motion.span
        style={{
          position: "absolute",
          x: innerX,
          y: innerY,
          display: "grid",
          placeItems: "center",
          color: "white",
          filter: "drop-shadow(0 3px 5px #22117733)",
        }}
      >
        <motion.span
          initial={false}
          animate={{ opacity: open ? 0 : 1, scale: open ? 0.55 : 1 }}
          transition={{ duration: reduced ? 0 : 0.2 / speed }}
        >
          <Mic size={32} />
        </motion.span>
        <motion.span
          initial={false}
          animate={{ opacity: open ? 1 : 0, scale: open ? 1 : 0.5 }}
          transition={{ duration: reduced ? 0 : 0.23 / speed }}
          style={{
            position: "absolute",
            display: "flex",
            alignItems: "center",
            gap: 3.5,
          }}
        >
          {Array.from({ length: 7 }, (_, i) => (
            <Bar key={i} index={i} phase={phase} />
          ))}
        </motion.span>
      </motion.span>
    </button>
  );
}
