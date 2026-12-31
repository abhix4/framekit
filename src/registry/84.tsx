"use client";
import { useRef, useState, useEffect, type CSSProperties } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ChevronDown, ChevronUp } from "lucide-react";
export const info = {
  hint: "Pick a reaction",
  description: "Choose an emoji or expand the tray to see more reactions.",
  accent: "#7458f5",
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
const button: CSSProperties = {
  border: 0,
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  background: "none",
  font: "inherit",
};
export default function EmojiPicker({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const transition = { duration, ease };
  const [emoji, setEmoji] = useState(2);
  const [expanded, expand] = useState(false);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      expand((v) => !v);
      setEmoji((i) => (i + 2) % 6);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  const toggle = useRef<HTMLButtonElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const reactions = Array.from("😍😂🔥🥳😎🤩😮🥹🤗👋💫🎉💯🤔😅👀🌟🤯");
  return (
    <div
      style={{ width: 261, color: "#161619", display: "grid", gap: 10 }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          expand(false);
          toggle.current?.focus();
        }
      }}
    >
      {" "}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 7,
          alignSelf: "start",
          width: "fit-content",
          padding: "11px 14px",
          borderRadius: 17,
          background: accent,
          color: "white",
          fontSize: 13,
        }}
      >
        {" "}
        What a day!{" "}
        <AnimatePresence mode="popLayout" initial={false}>
          {" "}
          <motion.span
            key={emoji}
            aria-live="polite"
            style={{ fontSize: 18 }}
            initial={{ scale: 0.3, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            transition={{ duration, ease }}
          >
            {" "}
            {reactions[emoji]}{" "}
          </motion.span>{" "}
        </AnimatePresence>{" "}
      </div>{" "}
      <motion.div
        ref={tray}
        style={{
          background: "#fff",
          border: "1px solid #00000009",
          boxShadow:
            "0 1px 2px #10131c0a,0 8px 18px -6px #10131c14,0 20px 32px -14px #10131c12",
          borderRadius: 24,
          position: "relative",
          overflow: "hidden",
          padding: "8px 7px",
          display: "grid",
          gridTemplateColumns: "repeat(6,35px)",
          gridAutoRows: 35,
        }}
        initial={false}
        animate={{ height: expanded ? 124 : 53 }}
        transition={transition}
      >
        {" "}
        {reactions.slice(0, expanded ? 18 : 6).map((item, i) => (
          <motion.button
            type="button"
            key={item}
            initial={i >= 6 ? { opacity: 0, y: 7, scale: 0.7 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            onKeyDown={(e) => {
              const moves: Record<string, number> = {
                ArrowLeft: -1,
                ArrowRight: 1,
                ArrowUp: -6,
                ArrowDown: 6,
              };
              if (!(e.key in moves)) return;
              e.preventDefault();
              const next = Math.max(0, Math.min(17, i + moves[e.key]));
              if (next >= 6) expand(true);
              const move = () =>
                tray.current?.querySelectorAll("button")[next]?.focus();
              requestAnimationFrame(move);
            }}
            aria-pressed={i === emoji}
            onClick={() => {
              setEmoji(i);
              expand(false);
              if (i >= 6) toggle.current?.focus();
            }}
            style={{
              ...button,
              display: "grid",
              placeItems: "center",
              fontSize: 21,
              borderRadius: 15,
              background: i === emoji ? "#eeedf2" : "transparent",
            }}
            whileHover={{ scale: 1.24, y: -3 }}
            whileFocus={{ scale: 1.18, y: -2 }}
            whileTap={{ scale: 0.87 }}
            transition={{
              duration: duration * 0.55,
              ease,
              opacity: {
                duration: duration * 0.35,
                delay: duration * 0.025 * (i % 6),
              },
            }}
          >
            {" "}
            {item}{" "}
          </motion.button>
        ))}{" "}
        <button
          ref={toggle}
          type="button"
          aria-label={expanded ? "Fewer reactions" : "More reactions"}
          aria-expanded={expanded}
          onClick={() => expand((v) => !v)}
          style={{
            ...button,
            position: "absolute",
            right: 9,
            top: 13,
            width: 25,
            height: 25,
            borderRadius: 20,
            background: "#f1f1f4",
            display: "grid",
            placeItems: "center",
          }}
        >
          {" "}
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}{" "}
        </button>{" "}
      </motion.div>{" "}
    </div>
  );
}
