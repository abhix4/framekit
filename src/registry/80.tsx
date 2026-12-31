"use client";
import { useState, useEffect, useRef, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  animate,
  type MotionValue,
} from "motion/react";
import { Aperture, Nfc } from "lucide-react";

export const info = {
  hint: "Drag up or tap to fan out",
  description:
    "Five metal cards pivot in sequence. Drag to scrub the fan and move the reflection across its surface.",
  accent: "#c4ada0",
  category: "Transitions",
  ease: [0.26, 0.85, 0.3, 1] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  active?: boolean;
  speed?: number;
  accent?: string;
  ease?: [number, number, number, number];
};
const clamp = (v: number) => Math.min(1, Math.max(0, v));
function Pass({
  i,
  phase,
  accent,
}: {
  i: number;
  phase: MotionValue<number>;
  accent: string;
}) {
  const depth = 4 - i;
  // The lowest plate follows the front by 4/5 of a beat. All surfaces stay
  // tied to the same clock so a reversal changes both light and geometry.
  const turn = useTransform(phase, (v) => clamp((v - depth * 0.064) / 0.744));
  const x = useTransform(turn, (v) => 29 - 16 * depth - v * depth * 2);
  const y = useTransform(turn, (v) => -15 + 12.2 * depth - v * depth * 6.5);
  const pitch = useTransform(
    turn,
    (v) => -14 + depth * 22.5 - v * (depth * 22.5 + 12),
  );
  const bank = useTransform(turn, (v) => -26 + v * 13 + depth * 1.6);
  const roll = useTransform(turn, (v) => 20 - 4 * depth + v * (6 + depth * 3));
  const sheen = useTransform(turn, (v) => -126 + v * 217 + depth * 11);
  const light = useTransform(turn, (v) => 0.24 + 0.55 * v);
  const color = ["#767375", "#908e91", "#78787b", "#aaa8a9", accent][i];
  return (
    <motion.span
      style={{
        x,
        y,
        rotateX: pitch,
        rotateY: bank,
        rotateZ: roll,
        position: "absolute",
        top: 49,
        left: 68,
        width: 170,
        height: 109,
        borderRadius: 13,
        color: "white",
        overflow: "hidden",
        textAlign: "left",
        transformOrigin: "50% 80%",
        boxShadow:
          "inset 1.5px 1px 1px #fffe,inset 0 -1px 1px #fff4,0 2px 2px #17171766,0 11px 16px -8px #0007",
        background:
          "linear-gradient(178deg,#11111299,#ffffff80 41%,#0009 83%,#0c0b10fa)," +
          color,
      }}
    >
      <motion.span
        style={{
          position: "absolute",
          inset: 0,
          opacity: light,
          background:
            "linear-gradient(115deg,#e6e1e1 5%,transparent 44%,#fff4 67%,transparent 94%)",
        }}
      />
      <motion.span
        style={{
          position: "absolute",
          inset: "-35px -75px",
          x: sheen,
          background:
            "linear-gradient(117deg,transparent 20%,#ffffffe6 42%,#ffe1bd88 50%,transparent 68%)",
          mixBlendMode: "overlay",
        }}
      />
      <span
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-linear-gradient(3deg,#ffffff08,transparent 1px,transparent 2px),linear-gradient(172deg,transparent 30%,#0b0b0f13 53%,#0b0b0f8f 78%,#07070aee)",
        }}
      />
      <span
        style={{
          position: "absolute",
          top: 11,
          left: 13,
          display: "flex",
          alignItems: "center",
          gap: 5,
          fontSize: 12,
          letterSpacing: "-.025em",
          fontWeight: 540,
          textShadow: "0 1px 1px #26262a55",
        }}
      >
        <Aperture size={15} /> Platinum
      </span>
      <Nfc
        size={16}
        style={{ position: "absolute", top: 11, right: 12, opacity: 0.7 }}
      />
    </motion.span>
  );
}
export default function StackTransition({
  demo = false,
  active = true,
  accent = info.accent,
  speed = 1,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const phase = useMotionValue(0.95);
  const [open, toggle] = useState(true);
  const grip = useRef<{
    id: number;
    initial: number;
    x: number;
    y: number;
    scale: number;
    moved: boolean;
  } | null>(null);
  useEffect(() => {
    if (!active || !demo || reduced) return;
    const player = animate(phase, [phase.get(), 0, 0, 1, 1, 0.95], {
      ease,
      times: [0, 0.22, 0.34, 0.66, 0.93, 1],
      duration: 4.05 / speed,
      repeat: Infinity,
      onUpdate: (v) => toggle(v > 0.5),
    });
    return () => player.stop();
  }, [active, demo, phase, reduced, speed, ease]);
  function set(next: boolean) {
    toggle(next);
    if (reduced) phase.jump(Number(next));
    else
      animate(phase, Number(next), {
        duration: (0.24 + 0.61 * Math.abs(Number(next) - phase.get())) / speed,
        ease,
      });
  }
  function finish(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    const p = grip.current;
    if (!p || e.pointerId !== p.id) return;
    grip.current = null;
    set(cancel ? open : p.moved ? phase.get() > 0.5 : !open);
  }
  return (
    <button
      aria-label="Fan out cards"
      type="button"
      aria-pressed={open}
      onClick={(e) => {
        if (!e.detail) set(!open);
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        phase.stop();
        grip.current = {
          id: e.pointerId,
          initial: phase.get(),
          x: e.clientX,
          y: e.clientY,
          scale: 272 / e.currentTarget.getBoundingClientRect().width,
          moved: false,
        };
      }}
      onPointerMove={(e) => {
        const p = grip.current;
        if (!p || e.pointerId !== p.id) return;
        const distance = (p.y - e.clientY + (e.clientX - p.x) * 0.45) * p.scale;
        if (!p.moved && Math.abs(distance) < 3) return;
        p.moved = true;
        phase.set(clamp(p.initial + distance / 97));
      }}
      onPointerUp={(e) => finish(e)}
      onPointerCancel={(e) => finish(e, true)}
      onLostPointerCapture={(e) => finish(e, true)}
      style={{
        width: 272,
        height: 198,
        position: "relative",
        perspective: 690,
        background:
          "radial-gradient(ellipse at 45% -18%,#434145,#121215 55%,#060607 82%)",
        borderRadius: 25,
        overflow: "hidden",
        touchAction: "none",
        cursor: "grab",
        boxShadow: "0 15px 26px -15px #0006",
      }}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Pass phase={phase} i={i} key={i} accent={accent} />
      ))}
      <span
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(transparent 58%,#09090b44 72%,#060607fa 98%)",
          pointerEvents: "none",
        }}
      />
    </button>
  );
}
