"use client";
import { useState, useEffect, type CSSProperties } from "react";
import {
  motion,
  useReducedMotion,
  animate,
  useTransform,
  useMotionValue,
} from "motion/react";
import { Repeat2 } from "lucide-react";
export const info = {
  hint: "Tap a bar",
  description:
    "Select a day to compare step counts as the bars rise in sequence.",
  accent: "#4c44ef",
  category: "Data",
  ease: [0.2, 0.95, 0.36, 1] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};
const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function AnimatedBarChart({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const [day, setDay] = useState(3);
  const [week, setWeek] = useState(0);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setWeek((v) => 1 - v);
      setDay((v) => (v + 1) % 7);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const steps = [
    [3410, 6230, 4930, 8630, 7130, 3660, 5340],
    [7020, 4220, 7480, 2750, 4190, 9810, 7810],
  ][week];
  const total = useMotionValue(steps[day]);
  const counter = useTransform(total, (n) =>
    Math.round(n).toLocaleString("en-US"),
  );
  const selected = steps[day];
  useEffect(() => {
    const animation = animate(total, selected, {
      duration: duration * 0.72,
      ease,
    });
    return () => animation.stop();
  }, [selected, duration, total, ease]);
  return (
    <div
      style={{
        width: 252,
        borderRadius: 25,
        padding: 18,
        background:
          "linear-gradient(155deg," +
          accent +
          ",color-mix(in srgb," +
          accent +
          " 66%,#100247))",
        color: "white",
        boxShadow: "0 16px 30px -18px " + accent,
      }}
    >
      {" "}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {" "}
        <div>
          {" "}
          <motion.b
            style={{
              fontSize: 26,
              letterSpacing: "-1px",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {counter}
          </motion.b>{" "}
          <span style={{ fontSize: 12, opacity: 0.8 }}>steps</span>{" "}
        </div>{" "}
        <button
          style={{
            ...button,
            display: "flex",
            alignItems: "center",
            gap: 3,
            background: "#ffffff24",
            padding: "7px 9px",
            borderRadius: 20,
            color: "white",
            fontSize: 10,
          }}
          onClick={() => setWeek((v) => 1 - v)}
        >
          {" "}
          {week ? "Last week" : "This week"}{" "}
          <motion.span
            initial={false}
            animate={{ rotate: week * 180 }}
            transition={{ duration, ease }}
          >
            <Repeat2 size={12} />
          </motion.span>{" "}
        </button>{" "}
      </div>{" "}
      <div
        onPointerDown={(e) => {
          if (e.isPrimary && e.button === 0) {
            const rect = e.currentTarget.getBoundingClientRect();
            setDay(
              Math.max(
                0,
                Math.min(
                  6,
                  Math.floor((7 * (e.clientX - rect.left)) / rect.width),
                ),
              ),
            );
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const box = e.currentTarget.getBoundingClientRect();
          setDay(
            Math.max(
              0,
              Math.min(6, Math.floor((7 * (e.clientX - box.left)) / box.width)),
            ),
          );
        }}
        style={{
          display: "flex",
          gap: 4,
          height: 112,
          marginTop: 10,
          touchAction: "pan-y",
          background:
            "repeating-linear-gradient(transparent 0px,transparent 27px,#ffffff12 27px,#ffffff12 28px)",
        }}
      >
        {" "}
        {steps.map((n, i) => (
          <button
            key={i}
            onClick={() => setDay(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                const next = Math.min(
                  6,
                  Math.max(0, i + (e.key === "ArrowLeft" ? -1 : 1)),
                );
                setDay(next);
                e.currentTarget.parentElement
                  ?.querySelectorAll("button")
                  [next].focus();
              }
            }}
            aria-pressed={i === day}
            aria-label={
              [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ][i] +
              ", " +
              n +
              " steps"
            }
            style={{
              ...button,
              display: "flex",
              alignItems: "center",
              flex: 1,
              flexDirection: "column",
              gap: 7,
              justifyContent: "end",
              background: "none",
              color: "white",
              fontSize: 10,
              fontWeight: 580,
            }}
          >
            {" "}
            <motion.span
              initial={false}
              animate={{
                height: n * 0.009,
                opacity: i === day ? 1 : 0.36,
                scaleX: i === day ? 1.1 : 1,
              }}
              transition={{
                height: { duration, delay: duration * 0.09 * i, ease },
                opacity: { duration: duration * 0.3 },
                scaleX: { duration: duration * 0.44, ease },
              }}
              style={{
                width: 20,
                background: "linear-gradient(#fff,#ffffff87)",
                boxShadow: i === day ? "0 2px 14px #fff4" : "none",
                borderRadius: "6px 6px 3px 3px",
              }}
            />{" "}
            <span style={{ opacity: i === day ? 1 : 0.62 }}>
              {" "}
              {"MTWTFSS"[i]}{" "}
            </span>{" "}
          </button>
        ))}{" "}
      </div>{" "}
    </div>
  );
}
