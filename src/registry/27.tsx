"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Check, Fingerprint } from "lucide-react";

export const info = {
  hint: "Press and hold to confirm",
  description:
    "A glowing fill follows the press. Release early to cancel, or hold through the checkmark.",
  accent: "#72edbc",
  category: "Controls",
  spring: [440, 32, 1],
};
export default function HoldToConfirm({
  demo = false,
  accent = "#72edbc",
  speed = 1,
  active = true,
  stiffness = 440,
  damping = 32,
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
  const row = { display: "flex", alignItems: "center" };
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

  const [held, hold] = useState(false),
    [done, set] = useState(false);
  const manual = useRef(false);
  const [attempt, restart] = useState(0);
  const begin = () => {
    manual.current = true;
    if (done) set(false);
    else {
      if (held) restart((n) => n + 1);
      hold(true);
    }
  };
  const cancel = () => {
    manual.current = false;
    hold(false);
  };
  useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => window.removeEventListener("blur", cancel);
  }, []);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [250, () => hold(true)],
      [
        2800,
        () => {
          hold(false);
          set(false);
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
      if (!manual.current) hold(false);
      clearInterval(loop);
      timers.forEach(clearTimeout);
    };
  }, [active, demo, speed]);

  useEffect(() => {
    if (!active) {
      hold(false);
      return;
    }
    if (!held) return;
    const timer = setTimeout(() => {
      set(true);
      hold(false);
    }, 1220 / speed);
    return () => clearTimeout(timer);
  }, [active, held, speed, attempt]);
  return (
    <motion.button
      aria-label={done ? "Reset confirmation" : "Hold to confirm"}
      initial={false}
      animate={{ scale: held ? 0.965 : 1 }}
      transition={spring}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        begin();
      }}
      onPointerMove={(e) => {
        if (!manual.current || !held || !e.isPrimary) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < r.left - 8 ||
          e.clientX > r.right + 8 ||
          e.clientY < r.top - 8 ||
          e.clientY > r.bottom + 8
        )
          cancel();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      onLostPointerCapture={cancel}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          cancel();
          return;
        }
        if ([" ", "Enter"].includes(e.key)) {
          e.preventDefault();
          if (!e.repeat) begin();
        }
      }}
      onKeyUp={(e) => {
        if ([" ", "Enter"].includes(e.key)) cancel();
      }}
      onBlur={cancel}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        ...action,
        ...panel,
        width: 218,
        height: 55,
        borderRadius: 33,
        position: "relative",
        userSelect: "none",
        touchAction: "none",
        isolation: "isolate",
        background:
          "radial-gradient(ellipse at 50% 120%," +
          accent +
          "62,transparent 75%),#161917",
        overflow: "hidden",
      }}
    >
      <motion.span
        key={attempt}
        initial={{ x: "-100%" }}
        animate={{ x: held || done ? "0%" : "-100%" }}
        transition={
          held
            ? { ease: "linear", duration: 1.22 / speed }
            : { duration: done ? 0.04 : 0.22 / speed, ease: [0.22, 1, 0.36, 1] }
        }
        style={{
          position: "absolute",
          left: 0,
          width: "100%",
          height: "100%",
          background: "#fff",
          boxShadow: held ? "0 0 24px 9px " + accent : "none",
          borderRadius: 30,
          backgroundImage: held
            ? "linear-gradient(90deg,#fff 70%," + accent + "99 93%,#fff)"
            : "none",
        }}
      />
      <span
        aria-live="polite"
        style={{
          ...row,
          mixBlendMode: "difference",
          color: "white",
          gap: 8,
          fontWeight: 600,
          fontSize: 14,
          letterSpacing: "-.025em",
        }}
      >
        {done ? (
          <motion.span
            initial={{ scale: 0.3 }}
            animate={{ scale: 1 }}
            transition={spring}
          >
            <Check size={19} />
          </motion.span>
        ) : (
          !held && <Fingerprint size={20} />
        )}
        <motion.span
          key={done ? "done" : held ? "held" : "idle"}
          initial={{ opacity: 0, y: 5, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.16 / speed }}
        >
          {done ? "Confirmed" : held ? "Keep holding…" : "Hold to confirm"}
        </motion.span>
      </span>
    </motion.button>
  );
}
