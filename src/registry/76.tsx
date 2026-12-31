"use client";
import { useRef, useState, useEffect, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Maximize2, X } from "lucide-react";

export const info = {
  hint: "Open the artwork",
  description:
    "An art card fills the viewport, then returns to its original bounds.",
  accent: "#ff6037",
  category: "Transitions",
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
export default function CardToFullscreen({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const transition = { duration, ease };

  const [show, setShow] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const animation = useRef<Animation | null>(null);
  useEffect(() => {
    if (!demo || !active || reduced) return;
    const advance = () => {
      setShow((v) => !v);
    };
    const start = window.setTimeout(advance, 60);
    const timer = window.setInterval(advance, 1650 / speed);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, [active, demo, reduced, speed]);
  function expand(open: boolean) {
    const modal = dialog.current;
    if (!modal || !trigger.current) return;
    const previous = animation.current;
    if (!open && previous?.playState === "running") {
      // Reversing the same timeline avoids an extra frame at fullscreen.
      if (previous.playbackRate > 0 && previous.id === "opening") {
        previous.reverse();
        previous.onfinish = () => modal.close();
      }
      return;
    }
    if (open) modal.showModal();
    const rect = trigger.current.getBoundingClientRect();
    // Interpolate the crop, not the aspect ratio. A circle in the artwork
    // stays a circle even when a landscape tile enters a portrait viewport.
    const from = {
      left: rect.left + "px",
      top: rect.top + "px",
      width: rect.width + "px",
      height: rect.height + "px",
      borderRadius: "24px",
    };
    const to = {
      left: "0px",
      top: "0px",
      width: window.innerWidth + "px",
      height: window.innerHeight + "px",
      borderRadius: "0px",
    };
    const anim = modal.animate(open ? [from, to] : [to, from], {
      id: open ? "opening" : "closing",
      duration: duration * 1150,
      easing: "cubic-bezier(" + ease.join(",") + ")",
    });
    animation.current = anim;
    if (!open) anim.onfinish = () => modal.close();
  }
  const art = (
    <svg
      viewBox="0 0 240 165"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{ position: "absolute", inset: 0 }}
    >
      <rect width={240} height={165} fill={accent} />
      <circle cx={78} cy={31} r={49} fill="#ffeeb5" />
      {Array.from({ length: 17 }, (_, i) => (
        <path
          key={i}
          d={
            "M-30 " +
            (58 + i * 6) +
            " Q92 " +
            (175 + i * 3) +
            " 158 " +
            (62 + i * 6) +
            " T280 " +
            (64 + i * 6)
          }
          stroke="#1a1926"
          strokeWidth="4"
          fill="none"
        />
      ))}
    </svg>
  );
  return (
    <>
      <motion.button
        ref={trigger}
        initial={false}
        animate={{
          width: show ? 320 : 228,
          height: show ? 240 : 156,
          borderRadius: show ? 0 : 24,
        }}
        transition={transition}
        onClick={() => expand(true)}
        aria-label="Open Dune in fullscreen"
        style={{
          ...button,
          position: "relative",
          color: "#fff",
          overflow: "hidden",
          boxShadow: "0 12px 23px -14px #0007",
        }}
      >
        {art}
        <div
          style={{
            position: "absolute",
            right: 13,
            top: 13,
            display: "grid",
            placeItems: "center",
            borderRadius: 16,
            background: "#17141cbb",
            width: 30,
            height: 30,
          }}
        >
          <Maximize2 size={15} />
        </div>
      </motion.button>
      <dialog
        ref={dialog}
        aria-label="Dune"
        onCancel={(e) => {
          e.preventDefault();
          expand(false);
        }}
        style={{
          margin: 0,
          borderRadius: 0,
          position: "fixed",
          inset: "0 auto auto 0",
          width: "100vw",
          height: "100dvh",
          maxWidth: "none",
          maxHeight: "none",
          background: accent,
          border: "none",
          padding: 0,
          overflow: "hidden",
        }}
      >
        {art}
        <motion.button
          initial={{ opacity: 0, scale: 0.82 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: duration * 0.4, delay: duration * 0.62 }}
          whileTap={{ scale: 0.9 }}
          aria-label="Close artwork"
          onClick={() => expand(false)}
          style={{
            ...button,
            position: "absolute",
            top: 22,
            right: 22,
            color: "#fff",
            background: "#0c0c0df0",
            width: 44,
            height: 44,
            display: "grid",
            placeItems: "center",
            borderRadius: 24,
          }}
        >
          <X size={21} />
        </motion.button>
      </dialog>
    </>
  );
}
