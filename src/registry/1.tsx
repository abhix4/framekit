"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { House, Compass, Heart, UserRound } from "lucide-react";

export const info = {
  hint: "Tap or drag between tabs",
  description:
    "A raised glass lens refracts the icons under your finger. It stretches with motion, resists the ends and springs into its final slot.",
  accent: "#007aff",
  category: "Navigation",
  spring: [500, 33, 1],
};
const icons = [House, Compass, Heart, UserRound];
const labels = ["Home", "Explore", "Saved", "Profile"];
const slot = 68;
const nearest = (x: number) => Math.max(0, Math.min(3, Math.round(x / slot)));
const tab = {
  display: "grid",
  justifyItems: "center",
  alignContent: "center",
  width: slot,
  height: 56,
  gap: 3,
  fontSize: 10.5,
  fontWeight: 600,
  letterSpacing: "-.025em",
  lineHeight: 1.15,
};
function Mark({ i, filled = false }: { i: number; filled?: boolean }) {
  const Icon = icons[i];
  return (
    <>
      <Icon
        size={22}
        strokeWidth={2.1}
        fill={filled && i !== 1 ? "currentColor" : "none"}
      />
      {labels[i]}
    </>
  );
}
export default function LiquidTabBar({
  demo = false,
  accent = info.accent,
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
  const reduced = useReducedMotion();
  const [selected, select] = useState(0);
  const [down, press] = useState(false);
  const pointer = useRef<{ id: number; origin: number; drag: boolean } | null>(
    null,
  );
  const x = useMotionValue(0);
  // Keep the second row registered to the icons beneath the moving mask.
  const counter = useTransform(x, (v) => -v);
  const velocity = useVelocity(x);
  const strain = useTransform(velocity, (v) =>
    Math.min(0.19, Math.abs(v) * 0.00026),
  );
  const stretch = useSpring(strain, { stiffness: 560, damping: 30 });
  const pressure = useSpring(0, { stiffness: 590, damping: 31 });
  const width = useTransform(() => 1 + pressure.get() * 0.18 + stretch.get());
  const height = useTransform(
    () => 1 + pressure.get() * 0.17 - stretch.get() * 0.32,
  );
  const correction = useTransform(
    () => (1 + 0.14 * pressure.get()) / width.get(),
  );
  const raised = useTransform(pressure, [0, 1], [0, 1]);
  const spring = {
    type: "spring",
    stiffness: stiffness * speed * speed,
    damping: damping * speed,
    mass,
  } as const;
  const choose = (i: number) => {
    press(false);
    select(i);
    if (reduced) x.jump(i * slot);
    else animate(x, i * slot, spring);
  };
  useEffect(() => {
    pressure.set(down && !reduced ? 1 : 0);
  }, [down, reduced, pressure]);
  useEffect(() => {
    if (!active || !demo || reduced) return;
    const animation = animate(
      x,
      [0, 0, 30, 72, 135, 209, 201, 204, 204, 65, 68, 68, 0, 0],
      {
        duration: 4.45 / speed,
        times: [
          0, 0.075, 0.148, 0.195, 0.285, 0.375, 0.414, 0.48, 0.575, 0.66, 0.725,
          0.8, 0.897, 1,
        ],
        ease: "easeInOut",
        repeat: Infinity,
        onUpdate: (v) => select(nearest(v)),
      },
    );
    const play = () =>
      [70, 1800, 2530, 2720, 3550, 3690].map((t, i) =>
        window.setTimeout(() => press(i % 2 === 0), t / speed),
      );
    let timers = play();
    const loop = window.setInterval(() => {
      timers = play();
    }, 4450 / speed);
    return () => {
      animation.stop();
      clearInterval(loop);
      timers.forEach(clearTimeout);
      if (!pointer.current) {
        press(false);
        animate(x, nearest(x.get()) * slot, { duration: 0.16 / speed });
      }
    };
  }, [active, demo, reduced, speed, x]);
  function position(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const n = slot * (((e.clientX - r.left) * 4) / r.width - 0.5);
    const edge = Math.max(0, Math.min(3 * slot, n));
    return edge + 9 * Math.tanh((n - edge) / 16);
  }
  function cancel(e: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== e.pointerId) return;
    pointer.current = null;
    choose(selected);
  }
  return (
    <div
      style={{
        padding: 6,
        borderRadius: 50,
        background: "linear-gradient(180deg,#fff,#fbfbfc)",
        boxShadow:
          "inset 0 0 0 1px white,0 1px 3px #13132412,0 7px 19px -5px #22242e28,0 22px 32px -18px #1d192824",
      }}
    >
      <div
        role="group"
        aria-label="Destinations"
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          const origin = position(e);
          pointer.current = { origin, id: e.pointerId, drag: false };
          e.currentTarget.setPointerCapture(e.pointerId);
          press(true);
          const target = nearest(origin) * slot;
          if (reduced) x.jump(target);
          else animate(x, target, spring);
        }}
        onPointerMove={(e) => {
          const p = pointer.current;
          if (!p || p.id !== e.pointerId) return;
          const next = position(e);
          if (!p.drag && Math.abs(next - p.origin) < 3) return;
          if (!p.drag) {
            p.drag = true;
            x.stop();
          }
          x.set(next);
        }}
        onPointerUp={(e) => {
          if (pointer.current?.id !== e.pointerId) return;
          pointer.current = null;
          choose(nearest(position(e)));
        }}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onKeyDown={(e) => {
          const i = Array.from(
            e.currentTarget.querySelectorAll("button"),
          ).indexOf(e.target as HTMLButtonElement);
          const next: Record<string, number> = {
            Home: 0,
            End: 3,
            ArrowRight: (i + 1) % 4,
            ArrowLeft: (i + 3) % 4,
          };
          if (e.key in next) {
            e.preventDefault();
            choose(next[e.key]);
            e.currentTarget.querySelectorAll("button")[next[e.key]].focus();
          }
        }}
        style={{
          display: "flex",
          position: "relative",
          touchAction: "pan-y",
          userSelect: "none",
        }}
      >
        {icons.map((_, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={selected === i}
            onClick={(e) => {
              if (e.detail === 0) choose(i);
            }}
            style={{
              ...tab,
              color: "#141519",
              border: "none",
              background: "transparent",
              padding: 0,
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
              borderRadius: 40,
            }}
          >
            <Mark i={i} />
          </button>
        ))}
        <motion.div
          aria-hidden
          style={{
            x,
            scaleX: reduced ? 1 : width,
            scaleY: reduced ? 1 : height,
            pointerEvents: "none",
            position: "absolute",
            top: 0,
            left: 0,
            height: 56,
            width: slot,
            borderRadius: 40,
            background: "linear-gradient(160deg,#f2f2f4,#e9e9ed)",
          }}
        >
          <motion.div
            style={{
              opacity: raised,
              position: "absolute",
              inset: 0,
              borderRadius: "inherit",
              background:
                "linear-gradient(155deg,#fff,#f6f8fe 45%,#e2e7f0 81%,white)",
              boxShadow:
                "inset 0 0 0 1px #fff,inset 0 3px 6px #25253c12,inset 0 -4px 5px white,0 5px 10px #15153324,0 0 1px 1px #393a521c",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "inherit",
              overflow: "hidden",
            }}
          >
            <motion.div
              style={{ width: slot, scaleX: reduced ? 1 : correction }}
            >
              <motion.div
                style={{
                  display: "flex",
                  width: slot * 4,
                  x: counter,
                  color: accent,
                }}
              >
                {labels.map((label, i) => (
                  <span style={tab} key={label}>
                    <Mark i={i} filled />
                  </span>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
