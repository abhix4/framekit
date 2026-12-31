"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Asterisk, Waves } from "lucide-react";

export const info = {
  hint: "Move over the card or tap",
  description:
    "A foil membership pass catches a shifting spectrum of light as it tilts.",
  accent: "#b49bff",
  category: "Cards",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};
export default function HolographicCard({
  demo = false,
  accent = "#b49bff",
  speed = 1,
  active = true,
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    const interval = window.setInterval(next, 1680 / speed);
    return () => window.clearInterval(interval);
  }, [active, demo, speed]);

  const [point, setPoint] = useState<number[] | null>(null);
  const [x, y] =
    point ||
    [
      [0, 0],
      [0.85, 0.75],
      [-0.77, 0.32],
      [0, -0.8],
    ][step % 4];
  return (
    <div style={{ perspective: 750 }}>
      <motion.button
        type="button"
        aria-label="Tilt holographic membership pass"
        onClick={() => {
          setPoint(null);
          next();
        }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPoint([
            ((e.clientX - r.left) / r.width) * 2 - 1,
            ((e.clientY - r.top) / r.height) * 2 - 1,
          ]);
        }}
        onPointerLeave={() => setPoint(null)}
        initial={false}
        animate={{ rotateY: x * 21, rotateX: -y * 23, rotateZ: -6 }}
        transition={{
          type: "spring",
          stiffness: (point ? 360 : 80) * speed ** 2,
          damping: 18 * speed,
        }}
        style={{
          position: "relative",
          display: "block",
          overflow: "hidden",
          cursor: "pointer",
          width: 208,
          height: 134,
          borderRadius: 15,
          padding: 16,
          border: 0,
          background:
            "linear-gradient(120deg,#a9dafa,#f7ffe8 35%," +
            accent +
            " 68%,#c6ffec)",
          boxShadow:
            "0 16px 29px -9px #3d33644a,0 1px 4px #33234426,inset 0 1px 2px white",
          color: "#242332",
        }}
      >
        <motion.div
          initial={false}
          animate={{ x: 70 * x, y: 70 * y, rotate: 30 * x }}
          transition={{ duration: (point ? 0.16 : 0.94) / speed }}
          style={{
            position: "absolute",
            inset: "-70%",
            background:
              "repeating-linear-gradient(132deg,transparent 0%,#87e1ff 12%,#eb95ec 21%,#fffae6 28%,#9ce6ed 37%,transparent 50%)",
            mixBlendMode: "color-dodge",
            opacity: 0.69,
          }}
        />
        <span
          style={{
            position: "absolute",
            inset: 0,
            background:
              "repeating-radial-gradient(circle at 75% 34%,transparent 0 2px,#41368028 2px 2.5px)",
            maskImage: "linear-gradient(to right,transparent 24%,black)",
          }}
        />
        <Waves
          size={26}
          strokeWidth={2.7}
          style={{ position: "absolute", top: 15, left: 16 }}
        />
        <Asterisk
          size={87}
          strokeWidth={3.5}
          style={{ position: "absolute", right: 0, top: 0, opacity: 0.9 }}
        />
        <span
          style={{
            position: "absolute",
            left: 16,
            bottom: 15,
            display: "grid",
            gap: 3,
            textAlign: "left",
            fontSize: 18,
            fontWeight: 680,
            letterSpacing: -1,
          }}
        >
          Spectrum
          <span
            style={{
              fontSize: 9,
              fontWeight: 600,
              fontFamily: "monospace",
              letterSpacing: 1.2,
            }}
          >
            MEMBER · 0094
          </span>
        </span>
      </motion.button>
    </div>
  );
}
