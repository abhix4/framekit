"use client";

import { useState, useEffect, useRef, type PointerEvent } from "react";
import {
  animate,
  motion,
  AnimatePresence,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const info = {
  hint: "Pick a personality",
  description:
    "Swipe between personalities. Each character follows your pointer and reacts to the swipe.",
  accent: "#8686ff",
  category: "Inputs",
  threshold: 33,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  active?: boolean;
  accent?: string;
  speed?: number;
  threshold?: number;
  ease?: [number, number, number, number];
};

const personalities = ["Dreamer", "Challenger", "Explorer"];
const quotes = [
  "What if we tried it this way?",
  "Stay sharp. One more rep.",
  "Let’s see where this leads.",
];
const wrap = (n: number) => ((n % 3) + 3) % 3;
const spacing = 151;

function Face({
  index,
  color,
  cursor,
  lookX,
  lookY,
  blink,
}: {
  index: number;
  color: string;
  cursor: MotionValue<number>;
  lookX: MotionValue<number>;
  lookY: MotionValue<number>;
  blink: MotionValue<number>;
}) {
  const distance = useTransform(cursor, (c) => wrap(index - c + 1.5) - 1.5);
  const x = useTransform(distance, (d) => spacing * d);
  const y = useTransform(distance, (d) => Math.abs(d) * 9);
  const opacity = useTransform(
    distance,
    [-1.1, -0.9, -0.38, 0, 0.38, 0.9, 1.1],
    [0, 0.28, 0.86, 1, 0.86, 0.28, 0],
  );
  const scale = useTransform(distance, (d) => 1 - 0.2 * Math.abs(d));
  const eyesX = useTransform(() => lookX.get() * 0.85 - distance.get() * 8);
  const eyesY = useTransform(() => lookY.get() * 0.75);
  const eyePath =
    index === 0
      ? "M-7 0a7 11 0 1 0 14 0a7 11 0 1 0-14 0"
      : index === 1
        ? "M-12-4C-12-8 -9-8 -6-7L8-4Q14-3 12 2Q4 14-8 4Q-12 0-12-4Z"
        : "M-8 0a8 9 0 1 0 16 0a8 9 0 1 0-16 0";
  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: "absolute",
        width: 98,
        height: 96,
        left: 75,
        top: 17,
        x,
        y,
        scale,
        opacity,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: index === 1 ? "40% 40% 50% 50%" : "50%",
          filter: "blur(1.4px)",
          background:
            "radial-gradient(ellipse at 56% -12%,color-mix(in srgb," +
            color +
            " 56%,white),transparent 58%),linear-gradient(" +
            color +
            " 0%,color-mix(in srgb," +
            color +
            " 78%,#1a1b28) 44%,#17181e 98%)",
          boxShadow:
            "0 -8px 30px -8px color-mix(in srgb," +
            color +
            " 52%,transparent),inset 0 2px 5px #ffffff3a,inset 0 -12px 19px #14151aba",
        }}
      />
      <motion.svg
        viewBox="0 0 98 96"
        width={98}
        height={96}
        style={{
          position: "absolute",
          overflow: "visible",
          x: eyesX,
          y: eyesY,
        }}
      >
        <motion.g style={{ scaleY: blink, transformOrigin: "center" }}>
          {[-1, 1].map((sign) => (
            <g
              key={sign}
              transform={
                "translate(" +
                (49 + (index === 1 ? 16 : 13) * sign) +
                " 41) scale(" +
                -sign +
                " 1)"
              }
            >
              <path d={eyePath} fill="#f5f7ff" fillOpacity={0.94} />
            </g>
          ))}
        </motion.g>
        {index === 2 && (
          <g fill="#c9fcff2e" stroke="#f2ffff" strokeWidth={2.2}>
            <circle cx={35} cy={41} r={12} />
            <circle cx={63} cy={41} r={12} />
            <path d="M47 40Q49 38 51 40" fill="none" />
          </g>
        )}
      </motion.svg>
    </motion.div>
  );
}

export default function PersonalityPicker({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
  threshold = info.threshold,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 1 / speed : 0;
  const position = useMotionValue(0),
    blink = useMotionValue(1);
  const lookX = useSpring(0, { stiffness: 190, damping: 22 }),
    lookY = useSpring(0, { stiffness: 210, damping: 20 });
  const [selected, select] = useState(0);
  const target = useRef(0);
  const grip = useRef<{
    id: number;
    x: number;
    origin: number;
    scale: number;
    last: number;
    stamp: number;
    velocity: number;
  } | null>(null);
  const [sliding, showDrag] = useState(false);
  const colors = [accent, "#ff5a51", "#38c2ae"];
  function go(next: number) {
    target.current = next;
    select(wrap(next));
    if (!duration) {
      position.jump(next);
      return;
    }
    animate(position, next, { duration: 0.56 * duration, ease });
    animate(blink, [1, 0.08, 1], {
      duration: 0.17 * duration,
      delay: 0.35 * duration,
      ease: "easeInOut",
    });
  }
  useEffect(() => {
    if (!demo || !active || !duration) return;
    const advance = () => {
      const next = target.current + 1;
      target.current = next;
      select(wrap(next));
      animate(position, next, { duration: 0.66 * duration, ease });
      animate(blink, [1, 0.05, 1], {
        duration: 0.19 * duration,
        delay: 0.55 * duration,
        ease: "easeInOut",
      });
    };
    const lead = window.setTimeout(advance, 200 * duration);
    const timer = window.setInterval(advance, 2250 * duration);
    return () => {
      clearTimeout(lead);
      clearInterval(timer);
    };
  }, [active, demo, duration, position, blink, ease]);

  function release(e: PointerEvent<HTMLDivElement>, aborted: boolean) {
    const p = grip.current;
    if (!p || e.pointerId !== p.id) return;
    grip.current = null;
    const dx = (e.clientX - p.x) * p.scale;
    const flick =
      e.timeStamp - p.stamp < 70 &&
      Math.abs(p.velocity) > 0.39 &&
      Math.abs(dx) > 8;
    const delta = aborted
      ? 0
      : flick
        ? -Math.sign(p.velocity)
        : Math.abs(dx) >= threshold
          ? -Math.sign(dx)
          : 0;
    showDrag(false);
    go(Math.round(p.origin) + delta);
  }
  return (
    <div
      role="group"
      aria-label="Personality"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          go(target.current + (e.key === "ArrowLeft" ? -1 : 1));
        }
      }}
      style={{
        position: "relative",
        width: 248,
        height: 209,
        borderRadius: 32,
        overflow: "hidden",
        color: "white",
        userSelect: "none",
        background: "#17181e",
        boxShadow: "0 16px 24px -11px #1d183643",
      }}
    >
      <motion.div
        initial={false}
        animate={{ backgroundColor: colors[selected] }}
        transition={{ duration: 0.56 * duration, ease }}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: 120,
          opacity: 0.18,
          maskImage: "linear-gradient(black,transparent 89%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          touchAction: "pan-y",
          cursor: sliding ? "grabbing" : "grab",
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          position.stop();
          grip.current = {
            id: e.pointerId,
            x: e.clientX,
            origin: position.get(),
            scale: 248 / e.currentTarget.getBoundingClientRect().width,
            last: e.clientX,
            stamp: e.timeStamp,
            velocity: 0,
          };
        }}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          if (!reduced) {
            lookX.set(((e.clientX - box.left) / box.width - 0.5) * 21);
            lookY.set(((e.clientY - box.top) / box.height - 0.35) * 15);
          }
          const p = grip.current;
          if (!p || p.id !== e.pointerId) return;
          const dx = (e.clientX - p.x) * p.scale;
          p.velocity =
            ((e.clientX - p.last) * p.scale) /
            Math.max(1, e.timeStamp - p.stamp);
          p.last = e.clientX;
          p.stamp = e.timeStamp;
          if (Math.abs(dx) > 5) showDrag(true);
          position.set(p.origin - Math.max(-1, Math.min(1, dx / spacing)));
        }}
        onPointerLeave={() => {
          lookX.set(0);
          lookY.set(0);
        }}
        onPointerUp={(e) => release(e, false)}
        onPointerCancel={(e) => release(e, true)}
        onLostPointerCapture={(e) => release(e, true)}
      >
        {personalities.map((name, i) => (
          <Face
            key={name}
            index={i}
            color={colors[i]}
            cursor={position}
            lookX={lookX}
            lookY={lookY}
            blink={blink}
          />
        ))}
      </div>
      {[-1, 1].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={n < 0 ? "Previous personality" : "Next personality"}
          onClick={() => go(target.current + n)}
          style={{
            display: "grid",
            placeItems: "center",
            width: 32,
            height: 32,
            left: n < 0 ? 11 : 205,
            top: 53,
            position: "absolute",
            borderRadius: "50%",
            background: "#ffffff14",
            border: "1px solid #ffffff12",
            color: "white",
            cursor: "pointer",
            padding: 0,
          }}
        >
          {n < 0 ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      ))}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          textAlign: "center",
        }}
      >
        <AnimatePresence initial={false}>
          {!sliding && (
            <motion.div
              key={selected}
              initial={{ opacity: 0, y: 7, scale: 0.72, rotate: 3 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                rotate: selected === 0 ? -3 : 1,
              }}
              exit={{ opacity: 0, y: -4, scale: 0.89 }}
              transition={{
                duration: duration * 0.32,
                ease,
                delay: duration * 0.05,
              }}
              style={{ position: "absolute", top: 101, width: "100%" }}
            >
              <span
                style={{
                  display: "inline-block",
                  position: "relative",
                  background: "#2a2b32",
                  boxShadow: "0 6px 14px -6px #0008,inset 0 .5px 1px #ffffff26",
                  padding: "8px 11px",
                  fontSize: 10.5,
                  fontWeight: 500,
                  borderRadius: 10,
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    width: 8,
                    height: 8,
                    background: "#2a2b32",
                    left: "47%",
                    top: -3,
                    transform: "rotate(45deg)",
                  }}
                />
                {quotes[selected]}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div
          key={selected}
          aria-live="polite"
          initial={{ opacity: 0.4, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration * 0.3, ease }}
          style={{
            position: "absolute",
            width: "100%",
            bottom: 36,
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: "-.32px",
          }}
        >
          {personalities[selected]}
        </motion.div>
        <div
          style={{
            position: "absolute",
            bottom: 18,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            gap: 5,
          }}
        >
          {personalities.map((name, i) => (
            <motion.span
              key={name}
              initial={false}
              animate={{
                width: selected === i ? 13 : 4,
                backgroundColor: selected === i ? colors[i] : "#55555f",
              }}
              transition={{ duration: duration * 0.35, ease }}
              style={{ height: 4, borderRadius: 4 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
