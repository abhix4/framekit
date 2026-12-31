"use client";
import { useRef, useState, useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { LockKeyhole } from "lucide-react";

export const info = {
  hint: "Enter six digits",
  description:
    "Paste or type a code. Six individual slots merge into a single completion mark.",
  accent: "#2876f6",
  category: "Inputs",
  ease: [0.24, 1.24, 0.3, 1] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

export default function OTPInput({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 1 / speed : 0;
  const [code, update] = useState("");
  const [focus, setFocus] = useState(false);
  const [cursor, caret] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const complete = code.length === 6;
  const time = useMotionValue(0);
  // Times are approximate source frames since the SMS autofill event.
  const slotOpacity = useTransform(time, [0, 12], [1, 0]);
  const outline = useTransform(time, [0, 9, 14], [0, 0, 1]);
  const digits = useTransform(time, [0, 59, 65], [1, 1, 0]);
  const spacing = useTransform(time, [0, 42, 58, 68], [1, 1, 0.94, 0.17]);
  const width = useTransform(
    time,
    [0, 53, 61, 70, 76, 91, 101],
    [238, 238, 241, 46, 20, 50, 46],
  );
  const height = useTransform(
    time,
    [0, 54, 61, 70, 76, 91, 101],
    [47, 47, 49, 46, 20, 50, 46],
  );
  const radius = useTransform(time, [0, 59, 69], [11, 11, 30]);
  const solid = useTransform(time, [0, 58, 63], [0, 0, 1]);
  const tick = useTransform(time, [0, 79, 98], [0, 0, 1]);
  const resting = useTransform(time, [0, 49, 63], [1, 1, 0]);
  const label = useTransform(time, [0, 77, 99], [0, 0, 1]);
  const shift = useTransform(time, [0, 72, 90, 102], [10, 10, -1, 0]);
  const y = useTransform(time, [0, 59, 74], [0, 0, -23]);

  useEffect(() => {
    if (!active) return;
    if (reduced) {
      time.jump(complete ? 106 : 0);
      return;
    }
    if (!complete && time.get() === 0) return;
    const animation = animate(time, complete ? 106 : 0, {
      ease: complete ? "linear" : [0.5, 0, 0.24, 1],
      duration: duration * (complete ? (106 - time.get()) / 60 : 0.22),
    });
    return () => animation.stop();
  }, [active, complete, duration, time, reduced]);

  useEffect(() => {
    if (!demo || !duration) return;
    let n = 0,
      handle = 0;
    const advance = () => {
      n = (n + 1) % 7;
      update("962401".slice(0, n));
      caret(n);
      handle = window.setTimeout(
        advance,
        (n === 6 ? 2650 : n === 0 ? 520 : 160) * duration,
      );
    };
    handle = window.setTimeout(advance, 90 * duration);
    return () => clearTimeout(handle);
  }, [duration, demo]);

  function clear() {
    update("");
    caret(0);
    field.current?.focus();
  }
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #ebedf2",
        borderRadius: 25,
        boxShadow: "0 2px 4px #101c4508,0 15px 28px -12px #10183820",
        width: 274,
        padding: "19px 17px 16px",
        color: "#191c24",
        position: "relative",
      }}
    >
      <motion.div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontWeight: 610,
          fontSize: 14,
          letterSpacing: "-.35px",
          marginBottom: 17,
          opacity: resting,
        }}
      >
        Verification code
        <LockKeyhole size={16} strokeWidth={2.2} color={accent} />
      </motion.div>
      <div
        style={{
          position: "relative",
          height: 47,
          display: "grid",
          placeItems: "center",
        }}
      >
        <motion.div
          aria-hidden="true"
          style={{
            position: "absolute",
            width,
            height,
            borderRadius: radius,
            border: "1.5px solid " + accent,
            overflow: "hidden",
            opacity: outline,
            y,
            display: "grid",
            placeItems: "center",
          }}
        >
          <motion.div
            style={{
              position: "absolute",
              inset: 0,
              background: accent,
              opacity: solid,
            }}
          />
          <svg
            width="30"
            height="30"
            viewBox="0 0 30 30"
            style={{ position: "relative", flexShrink: 0 }}
          >
            <motion.path
              d="M6 15l6 6L24 9"
              stroke="#fff"
              strokeWidth={3.4}
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="none"
              style={{ pathLength: tick, opacity: tick }}
            />
          </svg>
        </motion.div>
        <motion.div
          aria-hidden="true"
          style={{
            width: "100%",
            display: "flex",
            gap: 5,
            opacity: digits,
            scaleX: spacing,
          }}
        >
          {Array.from({ length: 6 }, (_, i) => {
            const focused = focus && cursor === i && !complete;
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  display: "grid",
                  placeItems: "center",
                  flex: 1,
                  height: 47,
                  fontSize: 21,
                  fontVariantNumeric: "tabular-nums",
                  fontWeight: 570,
                }}
              >
                <motion.div
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 10,
                    border: "1.5px solid",
                    opacity: slotOpacity,
                  }}
                  initial={false}
                  animate={{
                    backgroundColor: focused ? "#fff" : "#f1f3f7",
                    borderColor: focused ? accent : "#f1f3f7",
                  }}
                  transition={{ duration: duration * 0.13 }}
                />
                {code[i] ? (
                  <motion.span
                    key={code[i]}
                    initial={{ scale: 0.58, y: 5, opacity: 0 }}
                    animate={{
                      scale: 1,
                      y: 0,
                      opacity: 1,
                      color: complete ? accent : "#20232c",
                    }}
                    transition={{ duration: 0.24 * duration, ease }}
                    style={{ position: "relative" }}
                  >
                    {code[i]}
                  </motion.span>
                ) : (
                  <motion.span
                    initial={false}
                    animate={{
                      height: focused ? 20 : 5,
                      width: focused ? 1.5 : 5,
                      backgroundColor: focused ? accent : "#c8cdd9",
                    }}
                    transition={{ duration: 0.16 * duration }}
                    style={{
                      position: "relative",
                      borderRadius: 8,
                      opacity: slotOpacity,
                    }}
                  />
                )}
              </div>
            );
          })}
        </motion.div>
        <motion.div
          role="status"
          style={{
            position: "absolute",
            top: 30,
            fontSize: 16,
            fontWeight: 620,
            letterSpacing: "-.4px",
            opacity: label,
            y: shift,
            pointerEvents: "none",
          }}
        >
          {complete ? "Code complete" : ""}
        </motion.div>
        <input
          type="text"
          autoComplete="one-time-code"
          inputMode="numeric"
          aria-label="Six digit code"
          value={code}
          ref={field}
          onChange={(e) => {
            const plain = e.target.value.replace(/\D/g, "").slice(0, 6);
            update(plain);
            caret(Math.min(plain.length, e.target.selectionStart ?? 6));
          }}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          onSelect={(e) => caret(e.currentTarget.selectionStart ?? code.length)}
          onClick={(e) => {
            if (complete) {
              e.currentTarget.select();
              return;
            }
            const box = e.currentTarget.getBoundingClientRect();
            const index = Math.max(
              0,
              Math.min(
                Math.floor(((e.clientX - box.left) * 6) / box.width),
                code.length,
              ),
            );
            e.currentTarget.setSelectionRange(
              index,
              Math.min(code.length, index + 1),
            );
            caret(index);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") clear();
          }}
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0,
            width: "100%",
            height: "100%",
            margin: 0,
            cursor: "text",
            fontSize: 16,
          }}
        />
      </div>
      <button
        type="button"
        onClick={clear}
        style={{
          display: "block",
          border: 0,
          padding: "5px 0",
          fontFamily: "inherit",
          fontSize: 12,
          fontWeight: 540,
          marginTop: 11,
          color: accent,
          background: "transparent",
          cursor: "pointer",
        }}
      >
        Clear code
      </button>
    </div>
  );
}
