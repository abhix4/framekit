"use client";
import { useRef, useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { GripVertical } from "lucide-react";
export const info = {
  hint: "Drag either handle",
  description:
    "Two constrained handles filter a price distribution without crossing.",
  accent: "#6b50f2",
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
export default function RangeSelector({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const [range, update] = useState([120, 370]);
  const host = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const baseline = useRef(range);
  const [tracking, setTracking] = useState<number | null>(null);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      update((v) => (v[0] === 120 ? [210, 410] : [120, 370]));
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const adjust = (i: number, value: number) => {
    const n = Math.round(value / 10) * 10;
    update(([low, high]) =>
      i === 0
        ? [Math.max(0, Math.min(n, high - 10)), high]
        : [low, Math.min(500, Math.max(low + 10, n))],
    );
  };
  const position = (x: number) => {
    const rect = host.current!.getBoundingClientRect();
    return ((x - rect.left) * 500) / rect.width;
  };
  const move = { duration: demo ? duration : 0, ease };
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 264,
        padding: "19px 23px 23px",
        color: "#1b1c24",
        fontSize: 12,
        userSelect: "none",
      }}
    >
      {" "}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontWeight: 530,
        }}
      >
        {" "}
        Nightly rate{" "}
        <b
          style={{
            fontSize: 16,
            letterSpacing: "-.5px",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {" "}
          {"$" + range[0] + " – $" + range[1]}{" "}
        </b>{" "}
      </div>{" "}
      <div
        ref={host}
        style={{
          position: "relative",
          height: 72,
          marginTop: 16,
          marginBottom: 13,
          touchAction: "none",
          cursor: "ew-resize",
        }}
        onPointerCancel={() => {
          update(baseline.current);
          drag.current = null;
          setTracking(null);
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          baseline.current = range;
          e.currentTarget.setPointerCapture(e.pointerId);
          const n = position(e.clientX);
          drag.current = n < (range[0] + range[1]) / 2 ? 0 : 1;
          setTracking(drag.current);
          adjust(drag.current, n);
        }}
        onPointerMove={(e) => {
          if (drag.current !== null) adjust(drag.current, position(e.clientX));
        }}
        onLostPointerCapture={() => {
          drag.current = null;
          setTracking(null);
        }}
      >
        {" "}
        <div
          style={{
            display: "flex",
            gap: 2,
            alignItems: "end",
            height: 57,
            marginBottom: 5,
          }}
        >
          {" "}
          {Array.from({ length: 40 }, (_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                background:
                  i * 12.5 >= range[0] && i * 12.5 <= range[1]
                    ? "color-mix(in srgb," + accent + " 54%, white)"
                    : "#e8e9ec",
                transition: "background-color " + duration * 0.45 + "s",
                borderRadius: "4px 4px 1px 1px",
                height:
                  5 +
                  Math.sin(i * 0.22) ** 2 * 16 +
                  Math.pow(Math.sin(i * 1.3), 2) * 16 +
                  Math.sin(i * 0.085) * 24,
              }}
            />
          ))}{" "}
        </div>{" "}
        <motion.div
          initial={false}
          animate={{
            left: range[0] / 5 + "%",
            right: 100 - range[1] / 5 + "%",
          }}
          transition={move}
          style={{
            position: "absolute",
            bottom: 6,
            height: 4,
            borderRadius: 6,
            background: accent,
          }}
        />{" "}
        <div style={{ height: 4, borderRadius: 6, background: "#e8e9ec" }} />{" "}
        {range.map((n, i) => (
          <motion.div
            key={i}
            tabIndex={0}
            role="slider"
            aria-label={i === 0 ? "Minimum price" : "Maximum price"}
            aria-valuemin={i === 0 ? 0 : range[0] + 10}
            aria-valuemax={i === 0 ? range[1] - 10 : 500}
            aria-valuenow={n}
            onKeyDown={(e) => {
              const keys: Record<string, number> = {
                ArrowLeft: n - 10,
                ArrowRight: n + 10,
                ArrowUp: n + 10,
                ArrowDown: n - 10,
                Home: 0,
                End: 500,
              };
              if (e.key in keys) {
                e.preventDefault();
                adjust(i, keys[e.key]);
              }
            }}
            initial={false}
            animate={{ left: n / 5 + "%", scale: tracking === i ? 1.13 : 1 }}
            transition={{ ...move, scale: { duration: duration * 0.43, ease } }}
            style={{
              position: "absolute",
              bottom: -4,
              zIndex: tracking === i ? 2 : 1,
              width: 24,
              height: 24,
              background: "white",
              borderRadius: "50%",
              marginLeft: -12,
              boxShadow: "0 2px 6px #0002",
              border: "2px solid " + accent,
              cursor: "grab",
              display: "grid",
              placeItems: "center",
            }}
          >
            {" "}
            <GripVertical size={13} color={accent} />
            {tracking === i && (
              <motion.div
                initial={{ scale: 0.7, y: 4, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ duration: duration * 0.36, ease }}
                style={{
                  position: "absolute",
                  bottom: 29,
                  pointerEvents: "none",
                  borderRadius: 9,
                  color: "white",
                  fontSize: 10,
                  fontWeight: 600,
                  padding: "5px 7px",
                  background: accent,
                  boxShadow: "0 2px 5px #0001",
                }}
              >
                {"$" + n}
              </motion.div>
            )}{" "}
          </motion.div>
        ))}{" "}
      </div>{" "}
    </div>
  );
}
