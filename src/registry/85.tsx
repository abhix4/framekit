"use client";
import { useState, useEffect, type PointerEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from "motion/react";
export const info = {
  hint: "Drag to choose a hue",
  description:
    "Sample a hue on the wheel and see its exact color in the center.",
  accent: "#645aff",
  category: "Inputs",
  ease: [0.2, 0.8, 0.2, 1] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};
export default function ColorWheel({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const [custom, choose] = useState<number | null>(null);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      choose((v) => ((v ?? 244) + 72) % 360);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1100 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const red = parseInt(accent.slice(1, 3), 16);
  const green = parseInt(accent.slice(3, 5), 16);
  const blue = parseInt(accent.slice(5), 16);
  const max = Math.max(red, green, blue);
  const range = max - Math.min(red, green, blue);
  const hue =
    custom ??
    (!range
      ? 0
      : Math.round(
          ((max === red
            ? (green - blue) / range
            : max === green
              ? 2 + (blue - red) / range
              : 4 + (red - green) / range) *
            60 +
            360) %
            360,
        ));
  const angle = useMotionValue(hue);
  const [grabbing, grab] = useState(false);
  const displayed = useTransform(
    angle,
    (n) => (((Math.round(n) % 360) + 360) % 360) + "°",
  );
  const fill = useTransform(angle, (n) => "hsl(" + n + " 100% 62%)");
  useEffect(() => {
    const nearest = hue + 360 * Math.round((angle.get() - hue) / 360);
    if (!duration || grabbing) {
      angle.jump(nearest);
      return;
    }
    const animation = animate(angle, nearest, {
      duration: duration * (demo ? 1.35 : 0.32),
      ease,
    });
    return () => animation.stop();
  }, [angle, hue, grabbing, duration, ease, demo]);
  function sample(e: PointerEvent<HTMLDivElement>) {
    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();
    const x = e.clientX - left - width / 2,
      y = e.clientY - top - height / 2;
    if (Math.hypot(x, y) < width * 0.2) return;
    choose(Math.round((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360);
  }
  return (
    <div
      tabIndex={0}
      role="slider"
      aria-label="Hue"
      aria-valuetext={hue + " degrees"}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={hue}
      onPointerUp={() => grab(false)}
      onPointerCancel={() => grab(false)}
      onLostPointerCapture={() => grab(false)}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        grab(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        sample(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) sample(e);
      }}
      onKeyDown={(e) => {
        const keys: Record<string, number> = {
          Home: 0,
          End: 359,
          ArrowRight: hue + 1,
          ArrowLeft: hue - 1,
          ArrowUp: hue + 1,
          ArrowDown: hue - 1,
        };
        if (e.key in keys) {
          e.preventDefault();
          choose((keys[e.key] + 360) % 360);
        }
      }}
      style={{
        width: 183,
        height: 183,
        borderRadius: "50%",
        background:
          "conic-gradient(#ff3d3d,#ffff3d,#3dff3d,#3dffff,#3d3dff,#ff3dff,#ff3d3d)",
        boxShadow: "0 14px 24px -9px #2222,inset 0 1px 2px #fff3",
        position: "relative",
        touchAction: "none",
        cursor: "crosshair",
        display: "grid",
        placeItems: "center",
      }}
    >
      {" "}
      <div
        style={{
          display: "grid",
          placeItems: "center",
          width: 123,
          height: 123,
          borderRadius: "50%",
          background: "white",
          boxShadow: "0 0 7px #0002",
        }}
      >
        {" "}
        <div
          style={{
            textAlign: "center",
            fontSize: 14,
            fontWeight: 600,
            color: "#23252a",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {" "}
          <motion.div
            animate={{ scale: grabbing ? 1.13 : 1 }}
            transition={{ duration: duration * 0.58, ease }}
            style={{
              width: 51,
              height: 51,
              borderRadius: 17,
              margin: "0 auto 7px",
              background: custom === null ? accent : fill,
            }}
          />{" "}
          <motion.span>{displayed}</motion.span>{" "}
        </div>{" "}
      </div>{" "}
      <motion.div style={{ position: "absolute", inset: 0, rotate: angle }}>
        {" "}
        <div
          style={{
            width: 27,
            height: 27,
            transition: "transform " + duration * 0.48 + "s",
            transform: grabbing ? "scale(1.18)" : "scale(1)",
            borderRadius: "50%",
            border: "4px solid white",
            boxShadow: "0 1px 5px #0004",
            position: "absolute",
            left: 78,
            top: 1.5,
          }}
        />{" "}
      </motion.div>{" "}
    </div>
  );
}
