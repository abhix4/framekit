"use client";
import { useRef, useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Timer, Goal, Footprints } from "lucide-react";

export const info = {
  hint: "Swipe between pages",
  description: "Drag the widget carousel and release to snap to a page.",
  accent: "#fc7846",
  category: "Transitions",
  threshold: 44,
  ease: [0.15, 0.85, 0.22, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
  threshold?: number;
};

const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function SwipePage({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
  threshold = info.threshold,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;

  const [page, setPage] = useState(0);
  const [drag, setDrag] = useState(0);
  const anchor = useRef<{ x: number; width: number; time: number } | null>(
    null,
  );
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setPage((v) => (v + 1) % 3);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const pages = ["Focus timer", "Weekly goal", "Daily steps"];
  const colors = [accent, "#805ee5", "#25ae7a"];
  const snap = (i: number) => setPage(Math.max(0, Math.min(2, i)));
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 249,
        padding: "15px 0",
        overflow: "hidden",
        color: "#222326",
        userSelect: "none",
      }}
    >
      <div
        tabIndex={0}
        role="group"
        aria-label="Widgets"
        style={{ touchAction: "pan-y", cursor: "grab" }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            snap(page + (e.key === "ArrowLeft" ? -1 : 1));
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          anchor.current = {
            x: e.clientX,
            width: e.currentTarget.getBoundingClientRect().width,
            time: e.timeStamp,
          };
        }}
        onPointerMove={(e) => {
          const a = anchor.current;
          if (!a) return;
          const dx = ((e.clientX - a.x) * 247) / a.width;
          setDrag(
            (page === 0 && dx > 0) || (page === 2 && dx < 0) ? dx * 0.23 : dx,
          );
        }}
        onPointerUp={(e) => {
          const a = anchor.current;
          if (!a) return;
          const dx = ((e.clientX - a.x) * 247) / a.width;
          if (
            Math.abs(dx) > threshold ||
            Math.abs(dx) / Math.max(1, e.timeStamp - a.time) > 0.48
          )
            snap(page - Math.sign(dx));
        }}
        onLostPointerCapture={() => {
          setDrag(0);
          anchor.current = null;
        }}
      >
        <div
          style={{
            textAlign: "center",
            fontSize: 13,
            fontWeight: 620,
            marginBottom: 14,
          }}
        >
          {pages[page]}
        </div>
        <motion.div
          initial={false}
          animate={{ x: 44 - page * 199 + drag }}
          transition={{ duration: drag ? 0 : duration, ease }}
          style={{ display: "flex", gap: 40 }}
        >
          {pages.map((name, i) => (
            <div
              key={name}
              style={{
                display: "grid",
                placeItems: "center",
                flex: "0 0 159px",
                height: 101,
                borderRadius: 23,
                background:
                  "linear-gradient(145deg,color-mix(in srgb, white 23%, " +
                  colors[i] +
                  ")," +
                  colors[i] +
                  ")",
                color: "white",
                boxShadow: "0 8px 15px -10px " + colors[i],
              }}
            >
              <div
                style={{
                  textAlign: "center",
                  fontSize: 30,
                  letterSpacing: "-1px",
                  fontWeight: 610,
                }}
              >
                {["25:00", "68%", "8,230"][i]}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    fontSize: 11,
                    letterSpacing: "-.1px",
                    marginTop: 6,
                  }}
                >
                  {
                    [
                      <Timer key={0} size={15} />,
                      <Goal key={1} size={15} />,
                      <Footprints key={2} size={15} />,
                    ][i]
                  }
                  {["Focus", "On track", "Steps"][i]}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 12,
        }}
      >
        {pages.map((name, i) => (
          <button
            aria-label={name}
            aria-pressed={page === i}
            style={{ ...button, padding: 5 }}
            key={name}
            onClick={() => snap(i)}
          >
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: 6,
                background: page === i ? "#252526" : "#d6d6da",
              }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
