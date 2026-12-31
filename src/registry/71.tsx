"use client";
import { useId, useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion, LayoutGroup } from "motion/react";
import { X, Orbit, Sun, Leaf } from "lucide-react";

export const info = {
  hint: "Open an asset",
  description:
    "The selected asset moves from a balance list to its own price page.",
  accent: "#6d47f5",
  category: "Transitions",
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};

const graphs = [
  "M2 58l20-15 14 7 17-18 13 3 18-9 17 22 11-7 9 3 19-16 13 3 24-18 9 6 22-13",
  "M2 48l19-14 14 3 17-15 18 27 21 5 18-20 12 3 23-23 10 9 14-4 12 12 17-17 9 2",
  "M2 54l17 6 17-16 6 8 15-6 14-18 10 5 15-10 21 17 9-4 20 5 18-24 21 10 23-8",
];
const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function SharedElementPageTransition({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const transition = { duration, ease };

  const [selected, open] = useState<number | null>(null);
  const id = useId();
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      open((v) => (v === null ? 0 : null));
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const assets = [
    ["Axis", "$241.72", accent],
    ["Solar", "$102.96", "#ec8e24"],
    ["Fern", "$76.80", "#0aa984"],
  ];
  const color = assets[selected ?? 0][2];
  return (
    <LayoutGroup id={id}>
      <div
        onKeyDown={(e) => {
          if (e.key === "Escape") open(null);
        }}
        style={{
          background: "#fff",
          border: "1px solid #00000009",
          boxShadow:
            "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
          borderRadius: 24,
          width: 246,
          height: 188,
          padding: "14px 16px",
          overflow: "hidden",
          color: "#1d1d23",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 12,
            fontWeight: 590,
            marginBottom: 7,
            height: 21,
          }}
        >
          {selected === null ? "Portfolio" : "Asset details"}
          {selected === null ? (
            <span style={{ color: "#8e8c97", fontSize: 11 }}>$421.48</span>
          ) : (
            <button
              aria-label="Go back"
              onClick={() => open(null)}
              style={{
                ...button,
                display: "grid",
                placeItems: "center",
                width: 26,
                height: 26,
              }}
            >
              <X size={15} />
            </button>
          )}
        </div>
        {assets.map(([name, value, tint], i) =>
          selected !== null && selected !== i ? null : (
            <motion.button
              key={name}
              layout="position"
              aria-expanded={selected === i}
              onClick={() => open(selected === null ? i : null)}
              transition={transition}
              style={{
                ...button,
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 10,
                height: 43,
                fontSize: 13,
                fontWeight: 570,
              }}
            >
              <motion.span
                layout
                transition={transition}
                style={{
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "50%",
                  width: selected === i ? 38 : 30,
                  height: selected === i ? 38 : 30,
                  color: "#fff",
                  background: tint,
                }}
              >
                {
                  [
                    <Orbit key={0} size={18} />,
                    <Sun key={1} size={18} />,
                    <Leaf key={2} size={18} />,
                  ][i]
                }
              </motion.span>
              <motion.span layout="position" transition={transition}>
                {name}
              </motion.span>
              <motion.span
                layout="position"
                transition={transition}
                style={{
                  marginLeft: "auto",
                  fontVariantNumeric: "tabular-nums",
                  fontSize: selected === i ? 20 : 13,
                }}
              >
                {value}
              </motion.span>
            </motion.button>
          ),
        )}
        {selected !== null && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transition}
          >
            <svg viewBox="0 0 210 70" width="100%">
              {[10, 35, 60].map((y) => (
                <path
                  key={y}
                  stroke="#eee"
                  strokeDasharray="4 4"
                  d={"M0 " + y + "H210"}
                />
              ))}
              <motion.path
                d={graphs[selected]}
                fill="none"
                stroke={color}
                strokeWidth={2.4}
                strokeLinejoin="round"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: duration * 1.35 }}
              />
            </svg>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: 10,
                color: "#7e7c89",
              }}
            >
              <span>Past 24 hours</span>
              <span style={{ color }}>+{[6.2, 3.9, 2.4][selected]}%</span>
            </div>
          </motion.div>
        )}
      </div>
    </LayoutGroup>
  );
}
