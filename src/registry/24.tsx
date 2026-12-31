"use client";
import { useState, useEffect, useRef, useId } from "react";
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
  const [highlight, focus] = useState(-1);
  const list = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  function choose(text: string) {
    query(text);
    focus(-1);
  }
  const matches = ["Architecture", "Art direction", "Photography"].filter((x) =>
    x.toLowerCase().includes(q.toLowerCase()),
  );
  const close = () => {
    show(false);
    focus(-1);
    query("");
    trigger.current?.focus({ preventScroll: true });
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
      animate={{
        width: open ? 246 : 54,
        height: open ? 62 + 37 * Math.max(matches.length, 1) : 54,
        borderRadius: open ? 22 : 27,
      }}
      transition={spring}
      style={{ ...panel, overflow: "hidden" }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          close();
          return;
        }
        if (!(e.target instanceof HTMLInputElement) || !matches.length) return;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          focus((i) =>
            i === -1
              ? e.key === "ArrowUp"
                ? matches.length - 1
                : 0
              : (i + matches.length + (e.key === "ArrowUp" ? -1 : 1)) %
                matches.length,
          );
        }
        if (e.key === "Enter") {
          e.preventDefault();
          choose(matches[highlight] ?? matches[0]);
        }
      }}
    >
      <div style={{ ...row, height: 54 }}>
        <motion.button
          type="button"
          ref={trigger}
          whileTap={{ scale: 0.84 }}
          animate={{ rotate: open ? -12 : 0 }}
          transition={spring}
          aria-label="Search"
          aria-expanded={open}
          onClick={() =>
            open ? input.current?.focus({ preventScroll: true }) : show(true)
          }
          style={{
            ...action,
            color: accent,
            width: 54,
            flexShrink: 0,
            height: 54,
          }}
        >
          <Search size={22} />
        </motion.button>
        {open && (
          <>
            <motion.input
              ref={input}
              role="combobox"
              aria-autocomplete="list"
              aria-controls={list}
              aria-expanded={open}
              aria-activedescendant={
                highlight < 0 ? undefined : list + "-" + highlight
              }
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.17 / speed, delay: 0.07 / speed }}
              aria-label="Search collections"
              autoFocus={!demo}
              value={q}
              placeholder="Search…"
              onChange={(e) => {
                query(e.target.value);
                focus(-1);
              }}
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
            <motion.button
              type="button"
              initial={{ rotate: -80, scale: 0.5 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={spring}
              aria-label="Close"
              style={{ ...action, width: 41, height: 44, flexShrink: 0 }}
              onClick={close}
            >
              <X size={17} />
            </motion.button>
          </>
        )}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            id={list}
            aria-label="Collections"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={spring}
          >
            <div style={{ padding: "0 8px 8px", whiteSpace: "nowrap" }}>
              {matches.length ? (
                matches.map((name, i) => (
                  <motion.button
                    key={name}
                    id={list + "-" + i}
                    role="option"
                    aria-selected={i === highlight}
                    type="button"
                    tabIndex={-1}
                    initial={{ y: 8, opacity: 0 }}
                    animate={{
                      y: 0,
                      opacity: 1,
                      backgroundColor:
                        i === highlight ? accent + "15" : "#ffffff",
                      color: i === highlight ? accent : "#17181a",
                    }}
                    transition={{ ...spring, delay: (i * 0.024) / speed }}
                    onPointerMove={() => focus(i)}
                    style={{
                      ...action,
                      ...row,
                      width: "100%",
                      height: 37,
                      padding: "0 10px",
                      borderRadius: 12,
                      gap: 12,
                    }}
                    whileTap={{ scale: 0.975 }}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(name)}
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
