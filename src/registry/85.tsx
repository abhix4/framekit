"use client";
import { useState, useEffect, type PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";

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
  const fill = custom === null ? accent : "hsl(" + hue + " 100% 62%)";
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
      onPointerDown={(e) => {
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
        <div
          style={{
            textAlign: "center",
            fontSize: 14,
            fontWeight: 600,
            color: "#23252a",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <div
            style={{
              width: 51,
              height: 51,
              borderRadius: 17,
              margin: "0 auto 7px",
              background: fill,
            }}
          />
          {hue}°
        </div>
      </div>
      <motion.div
        initial={false}
        animate={{ rotate: hue }}
        transition={{ duration: demo ? duration : 0, ease }}
        style={{ position: "absolute", inset: 0 }}
      >
        <div
          style={{
            width: 27,
            height: 27,
            borderRadius: "50%",
            border: "4px solid white",
            boxShadow: "0 1px 5px #0004",
            position: "absolute",
            left: 78,
            top: 1.5,
          }}
        />
      </motion.div>
    </div>
  );
}
