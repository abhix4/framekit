"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ListMusic, Radio, AudioLines, Heart } from "lucide-react";
export const info = {
  hint: "Select a station",
  description:
    "A translucent selection slides between stations, magnifying the light behind the menu.",
  accent: "#0057db",
  category: "Navigation",
};
export default function LiquidGlassMenu({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: { demo?: boolean; active?: boolean; speed?: number; accent?: string } = {}) {
  const [selected, set] = useState(1);
  useEffect(() => {
    if (!active || !demo) return;
    const t = setInterval(() => set((v) => (v + 1) % 4), 1300 / speed);
    return () => clearInterval(t);
  }, [demo, active, speed]);
  return (
    <div
      style={{
        width: 253,
        height: 197,
        display: "grid",
        placeItems: "center",
        position: "relative",
        overflow: "hidden",
        borderRadius: 24,
        background: accent,
        boxShadow: "0 16px 35px -14px " + accent + "55",
      }}
    >
      <motion.div
        animate={{ rotate: 30 * selected }}
        transition={{ duration: 0.7 / speed }}
        style={{
          position: "absolute",
          inset: -88,
          background:
            "radial-gradient(ellipse at 20% 45%,#9cf 0%,transparent 40%),radial-gradient(ellipse at 75% 78%,#fa5c9a,transparent 32%),repeating-radial-gradient(ellipse at top left,#0001,#fff2 20px,#fff4 23px,#1112 25px)",
        }}
      />
      <div
        style={{
          position: "relative",
          padding: 6,
          borderRadius: 24,
          background: "#17152a40",
          boxShadow: "inset 0 1px 2px #fff8,0 12px 24px #0b135522",
          backdropFilter: "blur(7px)",
        }}
      >
        <motion.div
          initial={false}
          animate={{ y: 37 * selected }}
          transition={{
            type: "spring",
            stiffness: 390 * speed ** 2,
            damping: 25 * speed,
          }}
          style={{
            position: "absolute",
            width: 162,
            height: 37,
            background: "#ffffff48",
            borderRadius: 19,
            boxShadow:
              "inset 0 1px 2px #fffc,inset 0 -1px 2px #fff7,0 3px 7px #0001",
          }}
        />
        {[ListMusic, Radio, AudioLines, Heart].map((Icon, i) => (
          <button
            key={i}
            onClick={() => set(i)}
            aria-pressed={i === selected}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              paddingLeft: 14,
              height: 37,
              width: 162,
              color: "white",
              fontWeight: 560,
              fontSize: 13,
              position: "relative",
            }}
          >
            <Icon size={16} />
            {["Playlists", "Radio", "Mixes", "Favorites"][i]}
          </button>
        ))}
      </div>
    </div>
  );
}
