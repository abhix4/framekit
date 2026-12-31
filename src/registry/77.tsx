"use client";
import { gestureAt, useGesturePlayback } from "../trajectory";
import {
  useState,
  useCallback,
  useRef,
  type PointerEvent,
  type CSSProperties,
} from "react";
import {
  motion,
  animate,
  useReducedMotion,
  useMotionValue,
  useTransform,
} from "motion/react";
import { Coffee, ChevronRight, Check } from "lucide-react";

export const info = {
  hint: "Tap the payment",
  description:
    "The balance and scrim track the sheet as it moves. Flick down to dismiss or pull back to keep the transaction open.",
  accent: "#7151e8",
  category: "Transitions",
  threshold: 40,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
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
export default function SheetTransition({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
  threshold = info.threshold,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const [open, setOpen] = useState(false);
  const target = useRef(false);
  const y = useMotionValue(154);
  const scale = useTransform(y, [0, 154], [0.936, 1]);
  const opacity = useTransform(y, [0, 154], [1, 0]);
  const lift = useTransform(y, [0, 154], [-5, 0]);
  const hand = useRef<{
    id: number;
    start: number;
    initial: number;
    scale: number;
    last: number;
    v: number;
    t: number;
    moved: boolean;
  } | null>(null);
  const settle = useCallback(
    (next: boolean, velocity = 0) => {
      target.current = next;
      setOpen(next);
      const destination = next ? 0 : 154;
      if (duration === 0) y.jump(destination);
      else if (next && y.get() < 135)
        animate(y, 0, {
          type: "spring",
          stiffness: 435 * speed ** 2,
          damping: 34 * speed,
          velocity,
        });
      else
        animate(y, destination, {
          duration:
            (duration *
              (next
                ? 1
                : Math.max(0.32, Math.min(0.86, (154 - y.get()) / 154)))) /
            (1 + Math.abs(velocity) / 1500),
          ease,
        });
    },
    [y, duration, ease, speed],
  );

  // Present, catch the sheet on a shallow pull, release, then sweep it off.
  const script = [
    [0, 154],
    [115, 154],
    [205, 96],
    [326, 22],
    [510, -1.5],
    [610, 0],
    [1110, 0],
    [1280, 17],
    [1420, 29],
    [1480, 27],
    [1630, 2],
    [1740, -0.7],
    [1890, 0],
    [2300, 0],
    [2440, 30],
    [2580, 107],
    [2700, 154],
  ];
  const entry = useRef<number | null>(null);
  const rewind = useGesturePlayback(
    demo && active && !reduced,
    speed,
    3470,
    (t, dt) => {
      if (hand.current) return;
      if (entry.current === null) {
        y.stop();
        entry.current = y.get();
      } else if (t < dt) entry.current = 154;
      const start = entry.current;
      const frame = gestureAt(script, t);
      const position =
        t < 510 ? frame + (start - 154) * Math.max(0, frame / 154) : frame;
      y.set(position);
      if (target.current !== position < 153) {
        target.current = position < 153;
        setOpen(target.current);
      }
    },
  );
  function takeOver() {
    entry.current = null;
    rewind();
  }

  function show(value: boolean, velocity = 0) {
    takeOver();
    settle(value, velocity);
  }
  function end(e: PointerEvent<HTMLDivElement>, cancelled = false) {
    const p = hand.current;
    if (!p || p.id !== e.pointerId) return;
    hand.current = null;
    if (!cancelled && !p.moved && (e.target as HTMLElement).closest("button")) {
      show(false);
      return;
    }
    const v = e.timeStamp - p.t > 90 ? 0 : p.v;
    const dismiss =
      !cancelled && p.moved && v > -280 && (y.get() >= threshold || v > 380);
    show(!dismiss, cancelled ? 0 : v);
  }
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 237,
        height: 184,
        position: "relative",
        overflow: "hidden",
        color: "#1d1c23",
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          show(false);
        }
      }}
    >
      <motion.button
        aria-label="Open payment details"
        aria-expanded={open}
        onClick={() => show(true)}
        style={{
          ...button,
          scale,
          y: lift,
          width: "100%",
          height: "100%",
          textAlign: "left",
          padding: "16px 18px",
        }}
        tabIndex={open ? -1 : 0}
      >
        <span style={{ fontSize: 12, color: "#817f88" }}>Balance</span>
        <b
          style={{
            display: "block",
            fontSize: 26,
            letterSpacing: "-1px",
            marginTop: 4,
          }}
        >
          $2,411.00
        </b>
        <div style={{ height: 1, background: "#eee", margin: "17px 0" }} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 12,
          }}
        >
          <div
            style={{
              display: "grid",
              placeItems: "center",
              width: 33,
              height: 33,
              borderRadius: 13,
              color: "white",
              background: accent,
            }}
          >
            <Coffee size={17} />
          </div>
          <b>Roastery</b>
          <span style={{ marginLeft: "auto" }}>−$8.40</span>
          <ChevronRight size={14} color="#9b99a1" />
        </div>
      </motion.button>
      <motion.button
        type="button"
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
        onClick={() => show(false)}
        aria-label="Dismiss payment details"
        style={{
          ...button,
          position: "absolute",
          inset: 0,
          background: "#100f1944",
          opacity,
          pointerEvents: open ? "auto" : "none",
        }}
      />
      <motion.div
        aria-hidden={!open}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          const element =
            (e.target as HTMLElement).closest("button") || e.currentTarget;
          element.setPointerCapture(e.pointerId);
          takeOver();
          y.stop();
          hand.current = {
            id: e.pointerId,
            start: e.clientY,
            initial: y.get(),
            scale:
              e.currentTarget.offsetWidth /
              e.currentTarget.getBoundingClientRect().width,
            last: e.clientY,
            v: 0,
            t: e.timeStamp,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          const p = hand.current;
          if (!p || e.pointerId !== p.id) return;
          const dy = (e.clientY - p.start) * p.scale;
          if (!p.moved && Math.abs(dy) < 3) return;
          p.moved = true;
          const dt = Math.max(4, e.timeStamp - p.t);
          p.v +=
            (((e.clientY - p.last) * 1000 * p.scale) / dt - p.v) *
            (1 - Math.exp(-dt / 30));
          p.last = e.clientY;
          p.t = e.timeStamp;
          const raw = p.initial + dy;
          y.set(raw > 0 ? Math.min(154, raw) : 9 * Math.tanh(raw / 25));
        }}
        onPointerUp={(e) => end(e)}
        onPointerCancel={(e) => end(e, true)}
        onLostPointerCapture={(e) => end(e, true)}
        style={{
          y,
          pointerEvents: open ? "auto" : "none",
          cursor: "grab",
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          background: "white",
          borderRadius: "22px 22px 0 0",
          padding: "8px 17px 16px",
          textAlign: "center",
          fontSize: 12,
          touchAction: "none",
        }}
      >
        <button
          type="button"
          tabIndex={open ? 0 : -1}
          style={{
            ...button,
            display: "block",
            margin: "0 auto 10px",
            width: 40,
            height: 5,
            borderRadius: 4,
            background: "#e5e5e7",
          }}
          aria-label="Close sheet"
          onClick={(e) => {
            if (!e.detail) show(false);
          }}
        />
        <Coffee
          size={23}
          color={accent}
          style={{ margin: "5px auto", display: "block" }}
        />
        <b style={{ display: "block", fontSize: 23, letterSpacing: "-1px" }}>
          −$8.40
        </b>
        Roastery
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginTop: 14,
            justifyContent: "space-between",
            fontSize: 11,
            color: "#777782",
          }}
        >
          Today, 8:02 am{" "}
          <span
            style={{
              color: "#108359",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Check size={14} />
            Paid
          </span>
        </div>
      </motion.div>
    </div>
  );
}
