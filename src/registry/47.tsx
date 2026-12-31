"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";

export const info = {
  hint: "Tap to flip",
  description:
    "An airmail postcard spins in depth to reveal a handwritten message.",
  accent: "#2358be",
  category: "Cards",
  spring: [140, 20, 1],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
};
export default function Flip3D({
  demo = false,
  accent = "#2358be",
  speed = 1,
  active = true,
  stiffness = 140,
  damping = 20,
  mass = 1,
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 2400 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const flip = step % 2 === 1;
  return (
    <div style={{ perspective: 950 }}>
      <motion.button
        type="button"
        aria-label={flip ? "Show postcard illustration" : "Read postcard"}
        aria-pressed={flip}
        onClick={next}
        initial={false}
        animate={{ rotateY: flip ? 180 : 0, rotateZ: flip ? 4 : -5 }}
        whileTap={{ scale: 0.95 }}
        transition={{
          type: "spring",
          stiffness: stiffness * speed ** 2,
          damping: damping * speed,
          mass,
        }}
        style={{
          display: "block",
          width: 210,
          height: 143,
          border: 0,
          padding: 0,
          background: "transparent",
          position: "relative",
          cursor: "pointer",
          transformStyle: "preserve-3d",
        }}
      >
        {[false, true].map((back) => (
          <span
            key={String(back)}
            aria-hidden={flip !== back}
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              transform: back ? "rotateY(180deg)" : "none",
              display: "block",
              borderRadius: 4,
              padding: 5,
              boxShadow: "0 12px 23px -8px #161b2b44,0 1px 2px #161b2b1f",
              background:
                "repeating-linear-gradient(120deg,#ec553b 0 8px,#fff9ee 8px 17px," +
                accent +
                " 17px 25px,#fff9ee 25px 34px)",
            }}
          >
            {back ? (
              <span
                style={{
                  display: "block",
                  textAlign: "left",
                  height: "100%",
                  padding: 14,
                  background: "#fff9ee",
                  color: "#34302c",
                  fontSize: 13,
                  fontFamily: "Georgia,serif",
                  fontStyle: "italic",
                  lineHeight: 1.5,
                }}
              >
                <span
                  style={{
                    float: "right",
                    fontStyle: "normal",
                    background: accent,
                    border: "3px dotted #fff9ee",
                    color: "#fff",
                    padding: 7,
                  }}
                >
                  JP
                </span>
                <b>Hello from Fuji!</b>
                <br />
                The sky cleared just
                <br />
                in time for sunrise.
                <br />
                <br />
                Wish you were here.
              </span>
            ) : (
              <svg
                width="200"
                height="133"
                viewBox="0 0 200 133"
                style={{ background: "#fff9ee" }}
                aria-label="Mount Fuji"
              >
                <circle cx="139" cy="52" r="33" fill="#ed5336" />
                <path
                  d="M0 99Q51 78 78 38h21q39 44 101 58v37H0Z"
                  fill={accent}
                />
                <path
                  d="M58 62L78 38H99L124 62 95 51 92 62 81 51 65 65 71 54Z"
                  fill="#fff9ee"
                />
                <path d="M0 93q40 18 120 3t80-23v60H0Z" fill="#17284b" />
                <text
                  x="13"
                  y="23"
                  fontWeight="700"
                  fill={accent}
                  fontSize="13"
                  letterSpacing="2.5"
                >
                  FUJI
                </text>
                {[0, 1, 2, 3].map((i) => (
                  <path
                    key={i}
                    d={"M0 " + (99 + i * 7) + "q40 18 120 3t80-23"}
                    stroke="#fff9ee"
                    opacity=".6"
                    fill="none"
                  />
                ))}
              </svg>
            )}
          </span>
        ))}
      </motion.button>
    </div>
  );
}
