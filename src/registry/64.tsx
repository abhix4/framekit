"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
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
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <b
            style={{
              fontSize: 26,
              letterSpacing: "-1px",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {steps[day].toLocaleString("en-US")}
          </b>{" "}
          <span style={{ fontSize: 12, opacity: 0.8 }}>steps</span>
        </div>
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
          {week ? "Last week" : "This week"} <Repeat2 size={12} />
        </button>
      </div>
      <div style={{ display: "flex", gap: 4, height: 112, marginTop: 10 }}>
        {steps.map((n, i) => (
          <button
            key={i}
            onClick={() => setDay(i)}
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
            <motion.span
              initial={false}
              animate={{ height: n * 0.009, opacity: i === day ? 1 : 0.38 }}
              transition={{ duration, delay: duration * 0.09 * i, ease }}
              style={{
                width: 20,
                background: "linear-gradient(#fff,#ffffff96)",
                borderRadius: "6px 6px 3px 3px",
              }}
            />
            <span style={{ opacity: i === day ? 1 : 0.62 }}>
              {"MTWTFSS"[i]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
