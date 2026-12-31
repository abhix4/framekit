"use client";
import { useState, useRef, useEffect } from "react";
import {
  motion,
  animate,
  useReducedMotion,
  useMotionValue,
} from "motion/react";
import { GripVertical, AudioLines } from "lucide-react";

export const info = {
  hint: "Drag the tracks to reorder",
  description:
    "Grab a track to change the queue. Use the arrow keys to adjust a focused track.",
  accent: "#695bff",
  category: "Gestures",
  spring: [540, 40, 1],
};
export default function DragToReorder({
  demo = false,
  accent = "#695bff",
  speed = 1,
  active = true,
  stiffness = 540,
  damping = 40,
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

  const [order, set] = useState([0, 1, 2]);
  const [held, grab] = useState(-1),
    [delta, offset] = useState(0);
  const origin = useRef({ y: 0, index: 0, pointer: -1 });
  const track = useMotionValue(0);
  const reduced = useReducedMotion();
  const titles = ["After hours", "Palm trees", "Blue Sunday"];
  const swap = (id: number, to: number) =>
    set((prev) => {
      const a = prev.filter((t) => t !== id);
      a.splice(Math.max(0, Math.min(2, to)), 0, id);
      return a;
    });
  const finish = () => {
    origin.current.pointer = -1;
    grab(-1);
    offset(0);
  };

  useEffect(() => {
    if (!active || !demo || reduced) return;
    let prev = -1;
    const action = animate(
      track,
      [0, 0, 11, 46, 56, 103, 106, 104, 104, 104, 72, 43, 0, 0, 0],
      {
        duration: 3.85 / speed,
        times: [
          0, 0.06, 0.125, 0.197, 0.265, 0.35, 0.38, 0.41, 0.537, 0.6, 0.655,
          0.738, 0.823, 0.87, 1,
        ],
        ease: "easeInOut",
        repeat: Infinity,
        onUpdate: (y) => {
          const dest = Math.round(y / 52);
          if (dest !== prev) {
            swap(0, dest);
            prev = dest;
          }
          offset(y - 52 * dest);
        },
      },
    );
    const script = () =>
      [90, 1570, 2110, 3270].map((t, i) =>
        window.setTimeout(() => grab(i % 2 === 0 ? 0 : -1), t / speed),
      );
    let timers = script();
    const loop = window.setInterval(() => {
      timers = script();
    }, 3850 / speed);
    return () => {
      action.stop();
      clearInterval(loop);
      timers.forEach(clearTimeout);
      if (origin.current.pointer === -1) {
        grab(-1);
        offset(0);
      }
    };
  }, [active, demo, reduced, speed, track]);
  function update(e: React.PointerEvent<HTMLDivElement>) {
    if (held < 0 || origin.current.pointer !== e.pointerId) return;
    const id = held;
    const i = order.indexOf(held);
    const raw =
      ((e.clientY - origin.current.y) * 180) /
        e.currentTarget.getBoundingClientRect().height +
      52 * origin.current.index;
    const bounded = Math.min(104, Math.max(0, raw));
    const dest = Math.round(bounded / 52);
    if (i !== dest) swap(id, dest);
    offset(bounded - 52 * dest + 16 * Math.tanh((raw - bounded) / 32));
  }
  function cancel(e: React.PointerEvent<HTMLDivElement>) {
    if (origin.current.pointer !== e.pointerId) return;
    if (held >= 0) swap(held, origin.current.index);
    finish();
  }
  return (
    <div
      onPointerMove={update}
      onPointerUp={(e) => {
        if (origin.current.pointer === e.pointerId) {
          update(e);
          finish();
        }
      }}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      style={{ ...panel, position: "relative", width: 243, height: 180 }}
    >
      {order.map((id, i) => (
        <motion.button
          key={id}
          aria-label={titles[id] + ", position " + (i + 1)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              swap(id, i + (e.key === "ArrowUp" ? -1 : 1));
            }
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            origin.current = { y: e.clientY, index: i, pointer: e.pointerId };
            offset(0);
            grab(id);
            e.currentTarget.parentElement?.setPointerCapture(e.pointerId);
          }}
          initial={false}
          animate={{
            scale: id === held ? 1.04 : 1,
            y: i * 52 + (held === id ? delta : 0),
            boxShadow: id === held ? "0 8px 18px #13132424" : "0 0 0 #0000",
          }}
          transition={
            reduced
              ? { duration: 0 }
              : held === id
                ? { ...spring, y: { duration: 0 } }
                : spring
          }
          style={{
            ...action,
            ...row,
            padding: "0 11px",
            background: "#fff",
            gap: 11,
            position: "absolute",
            top: 12,
            left: 8,
            width: 227,
            height: 52,
            borderRadius: 15,
            justifyContent: "start",
            fontWeight: 550,
            cursor: "grab",
            touchAction: "none",
            zIndex: held === id ? 2 : 1,
          }}
        >
          <span
            style={{
              ...center,
              background:
                "linear-gradient(145deg," +
                [accent, "#fd8761", "#299ff8"][id] +
                ",#18131b)",
              width: 34,
              height: 34,
              color: "#fff",
              borderRadius: 8,
            }}
          >
            <AudioLines size={18} />
          </span>
          {titles[id]}
          <GripVertical size={17} color="#aaa" style={{ marginLeft: "auto" }} />
        </motion.button>
      ))}
    </div>
  );
}
