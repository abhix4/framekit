"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";

export const info = {
  hint: "Check off the tasks",
  description:
    "Mark a task complete to draw its check, strike the title and send out a subtle pulse.",
  accent: "#715bf8",
  category: "Controls",
};
export default function AnimatedCheckbox({
  demo = false,
  accent = "#715bf8",
  speed = 1,
  active = true,
}: { demo?: boolean; accent?: string; speed?: number; active?: boolean } = {}) {
  const panel = {
    background: "white",
    color: "#17181a",
    borderRadius: 23,
    boxShadow:
      "0 15px 26px -12px #14162226,0 4px 10px -6px #14162221,0 0 0 1px #10101909",
    fontSize: 13,
  };
  const center = { display: "grid", placeItems: "center" };
  const row = { display: "flex", alignItems: "center" };
  const action = {
    display: "grid",
    placeItems: "center",
    border: "none",
    background: "transparent",
    color: "inherit",
    padding: 0,
    font: "inherit",
    cursor: "pointer",
    WebkitTapHighlightColor: "transparent",
  } as const;

  const [checked, set] = useState([true, false, false]);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [250, () => set([true, true, false])],
      [940, () => set([true, true, true])],
      [1820, () => set([true, false, true])],
      [
        2800,
        () => {
          set([true, false, false]);
        },
      ],
    ] as [number, () => void][];
    const play = () =>
      sequence.map(([time, run]) => window.setTimeout(run, time / speed));
    let timers = play();
    const loop = window.setInterval(() => {
      timers = play();
    }, 3650 / speed);
    return () => {
      clearInterval(loop);
      timers.forEach(clearTimeout);
    };
  }, [active, demo, speed]);

  return (
    <div style={{ ...panel, padding: "10px 18px", width: 224 }}>
      {["Draw wireframes", "Refine transitions", "Ship prototype"].map(
        (text, i) => (
          <motion.button
            type="button"
            whileTap={{ scale: 0.971 }}
            transition={{
              type: "spring",
              stiffness: 510 * speed ** 2,
              damping: 27 * speed,
            }}
            key={i}
            role="checkbox"
            aria-checked={checked[i]}
            style={{
              ...action,
              ...row,
              gap: 11,
              fontSize: 13,
              fontWeight: 530,
              height: 43,
              width: "100%",
              color: checked[i] ? "#888991" : "#212126",
            }}
            onClick={() => set(checked.map((v, j) => (j === i ? !v : v)))}
          >
            <motion.span
              initial={false}
              animate={{
                scale: checked[i] ? [1, 0.83, 1.08, 1] : 1,
                backgroundColor: checked[i] ? accent : "#ffffff",
                borderColor: checked[i] ? accent : "#dadbe1",
              }}
              transition={{ duration: 0.27 / speed }}
              style={{
                ...center,
                width: 21,
                height: 21,
                borderRadius: 7,
                border: "2px solid",
                position: "relative",
              }}
            >
              {checked[i] && (
                <motion.span
                  initial={{ opacity: 0.3, scale: 1 }}
                  animate={{ opacity: 0, scale: 2.25 }}
                  transition={{ duration: 0.45 / speed }}
                  style={{
                    position: "absolute",
                    inset: -1,
                    borderRadius: 12,
                    background: accent,
                  }}
                />
              )}
              <svg width="16" height="16">
                <motion.path
                  d="M3 8.5 L6.2 11.5 13 4.5"
                  stroke="white"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  initial={false}
                  animate={{ pathLength: +checked[i], opacity: +checked[i] }}
                  transition={{ duration: 0.22 / speed }}
                />
              </svg>
            </motion.span>
            <motion.span
              initial={false}
              animate={{
                x: checked[i] ? 2 : 0,
                color: checked[i] ? "#888991" : "#212126",
              }}
              transition={{ duration: 0.18 / speed }}
              style={{ position: "relative" }}
            >
              {text}
              <motion.span
                initial={false}
                animate={{ scaleX: checked[i] ? 1 : 0 }}
                transition={{
                  duration: 0.2 / speed,
                  delay: checked[i] ? 0.08 / speed : 0,
                  ease: [0.19, 1, 0.22, 1],
                }}
                style={{
                  position: "absolute",
                  inset: "50% 0 auto",
                  background: "#939398",
                  height: 1,
                  transformOrigin: "left",
                }}
              />
            </motion.span>
          </motion.button>
        ),
      )}
    </div>
  );
}
