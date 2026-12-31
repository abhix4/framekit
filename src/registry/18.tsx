"use client";
import { useState, useRef, useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  useSpring,
  AnimatePresence,
  type MotionValue,
} from "motion/react";
import { Mail, MessagesSquare, Music2, Camera, Cloud } from "lucide-react";

export const info = {
  hint: "Glide over the dock",
  description:
    "Point at or focus an app to magnify its neighbors, then tap to keep it selected.",
  accent: "#247cff",
  category: "Navigation",
  spring: [490, 29, 1],
};
export default function FloatingDock({
  demo = false,
  accent = "#247cff",
  speed = 1,
  active = true,
  stiffness = 490,
  damping = 29,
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
  const [opened, set] = useState(0);
  const [current, point] = useState<number | null>(null);
  const pointer = useRef<number | null>(null);
  const reduced = useReducedMotion();
  const cursor = useMotionValue(0);
  const pressure = useMotionValue(0);
  const spring = {
    type: "spring",
    stiffness: stiffness * speed * speed,
    damping: damping * speed,
    mass,
  } as const;
  const reveal = (value: number) => {
    cursor.set(value);
    if (current === null) {
      if (reduced) pressure.jump(1);
      else animate(pressure, 1, spring);
    }
    point(Math.round(value));
  };
  const hide = () => {
    pointer.current = null;
    point(null);
    if (reduced) pressure.jump(0);
    else animate(pressure, 0, spring);
  };
  function location(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(
      0,
      Math.min(4, ((e.clientX - r.left) / r.width - 0.5) * 5.29 + 2),
    );
  }
  useEffect(() => {
    if (!active || !demo || reduced) return;
    const play = animate(
      cursor,
      [0, 0, 0.85, 1.71, 2.18, 3.8, 4, 4, 2.1, 2, 2, 0],
      {
        duration: 4.5 / speed,
        times: [
          0, 0.06, 0.14, 0.245, 0.33, 0.47, 0.54, 0.62, 0.738, 0.8, 0.92, 1,
        ],
        ease: "easeInOut",
        repeat: Infinity,
        onUpdate: (v) => point(pressure.get() > 0.35 ? Math.round(v) : null),
      },
    );
    const lift = animate(pressure, [0, 1, 1, 0, 0], {
      duration: 4.5 / speed,
      times: [0, 0.06, 0.835, 0.92, 1],
      repeat: Infinity,
    });
    const tick = () => window.setTimeout(() => set(2), 3560 / speed);
    let timer = tick();
    const loop = window.setInterval(() => {
      timer = tick();
    }, 4500 / speed);
    return () => {
      play.stop();
      lift.stop();
      clearTimeout(timer);
      clearInterval(loop);
      if (pointer.current === null) {
        point(null);
        animate(pressure, 0, { duration: 0.18 / speed });
      }
    };
  }, [demo, active, cursor, pressure, reduced, speed]);
  const marker = useSpring(opened * 49, spring);
  useEffect(() => {
    marker.set(opened * 49);
  }, [opened, marker]);
  return (
    <div
      role="group"
      aria-label="Applications"
      style={{
        width: 261,
        height: 65,
        display: "flex",
        gap: 8,
        padding: "10px 11px 13px",
        position: "relative",
        borderRadius: 23,
        background: "linear-gradient(160deg,#fff,#ffffff85)",
        border: "1px solid white",
        boxShadow:
          "0 15px 26px -12px #14162226,0 4px 10px -6px #14162221,0 0 0 1px #10101909",
        touchAction: "pan-y",
        userSelect: "none",
      }}
      onPointerLeave={() => {
        if (pointer.current === null) hide();
      }}
      onPointerMove={(e) => {
        if (
          e.isPrimary &&
          (e.pointerType === "mouse" || pointer.current === e.pointerId)
        )
          reveal(location(e));
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        pointer.current = e.pointerId;
        reveal(location(e));
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={(e) => {
        if (pointer.current !== e.pointerId) return;
        pointer.current = null;
        set(Math.round(location(e)));
        if (e.pointerType !== "mouse") hide();
      }}
      onLostPointerCapture={(e) => {
        if (pointer.current === e.pointerId) hide();
      }}
      onPointerCancel={hide}
    >
      {apps.map((app, i) => (
        <DockIcon
          key={app.title}
          i={i}
          accent={accent}
          selected={opened === i}
          hover={current === i}
          onClick={() => set(i)}
          onFocus={() => reveal(i)}
          onBlur={hide}
          cursor={cursor}
          pressure={pressure}
          spring={spring}
        />
      ))}
      <motion.span
        style={{
          position: "absolute",
          bottom: 5,
          left: 29,
          width: 4,
          height: 4,
          borderRadius: 2,
          background: "#393a3e",
          x: reduced ? opened * 49 : marker,
        }}
      />
    </div>
  );
}
const apps = [
  { title: "Mail", Icon: Mail, top: "#55ceff", bottom: "" },
  { title: "Chat", Icon: MessagesSquare, top: "#7aec73", bottom: "#0aae42" },
  { title: "Music", Icon: Music2, top: "#ff827c", bottom: "#fa174e" },
  { title: "Camera", Icon: Camera, top: "#f3f5f7", bottom: "#aaabb5" },
  { title: "Cloud", Icon: Cloud, top: "#a886ff", bottom: "#7345ff" },
];
function DockIcon({
  i,
  accent,
  selected,
  hover,
  onClick,
  onFocus,
  onBlur,
  cursor,
  pressure,
  spring,
}: {
  i: number;
  accent: string;
  selected: boolean;
  hover: boolean;
  onClick: () => void;
  onFocus: () => void;
  onBlur: () => void;
  cursor: MotionValue<number>;
  pressure: MotionValue<number>;
  spring: { type: "spring"; stiffness: number; damping: number; mass: number };
}) {
  const { Icon, top, bottom, title } = apps[i];
  const reduced = useReducedMotion();
  // A Gaussian falloff lifts two neighbors continuously, leaving hit targets fixed.
  const lift = useTransform(
    () => Math.exp(-((i - cursor.get()) ** 2) * 1.24) * pressure.get(),
  );
  const size = useTransform(lift, (v) => 1 + v * 0.52);
  const move = useTransform(lift, (v) => -v * 14);
  const shift = useTransform(
    () => Math.tanh((i - cursor.get()) * 1.16) * pressure.get() * 14,
  );
  const x = useSpring(shift, spring);
  const y = useSpring(move, spring);
  const scale = useSpring(size, spring);
  return (
    <button
      type="button"
      aria-label={title}
      aria-pressed={selected}
      onFocus={onFocus}
      onBlur={onBlur}
      onClick={(e) => {
        if (!e.detail) onClick();
      }}
      style={{
        width: 41,
        height: 41,
        border: 0,
        padding: 0,
        background: "none",
        cursor: "pointer",
        position: "relative",
        borderRadius: 12,
      }}
    >
      <motion.span
        style={{
          position: "absolute",
          inset: 0,
          x: reduced ? 0 : x,
          y: reduced ? 0 : y,
        }}
      >
        <motion.span
          style={{
            display: "grid",
            placeItems: "center",
            height: "100%",
            borderRadius: 12,
            color: i === 3 ? "#292932" : "white",
            background:
              "linear-gradient(190deg," + top + "," + (bottom || accent) + ")",
            boxShadow:
              "inset 0 1px 1px #fff7,inset 0 -1px 2px #0001,0 3px 4px #0001",
            scale: reduced ? 1 : scale,
          }}
          whileTap={{ scale: 0.96 }}
        >
          <Icon size="55%" fill={i === 2 || i === 4 ? "white" : "none"} />
        </motion.span>
        <AnimatePresence>
          {hover && (
            <motion.span
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 3 }}
              transition={{ duration: 0.115 }}
              style={{
                position: "absolute",
                left: "50%",
                translateX: "-50%",
                bottom: reduced ? "calc(100% + 8px)" : "calc(100% + 19px)",
                fontSize: 10,
                padding: "5px 8px",
                background: "#27282b",
                color: "white",
                borderRadius: 7,
                pointerEvents: "none",
              }}
            >
              {title}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </button>
  );
}
