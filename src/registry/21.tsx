"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  Image as Picture,
  Camera,
  Mic,
  Paperclip,
  Type,
} from "lucide-react";

export const info = {
  hint: "Tap the center to open",
  description:
    "Fan out shortcuts in an arc, then pull the selected tool into the center.",
  accent: "#675afa",
  category: "Navigation",
  spring: [440, 22, 1],
};
export default function RadialMenu({
  demo = false,
  accent = "#675afa",
  speed = 1,
  active = true,
  stiffness = 440,
  damping = 22,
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
  const center = { display: "grid", placeItems: "center" };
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

  const [open, expand] = useState(false),
    [current, set] = useState(-1);
  const trigger = useRef<HTMLButtonElement>(null);
  const [highlight, point] = useState(-1);
  const touch = useRef<{
    id: number;
    startX: number;
    startY: number;
    drag: boolean;
  } | null>(null);
  function nearest(e: React.PointerEvent<HTMLButtonElement>) {
    const r = e.currentTarget.parentElement!.getBoundingClientRect();
    const x = ((e.clientX - r.left) * 273) / r.width - 136.5,
      y = ((e.clientY - r.top) * 218) / r.height - 162;
    if (Math.hypot(x, y) < 45 || Math.hypot(x, y) > 153 || y > 44) return -1;
    return Math.round((Math.atan2(Math.max(0, -y), -x) / Math.PI) * 4);
  }
  function cancel(e: React.PointerEvent<HTMLButtonElement>) {
    if (touch.current?.id === e.pointerId) {
      touch.current = null;
      point(-1);
      expand(false);
    }
  }
  const icons = [Type, Paperclip, Camera, Mic, Picture];
  const labels = ["Text", "Attach", "Camera", "Voice", "Photo"];
  const Tool = icons[current] ?? Plus;
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [260, () => expand(true)],
      [
        1640,
        () => {
          expand(false);
          set(2);
        },
      ],
      [
        2800,
        () => {
          set(-1);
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
    <div
      style={{ ...center, width: 273, height: 218, position: "relative" }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          expand(false);
          trigger.current?.focus();
        }
        if (open && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
          e.preventDefault();
          const items = Array.from(
            e.currentTarget.querySelectorAll("button"),
          ).slice(1);
          const i = items.indexOf(e.target as HTMLButtonElement);
          items[
            i < 0 ? 2 : (i + (e.key === "ArrowRight" ? 1 : 4)) % 5
          ]?.focus();
        }
      }}
    >
      <motion.button
        aria-label={labels[current] || "Add"}
        aria-expanded={open}
        ref={trigger}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          touch.current = {
            id: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            drag: false,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const t = touch.current;
          if (!t || t.id !== e.pointerId) return;
          if (
            !t.drag &&
            Math.hypot(e.clientX - t.startX, e.clientY - t.startY) < 6
          )
            return;
          t.drag = true;
          expand(true);
          point(nearest(e));
        }}
        onPointerUp={(e) => {
          const t = touch.current;
          if (!t || t.id !== e.pointerId) return;
          touch.current = null;
          point(-1);
          if (!t.drag) {
            expand(!open);
            return;
          }
          const choice = nearest(e);
          if (choice >= 0) set(choice);
          expand(false);
        }}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onClick={(e) => {
          if (!e.detail) expand(!open);
        }}
        animate={{
          y: open ? 53 : 0,
          rotate: open ? 135 : 0,
          backgroundColor: open ? "#18191a" : accent,
        }}
        transition={spring}
        whileTap={{ scale: 0.9 }}
        style={{
          ...action,
          ...panel,
          width: 58,
          height: 58,
          borderRadius: 40,
          color: "white",
          position: "absolute",
          zIndex: 2,
          touchAction: "none",
        }}
      >
        {open ? <Plus size={27} /> : <Tool size={27} />}
      </motion.button>
      <AnimatePresence>
        {open &&
          icons.map((Icon, i) => {
            const angle = (i / 4) * Math.PI;
            return (
              <motion.button
                key={i}
                aria-label={labels[i]}
                onClick={() => {
                  set(i);
                  trigger.current?.focus();
                  expand(false);
                }}
                initial={{ x: 0, y: 53, scale: 0, rotate: (2 - i) * -18 }}
                animate={{
                  x: -Math.cos(angle) * 91,
                  y: 53 - Math.sin(angle) * 91,
                  scale: highlight === i ? 1.19 : 1,
                  rotate: 0,
                  color: highlight === i ? accent : "#17181a",
                }}
                exit={{
                  x: 0,
                  y: 16,
                  scale: 0,
                  transition: {
                    duration: 0.16 / speed,
                    delay: (Math.abs(2 - i) * 0.012) / speed,
                  },
                }}
                transition={{
                  ...spring,
                  delay: (Math.abs(2 - i) * 0.031) / speed,
                  scale: spring,
                }}
                whileHover={{ scale: 1.13 }}
                whileTap={{ scale: 0.9 }}
                style={{
                  ...action,
                  ...panel,
                  position: "absolute",
                  width: 46,
                  height: 46,
                }}
              >
                <Icon size={20} />
              </motion.button>
            );
          })}
      </AnimatePresence>
    </div>
  );
}
