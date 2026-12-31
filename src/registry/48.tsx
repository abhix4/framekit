"use client";
import { useState, useEffect, useRef, type PointerEvent } from "react";
import {
  motion,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { Asterisk, Waves } from "lucide-react";

export const info = {
  hint: "Move over the card or tap",
  description:
    "A foil membership pass catches a shifting spectrum of light as it tilts.",
  accent: "#b49bff",
  category: "Cards",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};
export default function HolographicCard({
  demo = false,
  accent = "#b49bff",
  speed = 1,
  active = true,
}: Props = {}) {
  const reduced = useReducedMotion();
  const [step, turn] = useState(0);
  const hovering = useRef(false);
  const oneShot = useRef(false);
  const phase = useRef(0);
  const spring = { stiffness: 470 * speed ** 2, damping: 35 * speed, mass: 1 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const point = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    hovering.current = true;
    x.set((2 * (e.clientX - r.left)) / r.width - 1);
    y.set((2 * (e.clientY - r.top)) / r.height - 1);
  };
  const clear = () => {
    hovering.current = false;
    x.set(0);
    y.set(0);
  };
  useEffect(() => {
    if (!active) return;
    if (reduced) {
      x.jump([0, 0.9, -0.9][step % 3]);
      y.jump([0, -0.6, 0.6][step % 3]);
      return;
    }
    if (demo) oneShot.current = false;
    if (!demo && !oneShot.current) return;
    let id = 0,
      prev = performance.now();
    if (!demo) phase.current = 0;
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(48, now - prev));
      prev = now;
      if (!hovering.current) {
        const t = (phase.current += (dt * speed) / (demo ? 680 : 250));
        if (!demo && t >= Math.PI * 2) {
          oneShot.current = false;
          x.set(0);
          y.set(0);
          return;
        }
        x.set(0.94 * Math.sin(t));
        y.set(0.76 * Math.sin(t * 2 + 0.16));
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [x, y, active, demo, reduced, speed, step]);

  const tiltX = useTransform(y, (p) => -p * 21);
  const tiltY = useTransform(x, (p) => p * 24);
  const tiltZ = useTransform(x, (p) => -6 + p * 4);
  const fx = useTransform(x, (p) => p * 78);
  const fy = useTransform(y, (p) => p * 68);
  const orbit = useTransform(x, (p) => p * 24);
  const spotX = useTransform(x, (p) => p * 89);
  const spotY = useTransform(y, (p) => p * 53);
  const shadowX = useTransform(x, (p) => p * -17);
  const shadowY = useTransform(y, (p) => p * -13);

  return (
    <div
      onPointerMove={point}
      onPointerLeave={clear}
      onPointerCancel={clear}
      onPointerDown={point}
      onPointerUp={(e) => {
        if (e.pointerType === "touch") clear();
      }}
      style={{ perspective: 760, position: "relative", touchAction: "pan-y" }}
    >
      <motion.span
        aria-hidden
        style={{
          position: "absolute",
          inset: "15% 7% -2%",
          borderRadius: 17,
          background: "#3328543d",
          filter: "blur(13px)",
          x: shadowX,
          y: shadowY,
        }}
      />
      <motion.button
        type="button"
        aria-label="Tilt holographic membership pass"
        onClick={() => {
          hovering.current = false;
          oneShot.current = true;
          turn((k) => k + 1);
        }}
        whileTap={reduced ? undefined : { scale: 0.975 }}
        style={{
          rotateX: tiltX,
          rotateY: tiltY,
          rotateZ: tiltZ,
          position: "relative",
          display: "block",
          overflow: "hidden",
          cursor: "pointer",
          width: 208,
          height: 134,
          borderRadius: 15,
          padding: 16,
          border: 0,
          background:
            "linear-gradient(120deg,#a9dafa,#f7ffe8 35%," +
            accent +
            " 68%,#c6ffec)",
          boxShadow:
            "0 6px 12px -7px #3d336451,0 1px 4px #33234426,inset 0 1px 2px white",
          color: "#242332",
        }}
      >
        <motion.span
          aria-hidden
          style={{
            position: "absolute",
            inset: "-70%",
            x: fx,
            y: fy,
            rotate: orbit,
            background:
              "repeating-linear-gradient(132deg,transparent 0%,#87e1ff 12%,#eb95ec 21%,#fffae6 28%,#9ce6ed 37%,transparent 50%)",
            mixBlendMode: "color-dodge",
            opacity: 0.72,
          }}
        />
        <motion.span
          aria-hidden
          style={{
            position: "absolute",
            inset: -12,
            x: spotX,
            y: spotY,
            background: "radial-gradient(ellipse,#fff 0%,#fffd 5%,#fff0 63%)",
          }}
        />
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background:
              "repeating-linear-gradient(124deg,transparent 0 1px,#363e7917 1px 1.7px,transparent 1.7px 3px)",
            maskImage: "linear-gradient(120deg,black,transparent 60%,black)",
          }}
        />
        <span
          style={{
            position: "absolute",
            inset: 0,
            background:
              "repeating-radial-gradient(circle at 75% 34%,transparent 0 2px,#41368028 2px 2.5px)",
            maskImage: "linear-gradient(to right,transparent 24%,black)",
          }}
        />
        <Waves
          size={26}
          strokeWidth={2.7}
          style={{ position: "absolute", top: 15, left: 16 }}
        />
        <Asterisk
          size={87}
          strokeWidth={3.5}
          style={{ position: "absolute", right: 0, top: 0, opacity: 0.9 }}
        />
        <span
          style={{
            position: "absolute",
            left: 16,
            bottom: 15,
            display: "grid",
            gap: 3,
            textAlign: "left",
            fontSize: 18,
            fontWeight: 680,
            letterSpacing: -1,
          }}
        >
          Spectrum
          <span
            style={{
              fontSize: 9,
              fontWeight: 600,
              fontFamily: "monospace",
              letterSpacing: 1.2,
            }}
          >
            MEMBER · 0094
          </span>
        </span>
      </motion.button>
    </div>
  );
}
