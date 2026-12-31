"use client";
import { useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MapPin, ZoomOut, ZoomIn } from "lucide-react";

export const info = {
  hint: "Tap a destination",
  description: "Zoom from a city overview to the destination pin and back.",
  accent: "#d7fc4d",
  category: "Transitions",
  ease: [0.54, 0, 0.16, 1] as [number, number, number, number],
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
export default function ZoomTransition({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [zoomed, zoom] = useState(false);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      zoom((v) => !v);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  return (
    <button
      onClick={() => zoom((v) => !v)}
      aria-pressed={zoomed}
      aria-label="Zoom to destination"
      style={{
        ...button,
        background: "#1c2024",
        width: 246,
        height: 180,
        borderRadius: 24,
        color: "#fff",
        position: "relative",
        overflow: "hidden",
        boxShadow: "0 12px 30px -12px #080b1b40",
      }}
    >
      <motion.svg
        viewBox="0 0 246 180"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          transformOrigin: "167px 83px",
        }}
        initial={false}
        animate={{
          scale: zoomed ? 2.6 : 1,
          x: zoomed ? -44 : 0,
          y: zoomed ? 5 : 0,
        }}
        transition={{ duration: duration * 1.6, ease }}
      >
        <g transform="rotate(-24 130 98)" stroke="#34393e" strokeWidth="2">
          {Array.from({ length: 20 }, (_, i) => (
            <path
              key={i}
              d={
                "M" + (i * 19 - 54) + " -100v400 M-80 " + (i * 15 - 62) + "h420"
              }
            />
          ))}
          <rect x="82" y="16" width="36" height="46" fill="#304939" />
          <rect x="170" y="103" width="35" height="26" fill="#304939" />
          <path
            d="M-50 119Q44 71 108 122T286 99"
            stroke="#234765"
            strokeWidth="18"
            fill="none"
          />
          <path
            d="M67 -60V248M146 -60V248M-45 74H290"
            stroke="#42474d"
            strokeWidth="4"
          />
        </g>
        <path
          d="M52 120L78 108L71 93L134 65L147 92L167 83"
          vectorEffect="non-scaling-stroke"
          stroke={accent}
          opacity=".75"
          strokeDasharray="2 4"
          strokeWidth={2}
          fill="none"
        />
        <motion.path
          initial={false}
          animate={{ pathLength: zoomed ? 1 : 0.74 }}
          transition={{ duration: duration * 1.42, ease }}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          d="M52 120L78 108L71 93L134 65L147 92L167 83"
          stroke={accent}
          strokeWidth="3"
          fill="none"
          strokeLinejoin="round"
        />
        <circle
          cx="52"
          cy="120"
          r="5"
          stroke="white"
          strokeWidth="2"
          fill={accent}
        />
      </motion.svg>
      <motion.div
        initial={false}
        animate={{ x: zoomed ? -44 : 0, y: zoomed ? 5 : 0 }}
        transition={{ duration: duration * 1.6, ease }}
        style={{ position: "absolute", left: 151, top: 51 }}
      >
        {zoomed && !reduced && (
          <motion.span
            initial={{ opacity: 0.65, scale: 0.3 }}
            animate={{ opacity: 0, scale: 3.1 }}
            transition={{
              duration: duration * 1.25,
              delay: duration * 0.94,
              ease: "easeOut",
            }}
            style={{
              position: "absolute",
              width: 21,
              height: 21,
              left: 5,
              top: 21,
              borderRadius: "50%",
              background: accent,
            }}
          />
        )}
        <motion.div
          initial={false}
          animate={{ y: zoomed && !reduced ? [0, -11, 0, -3, 0] : 0 }}
          transition={{
            duration: duration * 0.92,
            delay: zoomed ? duration * 0.95 : 0,
            ease: "easeInOut",
          }}
        >
          <MapPin size={32} fill={accent} color="#171a1b" />
        </motion.div>
      </motion.div>
      <span
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          display: "grid",
          placeItems: "center",
          width: 30,
          height: 30,
          borderRadius: 16,
          background: "#15171dca",
        }}
      >
        {zoomed ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
      </span>
      <span
        style={{
          position: "absolute",
          bottom: 13,
          left: 14,
          fontSize: 11,
          fontWeight: 560,
          borderRadius: 22,
          padding: "7px 10px",
          background: "#101214d9",
        }}
      >
        <motion.span
          key={Number(zoomed)}
          style={{ display: "block" }}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration * 0.65, ease }}
        >
          {zoomed ? "City museum" : "12 min walk"}
        </motion.span>
      </span>
    </button>
  );
}
