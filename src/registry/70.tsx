"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ClipboardCheck, Package, Truck, House } from "lucide-react";
export const info = {
  hint: "Tap a checkpoint",
  description:
    "Choose a delivery milestone to fill the path and reveal its time.",
  accent: "#6852ed",
  category: "Data",
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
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
export default function ProgressTimeline({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const transition = { duration, ease };
  const [step, setStep] = useState(2);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setStep((v) => (v + 1) % 4);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const iconMotion = { duration: duration * 0.6, ease };
  const steps = ["Confirmed", "Packed", "In transit", "Delivered"];
  const icons = [ClipboardCheck, Package, Truck, House];
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 270,
        padding: 20,
        color: "#1b1b21",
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
        <motion.strong
          key={step}
          initial={{ opacity: 0.35, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={iconMotion}
          style={{ fontSize: 19, letterSpacing: "-.7px" }}
        >
          {" "}
          {steps[step]}{" "}
        </motion.strong>{" "}
        <span
          style={{
            fontSize: 11,
            color: "#767780",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {" "}
          {["8:31 AM", "9:17 AM", "11:24 AM", "2:05 PM"][step]}{" "}
        </span>{" "}
      </div>{" "}
      <div
        style={{
          position: "relative",
          marginTop: 22,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {" "}
        <div
          style={{
            position: "absolute",
            left: 20,
            right: 20,
            height: 3,
            background: "#eef0f3",
          }}
        >
          {" "}
          <motion.div
            initial={false}
            animate={{ scaleX: step / 3 }}
            transition={transition}
            style={{
              background: accent,
              width: "100%",
              height: "100%",
              transformOrigin: "left",
            }}
          />{" "}
        </div>{" "}
        {icons.map((Icon, i) => (
          <motion.button
            key={i}
            aria-label={steps[i]}
            aria-pressed={step === i}
            onClick={() => setStep(i)}
            style={{
              ...button,
              display: "grid",
              placeItems: "center",
              position: "relative",
              width: 38,
              height: 38,
              borderRadius: "50%",
              boxShadow: "0 0 0 4px white",
            }}
            initial={false}
            animate={{
              scale: step === i ? 1.12 : 1,
              backgroundColor: i <= step ? accent : "#eef0f3",
              color: i <= step ? "#ffffff" : "#9296a1",
            }}
            whileTap={{ scale: 0.9 }}
            transition={{
              ...transition,
              delay: i === step ? duration * 0.18 : 0,
            }}
          >
            {step === i && (
              <motion.span
                key={step}
                initial={{ opacity: 0.4, scale: 0.95 }}
                animate={{ opacity: 0, scale: 1.7 }}
                transition={{ duration: duration * 1.38, ease }}
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  background: accent,
                }}
              />
            )}
            <motion.span
              key={step === i ? "active" : "other"}
              initial={{ scale: step === i ? 0.66 : 1 }}
              animate={{ scale: 1 }}
              transition={{
                duration: duration * 0.86,
                ease: [0.22, 1.64, 0.32, 1],
              }}
            >
              <Icon size={18} />
            </motion.span>{" "}
          </motion.button>
        ))}{" "}
      </div>{" "}
    </div>
  );
}
