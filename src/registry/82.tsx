"use client";
import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CalendarDays } from "lucide-react";
export const info = {
  hint: "Scrub through June",
  description: "A sliding highlight tracks the chosen date across a week.",
  accent: "#ff6741",
  category: "Inputs",
  ease: [0.2, 0.9, 0.34, 1.02] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};
export default function DateScrubber({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const [day, pick] = useState(3);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      pick((v) => (v + 1) % 7);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 780 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const [focused, focus] = useState(false);
  const [held, hold] = useState(false);
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 276,
        padding: "17px 14px",
        color: "#262529",
      }}
    >
      {" "}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 4px",
          fontWeight: 610,
          fontSize: 15,
          letterSpacing: "-.5px",
        }}
      >
        {" "}
        June 2026 <CalendarDays size={16} color={accent} />{" "}
      </div>{" "}
      <div
        style={{
          display: "flex",
          position: "relative",
          height: 57,
          marginTop: 15,
          userSelect: "none",
          borderRadius: 16,
          outline: focused ? "2px solid " + accent : undefined,
          outlineOffset: 3,
        }}
      >
        {" "}
        <motion.div
          style={{
            position: "absolute",
            left: 0,
            height: 57,
            width: "14.285714%",
            borderRadius: 15,
            background: accent,
          }}
          initial={false}
          animate={{
            x: day * 100 + "%",
            scaleY: held ? 1.08 : 1,
            scaleX: held ? 0.96 : 1,
          }}
          transition={{ duration: duration * (held ? 0.22 : 0.75), ease }}
        />{" "}
        {weekdays.map((label, i) => (
          <motion.div
            key={label}
            initial={false}
            animate={{ color: day === i ? "#ffffff" : "#36363a" }}
            transition={{ duration: duration * (held ? 0.18 : 0.4) }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              flexDirection: "column",
              flex: 1,
              position: "relative",
              fontWeight: 550,
            }}
          >
            {" "}
            <span style={{ fontSize: 10, opacity: 0.8 }}>{label}</span>{" "}
            <span style={{ fontSize: 15, fontVariantNumeric: "tabular-nums" }}>
              {" "}
              {8 + i}{" "}
            </span>{" "}
          </motion.div>
        ))}{" "}
        <input
          aria-label="Date"
          aria-valuetext={weekdays[day] + ", June " + (8 + day)}
          type="range"
          onFocus={(e) => focus(e.currentTarget.matches(":focus-visible"))}
          onBlur={() => focus(false)}
          onPointerDown={() => hold(true)}
          onPointerUp={() => hold(false)}
          onPointerCancel={() => hold(false)}
          onLostPointerCapture={() => hold(false)}
          min={0}
          max={6}
          value={day}
          onChange={(e) => pick(Number(e.target.value))}
          style={{
            opacity: 0,
            width: "100%",
            height: "100%",
            cursor: held ? "grabbing" : "grab",
            margin: 0,
            position: "absolute",
            inset: 0,
          }}
        />{" "}
      </div>{" "}
      <motion.div
        key={day}
        initial={{ opacity: 0.2, y: 4, filter: "blur(2px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: duration * (held ? 0.3 : 0.66), ease }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 12,
          fontWeight: 520,
          margin: "16px 5px 2px",
        }}
      >
        {" "}
        <div
          style={{ width: 6, height: 6, borderRadius: 4, background: accent }}
        />{" "}
        {
          [
            "Run club",
            "Gallery visit",
            "Design crit",
            "Team lunch",
            "Book club",
            "Market",
            "Cycling",
          ][day]
        }{" "}
        <span style={{ marginLeft: "auto", fontSize: 11, color: "#89888d" }}>
          {" "}
          {
            [
              "6:30 am",
              "2:15 pm",
              "9:00 am",
              "12:30 pm",
              "5:00 pm",
              "9:00 am",
              "7:15 am",
            ][day]
          }{" "}
        </span>{" "}
      </motion.div>{" "}
    </div>
  );
}
