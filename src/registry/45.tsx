"use client";
import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MapPin, MoveHorizontal } from "lucide-react";

export const info = {
  hint: "Swipe left or right",
  description:
    "Illustrated destination cards peel away with a directional flick.",
  accent: "#345bc2",
  category: "Cards",
  threshold: 44,
  spring: [340, 30, 1],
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
export default function SwipeStack({
  demo = false,
  accent = "#345bc2",
  speed = 1,
  active = true,
  stiffness = 340,
  damping = 30,
  mass = 1,
  threshold = 44,
}: Props = {}) {
  const dragged = useRef(false);
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    const interval = window.setInterval(next, 2100 / speed);
    return () => window.clearInterval(interval);
  }, [active, demo, speed]);

  const host = useRef<HTMLDivElement>(null);
  const [dir, direction] = useState(1);
  function swipe(sign: number) {
    direction(sign);
    next();
    if (host.current?.contains(document.activeElement))
      host.current.focus({ preventScroll: true });
  }
  const names = ["Lisbon", "Kyoto", "Bergen"];
  return (
    <div
      tabIndex={-1}
      ref={host}
      role="group"
      aria-label="Destination cards"
      style={{
        position: "relative",
        width: 154,
        height: 183,
        isolation: "isolate",
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") swipe(-1);
        if (e.key === "ArrowRight") swipe(1);
        if (
          e.target === e.currentTarget &&
          (e.key === " " || e.key === "Enter")
        ) {
          e.preventDefault();
          swipe(1);
        }
      }}
    >
      <AnimatePresence initial={false} custom={dir}>
        {[2, 1, 0].map((i) => {
          const n = (step + i) % 3;
          const color = [accent, "#c84e30", "#287c68"][n];
          return (
            <motion.button
              type="button"
              onPointerDown={() => {
                dragged.current = false;
              }}
              key={step + i}
              drag={!i ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.76}
              onDragStart={() => {
                dragged.current = true;
              }}
              onDragEnd={(_, g) => {
                if (
                  Math.abs(g.offset.x) > threshold ||
                  Math.abs(g.velocity.x) > 440
                )
                  swipe(Math.sign(g.offset.x) || 1);
              }}
              tabIndex={i ? -1 : 0}
              aria-hidden={!!i}
              onClick={(e) => {
                if (!dragged.current || !e.detail) swipe(step % 2 ? -1 : 1);
              }}
              initial={{ scale: 0.84, opacity: 0 }}
              animate={{
                scale: 1 - 0.045 * i,
                opacity: 1,
                rotate: [-2, 6, -8][i],
                x: [0, 7, -8][i],
                y: -4 * i,
              }}
              variants={{
                throw: (d: number) => ({
                  x: 215 * d,
                  y: -18,
                  opacity: 0,
                  rotate: 32 * d,
                  transition: { duration: 0.39 / speed, ease: "easeOut" },
                }),
              }}
              exit="throw"
              transition={{
                type: "spring",
                stiffness: stiffness * speed ** 2,
                damping: damping * speed,
                mass,
              }}
              style={{
                position: "absolute",
                inset: 0,
                border: 0,
                borderRadius: 16,
                background: "#fff",
                cursor: "grab",
                textAlign: "left",
                padding: 6,
                boxShadow:
                  "0 0 0 1px #29263a0b,0 2px 6px #29263a12,0 12px 21px -8px #29263a44",
                touchAction: "pan-y",
                zIndex: -step - i,
                pointerEvents: i ? "none" : "auto",
              }}
            >
              <svg
                width="142"
                height="133"
                viewBox="0 0 142 133"
                style={{
                  display: "block",
                  borderRadius: 11,
                  background: ["#ffdc87", "#ffc5a9", "#b0dccb"][n],
                }}
                aria-hidden
              >
                <circle cx={99 - 23 * n} cy="39" r="25" fill="#fff2d7" />
                <path
                  d="M-10 92l34-43 8 7 36-34 27 32 16-14 36 54v52H-10Z"
                  fill={color}
                  opacity=".53"
                />
                <path d="M52 38l16-16 13 16-14-6-6 6-4-3Z" fill="#ffefdc" />
                <path d="M0 72q53-15 82 19t62 0v53H0Z" fill={color} />
                <path d="M5 117q55-37 86-37t61-13v78H0Z" fill={color} />
                {Array.from({ length: 10 }, (_, k) => (
                  <path
                    key={k}
                    d={
                      "M0 " +
                      (102 + k * 4) +
                      "q54 " +
                      (-17 + k) +
                      " 81 4t64 -10"
                    }
                    stroke="#ffffff88"
                    fill="none"
                  />
                ))}
              </svg>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "12px 8px",
                  gap: 5,
                  color: "#242529",
                  fontSize: 14,
                  fontWeight: 630,
                  letterSpacing: -0.4,
                }}
              >
                <MapPin size={14} color={color} />
                {names[n]}
                <MoveHorizontal
                  size={15}
                  style={{ marginLeft: "auto", opacity: 0.4 }}
                />
              </span>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
