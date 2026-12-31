"use client";
import { useRef, useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { LockKeyhole, CircleCheck } from "lucide-react";

export const info = {
  hint: "Enter six digits",
  description:
    "One numeric field distributes digits into six animated code slots.",
  accent: "#4364ff",
  category: "Inputs",
  ease: [0.25, 1.6, 0.3, 1] as [number, number, number, number],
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
export default function OTPInput({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [code, setCode] = useState("");
  const [focused, focus] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setCode((v) => (v.length === 6 ? "" : "962401".slice(0, v.length + 1)));
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 430 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 272,
        padding: "19px 15px",
        color: "#21232b",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontWeight: 590,
          fontSize: 14,
          marginBottom: 15,
        }}
      >
        {code.length === 6 ? "Code complete" : "Verification code"}
        {code.length === 6 ? (
          <motion.div
            initial={{ scale: 0.4 }}
            animate={{ scale: 1 }}
            transition={{ duration, ease }}
          >
            <CircleCheck size={19} color={accent} />
          </motion.div>
        ) : (
          <LockKeyhole size={17} color={accent} />
        )}
      </div>
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: 5,
        }}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <motion.div
            key={i}
            initial={false}
            animate={{
              borderColor:
                focused && Math.min(code.length, 5) === i ? accent : "#ededf1",
              y: code.length === 6 ? -2 : 0,
            }}
            transition={{
              duration: duration * 0.4,
              delay: code.length === 6 ? i * duration * 0.05 : 0,
            }}
            style={{
              display: "grid",
              placeItems: "center",
              flex: 1,
              height: 47,
              border: "1.5px solid",
              background: "#f6f6f8",
              borderRadius: 11,
              fontSize: 22,
              fontWeight: 600,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {code[i] ? (
              <motion.span
                key={code[i]}
                initial={{ scale: 0.65, y: 4 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ duration: duration * 0.72 }}
              >
                {code[i]}
              </motion.span>
            ) : (
              <div
                style={{
                  borderRadius: 5,
                  width: 5,
                  height: 5,
                  background: "#d3d4d9",
                }}
              />
            )}
          </motion.div>
        ))}
        <input
          aria-label="Six digit code"
          type="text"
          autoComplete="one-time-code"
          inputMode="numeric"
          value={code}
          ref={input}
          onChange={(e) =>
            setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
          }
          onFocus={() => focus(true)}
          onBlur={() => focus(false)}
          onClick={(e) =>
            e.currentTarget.setSelectionRange(code.length, code.length)
          }
          style={{
            opacity: 0,
            width: "100%",
            height: "100%",
            cursor: "text",
            margin: 0,
            position: "absolute",
            inset: 0,
            fontSize: 16,
          }}
        />
      </div>
      <button
        style={{
          ...button,
          fontSize: 11,
          color: accent,
          marginTop: 14,
          fontWeight: 560,
        }}
        onClick={() => {
          setCode("");
          input.current?.focus();
        }}
      >
        Clear code
      </button>
    </div>
  );
}
