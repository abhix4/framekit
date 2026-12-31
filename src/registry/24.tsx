"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, X, ArrowUpRight } from "lucide-react";

export const info = {
  hint: "Tap search and type",
  description:
    "Expand a search button into a live filter with keyboard selection and dismissal.",
  accent: "#5b58f6",
  category: "Navigation",
  spring: [460, 36, 1],
};
export default function ExpandingSearch({
  demo = false,
  accent = "#5b58f6",
  speed = 1,
  active = true,
  stiffness = 460,
  damping = 36,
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

  const [open, show] = useState(false),
    [q, query] = useState("");
  const matches = ["Architecture", "Art direction", "Photography"].filter((x) =>
    x.toLowerCase().includes(q.toLowerCase()),
  );
  const close = () => {
    show(false);
    query("");
  };
  useEffect(() => {
    if (!active || !demo) return;
    const sequence = [
      [240, () => show(true)],
      [820, () => query("A")],
      [1120, () => query("Ar")],
      [1320, () => query("Art")],
      [
        2150,
        () => {
          query("");
          show(false);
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
      animate={{ width: open ? 246 : 54, borderRadius: open ? 22 : 27 }}
      transition={spring}
      style={{ ...panel, overflow: "hidden" }}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
        if (
          e.key === "Enter" &&
          e.target instanceof HTMLInputElement &&
          matches.length
        )
          query(matches[0]);
      }}
    >
      <div style={{ ...row, height: 54 }}>
        <button
          aria-label="Search"
          aria-expanded={open}
          onClick={() => show(true)}
          style={{
            ...action,
            color: accent,
            width: 54,
            flexShrink: 0,
            height: 54,
          }}
        >
          <Search size={22} />
        </button>
        {open && (
          <>
            <input
              aria-label="Search collections"
              autoFocus={!demo}
              value={q}
              placeholder="Search…"
              onChange={(e) => query(e.target.value)}
              style={{
                outline: 0,
                fontSize: 14,
                flex: 1,
                minWidth: 0,
                border: 0,
                color: "#17181a",
                background: "transparent",
              }}
            />
            <button
              aria-label="Close"
              style={{ ...action, width: 41, height: 44, flexShrink: 0 }}
              onClick={close}
            >
              <X size={17} />
            </button>
          </>
        )}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={spring}
          >
            <div style={{ padding: "0 8px 8px", whiteSpace: "nowrap" }}>
              {matches.length ? (
                matches.map((name) => (
                  <motion.button
                    key={name}
                    style={{
                      ...action,
                      ...row,
                      width: "100%",
                      height: 37,
                      padding: "0 10px",
                      borderRadius: 12,
                      gap: 12,
                    }}
                    whileHover={{ backgroundColor: "#f3f3f6" }}
                    onClick={() => query(name)}
                  >
                    <ArrowUpRight size={15} color="#999" />
                    {name}
                  </motion.button>
                ))
              ) : (
                <p style={{ padding: 8, margin: 0 }}>No results</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
