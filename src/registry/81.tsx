"use client";
import { useRef, useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";

export const info = {
  hint: "Drag up or down",
  description:
    "A perspective wheel snaps the nearest duration into the center slot.",
  accent: "#704af5",
  category: "Inputs",
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

const bound = (n: number) => Math.min(11, Math.max(0, n));
export default function WheelPicker({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [index, setIndex] = useState(4);
  const [offset, move] = useState(0);
  const wheel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; scale: number } | null>(null);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setIndex((i) => (i === 4 ? 7 : i === 7 ? 2 : 4));
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  useEffect(() => {
    const host = wheel.current;
    if (!host || !active) return;
    let total = 0;
    function scroll(e: WheelEvent) {
      if ((index === 0 && e.deltaY < 0) || (index === 11 && e.deltaY > 0))
        return;
      total += e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      if (Math.abs(total) > 24) {
        setIndex((i) => bound(i + Math.sign(total)));
        total = 0;
      }
      e.preventDefault();
    }
    host.addEventListener("wheel", scroll, { passive: false });
    return () => host.removeEventListener("wheel", scroll);
  }, [active, index]);
  return (
    <div
      ref={wheel}
      role="slider"
      tabIndex={0}
      aria-label="Duration"
      aria-valuemin={5}
      aria-valuemax={60}
      aria-valuenow={5 * (index + 1)}
      aria-valuetext={5 * (index + 1) + " minutes"}
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 180,
        height: 188,
        overflow: "hidden",
        position: "relative",
        cursor: "ns-resize",
        touchAction: "none",
        userSelect: "none",
        perspective: 380,
      }}
      onKeyDown={(e) => {
        const keys: Record<string, number> = {
          ArrowLeft: index - 1,
          ArrowUp: index - 1,
          ArrowDown: index + 1,
          ArrowRight: index + 1,
          Home: 0,
          End: 11,
        };
        if (e.key in keys) {
          e.preventDefault();
          setIndex(bound(keys[e.key]));
        }
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {
          y: e.clientY,
          scale: 188 / e.currentTarget.getBoundingClientRect().height,
        };
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const distance = (e.clientY - drag.current.y) * drag.current.scale;
        move(
          Math.min(index * 35 + 12, Math.max((index - 11) * 35 - 12, distance)),
        );
      }}
      onPointerUp={(e) => {
        if (!drag.current) return;
        const delta =
          Math.abs(offset) > 4
            ? -offset
            : (e.clientY - e.currentTarget.getBoundingClientRect().top) *
                drag.current.scale -
              94;
        setIndex(bound(index + Math.round(delta / 35)));
      }}
      onLostPointerCapture={() => {
        drag.current = null;
        move(0);
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 11,
          right: 11,
          top: 75,
          height: 36,
          borderRadius: 12,
          background: "color-mix(in srgb," + accent + " 10%,white)",
        }}
      />
      {Array.from({ length: 12 }, (_, i) => {
        const distance = i - index + offset / 35;
        return (
          <motion.div
            key={i}
            initial={false}
            animate={{
              rotateX: -distance * 18,
              y: distance * 35,
              opacity: Math.max(0, 1 - Math.abs(distance) * 0.39),
              scale: 1 - Math.min(0.24, Math.abs(distance) * 0.085),
            }}
            transition={{ duration: offset ? 0 : duration, ease }}
            style={{
              width: "100%",
              height: 36,
              position: "absolute",
              top: 75,
              display: "grid",
              placeItems: "center",
              fontSize: 18,
              fontWeight: 600,
              fontVariantNumeric: "tabular-nums",
              color: Math.abs(distance) < 0.5 ? accent : "#3c3c44",
            }}
          >
            {(i + 1) * 5} min
          </motion.div>
        );
      })}
    </div>
  );
}
