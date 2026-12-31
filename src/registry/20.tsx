"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { PanelLeft, Inbox, SquareStack, Settings2 } from "lucide-react";

export const info = {
  hint: "Expand the rail",
  description:
    "Open a narrow tool rail and watch the labels follow its expanding edge.",
  accent: "#b9fe71",
  category: "Navigation",
  spring: [440, 25, 1],
};
export default function ElasticSidebar({
  demo = false,
  accent = "#b9fe71",
  speed = 1,
  active = true,
  stiffness = 440,
  damping = 25,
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

  const [open, show] = useState(true),
    [selected, set] = useState(0);
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [230, () => show(false)],
      [1040, () => show(true)],
      [1720, () => set(1)],
      [
        2800,
        () => {
          set(0);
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
      clearInterval(loop);
      timers.forEach(clearTimeout);
    };
  }, [active, demo, speed]);

  return (
    <motion.div
      initial={false}
      animate={{ width: open ? 191 : 58 }}
      transition={{ ...spring }}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          show(e.key === "ArrowRight");
        }
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          const next = (selected + (e.key === "ArrowUp" ? 2 : 1)) % 3;
          set(next);
          e.currentTarget.querySelectorAll("button")[next + 1]?.focus();
        }
      }}
      style={{
        ...panel,
        background: "#191a1c",
        position: "relative",
        color: "white",
        padding: 9,
        overflow: "hidden",
        borderRadius: 21,
      }}
    >
      <button
        aria-label="Toggle sidebar"
        aria-expanded={open}
        onClick={() => show(!open)}
        style={{
          ...action,
          ...row,
          height: 37,
          paddingLeft: 10,
          gap: 13,
          fontSize: 11,
          fontWeight: 550,
          color: "#bcbcc1",
          whiteSpace: "nowrap",
          width: "100%",
        }}
      >
        <PanelLeft size={19} style={{ flexShrink: 0 }} />
        <motion.span
          initial={false}
          animate={{ opacity: open ? 1 : 0, x: open ? 0 : -10 }}
          transition={{ duration: 0.13 / speed }}
        >
          Workspace
        </motion.span>
      </button>
      <motion.span
        aria-hidden
        initial={false}
        animate={{ y: selected * 41 }}
        transition={spring}
        style={{
          position: "absolute",
          left: 9,
          top: 49,
          right: 9,
          height: 38,
          borderRadius: 11,
          background: "#343438",
          boxShadow: "inset 0 1px #ffffff09,0 2px 4px #11111426",
        }}
      />
      {[Inbox, SquareStack, Settings2].map((Icon, i) => {
        const label = ["Inbox", "Collections", "Settings"][i];
        return (
          <button
            key={i}
            aria-label={label}
            aria-pressed={selected === i}
            onClick={() => set(i)}
            style={{
              ...action,
              ...row,
              height: 38,
              borderRadius: 11,
              width: "100%",
              gap: 13,
              marginTop: 3,
              paddingLeft: 10,
              background: "transparent",
              position: "relative",
              whiteSpace: "nowrap",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            <motion.span
              style={{ display: "flex" }}
              initial={false}
              animate={{
                scale: i === selected ? 1.08 : 1,
                y: i === selected ? -1 : 0,
              }}
              transition={spring}
            >
              <Icon
                size={19}
                color={i === selected ? accent : "#dbdbdf"}
                style={{ flexShrink: 0 }}
              />
            </motion.span>
            <motion.span
              initial={false}
              animate={{ opacity: open ? 1 : 0, x: open ? 0 : -9 }}
              transition={{
                delay: open ? (i * 0.035) / speed : 0,
                duration: 0.14 / speed,
              }}
            >
              {label}
            </motion.span>
          </button>
        );
      })}
    </motion.div>
  );
}
