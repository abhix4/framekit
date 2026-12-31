"use client";
import { useRef, useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

export const info = {
  hint: "Enter a name",
  description:
    "Progress through two short fields with validation and a completion state.",
  accent: "#266fe8",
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

const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function AnimatedForm({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const transition = { duration, ease };

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [error, showError] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setStep((i) => (i + 1) % 3);
      setName("Kai");
      setCity("Lisbon");
      showError(false);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  function next() {
    if (step < 2 && !(step === 0 ? name : city).trim()) {
      showError(true);
      field.current?.focus();
      return;
    }
    showError(false);
    if (step === 2) {
      setStep(0);
      setName("");
      setCity("");
    } else setStep(step + 1);
    window.requestAnimationFrame(() => field.current?.focus());
  }
  return (
    <form
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 245,
        padding: 19,
        color: "#272830",
      }}
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
    >
      <div style={{ display: "flex", gap: 5, marginBottom: 16 }}>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            initial={false}
            animate={{ backgroundColor: step >= i ? accent : "#edf0f5" }}
            transition={transition}
            style={{ height: 4, borderRadius: 2, flex: 1 }}
          />
        ))}
      </div>
      <motion.div
        key={step}
        initial={{ x: 12, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={transition}
      >
        <label
          style={{
            display: "block",
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: "-.4px",
          }}
        >
          {step === 2
            ? "All set"
            : step === 0
              ? "What’s your name?"
              : "Where do you live?"}
          {step !== 2 && (
            <input
              ref={field}
              value={step === 0 ? name : city}
              onChange={(e) => {
                showError(false);
                (step === 0 ? setName : setCity)(e.target.value);
              }}
              placeholder={step === 0 ? "Your name" : "City"}
              aria-invalid={error}
              maxLength={24}
              style={{
                width: "100%",
                height: 38,
                padding: "0 11px",
                marginTop: 12,
                borderRadius: 11,
                border: "1px solid " + (error ? "#e65d54" : "#e3e4e7"),
                fontWeight: 450,
                fontSize: 14,
                background: "#fafafb",
                color: "#252427",
              }}
            />
          )}
        </label>
        {step === 2 && (
          <div
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              fontSize: 14,
              marginTop: 16,
              height: 34,
            }}
          >
            Hello {name} from {city}!
          </div>
        )}
        {error && (
          <div
            role="alert"
            style={{ color: "#c63730", fontSize: 11, marginTop: 5 }}
          >
            Please fill out this field.
          </div>
        )}
      </motion.div>
      <div
        style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 13 }}
      >
        {step === 1 && (
          <button
            type="button"
            aria-label="Back"
            style={{
              ...button,
              display: "grid",
              placeItems: "center",
              width: 35,
              height: 35,
              borderRadius: 11,
              background: "#eff0f4",
            }}
            onClick={() => {
              setStep(0);
              showError(false);
            }}
          >
            <ArrowLeft size={16} />
          </button>
        )}
        <button
          type="submit"
          style={{
            ...button,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            flex: 1,
            height: 35,
            borderRadius: 11,
            background: accent,
            color: "white",
            fontWeight: 570,
            fontSize: 12,
          }}
        >
          {["Continue", "Finish", "Start over"][step]}
          {step === 2 ? <RotateCcw size={14} /> : <ArrowRight size={14} />}
        </button>
      </div>
    </form>
  );
}
