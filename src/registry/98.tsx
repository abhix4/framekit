"use client";
import { gestureAt, useGesturePlayback } from "../trajectory";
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
import { ListMusic, Radio, AudioLines, Heart, Check } from "lucide-react";
export const info = {
  hint: "Slide or select a station",
  description:
    "Press to lift a lens and slide it down the menu. Release to confirm the selection and send a pulse across the row.",
  accent: "#3457e9",
  category: "Navigation",
  spring: [440, 30, 1],
};
const stations = ["Playlists", "Radio", "Mixes", "Favorites"];
const icons = [ListMusic, Radio, AudioLines, Heart];
const row = 40;
const nearest = (y: number) => Math.round(Math.max(0, Math.min(3, y / row)));
type Props = {
  demo?: boolean;
  active?: boolean;
  speed?: number;
  accent?: string;
  stiffness?: number;
  damping?: number;
  mass?: number;
};
export default function LiquidGlassMenu({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
  stiffness = 440,
  damping = 30,
  mass = 1,
}: Props = {}) {
  const reduced = useReducedMotion();
  const [selected, select] = useState(1);
  const [held, hold] = useState(false);
  const [pulse, trigger] = useState(0);
  const y = useMotionValue(row);
  const offset = useTransform(y, (v) => -v);
  const velocity = useVelocity(y);
  const stretch = useSpring(
    useTransform(velocity, (v) => Math.min(0.22, Math.abs(v) / 4400)),
    { stiffness: 600, damping: 33 },
  );
  const arm = useSpring(0, { stiffness: 520, damping: 28 });
  const sx = useTransform(() => 1 + 0.056 * arm.get() - stretch.get() * 0.14);
  const sy = useTransform(() => 1 + 0.15 * arm.get() + stretch.get());
  const ref = useRef<{ id: number; start: number; slid: boolean } | null>(null);
  const spring = {
    type: "spring" as const,
    stiffness: stiffness * speed ** 2,
    damping: damping * speed,
    mass,
  };
  function land(target: number, commit = true) {
    entry.current = null;
    rewind();
    hold(false);
    if (commit) {
      select(target);
      trigger((n) => n + 1);
    }
    if (reduced) y.jump(target * row);
    else animate(y, target * row, spring);
  }
  useEffect(() => arm.set(held && !reduced ? 1 : 0), [held, arm, reduced]);

  const path = [
    [0, 1],
    [130, 1],
    [341, 2.02],
    [490, 2],
    [1100, 2],
    [1310, 2.26],
    [1650, 3.025],
    [1760, 3],
    [2390, 3],
    [2580, 2.56],
    [2780, 1.53],
    [3050, 0.18],
    [3210, -0.045],
    [3390, 0],
    [3990, 0],
    [4210, 1.03],
    [4370, 1],
  ];
  const entry = useRef<number | null>(null);
  const rewind = useGesturePlayback(
    active && demo && !reduced,
    speed,
    5050,
    (ms, dt) => {
      if (ref.current) return;
      if (entry.current === null) {
        y.stop();
        entry.current = y.get() - row;
      } else if (ms < dt) entry.current = 0;
      y.set(
        gestureAt(path, ms) * row +
          entry.current * Math.max(0, 1 - ms / 345) ** 2,
      );
      const contact =
        (ms >= 85 && ms < 285) ||
        (ms >= 1040 && ms < 1640) ||
        (ms >= 2320 && ms < 3130) ||
        (ms >= 3950 && ms < 4120);
      if (held !== contact) hold(contact);
      for (const [at, index] of [
        [285, 2],
        [1640, 3],
        [3130, 0],
        [4120, 1],
      ]) {
        if (ms >= at && ms - dt < at) {
          select(index);
          trigger((n) => n + 1);
        }
      }
    },
  );
  function position(e: PointerEvent<HTMLDivElement>) {
    const bounds = e.currentTarget.getBoundingClientRect();
    const raw = ((e.clientY - bounds.top) / bounds.height) * 4 * row - row / 2;
    const edge = Math.max(0, Math.min(row * 3, raw));
    return edge + 6 * Math.tanh((raw - edge) / 14);
  }
  function release(e: PointerEvent<HTMLDivElement>, commit: boolean) {
    if (ref.current?.id !== e.pointerId) return;
    ref.current = null;
    land(commit ? nearest(position(e)) : selected, commit);
  }
  const label = {
    height: row,
    width: 184,
    padding: "0 15px",
    display: "flex",
    alignItems: "center",
    gap: 11,
    letterSpacing: "-.02em",
    fontWeight: 540,
    fontSize: 13,
    color: "white",
  };
  return (
    <div
      style={{
        width: 260,
        height: 202,
        display: "grid",
        placeItems: "center",
        position: "relative",
        overflow: "hidden",
        borderRadius: 25,
        background: accent,
        boxShadow: "0 16px 35px -14px " + accent + "55",
      }}
    >
      <motion.div
        initial={false}
        animate={{ rotate: reduced ? 0 : selected * 28 }}
        transition={{ duration: 0.84 / speed, ease: [0.2, 0.72, 0.15, 1] }}
        style={{
          position: "absolute",
          inset: -88,
          background:
            "radial-gradient(ellipse at 20% 45%,#9cf 0%,transparent 40%),radial-gradient(ellipse at 75% 78%,#fc7196,transparent 34%),repeating-radial-gradient(ellipse at top left,#0001,#fff2 20px,#fff4 23px,#1112 25px)",
        }}
      />
      <div
        style={{
          position: "relative",
          padding: 6,
          borderRadius: 25,
          background: "#17152a60",
          boxShadow: "inset 0 1px 2px #fff8,0 12px 24px #0b135544",
          backdropFilter: "blur(10px)",
        }}
      >
        <div
          role="group"
          aria-label="Stations"
          style={{
            position: "relative",
            touchAction: "none",
            userSelect: "none",
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const start = position(e);
            ref.current = { start, id: e.pointerId, slid: false };
            hold(true);
            if (reduced) y.jump(nearest(start) * row);
            else animate(y, nearest(start) * row, spring);
          }}
          onPointerMove={(e) => {
            const press = ref.current;
            if (!press || press.id !== e.pointerId) return;
            const next = position(e);
            if (!press.slid && Math.abs(next - press.start) < 3) return;
            if (!press.slid) {
              y.stop();
              press.slid = true;
            }
            y.set(next);
          }}
          onPointerUp={(e) => release(e, true)}
          onPointerCancel={(e) => release(e, false)}
          onLostPointerCapture={(e) => release(e, false)}
        >
          {icons.map((Icon, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === selected}
              onClick={(e) => {
                if (!e.detail) land(i);
              }}
              onKeyDown={(e) => {
                if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key))
                  return;
                e.preventDefault();
                const next =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? 3
                      : (i + (e.key === "ArrowDown" ? 1 : 3)) % 4;
                const btn = e.currentTarget.parentElement?.children[
                  next
                ] as HTMLButtonElement;
                btn.focus();
                land(next);
              }}
              style={{
                ...label,
                borderRadius: 20,
                background: "none",
                border: 0,
                opacity: 0.9,
              }}
            >
              <Icon size={16} />
              {stations[i]}
            </button>
          ))}
          <motion.div
            aria-hidden
            style={{
              y,
              scaleX: reduced ? 1 : sx,
              scaleY: reduced ? 1 : sy,
              position: "absolute",
              top: 0,
              left: 0,
              width: 184,
              height: row,
              overflow: "hidden",
              pointerEvents: "none",
              borderRadius: 21,
              background: "linear-gradient(145deg,#faffff,#e6edff 62%,#f3f8ff)",
              boxShadow:
                "inset 0 2px 3px white,inset 0 -2px 3px #65739544,0 4px 10px #11224436,0 0 1px white",
            }}
          >
            <motion.div style={{ y: offset }}>
              {icons.map((Icon, i) => (
                <div
                  key={i}
                  style={{ ...label, color: "#141927", fontWeight: 620 }}
                >
                  <Icon size={16} color={accent} />
                  {stations[i]}
                  {selected === i && (
                    <motion.span
                      initial={reduced ? false : { scale: 0.15, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ ...spring, delay: 0.08 / speed }}
                      style={{ marginLeft: "auto", color: accent }}
                    >
                      <Check size={16} strokeWidth={2.5} />
                    </motion.span>
                  )}
                </div>
              ))}
            </motion.div>
            {pulse > 0 && !reduced && (
              <motion.span
                key={pulse}
                initial={{ scale: 0.16, opacity: 0.28 }}
                animate={{ scale: 5.6, opacity: 0 }}
                transition={{ duration: 0.54 / speed, ease: "easeOut" }}
                style={{
                  background: accent,
                  borderRadius: "100%",
                  position: "absolute",
                  right: 4,
                  top: -13,
                  width: 66,
                  height: 66,
                }}
              />
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
