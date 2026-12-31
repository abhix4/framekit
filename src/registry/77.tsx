"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Coffee, ChevronRight, Check } from "lucide-react";

export const info = {
  hint: "Tap the payment",
  description: "A transaction sheet slides up over a dimmed account summary.",
  accent: "#7151e8",
  category: "Transitions",
  threshold: 40,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
  threshold?: number;
};

const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function SheetTransition({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
  threshold = info.threshold,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const transition = { duration, ease };

  const [open, show] = useState(false);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      show((v) => !v);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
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
        width: 237,
        height: 184,
        position: "relative",
        overflow: "hidden",
        color: "#1d1c23",
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
      }}
    >
      <motion.button
        aria-label="Open payment details"
        aria-expanded={open}
        onClick={() => show(true)}
        style={{
          ...button,
          width: "100%",
          height: "100%",
          textAlign: "left",
          padding: "16px 18px",
        }}
        initial={false}
        animate={{ scale: open ? 0.94 : 1 }}
        transition={transition}
      >
        <span style={{ fontSize: 12, color: "#817f88" }}>Balance</span>
        <b
          style={{
            display: "block",
            fontSize: 26,
            letterSpacing: "-1px",
            marginTop: 4,
          }}
        >
          $2,411.00
        </b>
        <div style={{ height: 1, background: "#eee", margin: "17px 0" }} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 12,
          }}
        >
          <div
            style={{
              display: "grid",
              placeItems: "center",
              width: 33,
              height: 33,
              borderRadius: 13,
              color: "white",
              background: accent,
            }}
          >
            <Coffee size={17} />
          </div>
          <b>Roastery</b>
          <span style={{ marginLeft: "auto" }}>−$8.40</span>
          <ChevronRight size={14} color="#9b99a1" />
        </div>
      </motion.button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.button
            onClick={() => show(false)}
            aria-label="Dismiss payment details"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={transition}
            style={{
              ...button,
              position: "absolute",
              inset: 0,
              background: "#0003",
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ y: 148 }}
            animate={{ y: 0 }}
            exit={{ y: 148 }}
            transition={transition}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.06, bottom: 0.86 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > threshold || info.velocity.y > 380)
                show(false);
            }}
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              background: "white",
              borderRadius: "22px 22px 0 0",
              padding: "8px 17px 16px",
              textAlign: "center",
              fontSize: 12,
              touchAction: "none",
            }}
          >
            <button
              style={{
                ...button,
                display: "block",
                margin: "0 auto 10px",
                width: 40,
                height: 5,
                borderRadius: 4,
                background: "#e5e5e7",
              }}
              aria-label="Close sheet"
              onClick={() => show(false)}
            />
            <Coffee
              size={23}
              color={accent}
              style={{ margin: "5px auto", display: "block" }}
            />
            <b
              style={{ display: "block", fontSize: 23, letterSpacing: "-1px" }}
            >
              −$8.40
            </b>
            Roastery
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginTop: 14,
                justifyContent: "space-between",
                fontSize: 11,
                color: "#777782",
              }}
            >
              Today, 8:02 am{" "}
              <span
                style={{
                  color: "#108359",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <Check size={14} />
                Paid
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
