"use client";
import { useState, useEffect, useId } from "react";
import { motion } from "motion/react";

export const info = {
  hint: "Tap to reveal",
  description:
    "Shimmering placeholders resolve into an illustrated article preview.",
  accent: "#167d66",
  category: "Loaders",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};
export default function SkeletonReveal({
  demo = false,
  accent = "#167d66",
  speed = 1,
  active = true,
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 2100 / speed);
    }, 470 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const ready = step % 2 !== 0;
  const id = useId();
  return (
    <button
      type="button"
      onClick={next}
      aria-label={ready ? "Reload article" : "Show article"}
      style={{
        position: "relative",
        width: 205,
        padding: 11,
        border: 0,
        cursor: "pointer",
        background: "#fff",
        boxShadow:
          "0 1px 2px #1216280f,0 5px 12px -3px #12162813,0 16px 30px -8px #17172a1c,inset 0 1px 0 #ffffffbd",
        borderRadius: 19,
        display: "grid",
        gap: 10,
        textAlign: "left",
      }}
    >
      <style>{`@keyframes fk41load{0%{background-position:100% 0}100%{background-position:-100% 0}}`}</style>
      {["", "Kyoto in autumn", "Travel journal · 5 min read"].map((text, i) => (
        <div key={i} style={{ height: [100, 17, 14][i], position: "relative" }}>
          <motion.div
            animate={{ opacity: ready ? 0 : 1 }}
            initial={false}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: i ? 6 : 10,
              width: ["100%", "83%", "59%"][i],
              background:
                "linear-gradient(105deg,#eaeaec 35%,#fafafa,#eaeaec 65%)",
              backgroundSize: "210% 100%",
              animation:
                "fk41load " +
                1.8 / speed +
                "s infinite linear " +
                (active && demo && !ready ? "running" : "paused"),
            }}
          />
          <motion.div
            initial={false}
            animate={{
              opacity: +ready,
              filter: ready ? "blur(0px)" : "blur(4px)",
              y: ready ? 0 : 4,
            }}
            transition={{
              duration: 0.32 / speed,
              delay: (ready ? i * 0.07 : 0) / speed,
            }}
            style={{
              height: "100%",
              fontWeight: i === 1 ? 640 : 440,
              fontSize: i === 1 ? 16 : 11,
              letterSpacing: -0.25,
              lineHeight: 1.1,
              color: i === 1 ? "#131314" : "#88888e",
            }}
          >
            {text || (
              <svg
                role="img"
                aria-label="Sun over green mountains"
                viewBox="0 0 183 100"
                style={{ display: "block", borderRadius: 10 }}
              >
                <defs>
                  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#ffd6a6" />
                    <stop offset="1" stopColor="#fff4e1" />
                  </linearGradient>
                </defs>
                <rect width="183" height="100" fill={"url(#" + id + ")"} />
                <circle cx="125" cy="37" r="20" fill="#fd6730" />
                <path
                  d="M0 49Q30 22 74 59T183 49V100H0Z"
                  fill={accent}
                  opacity=".36"
                />
                <path
                  d="M0 69Q25 86 65 67T130 61Q155 52 183 31V100H0Z"
                  fill={accent}
                  opacity=".8"
                />
                <path d="M0 59Q42 73 67 86T183 69V100H0Z" fill={accent} />
              </svg>
            )}
          </motion.div>
        </div>
      ))}
    </button>
  );
}
