"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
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
  const origin = useRef({ y: 0, index: 0 });
  const titles = ["After hours", "Palm trees", "Blue Sunday"];
  const swap = (id: number, to: number) =>
    set((prev) => {
      const a = prev.filter((t) => t !== id);
      a.splice(Math.max(0, Math.min(2, to)), 0, id);
      return a;
    });
  const finish = () => {
    grab(-1);
    offset(0);
  };
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [260, () => grab(0)],
      [650, () => set([1, 0, 2])],
      [1050, () => set([1, 2, 0])],
      [1400, () => grab(-1)],
      [2150, () => set([0, 1, 2])],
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
      onPointerMove={(e) => {
        if (held < 0 || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const id = held;
        const i = order.indexOf(held);
        const y =
          ((e.clientY - origin.current.y) * 180) /
          e.currentTarget.getBoundingClientRect().height;
        const dest = Math.max(
          0,
          Math.min(2, origin.current.index + Math.round(y / 52)),
        );
        if (i !== dest) swap(id, dest);
        offset(y + (origin.current.index - dest) * 52);
      }}
      onPointerUp={finish}
      onPointerCancel={() => {
        if (held >= 0) swap(held, origin.current.index);
        finish();
      }}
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
            origin.current = { y: e.clientY, index: i };
            grab(id);
            e.currentTarget.parentElement?.setPointerCapture(e.pointerId);
          }}
          initial={false}
          animate={{
            scale: id === held ? 1.04 : 1,
            y: i * 52 + (held === id ? delta : 0),
            boxShadow: id === held ? "0 8px 18px #13132424" : "0 0 0 #0000",
          }}
          transition={held === id ? { duration: 0.045 } : spring}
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
