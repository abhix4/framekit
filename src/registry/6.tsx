"use client";
import { useRef, useState, useEffect } from "react";
import { motion } from "motion/react";
import { Nfc } from "lucide-react";

export const info = {
  hint: "Tap or swipe a card",
  description:
    "A spring-loaded wallet brings the selected card to the front of the fan.",
  accent: "#ff5921",
  category: "Cards",
  threshold: 40,
  spring: [230, 23, 1],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
  threshold?: number;
};
export default function WalletCardStack({
  demo = false,
  accent = "#ff5921",
  speed = 1,
  active = true,
  stiffness = 230,
  damping = 23,
  mass = 1,
  threshold = 40,
}: Props = {}) {
  const dragged = useRef(false);
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    const interval = window.setInterval(next, 2300 / speed);
    return () => window.clearInterval(interval);
  }, [active, demo, speed]);

  const cards = [
    {
      background: "linear-gradient(119deg,#343434,#1d1d1e 54%,#090909)",
      bank: "Framebank",
      digits: "4286",
    },
    {
      background: "linear-gradient(117deg,#ffffff29,transparent)",
      bank: "Monarch",
      digits: "6802",
    },
    {
      background: "linear-gradient(118deg,#638fff,#174aea 80%)",
      bank: "Lumen",
      digits: "5394",
    },
  ];
  const [selected, select] = useState(0);
  const front = (selected + step) % cards.length;
  const order = [0, 1, 2].map((i) => (front + i) % 3);
  function bringToFront(i: number) {
    select((x) => x + ((i - front + 3) % 3 || 1));
  }
  return (
    <div
      style={{
        position: "relative",
        width: 194,
        height: 118,
        top: 22,
        perspective: 800,
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") select((x) => x + 2);
        if (e.key === "ArrowRight") select((x) => x + 1);
      }}
    >
      {cards.map(({ bank, background, digits }, i) => {
        const z = order.indexOf(i);
        return (
          <motion.button
            type="button"
            onPointerDown={() => {
              dragged.current = false;
            }}
            key={bank}
            aria-label={bank + " card ending in " + digits}
            aria-pressed={z === 0}
            onClick={(e) => {
              if (!dragged.current || !e.detail) bringToFront(i);
            }}
            drag={!z ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.52}
            onDragStart={() => {
              dragged.current = true;
            }}
            onDragEnd={(_, g) => {
              if (Math.abs(g.offset.x) > threshold)
                select((x) => x + (g.offset.x < 0 ? 1 : 2));
            }}
            initial={false}
            animate={{
              rotate: [-2, 7, -9][z],
              x: [0, 10, -8][z],
              y: [0, -23, -44][z],
              scale: [1, 0.975, 0.945][z],
            }}
            whileHover={!demo ? { y: [-4, -31, -53][z] } : undefined}
            whileTap={{ scale: 0.94 }}
            transition={{
              type: "spring",
              stiffness: stiffness * speed ** 2,
              damping: damping * speed,
              mass,
            }}
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 3 - z,
              overflow: "hidden",
              touchAction: "pan-y",
              borderRadius: 14,
              color: "white",
              backgroundColor: i === 1 ? accent : "#161619",
              backgroundImage: background,
              boxShadow:
                "0 1px 2px #15152520,0 5px 10px -4px #15152555,0 18px 22px -13px #15152566,inset 0 1px 1px #ffffff52,inset 0 0 0 1px #0001",
              textAlign: "left",
              cursor: "pointer",
              border: 0,
              padding: 0,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: "0 0 0 40%",
                opacity: 0.15,
                background:
                  "repeating-radial-gradient(ellipse 120% 160% at 160% 130%, transparent 0 5px,#ffffff75 5.3px 5.7px,transparent 6px 7px)",
                maskImage: "linear-gradient(90deg,transparent,black 72%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 15,
                top: 12,
                opacity: z === 2 ? 0 : 1,
                transition: "opacity .16s",
                fontWeight: 670,
                fontSize: 12,
                letterSpacing: "-.6px",
              }}
            >
              {bank}
            </div>
            <Nfc
              aria-hidden
              size={14}
              style={{ position: "absolute", right: 14, top: 12, opacity: 0.9 }}
            />
            <svg
              aria-hidden
              width="27"
              height="21"
              viewBox="0 0 27 21"
              style={{
                position: "absolute",
                left: 15,
                top: 42,
                background: "linear-gradient(124deg,#b8b4a6,#f3ecdc,#b9b1a5)",
                borderRadius: 5,
              }}
            >
              <path
                stroke="#4c4439"
                strokeWidth=".85"
                opacity=".72"
                fill="none"
                d="M8 0v4q0 1 2 1h7q2 0 2-1V0M8 21v-4q0-1 2-1h7q2 0 2 1v4M0 6h6q3 0 3 4v1q0 4-3 4H0M27 6h-6q-3 0-3 4v1q0 4 3 4h6M0 10.5h9m9 0h9M7 6l2-1m11 1-2-1M7 15l2 1m11-1-2 1"
              />
            </svg>
            <span
              style={{
                position: "absolute",
                left: 15,
                bottom: 15,
                fontSize: 12,
                fontWeight: 530,
                fontVariantNumeric: "tabular-nums",
                letterSpacing: 1,
              }}
            >
              <span style={{ letterSpacing: 1.3 }}>••••</span> {digits}
            </span>
            <strong
              style={{
                position: "absolute",
                bottom: 10,
                right: 16,
                fontSize: 20,
                fontFamily: "Arial,sans-serif",
                fontWeight: 1000,
                letterSpacing: "-.7px",
                transform: "skewX(-13deg) scaleX(1.1)",
              }}
            >
              VISA
            </strong>
          </motion.button>
        );
      })}
    </div>
  );
}
