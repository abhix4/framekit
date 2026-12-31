"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { House, Compass, Heart, UserRound } from "lucide-react";

export const info = {
  hint: "Tap or drag between tabs",
  description:
    "A glass lens tracks the pointer across destinations, stretches when pressed and settles on release.",
  accent: "#007aff",
  category: "Navigation",
  spring: [500, 33, 1],
};
export default function LiquidTabBar({
  demo = false,
  accent = "#007aff",
  speed = 1,
  active = true,
  stiffness = 500,
  damping = 33,
  mass = 1,
}: {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
} = {}) {
  const spring = {
    type: "spring",
    stiffness: stiffness * speed * speed,
    damping: damping * speed,
    mass,
  } as const;
  const panel = {
    background: "white",
    color: "#17181a",
    borderRadius: 23,
    boxShadow:
      "0 15px 26px -12px #14162226,0 4px 10px -6px #14162221,0 0 0 1px #10101909",
    fontSize: 13,
  };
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

  const [selected, set] = useState(0);
  const [drag, track] = useState<number | null>(null);
  const index = drag === null ? selected : Math.round(drag);
  const names = ["Home", "Explore", "Saved", "Profile"];
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [180, () => track(0)],
      [480, () => track(1)],
      [820, () => track(2)],
      [1250, () => track(3)],
      [
        1620,
        () => {
          set(3);
          track(null);
        },
      ],
      [2250, () => set(1)],
      [
        2800,
        () => {
          set(0);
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

  const position = (e: React.PointerEvent<HTMLDivElement>) =>
    Math.max(
      0,
      Math.min(
        3,
        ((e.clientX - e.currentTarget.getBoundingClientRect().left) * 4) /
          e.currentTarget.getBoundingClientRect().width -
          0.5,
      ),
    );
  return (
    <div
      style={{
        ...panel,
        padding: 6,
        borderRadius: 50,
        background: "linear-gradient(180deg,#fff,#fcfcfe)",
        boxShadow:
          "inset 0 0 0 1px white,0 1px 3px #13132410,0 8px 24px -6px #22242e2d,0 24px 30px -20px #1d192826",
      }}
    >
      <div
        role="group"
        aria-label="Destinations"
        onPointerDown={(e) => {
          if (e.button === 0) {
            e.currentTarget.setPointerCapture(e.pointerId);
            track(position(e));
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            track(position(e));
        }}
        onPointerUp={(e) => {
          if (drag !== null) {
            set(Math.round(position(e)));
            track(null);
          }
        }}
        onPointerCancel={() => track(null)}
        onLostPointerCapture={() => track(null)}
        style={{
          ...row,
          position: "relative",
          touchAction: "pan-y",
          userSelect: "none",
        }}
      >
        <motion.span
          initial={false}
          animate={{
            x: (drag ?? index) * 68,
            scaleX: drag === null ? 1 : 1.21,
            scaleY: drag === null ? 1 : 1.12,
          }}
          transition={{
            ...spring,
            x: drag === null ? spring : { duration: 0.04 },
          }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 56,
            width: 68,
            borderRadius: 50,
            background: "linear-gradient(165deg,#f2f2f4f0,#e9e9edc9)",
            boxShadow:
              drag === null
                ? "inset 0 1px 3px #00000005,inset 0 -2px 4px #fff6"
                : "inset 0 0 0 1px white,inset 0 0 6px #25253c17,inset 0 -4px 6px white,0 4px 10px #15153321",
          }}
        />
        {[House, Compass, Heart, UserRound].map((Icon, i) => (
          <motion.button
            key={i}
            aria-pressed={i === index}
            onClick={(e) => {
              if (e.detail === 0) set(i);
            }}
            whileTap={{ scale: 0.94 }}
            style={{
              ...action,
              alignContent: "center",
              gap: 3,
              width: 68,
              height: 56,
              position: "relative",
              color: i === index ? accent : "#141519",
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "-.015em",
            }}
          >
            <motion.span
              style={{ display: "flex" }}
              initial={false}
              animate={{
                scale: i === index ? (drag !== null ? 1.21 : 1.08) : 1,
              }}
              transition={spring}
            >
              <Icon
                size={22}
                strokeWidth={2.15}
                fill={i === index && i !== 1 ? accent : "none"}
              />
            </motion.span>
            {names[i]}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
