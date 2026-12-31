"use client";
import { useState, useEffect, useRef, type PointerEvent } from "react";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { MessageSquareText, Search, FolderClosed, Layers } from "lucide-react";

export const info = {
  hint: "Hold a destination, then slide",
  description:
    "The highlight glides under a held finger. A floating caption trails the touch and changes width as you pass each destination.",
  accent: "#161617",
  category: "Navigation",
  spring: [640, 42, 1],
};
const labels = ["Chats", "Search", "Projects", "Library"];
const widths = [53, 61, 70, 60];
const pitch = 62.5;
const nearest = (x: number) => Math.min(3, Math.max(0, Math.round(x / pitch)));
function location(e: PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  const px = (((e.clientX - r.left) / r.width) * 4 - 0.5) * pitch;
  const clamped = Math.max(0, Math.min(3 * pitch, px));
  return clamped + 8 * Math.tanh((px - clamped) / 18);
}
export default function LongPressNavigation({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  stiffness = 640,
  damping = 42,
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
  const reduced = useReducedMotion();
  const [selected, select] = useState(0);
  const [held, hold] = useState(false);
  const [index, focus] = useState(0);
  const pointer = useRef<{
    id: number;
    at: number;
    timer: number;
    held: boolean;
  } | null>(null);
  const spring = {
    type: "spring",
    stiffness: stiffness * speed * speed,
    damping: damping * speed,
    mass,
  } as const;
  const x = useMotionValue(0);
  const caption = useSpring(x, { stiffness: 880, damping: 40 });
  const skew = useTransform(() =>
    Math.max(-3.5, Math.min(3.5, (x.get() - caption.get()) * 0.16)),
  );
  useMotionValueEvent(x, "change", (v) => focus(nearest(v)));
  const settle = (next: number) => {
    if (pointer.current) clearTimeout(pointer.current.timer);
    pointer.current = null;
    hold(false);
    select(next);
    if (reduced) x.jump(next * pitch);
    else animate(x, next * pitch, spring);
  };
  function cancel(e: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id === e.pointerId) settle(selected);
  }
  useEffect(() => () => clearTimeout(pointer.current?.timer), []);
  useEffect(() => {
    if (!active || !demo || reduced) return;
    // Positions of the label sampled from the first outward pass and its reverse.
    const track = [
      [0, 0],
      [0.24, 0],
      [0.36, 0.12],
      [0.45, 0.75],
      [0.58, 0.96],
      [0.7, 1.05],
      [0.82, 1.12],
      [0.93, 1.77],
      [1.05, 1.99],
      [1.17, 2.07],
      [1.28, 2.49],
      [1.4, 2.9],
      [1.52, 3.01],
      [1.75, 3.06],
      [1.98, 3.02],
      [2.1, 2.94],
      [2.22, 2.29],
      [2.33, 2.07],
      [2.45, 2.02],
      [2.57, 1.97],
      [2.68, 1.35],
      [2.8, 1.08],
      [3.03, 1],
      [3.15, 0.75],
      [3.27, 0.19],
      [3.38, 0.06],
      [3.55, 0],
      [4.1, 0],
    ];
    const play = animate(
      x,
      track.map(([, i]) => i * pitch),
      {
        duration: 4.1 / speed,
        times: track.map(([t]) => t / 4.1),
        ease: "linear",
        repeat: Infinity,
      },
    );
    const script = () => [
      window.setTimeout(() => hold(true), 160 / speed),
      window.setTimeout(() => {
        hold(false);
        select(0);
      }, 3540 / speed),
    ];
    let timers = script();
    const loop = window.setInterval(() => {
      timers = script();
    }, 4100 / speed);
    return () => {
      play.stop();
      clearInterval(loop);
      timers.forEach(clearTimeout);
      if (!pointer.current) {
        hold(false);
        select(nearest(x.get()));
        animate(x, nearest(x.get()) * pitch, { duration: 0.18 / speed });
      }
    };
  }, [active, demo, x, reduced, speed]);
  return (
    <div
      style={{
        width: 266,
        padding: "11px 8px",
        position: "relative",
        borderRadius: 33,
        background: "#fff",
        boxShadow:
          "0 15px 26px -12px #14162225,0 4px 10px -5px #1416221e,0 0 0 1px #10101909",
      }}
    >
      <AnimatePresence>
        {held && (
          <motion.div
            initial={{ opacity: 0, scale: 0.65, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0, width: widths[index] }}
            exit={{ opacity: 0, scale: 0.67, y: 9 }}
            transition={
              reduced
                ? { duration: 0 }
                : {
                    ...spring,
                    opacity: { duration: 0.1 / speed },
                    width: { type: "spring", stiffness: 710, damping: 35 },
                  }
            }
            style={{
              x: reduced ? x : caption,
              rotate: reduced ? 0 : skew,
              translateX: "-50%",
              width: widths[index],
              height: 25,
              position: "absolute",
              left: 39.25,
              bottom: 69,
              pointerEvents: "none",
              borderRadius: 24,
              display: "grid",
              placeItems: "center",
              background: accent,
              color: "#fff",
              boxShadow: "0 3px 8px #1414201c",
              fontSize: 11,
              fontWeight: 530,
              letterSpacing: "-.01em",
              transformOrigin: "50% 100%",
            }}
          >
            <AnimatePresence initial={false}>
              <motion.span
                key={index}
                initial={{ opacity: 0, scale: 0.85, y: 2 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: -2 }}
                transition={{ duration: reduced ? 0 : 0.1 / speed }}
                style={{ position: "absolute" }}
              >
                {labels[index]}
              </motion.span>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          position: "relative",
          touchAction: "pan-y",
          userSelect: "none",
          WebkitTouchCallout: "none",
        }}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          const at = location(e);
          e.currentTarget.setPointerCapture(e.pointerId);
          const timer = window.setTimeout(() => {
            const p = pointer.current;
            if (!p) return;
            p.held = true;
            hold(true);
            x.stop();
            x.set(p.at);
          }, 360 / speed);
          pointer.current = { id: e.pointerId, at, timer, held: false };
          if (reduced) x.jump(nearest(at) * pitch);
          else animate(x, nearest(at) * pitch, spring);
        }}
        onPointerMove={(e) => {
          const p = pointer.current;
          if (!p || e.pointerId !== p.id) return;
          p.at = location(e);
          if (p.held) x.set(p.at);
        }}
        onPointerUp={(e) => {
          if (pointer.current?.id !== e.pointerId) return;
          const r = e.currentTarget.getBoundingClientRect();
          const outside =
            e.clientY < r.top - r.height || e.clientY > r.bottom + r.height;
          settle(outside ? selected : nearest(location(e)));
        }}
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
        onKeyDown={(e) => {
          const tabs = e.currentTarget.querySelectorAll("button");
          const i = Array.from(tabs).indexOf(e.target as HTMLButtonElement);
          const keys: Record<string, number> = {
            Home: 0,
            End: 3,
            ArrowLeft: (i + 3) % 4,
            ArrowRight: (i + 1) % 4,
          };
          if (e.key in keys) {
            e.preventDefault();
            const next = keys[e.key];
            settle(next);
            tabs[next].focus();
          }
        }}
      >
        <motion.div
          initial={false}
          animate={{ scaleX: held ? 1.21 : 1, scaleY: held ? 1.06 : 1 }}
          transition={reduced ? { duration: 0 } : spring}
          style={{
            x,
            position: "absolute",
            background: "#eeeef0",
            width: 54,
            height: 35,
            left: 4.25,
            borderRadius: 25,
          }}
        />
        {[MessageSquareText, Search, FolderClosed, Layers].map((Icon, i) => (
          <motion.button
            type="button"
            key={i}
            aria-label={labels[i]}
            aria-pressed={selected === i}
            onClick={(e) => {
              if (e.detail === 0) settle(i);
            }}
            initial={false}
            animate={{
              color: index === i ? accent : "#64656a",
              scale: held && index === i ? 1.08 : 1,
            }}
            transition={reduced ? { duration: 0 } : spring}
            style={{
              padding: 0,
              border: "none",
              background: "transparent",
              display: "grid",
              placeItems: "center",
              touchAction: "pan-y",
              width: "25%",
              height: 40,
              cursor: "pointer",
              position: "relative",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            <Icon
              size={19.5}
              strokeWidth={index === i ? 2.25 : 1.9}
              fill={index === i ? accent + "20" : "none"}
            />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
