"use client";
import { useId, useRef, useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Search, X, MapPin, ArrowUpLeft } from "lucide-react";
export const info = {
  hint: "Type a city",
  description:
    "Filter destinations and navigate the suggestions with the arrow keys.",
  accent: "#4079fa",
  category: "Inputs",
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};
const cities = [
  "Paris",
  "London",
  "New York",
  "Lisbon",
  "Palm Springs",
  "San Francisco",
  "Palermo",
  "Barcelona",
  "Tokyo",
  "Osaka",
  "Bengaluru",
  "Delhi",
  "Mumbai",
  "Sydney",
  "Toronto",
  "Los Angeles",
  "Berlin",
  "Amsterdam",
  "Cape Town",
  "Singapore",
  "Seoul",
  "Dubai",
  "Madrid",
  "Austin",
  "Nairobi",
  "Rome",
  "Bangkok",
  "Melbourne",
];
const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function SearchSuggestions({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const transition = { duration, ease };
  const [query, search] = useState("");
  const [index, setIndex] = useState(0);
  const [open, show] = useState(true);
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      search((q) => (q === "" ? "Pa" : q === "Pa" ? "Paris" : ""));
      setIndex(0);
      show(true);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const match = query.toLowerCase().trim();
  function highlight(name: string) {
    const i = name.toLowerCase().indexOf(match);
    if (!match || i < 0) return name;
    return (
      <span>
        {name.slice(0, i)}
        <b style={{ color: accent, fontWeight: 670 }}>
          {name.slice(i, i + match.length)}
        </b>
        {name.slice(i + match.length)}
      </span>
    );
  }
  const options = cities
    .filter((name) => name.toLowerCase().includes(query.toLowerCase().trim()))
    .slice(0, 3);
  function select(name: string) {
    search(name);
    show(false);
    setIndex(0);
  }
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #00000009",
        boxShadow:
          "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
        borderRadius: 24,
        width: 253,
        padding: 9,
        color: "#22242a",
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false);
      }}
    >
      {" "}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "0 11px",
          height: 39,
          background: "#f4f5f7",
          borderRadius: 12,
        }}
      >
        {" "}
        <Search size={16} color="#777a83" />{" "}
        <input
          ref={field}
          role="combobox"
          aria-label="Search cities"
          aria-controls={id}
          aria-expanded={open}
          aria-autocomplete="list"
          aria-activedescendant={
            open && options.length ? id + index : undefined
          }
          value={query}
          placeholder="Search cities"
          onFocus={() => show(true)}
          onClick={() => show(true)}
          onChange={(e) => {
            search(e.target.value);
            setIndex(0);
            show(true);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (
              open &&
              options.length &&
              (e.key === "Home" || e.key === "End")
            ) {
              setIndex(e.key === "Home" ? 0 : options.length - 1);
              e.preventDefault();
              return;
            }
            if (e.key === "Escape") {
              show(false);
              return;
            }
            if (e.key === "Enter" && open && options[index]) {
              select(options[index]);
              e.preventDefault();
            }
            if (
              (e.key === "ArrowDown" || e.key === "ArrowUp") &&
              options.length
            ) {
              e.preventDefault();
              show(true);
              setIndex(
                (index + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
                  options.length,
              );
            }
          }}
          style={{
            background: "transparent",
            border: 0,
            fontSize: 13,
            width: 0,
            flex: 1,
            color: "#1b1d24",
            outlineOffset: 3,
          }}
        />{" "}
        {query && (
          <button
            aria-label="Clear search"
            style={{ ...button, display: "grid", placeItems: "center" }}
            onClick={() => {
              search("");
              show(true);
              setIndex(0);
              field.current?.focus();
            }}
          >
            {" "}
            <X size={15} />{" "}
          </button>
        )}{" "}
      </div>{" "}
      <motion.div
        role="listbox"
        id={id}
        aria-label="Destinations"
        style={{ overflow: "hidden" }}
        initial={false}
        animate={{ height: open ? Math.max(1, options.length) * 38 + 5 : 0 }}
        transition={transition}
      >
        {" "}
        {open && (
          <div style={{ paddingTop: 5 }}>
            {" "}
            {options.length === 0 ? (
              <div style={{ fontSize: 12, color: "#777", padding: 10 }}>
                {" "}
                No matching cities{" "}
              </div>
            ) : (
              options.map((name, i) => (
                <motion.div
                  initial={{ opacity: 0.35, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: duration * 0.47,
                    delay: i * duration * 0.06,
                    ease,
                  }}
                  role="option"
                  aria-selected={i === index}
                  id={id + i}
                  key={name}
                  onPointerMove={() => setIndex(i)}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => select(name)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    height: 38,
                    cursor: "pointer",
                    borderRadius: 10,
                    padding: "0 11px",
                    fontSize: 13,
                    fontWeight: 510,
                    background:
                      i === index
                        ? "color-mix(in srgb," + accent + " 10%,white)"
                        : "white",
                    transition: "background-color " + duration * 0.28 + "s",
                  }}
                >
                  {" "}
                  <MapPin
                    color={i === index ? accent : "#8d9098"}
                    size={16}
                  />{" "}
                  {highlight(name)}{" "}
                  <ArrowUpLeft
                    size={14}
                    color="#97989e"
                    style={{
                      marginLeft: "auto",
                      opacity: i === index ? 1 : 0.5,
                    }}
                  />{" "}
                </motion.div>
              ))
            )}{" "}
          </div>
        )}{" "}
      </motion.div>{" "}
    </div>
  );
}
