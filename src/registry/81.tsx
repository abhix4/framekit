"use client";
import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type PointerEvent,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from "motion/react";

export const info = {
  hint: "Drag up or down",
  description:
    "A duration wheel coasts after a flick and settles at the nearest five-minute step.",
  accent: "#704af5",
  category: "Inputs",
  ease: [0.2, 0.88, 0.27, 1] as [number, number, number, number],
};

type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};
const bound = (index: number) => Math.min(11, Math.max(0, index));
const step = 35;
function Row({
  index,
  cursor,
  accent,
}: {
  index: number;
  cursor: MotionValue<number>;
  accent: string;
}) {
  const delta = useTransform(cursor, (n) => index - n);
  const offset = useTransform(delta, (d) =>
    Math.max(-1.54, Math.min(1.54, d * 0.37)),
  );
  const y = useTransform(offset, (a) => Math.sin(a) * 95);
  const z = useTransform(offset, (a) => (Math.cos(a) - 1) * 95);
  const tilt = useTransform(offset, (a) => (-a * 180) / Math.PI);
  const opacity = useTransform(
    delta,
    [-3, -2, -1, 0, 1, 2, 3],
    [0, 0.26, 0.52, 1, 0.52, 0.26, 0],
  );
  const color = useTransform(
    delta,
    [-0.72, 0, 0.72],
    ["#4a4954", accent, "#4a4954"],
  );
  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: "absolute",
        width: "100%",
        height: 36,
        top: 75,
        display: "grid",
        placeItems: "center",
        fontSize: 19,
        fontWeight: 580,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: "-.4px",
        y,
        z,
        rotateX: tilt,
        opacity,
        color,
      }}
    >
      {(index + 1) * 5} min
    </motion.div>
  );
}

export default function WheelPicker({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 1 / speed : 0;
  const ref = useRef<HTMLDivElement>(null);
  const target = useRef(4);
  const cursor = useMotionValue(4);
  const [index, setIndex] = useState(4);
  const nearest = useTransform(cursor, (v) => Math.round(bound(v)));
  useMotionValueEvent(nearest, "change", setIndex);
  const pointer = useRef<{
    id: number;
    origin: number;
    scale: number;
    y: number;
    last: number;
    velocity: number;
    stamp: number;
    start: number;
  } | null>(null);

  const snap = useCallback(
    (next: number, travel = 0.44) => {
      target.current = bound(Math.round(next));
      if (!duration) cursor.jump(target.current);
      else
        animate(cursor, target.current, { duration: duration * travel, ease });
    },
    [cursor, duration, ease],
  );
  useEffect(() => {
    if (!duration || !demo) return;
    const advance = () =>
      snap(target.current === 4 ? 7 : target.current === 7 ? 2 : 4, 0.61);
    const start = window.setTimeout(advance, 90);
    const interval = window.setInterval(advance, 1750 * duration);
    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, [duration, demo, snap]);
  useEffect(() => {
    const host = ref.current;
    if (!active || !host) return;
    let timer = 0;
    function scroll(event: WheelEvent) {
      if (event.ctrlKey || pointer.current) return;
      const pos = cursor.get();
      if ((pos <= 0 && event.deltaY < 0) || (pos >= 11 && event.deltaY > 0))
        return;
      event.preventDefault();
      cursor.stop();
      const delta =
        event.deltaY *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 188 : 1);
      cursor.set(bound(pos + Math.max(-2, Math.min(2, delta / step))));
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!pointer.current) snap(cursor.get(), 0.25);
      }, 75);
    }
    host.addEventListener("wheel", scroll, { passive: false });
    return () => {
      host.removeEventListener("wheel", scroll);
      clearTimeout(timer);
    };
  }, [cursor, snap, active]);

  function settle(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const p = pointer.current;
    if (!p || p.id !== event.pointerId) return;
    pointer.current = null;
    if (cancelled) {
      snap(p.origin);
      return;
    }
    if (Math.abs(p.y - event.clientY) * p.scale < 4) {
      const dy =
        (event.clientY - event.currentTarget.getBoundingClientRect().top) *
          p.scale -
        94;
      snap(p.origin + Math.asin(Math.max(-1, Math.min(1, dy / 95))) / 0.37);
      return;
    }
    const coast =
      event.timeStamp - p.stamp < 65 &&
      event.timeStamp - p.start > 35 &&
      !reduced
        ? p.velocity
        : 0;
    const projected =
      Math.sign(coast) *
      Math.min(3.5, Math.max(0, Math.abs(coast) - 0.42) * 1.4);
    snap(cursor.get() + projected, 0.29 + 0.09 * Math.abs(projected));
  }
  return (
    <div
      ref={ref}
      role="slider"
      aria-label="Duration"
      aria-orientation="vertical"
      tabIndex={0}
      aria-valuemin={5}
      aria-valuemax={60}
      aria-valuenow={(index + 1) * 5}
      aria-valuetext={(index + 1) * 5 + " minutes"}
      onKeyDown={(e) => {
        const keys: Record<string, number> = {
          ArrowLeft: -1,
          ArrowRight: 1,
          ArrowUp: -1,
          ArrowDown: 1,
          PageDown: 3,
          PageUp: -3,
          Home: 0,
          End: 11,
        };
        if (!(e.key in keys)) return;
        e.preventDefault();
        snap(
          (e.key === "Home" || e.key === "End" ? 0 : target.current) +
            keys[e.key],
          0.3,
        );
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        cursor.stop();
        pointer.current = {
          id: e.pointerId,
          origin: cursor.get(),
          scale: 188 / e.currentTarget.getBoundingClientRect().height,
          y: e.clientY,
          last: e.clientY,
          velocity: 0,
          stamp: e.timeStamp,
          start: e.timeStamp,
        };
      }}
      onPointerMove={(e) => {
        const p = pointer.current;
        if (!p || p.id !== e.pointerId) return;
        const delta = ((p.y - e.clientY) * p.scale) / step;
        const position = p.origin + delta;
        const overshoot = position - bound(position);
        cursor.set(bound(position) + 0.46 * Math.tanh(overshoot * 0.65));
        const velocity =
          ((p.last - e.clientY) * p.scale) / Math.max(1, e.timeStamp - p.stamp);
        p.velocity = 0.43 * p.velocity + 0.57 * velocity;
        p.last = e.clientY;
        p.stamp = e.timeStamp;
      }}
      onPointerUp={(e) => settle(e)}
      onPointerCancel={(e) => settle(e, true)}
      onLostPointerCapture={(e) => settle(e, true)}
      style={{
        background: "#fff",
        border: "1px solid #ececf1",
        boxShadow: "0 2px 4px #101c4508,0 15px 28px -12px #10183820",
        borderRadius: 25,
        width: 180,
        height: 188,
        overflow: "hidden",
        position: "relative",
        cursor: "ns-resize",
        touchAction: "none",
        userSelect: "none",
        perspective: 410,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 11,
          right: 11,
          top: 75,
          height: 36,
          borderRadius: 12,
          background: "color-mix(in srgb," + accent + " 9%,white)",
        }}
      />
      {Array.from({ length: 12 }, (_, i) => (
        <Row key={i} index={i} cursor={cursor} accent={accent} />
      ))}
    </div>
  );
}
