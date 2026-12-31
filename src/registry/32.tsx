"use client";
import { gestureAt, useGesturePlayback } from "../trajectory";
import { useState, useRef } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  useMotionValueEvent,
} from "motion/react";
import { Volume2, VolumeX } from "lucide-react";

export const info = {
  hint: "Drag beyond either end",
  description:
    "An audio level control stretches beyond its limits without exceeding the underlying volume range.",
  accent: "#2164ff",
  category: "Controls",
  spring: [440, 21, 1],
};
export default function ElasticSlider({
  demo = false,
  accent = "#2164ff",
  speed = 1,
  active = true,
  stiffness = 440,
  damping = 21,
  mass = 1,
}: {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
} = {}) {
  const reduced = useReducedMotion();
  const [level, set] = useState(62);
  const [drag, hold] = useState(false);
  const pointer = useRef<{ id: number; before: number } | null>(null);
  const x = useMotionValue(62);
  const clamp = (v: number) => Math.min(100, Math.max(0, v));
  const range = useTransform(x, (v) => clamp(v) * 1.76);
  const fill = useTransform(x, (v) => clamp(v) * 1.76 + 13.5);
  const originX = useTransform(x, [0, 100], [1, 0]);
  const scaleX = useTransform(x, (v) => 1 + Math.abs(v - clamp(v)) * 0.0037);
  const scaleY = useTransform(x, (v) => 1 - Math.abs(v - clamp(v)) * 0.006);
  const spring = {
    type: "spring",
    stiffness: stiffness * speed * speed,
    damping: damping * speed,
    mass,
  } as const;
  useMotionValueEvent(x, "change", (v) => set(Math.round(clamp(v))));
  function move(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const raw = (((e.clientX - r.left) / r.width) * 203 - 13.5) / 1.76;
    return clamp(raw) + 36 * Math.tanh((raw - clamp(raw)) / 62);
  }
  const release = (v: number) => {
    hold(false);
    pointer.current = null;
    const target = clamp(Math.round(v));
    set(target);
    if (reduced) x.jump(target);
    else animate(x, target, spring);
  };

  const path = [
    [0, 62],
    [360, 82],
    [800, 133],
    [1080, 134],
    [1380, 97],
    [1540, 100],
    [1760, 100],
    [2310, 24],
    [2740, -25],
    [2920, -32],
    [3160, 2],
    [3410, 0],
    [3570, 0],
    [3950, 60],
    [4160, 62],
  ];
  const rewind = useGesturePlayback(
    active && demo && !reduced,
    speed,
    4600,
    (ms) => {
      if (pointer.current) return;
      if (x.isAnimating()) x.stop();
      x.set(gestureAt(path, ms));
      const down =
        ms < 1080 || (ms >= 1700 && ms < 2920) || (ms >= 3530 && ms < 4130);
      if (down !== drag) hold(down);
    },
  );

  return (
    <div
      style={{
        width: 245,
        background: "#fff",
        padding: "20px 21px 14px",
        borderRadius: 24,
        boxShadow:
          "0 15px 26px -12px #14162226,0 4px 10px -6px #14162221,0 0 0 1px #10101909",
        color: "#17181a",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 7,
          fontSize: 13,
          fontWeight: 590,
          fontVariantNumeric: "tabular-nums",
          marginBottom: 7,
        }}
      >
        {level ? <Volume2 size={17} /> : <VolumeX size={17} />}Volume
        <span style={{ marginLeft: "auto" }}>{level}%</span>
      </div>
      <div
        role="slider"
        aria-label="Volume"
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={level}
        tabIndex={0}
        style={{
          display: "grid",
          alignItems: "center",
          height: 44,
          cursor: "ew-resize",
          touchAction: "pan-y",
        }}
        onKeyDown={(e) => {
          const keys: Record<string, number> = {
            ArrowLeft: level - 1,
            ArrowRight: level + 1,
            ArrowUp: level + 1,
            ArrowDown: level - 1,
            Home: 0,
            End: 100,
            PageUp: level + 10,
            PageDown: level - 10,
          };
          if (e.key in keys) {
            e.preventDefault();
            rewind();
            hold(false);
            x.jump(clamp(keys[e.key]));
          }
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          pointer.current = { id: e.pointerId, before: level };
          hold(true);
          rewind();
          x.stop();
          x.set(move(e));
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (pointer.current?.id === e.pointerId) x.set(move(e));
        }}
        onPointerUp={(e) => {
          if (pointer.current?.id === e.pointerId) release(move(e));
        }}
        onPointerCancel={(e) => {
          if (pointer.current?.id === e.pointerId)
            release(pointer.current.before);
        }}
        onLostPointerCapture={(e) => {
          if (pointer.current?.id === e.pointerId)
            release(pointer.current.before);
        }}
      >
        <motion.div
          animate={{ scaleY: drag && !reduced ? 1.09 : 1 }}
          transition={spring}
        >
          <motion.div
            style={{
              scaleX: reduced ? 1 : scaleX,
              scaleY: reduced ? 1 : scaleY,
              originX,
              width: 203,
              height: 27,
              borderRadius: 20,
              background: "#eeeef1",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <motion.span
              style={{
                position: "absolute",
                left: -203,
                x: fill,
                background: accent,
                height: "100%",
                width: 203,
              }}
            />
            <motion.span
              style={{
                position: "absolute",
                left: 0,
                x: range,
                display: "grid",
                placeItems: "center",
                background: accent,
                width: 27,
                height: 27,
                borderRadius: 20,
              }}
            >
              <motion.span
                initial={false}
                animate={{ scale: drag && !reduced ? 1.1 : 1 }}
                transition={spring}
                style={{
                  width: 19,
                  height: 19,
                  borderRadius: 20,
                  background: "#fff",
                  boxShadow: "0 1px 4px #14142a30",
                }}
              />
            </motion.span>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
